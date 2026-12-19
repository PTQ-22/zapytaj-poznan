"""Buduje kostkę zliczeń SOR (app/data/sor_cube.json) z odczytu PCSS (read_pcss.py) i kolumn CSV.

Format wiersza (jak `sor` w demo_v6/data.json, odczyt w demo_v6/engine.js):
  [pojazd, wiek, pora, noc_weekendowa, mechanizm, kask, alkohol, głowa, skierowanie, liczba]
  pojazd: 0 rower, 1 hulajnoga            (reguła: słowo „hulajn” w notatce; zawsze pada tylko jedno z dwóch słów)
  wiek:   0 do 15, 1 16–24, 2 25–44, 3 45–64, 4 65+, 5 brak   (reguła na tekście, jak w tools/scal.py)
  pora:   0 22–6, 1 6–10, 2 10–14, 3 14–18, 4 18–22           (godzina z kolumny data_kontaktu)
  noc_weekendowa: 1 gdy pt 22:00 – sob 6:00 albo sob 22:00 – nd 6:00 (data_kontaktu)
  mechanizm: 0 upadek, 1 potrącenie, 2 zderzenie, 3 nieustalony   (PCSS)
  kask, alkohol: 0 tak, 1 nie, 2 brak danych                       (PCSS)
  głowa, skierowanie (przyjęcie na oddział / dalsze leczenie w szpitalu): 0/1   (PCSS)
Przypadek = notatka z pierwszego kontaktu (data_notatki == data_kontaktu); każdy pacjent ma dokładnie jedną taką.

Użycie: python3 -I build_cube.py CSV ODCZYT_PCSS.jsonl OUT.json [--old STARA_KOSTKA.json]
  --old: plik z kostką do porównania (lista wierszy albo obiekt z kluczem "sor", np. demo_v6/data.json).
"""
import argparse, collections, csv, datetime, json, re

# Progi dobrane na próbie 300 notatek porównanej z poprzednim odczytem (app/notes/ZGODNOSC.md).
THRESHOLDS = {"glowa": 0.5, "hosp": 0.5, "kask": 0.5, "alkohol": 0.5}
MECH = ["UPADEK", "POTRACENIE", "ZDERZENIE", "NIEUSTALONY"]
TRI = ["TAK", "NIE", "BRAK_DANYCH"]

WIEK = [r"(\d{1,3})[- ]?letni", r"w wieku (\d{1,3})", r"lat (\d{1,3})\b", r"\b(\d{1,3}) lat\b", r"\b(\d{1,3})[- ]?latek",
        r"\b(\d{1,3})[- ]?latk", r"\bl\. ?(\d{1,3})\b", r"\b(\d{1,3}) ?l\.", r"\b(\d{1,3}) r\.ż", r"\b[mk] ?(\d{1,3})\b",
        r"\b(\d{1,3}) ?[mk]\b"]


WIEK += [r"\b(\d{1,3}) lata\b", r"\blat:? (\d{1,3})\b", r"\bwiek:? (\d{1,3})\b"]
SLOWNIE = ["jedno", "dwu", "trzy", "cztero", "pięcio", "sześcio", "siedmio", "ośmio", "dziewięcio", "dziesięcio",
           "jedenasto", "dwunasto", "trzynasto", "czternasto", "piętnasto", "szesnasto", "siedemnasto", "osiemnasto",
           "dziewiętnasto", "dwudziesto"]
SLOWNIE_RE = re.compile(r"\b(" + "|".join(SLOWNIE) + r")(?:letn|latk|latek)", re.I)


def age(text):
    for w in WIEK:
        m = re.search(w, text, re.I)
        if m and 0 <= int(m.group(1)) <= 105:
            return int(m.group(1))
    m = SLOWNIE_RE.search(text)
    if m:
        return SLOWNIE.index(m.group(1).lower()) + 1
    if re.search(r"\broczn", text, re.I):
        return 1
    return None


def vehicle(text):
    return "HULAJNOGA" if "hulajn" in text.lower() else "ROWER"


def decide(a, th=THRESHOLDS):
    """Surowe prawdopodobieństwa jednej notatki -> etykiety."""
    out = {"mech": max(a["mech"], key=a["mech"].get),
           "glowa": a["glowa"] >= th["glowa"], "hosp": a["hosp"] >= th["hosp"]}
    for q in ("kask", "alkohol"):
        p = a.get(q)
        if not p:                       # notatka nie zawiera słowa, pytania nie zadano
            out[q] = "BRAK_DANYCH"
            continue
        best = "TAK" if p["TAK"] >= p["NIE"] else "NIE"
        out[q] = best if p[best] >= th[q] else "BRAK_DANYCH"
    return out


def age_band(w):
    if w is None: return 5
    return 0 if w <= 15 else 1 if w <= 24 else 2 if w <= 44 else 3 if w <= 64 else 4


def time_band(h):
    return 0 if h >= 22 or h < 6 else 1 if h < 10 else 2 if h < 14 else 3 if h < 18 else 4


def weekend_night(d):
    dw, h = d.weekday(), d.hour
    return int((dw == 4 and h >= 22) or (dw == 5 and (h < 6 or h >= 22)) or (dw == 6 and h < 6))


def build(rows, reads, th=THRESHOLDS):
    cube, missing = collections.Counter(), 0
    for r in rows:
        if r["data_notatki"] != r["data_kontaktu"]:
            continue
        k = f"{r['id_przypadku']}|{r['data_notatki']}"
        if k not in reads:
            missing += 1
            continue
        d = decide(reads[k], th)
        t = datetime.datetime.strptime(r["data_kontaktu"], "%Y-%m-%d %H:%M")
        cube[(1 if vehicle(r["tresc_notatki"]) == "HULAJNOGA" else 0, age_band(age(r["tresc_notatki"])),
              time_band(t.hour), weekend_night(t), MECH.index(d["mech"]), TRI.index(d["kask"]),
              TRI.index(d["alkohol"]), int(d["glowa"]), int(d["hosp"]))] += 1
    return [list(k) + [n] for k, n in sorted(cube.items())], missing


def summary(cube):
    """Liczby z demo: te same definicje co sum()/sorQuery() w demo_v6/engine.js."""
    S = lambda f: sum(r[9] for r in cube if f(r))
    bikes = S(lambda r: r[0] == 0); sc = S(lambda r: r[0] == 1)
    kids = S(lambda r: r[1] == 0)
    hy = S(lambda r: r[1] == 0 and r[5] == 0); hn = S(lambda r: r[1] == 0 and r[5] == 1)
    pct = lambda a, b: round(100 * a / b, 1) if b else None
    return {
        "przypadki": S(lambda r: True), "rowery": bikes, "hulajnogi": sc,
        "hulajnogi w weekendowe noce": S(lambda r: r[0] == 1 and r[3] == 1),
        "rowery: upadki %": pct(S(lambda r: r[0] == 0 and r[4] == 0), bikes),
        "rowery: potrącenia/zderzenia %": pct(S(lambda r: r[0] == 0 and r[4] in (1, 2)), bikes),
        "dzieci do 15 lat": kids, "dzieci: w kasku": hy, "dzieci: bez kasku": hn,
        "dzieci: uraz głowy w kasku %": pct(S(lambda r: r[1] == 0 and r[5] == 0 and r[7]), hy),
        "dzieci: uraz głowy bez kasku %": pct(S(lambda r: r[1] == 0 and r[5] == 1 and r[7]), hn),
        "alkohol tak": S(lambda r: r[6] == 0), "uraz głowy": S(lambda r: r[7] == 1), "skierowanie": S(lambda r: r[8] == 1),
        "mechanizm nieustalony": S(lambda r: r[4] == 3),
        "kask tak/nie/brak": [S(lambda r, v=v: r[5] == v) for v in range(3)],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("csv"); ap.add_argument("reads"); ap.add_argument("out"); ap.add_argument("--old")
    a = ap.parse_args()
    rows = list(csv.DictReader(open(a.csv, encoding="utf-8-sig")))
    reads = {}
    for l in open(a.reads, encoding="utf-8"):
        if l.strip():
            r = json.loads(l); reads[r["k"]] = r["a"]
    cube, missing = build(rows, reads)
    if missing:
        raise SystemExit(f"brak odczytu dla {missing} notatek z pierwszego kontaktu — dokończ read_pcss.py")
    json.dump(cube, open(a.out, "w", encoding="utf-8"), separators=(",", ":"))
    new = summary(cube)
    old = None
    if a.old:
        o = json.load(open(a.old, encoding="utf-8")); old = summary(o["sor"] if isinstance(o, dict) else o)
    print(f"zapisano {a.out}: {len(cube)} wierszy")
    print(f"{'':34s}{'stare':>14s}{'nowe':>14s}" if old else "")
    for k, v in new.items():
        print(f"{k:34s}{str(old[k]) if old else '':>14s}{str(v):>14s}")


if __name__ == "__main__":
    main()
