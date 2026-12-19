"""Zgodność odczytu PCSS z poprzednim odczytem (pole po polu, macierze pomyłek, przegląd progów).

Użycie: python3 -I check_agreement.py CSV STARY_ODCZYT.jsonl ODCZYT_PCSS.jsonl [--show N] [--field POLE] [--sweep]
  --show N  wypisz na ekran (nie do pliku) N rozbieżności z treścią notatki do ręcznego przejrzenia.
Porównuje tylko notatki obecne w obu plikach i oznaczone w starym jako zrodlo == "haiku".
"""
import argparse, collections, csv, json, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_cube import THRESHOLDS, decide, vehicle, age, MECH, TRI

FIELDS = ["pojazd", "wiek", "mech", "kask", "alkohol", "glowa", "hosp"]


def labels(k, a, text, th):
    d = decide(a, th); d["pojazd"] = vehicle(text); d["wiek"] = age(text)
    return d


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("csv"); ap.add_argument("old"); ap.add_argument("pcss")
    ap.add_argument("--show", type=int, default=0); ap.add_argument("--field"); ap.add_argument("--sweep", action="store_true")
    a = ap.parse_args()
    text = {f"{r['id_przypadku']}|{r['data_notatki']}": r["tresc_notatki"]
            for r in csv.DictReader(open(a.csv, encoding="utf-8-sig"))}
    old = {}
    for l in open(a.old, encoding="utf-8"):
        r = json.loads(l)
        if r.get("zrodlo") == "haiku": old[r["k"]] = r
    new = {json.loads(l)["k"]: json.loads(l)["a"] for l in open(a.pcss, encoding="utf-8") if l.strip()}
    keys = sorted(k for k in new if k in old)
    print(f"notatek w porównaniu: {len(keys)}")
    D = {k: labels(k, new[k], text[k], THRESHOLDS) for k in keys}
    for f in FIELDS:
        ok = sum(1 for k in keys if D[k][f] == old[k][f])
        print(f"  {f:8s} {ok}/{len(keys)} = {100 * ok / len(keys):.1f}%")
    for f, vals in [("mech", MECH), ("kask", TRI), ("alkohol", TRI), ("glowa", [True, False]), ("hosp", [True, False])]:
        print(f"\n{f}: wiersze = stary odczyt, kolumny = PCSS")
        print(" " * 13 + "".join(f"{str(v)[:11]:>12s}" for v in vals))
        for v in vals:
            print(f"{str(v)[:12]:13s}" + "".join(f"{sum(1 for k in keys if old[k][f] == v and D[k][f] == w):12d}" for w in vals))
    if a.sweep:
        print("\nprogi: zgodność przy różnych progach")
        for f in ["glowa", "hosp", "kask", "alkohol"]:
            line = []
            for t in [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]:
                th = dict(THRESHOLDS); th[f] = t
                ok = sum(1 for k in keys if decide(new[k], th)[f] == old[k][f])
                line.append(f"{t}:{ok}")
            print(f"  {f:8s} " + "  ".join(line))
    if a.show:
        bad = [(k, f) for k in keys for f in FIELDS if (a.field in (None, f)) and D[k][f] != old[k][f]]
        random.seed(0)
        for k, f in random.sample(bad, min(a.show, len(bad))):
            pr = new[k].get(f)
            print(f"\n=== {k} pole={f} stary={old[k][f]} pcss={D[k][f]} p={pr}\n{text[k]}")


if __name__ == "__main__":
    main()
