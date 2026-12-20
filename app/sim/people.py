"""Zapytaj mieszkańców: każdy syntetyczny profil „odpowiada” modelem decyzyjnym PCSS (basal-omni).

Kontrakt: app/README.md, sekcja `app/sim/people.py`.

Jak liczymy
-----------
Dla każdego profilu idzie jedno wywołanie POST {BASE}/systemone ze `state` =
„Mieszkaniec Poznania. ” + opis profilu i DWOMA pytaniami typu noul:
  * `za`:  zdanie w wersji twierdzącej („Ta osoba popiera X.”),
  * `nie`: to samo zdanie zanegowane („Ta osoba nie popiera X.”).
Głos profilu = (p(za) + 1 − p(nie)) / 2. Dwa pytania w jednym wywołaniu kosztują tyle tokenów
co dwa wywołania (ok. 140 tokenów na pytanie), ale nie wydłużają czasu.
Jeśli w danej próbie zaprzeczenie „nie trzyma się” (korelacja p(za) z 1 − p(nie) < 0,5),
używamy tylko wersji twierdzącej i zaznaczamy to w polu `wording.mode`.

Co zmierzyłem (19.12.2026, 20 zróżnicowanych profili testowych, 3 tematy)
----------------------------------------------------------------------
Skrzywienie „tak/nie” (średnio p(za) + p(nie); 1,0 = spójnie):
  * zakaz nocnego wypożyczania hulajnóg w centrum: 0,90 („nie popiera”), 0,79 („jest przeciwna”) – model
    częściej mówi „nie” obu wersjom;
  * dodatkowe kamery na przystankach: 1,14 – model częściej mówi „tak” obu wersjom, a wersja zanegowana
    prawie nie różnicuje osób (odch. std. 0,07, korelacja z wersją twierdzącą −0,26);
  * droga rowerowa kosztem pasa ruchu: 0,98; tempo 30 na osiedlach: 1,00–1,06.
  Wniosek: nie ma stałego skrzywienia w stronę „tak”; jest skrzywienie zależne od tematu, rzędu ±10–20 pkt.
  Uśrednienie obu wersji zmniejsza zależność poziomu od sformułowania (dla hulajnóg 31% → 37%,
  dla kamer 68% → 61%); dla kamer zaprzeczenie jest szumem, stąd reguła awaryjna wyżej.
Wrażliwość na parafrazy (zakaz hulajnóg, średnie poparcie w próbie):
  „popiera zakaz” 31%, „1 − jest przeciwna” 53%, „1 − nie popiera” 40%, „chciałaby, żeby nie dało się
  wypożyczyć” 18%, „uważa, że miasto powinno zakazać” 38%, „zagłosowałaby w konsultacjach za” 34%.
  Poziom skacze więc o ok. 35 pkt zależnie od słów, ale kolejność osób się utrzymuje
  (korelacja z wersją bazową 0,74–0,97). Kolejność grup jest wiarygodniejsza niż poziom.
Powtarzalność: to samo zapytanie dwa razy – różnica pojedynczego p do 0,05.
Forma gramatyczna zaprzeczenia: „nie popiera zakaz …” (bez zmiany przypadka) działa tak samo jak poprawne
„nie popiera zakazu …” (korelacje 0,93 vs 0,85; 0,97 vs 0,99), dlatego negujemy przez wstawienie „nie”.
Zróżnicowanie między profilami jest duże, a nawet przesadne (stereotyp grupy): przy zakazie hulajnóg
użytkownicy hulajnóg 0,02–0,04, emeryci 0,50–0,77; przy drodze rowerowej rowerzyści 0,98, kierowcy 0,03.

`margin` to wyłącznie niepewność z losowania profili (bootstrap). Nie obejmuje błędu samego modelu,
który w literaturze wynosi kilkanaście punktów (research/symulacje_dowody.md), ani wpływu sformułowania.
"""
import argparse, hashlib, json, math, os, random, re, sys, threading, time
import urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
ROOT = os.path.dirname(APP)
CACHE_DIR = os.path.join(APP, "cache")
MODEL = "basal-omni-1.0-ultra-FP8"
METHOD = "v1-za-nie"          # zmień, gdy zmieni się sposób pytania – unieważnia pamięć wyników
STATE_PREFIX = "Mieszkaniec Poznania. "
DEFAULT_WORKERS = 64           # 300 profili: 32 wątki 12,8 s, 64 – 5,3 s, 128 – 5,3 s; bez błędów
SAMPLE_SEED = 2026
MIN_GROUP_N = 15
MIN_NEG_CORR = 0.5
RETRIES = 2
TIMEOUT = 20           # jedna odpowiedź trwa zwykle 1–2 s; dłuższe czekanie blokowałoby pokaz
MIN_ANSWERED = 0.9     # poniżej tej części próby nie pokazujemy wyniku


# --- konfiguracja i wywołanie PCSS ---------------------------------------------------------------

def _env():
    cfg = {}
    try:
        with open(os.path.join(ROOT, ".env"), encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    cfg[k.strip()] = v.strip().strip('"').strip("'")
    except OSError:
        pass
    for k in ("PCSS_API_KEY", "PCSS_BASE_URL", "GUS_API_KEY"):  # na serwerze klucze przychodzą ze zmiennych środowiska
        if os.environ.get(k):
            cfg[k] = os.environ[k]
    return cfg


class _Fatal(Exception):
    """Błąd, którego ponawianie nie naprawi (np. zły klucz)."""


def _post(base, key, state, questions):
    body = json.dumps({"model": MODEL, "state": state, "questions": questions}).encode()
    req = urllib.request.Request(base + "/systemone", data=body, headers={
        "Authorization": "Bearer " + key, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        if e.code in (400, 401, 403, 404, 422):
            raise _Fatal(f"PCSS HTTP {e.code}") from None
        raise


def _ask_profile(base, key, profile, questions, stop):
    """Zwraca (answers, tokens) albo zgłasza wyjątek po RETRIES próbach."""
    state = STATE_PREFIX + str(profile.get("opis", "")).strip()
    last = None
    for attempt in range(RETRIES):
        if stop.is_set():
            raise _Fatal("przerwano")
        try:
            out = _post(base, key, state, questions)
            ans = {k: float(out["answers"][k]["noul"]) for k in questions}
            return ans, int((out.get("usage") or {}).get("input_tokens") or 0)
        except _Fatal:
            raise
        except Exception as e:  # sieć, 429, 5xx, zła odpowiedź
            last = e
            if attempt < RETRIES - 1:
                time.sleep(1.5 * (2 ** attempt) + random.random())
    raise RuntimeError(f"PCSS: {type(last).__name__}")


# --- sformułowanie -------------------------------------------------------------------------------

def negate(statement):
    """Wersja zanegowana zdania. Model nie zwraca uwagi na przypadek, więc wystarczy wstawić „nie”."""
    s = statement.strip()
    if re.search(r"\bnie popiera\b", s):
        return re.sub(r"\bnie popiera\b", "popiera", s, count=1)
    if re.search(r"\bpopiera\b", s):
        return re.sub(r"\bpopiera\b", "nie popiera", s, count=1)
    m = re.match(r"^(Ta osoba|Osoba ta|Ten mieszkaniec|Ta mieszkanka)\s+(.*)$", s, re.S)
    if m:
        rest = m.group(2)
        if rest.startswith("nie "):
            return f"{m.group(1)} {rest[4:]}"
        return f"{m.group(1)} nie {rest}"
    return "Ta osoba nie zgadza się z tym stwierdzeniem: " + s


# --- próba ----------------------------------------------------------------------------------------

AGE_BANDS = [(0, 17), (18, 24), (25, 44), (45, 64), (65, 200)]


def _band(p):
    w = int(p.get("wiek", 0))
    for i, (lo, hi) in enumerate(AGE_BANDS):
        if lo <= w <= hi:
            return i
    return len(AGE_BANDS) - 1


def stratified_sample(profiles, n, seed=SAMPLE_SEED):
    """Losowa, powtarzalna próba warstwowana po grupie wieku (przydział proporcjonalny,
    metoda największych reszt). Zwraca profile w kolejności z wejścia."""
    if n is None or n >= len(profiles):
        return list(profiles)
    n = max(0, int(n))
    strata = {}
    for i, p in enumerate(profiles):
        strata.setdefault(_band(p), []).append(i)
    total = len(profiles)
    quota = {b: n * len(ix) / total for b, ix in strata.items()}
    alloc = {b: int(q) for b, q in quota.items()}
    left = n - sum(alloc.values())
    for b in sorted(quota, key=lambda b: (-(quota[b] - alloc[b]), b))[:left]:
        alloc[b] += 1
    rnd = random.Random(seed)
    chosen = []
    for b in sorted(strata):
        chosen += rnd.sample(strata[b], alloc[b])
    return [profiles[i] for i in sorted(chosen)]


# --- grupy i predykat „kogo dotyczy” ----------------------------------------------------------------

GROUPS = [
    ("Seniorzy 65+", lambda p: p.get("wiek", 0) >= 65),
    ("Młodzi do 25 lat", lambda p: p.get("wiek", 0) <= 25),
    ("Uczniowie i studenci", lambda p: p.get("status") in ("uczeń", "student")),
    ("Rodzice dzieci", lambda p: bool(p.get("dzieci"))),
    ("Kierowcy", lambda p: p.get("transport") == "auto"),
    ("Jeżdżący rowerem lub hulajnogą", lambda p: p.get("transport") in ("rower", "hulajnoga")),
    ("Korzystający z komunikacji", lambda p: p.get("transport") == "komunikacja"),
    ("Chodzący głównie pieszo", lambda p: p.get("transport") == "pieszo"),
    ("Bez samochodu", lambda p: not p.get("auto")),
    ("Kobiety", lambda p: p.get("plec") == "K"),
    ("Mężczyźni", lambda p: p.get("plec") == "M"),
]


def matches(profile, where):
    """Predykat z kontraktu `touched.where`: klucze opcjonalne, łączone przez „i”.
    Pusty lub brakujący `where` pasuje do wszystkich. Nieznane klucze są pomijane."""
    if not where:
        return True
    if where.get("transport") is not None and profile.get("transport") not in where["transport"]:
        return False
    if where.get("osiedle") is not None and profile.get("osiedle") not in where["osiedle"]:
        return False
    if where.get("wiek") is not None:
        lo, hi = where["wiek"]
        w = profile.get("wiek")
        if w is None or (lo is not None and w < lo) or (hi is not None and w > hi):
            return False
    for k in ("dzieci", "auto"):
        if where.get(k) is not None and bool(profile.get(k)) != bool(where[k]):
            return False
    return True


# --- agregacja ------------------------------------------------------------------------------------

def _mean(xs):
    return sum(xs) / len(xs) if xs else None


def _pct(x):
    return None if x is None else round(100 * x, 1)


def bootstrap_margin(votes, reps=1000, seed=0):
    """Połowa 95% przedziału (percentyle 2,5 i 97,5) średniej z bootstrapu, w punktach procentowych."""
    n = len(votes)
    if n < 2:
        return None
    rnd = random.Random(seed)
    means = sorted(sum(rnd.choices(votes, k=n)) / n for _ in range(reps))
    lo = means[int(0.025 * (reps - 1))]
    hi = means[int(math.ceil(0.975 * (reps - 1)))]
    return round(100 * (hi - lo) / 2, 1)


_ROLE = {"uczeń": ("Uczeń", "Uczennica"), "student": ("Student", "Studentka"), "emeryt": ("Emeryt", "Emerytka"),
         "bezrobotny": ("Bezrobotny", "Bezrobotna")}
_TR = {"auto": "jeździ autem", "komunikacja": "jeździ komunikacją", "rower": "jeździ rowerem",
       "hulajnoga": "jeździ hulajnogą", "pieszo": "chodzi pieszo"}


def _lata(n):
    if n == 1:
        return "rok"
    return "lata" if n % 10 in (2, 3, 4) and n % 100 not in (12, 13, 14) else "lat"


def person_label(p):
    """„Emerytka, 74 lata, Jeżyce”."""
    k = p.get("plec") == "K"
    role = _ROLE.get(p.get("status"), ("Mężczyzna", "Kobieta"))[1 if k else 0]
    bits = [role]
    if p.get("wiek") is not None:
        bits.append(f"{p['wiek']} {_lata(int(p['wiek']))}")
    if p.get("osiedle"):
        bits.append(p["osiedle"])
    return ", ".join(bits)


def aggregate(statement, profiles, votes, touched=None):
    """Liczy pola wyniku z głosów (`votes[i]` = p(poparcia) profilu `profiles[i]`). Bez sieci."""
    n = len(votes)
    overall = _mean(votes)
    groups = []
    for label, f in GROUPS:
        vs = [v for p, v in zip(profiles, votes) if f(p)]
        if len(vs) >= MIN_GROUP_N:
            groups.append({"label": label, "pct": _pct(_mean(vs)), "n": len(vs)})
    t_out = r_out = None
    if touched is not None:
        where = touched.get("where") or {}
        tin = [v for p, v in zip(profiles, votes) if matches(p, where)]
        tout = [v for p, v in zip(profiles, votes) if not matches(p, where)]
        t_out = {"label": touched.get("label") or "Dotknięci zmianą", "pct": _pct(_mean(tin)), "n": len(tin)}
        r_out = {"pct": _pct(_mean(tout)), "n": len(tout)}
    persons = []
    if n:
        order = sorted(range(n), key=lambda i: (votes[i], profiles[i].get("id", i)))
        picks = [order[-1], order[0], order[(n - 1) // 2]]
        seen = set()
        for i in picks:
            if i in seen:
                continue
            seen.add(i)
            p = profiles[i]
            persons.append({"id": p.get("id"), "label": person_label(p), "pct": _pct(votes[i]),
                            "opis": p.get("opis", "")})
    return {
        "statement": statement, "n": n, "overall": _pct(overall), "margin": bootstrap_margin(votes),
        "groups": groups, "touched": t_out, "rest": r_out, "persons": persons,
        "votes": [round(v, 4) for v in votes], "ids": [p.get("id") for p in profiles],
    }


# --- pamięć wyników -------------------------------------------------------------------------------

def profiles_version(profiles):
    h = hashlib.sha1()
    for p in profiles:
        h.update(f"{p.get('id')}\x1f{p.get('opis', '')}\x1e".encode())
    return h.hexdigest()[:16]


def _cache_path(statement, profiles, sample):
    key = json.dumps([statement.strip(), profiles_version(profiles), sample, SAMPLE_SEED, MODEL, METHOD,
                      STATE_PREFIX], ensure_ascii=False)
    return os.path.join(CACHE_DIR, "people_" + hashlib.sha1(key.encode()).hexdigest()[:24] + ".json")


def _cache_load(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def _cache_save(path, data):
    try:
        os.makedirs(CACHE_DIR, exist_ok=True)
        tmp = f"{path}.{os.getpid()}.{threading.get_ident()}.tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False)
        os.replace(tmp, path)
    except OSError:
        pass


# --- główna funkcja -------------------------------------------------------------------------------

def _corr(a, b):
    n = len(a)
    if n < 3:
        return None
    ma, mb = sum(a) / n, sum(b) / n
    sa = math.sqrt(sum((x - ma) ** 2 for x in a))
    sb = math.sqrt(sum((y - mb) ** 2 for y in b))
    if sa == 0 or sb == 0:
        return None
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / (sa * sb)


def combine(pa, pn):
    """Łączy odpowiedzi „za” i „nie” w głosy. Zwraca (votes, wording)."""
    one_minus = [1 - x for x in pn]
    c = _corr(pa, one_minus)
    both = c is None or c >= MIN_NEG_CORR
    votes = [(a + b) / 2 for a, b in zip(pa, one_minus)] if both else list(pa)
    wording = {
        "mode": "obie wersje" if both else "tylko twierdząca",
        "affirmative": _pct(_mean(pa)),        # poparcie z samego „popiera”
        "negated": _pct(_mean(one_minus)),      # poparcie z „1 − nie popiera”
        "corr": None if c is None else round(c, 2),
        "sum": None if not pa else round(_mean([a + b for a, b in zip(pa, pn)]), 2),
    }
    return votes, wording


def simulate(statement, profiles, touched=None, on_progress=None, sample=None, *,
             workers=DEFAULT_WORKERS, use_cache=True):
    """Pyta profile o `statement` i zwraca wynik wg kontraktu (app/README.md) z dodatkowymi polami:
    `errors` (profile pominięte po 3 nieudanych próbach), `wording` (pomiar obu sformułowań),
    `negated_statement`, `seconds`. Przy trafieniu w pamięć `cached` = True, a `tokens` to liczba
    tokenów zużytych przy pierwszym liczeniu (teraz zużyto 0). Agregacja jest zawsze liczona od nowa,
    więc inny `touched` też korzysta z pamięci.
    Podnosi RuntimeError, gdy żaden profil nie dostał odpowiedzi."""
    t0 = time.time()
    statement = statement.strip()
    chosen = stratified_sample(profiles, sample)
    neg = negate(statement)
    path = _cache_path(statement, profiles, sample)
    cached = _cache_load(path) if use_cache else None
    if cached and cached.get("ids") is not None:
        by_id = {p.get("id"): p for p in chosen}
        prof = [by_id[i] for i in cached["ids"] if i in by_id]
        if len(prof) == len(cached["ids"]):
            if on_progress:
                on_progress(len(chosen), len(chosen))
            votes, wording = combine(cached["pa"], cached["pn"])
            out = aggregate(statement, prof, votes, touched)
            out.update(model=MODEL, cached=True, tokens=cached.get("tokens", 0), errors=cached.get("errors", 0),
                       wording=wording, negated_statement=neg, seconds=round(time.time() - t0, 2))
            return out

    cfg = _env()
    base, key = cfg.get("PCSS_BASE_URL", "").rstrip("/"), cfg.get("PCSS_API_KEY", "")
    if not base or not key:
        raise RuntimeError("Brak PCSS_BASE_URL lub PCSS_API_KEY w .env")
    questions = {"za": {"type": "noul", "instructions": statement},
                 "nie": {"type": "noul", "instructions": neg}}
    stop = threading.Event()
    res = [None] * len(chosen)
    tokens = errors = done = 0
    fatal = None
    with ThreadPoolExecutor(max_workers=max(1, int(workers))) as ex:
        futs = {ex.submit(_ask_profile, base, key, p, questions, stop): i for i, p in enumerate(chosen)}
        for f in as_completed(futs):
            i = futs[f]
            try:
                ans, tok = f.result()
                res[i] = ans
                tokens += tok
            except _Fatal as e:
                errors += 1
                if fatal is None:
                    fatal = str(e)
                    stop.set()
            except Exception:
                errors += 1
            done += 1
            if on_progress:
                try:
                    on_progress(done, len(chosen))
                except Exception:
                    pass
    ok = [i for i in range(len(chosen)) if res[i] is not None]
    if len(ok) < MIN_ANSWERED * len(chosen):
        raise RuntimeError(f"Model PCSS odpowiedział tylko za {len(ok)} z {len(chosen)} profili" + (f" ({fatal})" if fatal else ""))
    prof = [chosen[i] for i in ok]
    pa = [res[i]["za"] for i in ok]
    pn = [res[i]["nie"] for i in ok]
    if use_cache and fatal is None and errors <= 0.01 * len(chosen):
        _cache_save(path, {"statement": statement, "negated": neg, "model": MODEL, "method": METHOD,
                           "sample": sample, "profiles_version": profiles_version(profiles),
                           "created": time.strftime("%Y-%m-%d %H:%M:%S"), "ids": [p.get("id") for p in prof],
                           "pa": pa, "pn": pn, "tokens": tokens, "errors": errors})
    votes, wording = combine(pa, pn)
    out = aggregate(statement, prof, votes, touched)
    out.update(model=MODEL, cached=False, tokens=tokens, errors=errors, wording=wording,
               negated_statement=neg, seconds=round(time.time() - t0, 2))
    return out


def load_profiles(path=None):
    if path is None:
        path = os.path.join(APP, "data", "profiles.json")
        if not os.path.exists(path):
            path = os.path.join(HERE, "fixtures_profiles.json")
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def main(argv=None):
    ap = argparse.ArgumentParser(description="Zapytaj syntetycznych mieszkańców Poznania (model PCSS).")
    ap.add_argument("statement", help="Zdanie twierdzące, np. „Ta osoba popiera …”")
    ap.add_argument("--sample", type=int, default=None, help="liczba profili (próba warstwowana po wieku)")
    ap.add_argument("--profiles", default=None, help="plik profili (domyślnie app/data/profiles.json)")
    ap.add_argument("--workers", type=int, default=DEFAULT_WORKERS)
    ap.add_argument("--no-cache", action="store_true")
    a = ap.parse_args(argv)
    profiles = load_profiles(a.profiles)

    def prog(d, t):
        if d == t or d % 50 == 0:
            print(f"\r{d}/{t}", end="\n" if d == t else "", file=sys.stderr, flush=True)

    out = simulate(a.statement, profiles, on_progress=prog, sample=a.sample, workers=a.workers,
                   use_cache=not a.no_cache)
    out.pop("votes", None)
    out.pop("ids", None)
    print(json.dumps(out, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
