"""Odczyt pól z notatek SOR modelem decyzyjnym PCSS (basal-omni-1.0-ultra-FP8, /systemone).

Jedno wywołanie na notatkę, wszystkie pytania naraz. Zapisuje surowe prawdopodobieństwa (decyzje i progi
są w build_cube.py), dopisuje przyrostowo i wznawia po przerwaniu (pomija klucze już zapisane).
Wynik zawiera odczyty per notatka, więc zapisuj go POZA repo.

Użycie:
  python3 -I read_pcss.py CSV OUT.jsonl [--env PLIK] [--threads 32] [--first-only]
                          [--sample N --seed S] [--keys PLIK_Z_KLUCZAMI] [--max-tokens N]
Klucz notatki: "id_przypadku|data_notatki".
"""
import argparse, csv, json, os, random, re, sys, threading, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor

MODEL = "basal-omni-1.0-ultra-FP8"

# Krótkie sformułowania: każde pytanie to osobna gałąź z pełną notatką, więc koszt = (notatka + pytanie) x liczba pytań.
QUESTIONS = {
    "mech": {"type": "choice", "instructions": "Jak doszło do urazu?",
             "criteria": {"UPADEK": "upadek, przewrócenie się",
                          "POTRACENIE": "potrącenie pacjenta przez pojazd albo potrącenie przez pacjenta pieszego",
                          "ZDERZENIE": "zderzenie lub kolizja z pojazdem, osobą albo przeszkodą",
                          "NIEUSTALONY": "notatka nie wspomina ani upadku, ani potrącenia, ani zderzenia"}},
    "kask": {"type": "choice", "instructions": "Co notatka mówi o kasku pacjenta?",
             "criteria": {"TAK": "jechał w kasku: miał kask, kask założony, używał kasku",
                          "NIE": "jechał bez kasku: nie miał kasku, kask nie był stosowany, nie używał kasku",
                          "BRAK_DANYCH": "nie wiadomo: brak danych o kasku, nie podano, nie udokumentowano"}},
    "alkohol": {"type": "choice", "instructions": "Co notatka mówi o alkoholu u pacjenta?",
                "criteria": {"TAK": "pił alkohol: odnotowano spożycie alkoholu, nietrzeźwy, promile, woń alkoholu",
                             "NIE": "nie pił: zaprzecza spożyciu alkoholu, trzeźwy, nie był pod wpływem, badanie ujemne",
                             "BRAK_DANYCH": "nie wiadomo: nie udokumentowano, nie zbadano, brak danych o alkoholu"}},
    "glowa": {"type": "noul", "instructions": "Rozpoznano uraz głowy lub twarzy (np. stłuczenie, ranę, otarcie, "
                                              "złamanie albo wstrząśnienie mózgu w tej okolicy)."},
    "hosp": {"type": "noul",
             "instructions": "Pacjent został przyjęty na oddział szpitala albo skierowany do dalszego leczenia w szpitalu."},
}


# Pojazd nie jest pytaniem: w notatkach zawsze pada dokładnie jedno ze słów „rower”/„hulajnoga”
# (sprawdzone na wszystkich 9 039), więc rozstrzyga to reguła w build_cube.py.
FULL = ["mech", "glowa", "hosp"]          # zawsze, na pełnej notatce
FOCUS = {                                 # tylko gdy notatka w ogóle o tym mówi
    "kask": r"kask|ochron\w* głow",
    "alkohol": r"alkohol|trzeźw|trzezw|promil|intoksyk|upoj|piw|etanol|wódk|wodk|spożyc|spozyc",
}


def sentences(text, pattern):
    return " ".join(s for s in re.split(r"(?<=[.!?;])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ0-9])", text) if re.search(pattern, s, re.I))


def plan(text, mode):
    """Lista (state, pytania) dla jednej notatki. mode: 'full' (kask/alkohol w tym samym wywołaniu, pełna notatka)
    albo 'focus' (kask/alkohol w drugim wywołaniu, którego stanem są tylko zdania z danym słowem)."""
    main = {q: QUESTIONS[q] for q in FULL}
    present = [q for q, w in FOCUS.items() if re.search(w, text, re.I)]
    if mode == "full":
        main.update({q: QUESTIONS[q] for q in present})
        return [(text, main)]
    calls = [(text, main)]
    for q in present:
        calls.append((sentences(text, FOCUS[q]) or text, {q: QUESTIONS[q]}))
    return calls


def load_env(path):
    env = {}
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip("'\"")
    return env


def ask(base, key, state, questions=QUESTIONS, timeout=90):
    body = json.dumps({"model": MODEL, "state": state, "questions": questions}).encode()
    req = urllib.request.Request(base.rstrip("/") + "/systemone", data=body,
                                 headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=timeout))


def compact(answers):
    out = {}
    for q, v in answers.items():
        if v["type"] == "noul":
            out[q] = round(float(v["noul"]), 4)
        else:
            out[q] = {c: round(float(p), 4) for c, p in v["probabilities"].items()}
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("csv"); ap.add_argument("out")
    ap.add_argument("--env", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".env"))
    ap.add_argument("--threads", type=int, default=32)
    ap.add_argument("--first-only", action="store_true", help="tylko notatki z pierwszego kontaktu (data_notatki == data_kontaktu)")
    ap.add_argument("--sample", type=int, default=0); ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--keys", help="plik z kluczami (po jednym w linii) do odczytu")
    ap.add_argument("--max-tokens", type=int, default=0, help="przerwij po przekroczeniu tylu tokenów w tym uruchomieniu")
    ap.add_argument("--retries", type=int, default=5)
    ap.add_argument("--mode", choices=["full", "focus"], default="focus")
    a = ap.parse_args()

    env = load_env(a.env)
    base, key = env["PCSS_BASE_URL"], env["PCSS_API_KEY"]
    rows = list(csv.DictReader(open(a.csv, encoding="utf-8-sig")))
    kl = lambda r: f"{r['id_przypadku']}|{r['data_notatki']}"
    if a.first_only:
        rows = [r for r in rows if r["data_notatki"] == r["data_kontaktu"]]
    if a.keys:
        want = {l.strip() for l in open(a.keys, encoding="utf-8") if l.strip()}
        rows = [r for r in rows if kl(r) in want]
    if a.sample:
        random.seed(a.seed); rows = random.sample(rows, a.sample)
    done = set()
    if os.path.exists(a.out):
        for l in open(a.out, encoding="utf-8"):
            try: done.add(json.loads(l)["k"])
            except Exception: pass
    todo = [r for r in rows if kl(r) not in done]
    print(f"do odczytu {len(todo)} (już zapisane {len(rows) - len(todo)})", flush=True)

    lock = threading.Lock(); f = open(a.out, "a", encoding="utf-8")
    st = {"ok": 0, "err": 0, "tok": 0, "stop": False}
    t0 = time.time()

    def work(r):
        if st["stop"]:
            return
        answers, tok, ms = {}, 0, 0.0
        for state, qs in plan(r["tresc_notatki"], a.mode):
            o = None
            for i in range(a.retries):
                try:
                    o = ask(base, key, state, qs)
                    if "answers" in o: break
                except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError, OSError):
                    o = None
                time.sleep(1.5 * (i + 1) + random.random())
            if not o or "answers" not in o:
                with lock: st["err"] += 1; st["tok"] += tok
                return
            answers.update(o["answers"]); tok += o["usage"]["input_tokens"]; ms += o["usage"].get("latency_ms", 0)
        rec = {"k": kl(r), "a": compact(answers), "tok": tok, "ms": round(ms, 1)}
        with lock:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n"); f.flush()
            st["ok"] += 1; st["tok"] += rec["tok"]
            if a.max_tokens and st["tok"] >= a.max_tokens: st["stop"] = True
            if st["ok"] % 500 == 0:
                print(f"  {st['ok']}/{len(todo)}  tokeny {st['tok']}  {time.time() - t0:.0f}s", flush=True)

    with ThreadPoolExecutor(a.threads) as ex:
        list(ex.map(work, todo))
    dt = time.time() - t0
    print(f"zrobione {st['ok']}, błędy {st['err']}, tokeny {st['tok']}, czas {dt:.1f}s"
          + (" (przerwano: limit tokenów)" if st["stop"] else ""), flush=True)
    sys.exit(1 if st["err"] else 0)


if __name__ == "__main__":
    main()
