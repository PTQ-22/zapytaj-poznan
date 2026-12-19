"""Łączy odczyty Haiku (runda 1 losowa + runda 2 trudne) z klasyfikatorem dla reszty i liczy całość.
Użycie: python3 -I scal.py <csv> <katalog_z_sklearn>
"""
import sys, csv, json, re, os, glob, collections
sys.path.insert(0, sys.argv[2])
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import cross_val_predict, StratifiedKFold

H = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(open(sys.argv[1], encoding="utf-8-sig")))
klucz = lambda r: f"{r['id_przypadku']}|{r['data_notatki']}"
W = {klucz(r): r for r in rows}
tekst = {k: r["tresc_notatki"] for k, r in W.items()}

r1 = {r["k"]: r for r in json.load(open(f"{H}/haiku/wszystko.json", encoding="utf-8"))}
r2, zle = {}, 0
for f in sorted(glob.glob(f"{H}/haiku/out2/czesc_*.jsonl")):
    for l in open(f, encoding="utf-8"):
        if l.strip():
            try:
                r = json.loads(l)
                assert r["k"] in tekst and r["k"] not in r1
                r2[r["k"]] = r
            except Exception:
                zle += 1
oczek2 = set(json.load(open(f"{H}/haiku/runda2_klucze.json"))) if False else None
print(f"runda 1 (losowa): {len(r1)}, runda 2 (trudne): {len(r2)}, błędne linie: {zle}")

POLA = ["typ", "naped", "rola", "mech", "kask", "alkohol", "glowa", "przytomnosc", "hosp", "okolica", "uraz", "obraz"]
DOZW = {
    "typ": {"PIERWSZY", "KONTROLA"}, "naped": {"ELEKTRYCZNY", "TRADYCYJNY", "NIEUSTALONY"},
    "rola": {"KIERUJACY", "PASAZER", "PIESZY", "NIEJASNA"}, "mech": {"UPADEK", "POTRACENIE", "ZDERZENIE", "NIEUSTALONY"},
    "kask": {"TAK", "NIE", "BRAK_DANYCH"}, "alkohol": {"TAK", "NIE", "BRAK_DANYCH"}, "glowa": {"True", "False"},
    "przytomnosc": {"UTRATA", "BEZ", "BRAK_DANYCH"}, "hosp": {"True", "False"},
    "okolica": {"GLOWA", "KONCZYNA_GORNA", "KONCZYNA_DOLNA", "TULOW", "WIELE", "NIEUSTALONA"},
    "uraz": {"OTARCIE", "RANA", "STLUCZENIE", "SKRECENIE", "ZLAMANIE", "WSTRZASNIENIE", "INNY"},
    "obraz": {"TK", "RTG", "INNE", "BRAK"},
}
DOM = {"typ": "PIERWSZY", "naped": "NIEUSTALONY", "rola": "NIEJASNA", "mech": "NIEUSTALONY", "kask": "BRAK_DANYCH",
       "alkohol": "BRAK_DANYCH", "glowa": "False", "przytomnosc": "BRAK_DANYCH", "hosp": "False", "okolica": "NIEUSTALONA",
       "uraz": "INNY", "obraz": "BRAK"}
poza = collections.Counter()


def et(r, p):
    v = str(r.get(p))
    v = {"INNE": "INNY"}.get(v, v) if p == "uraz" else v
    if v not in DOZW[p]:
        poza[p] += 1
        v = DOM[p]
    return v


def norm(t):
    return re.sub(r"\d+", "N", t.lower())


def klauzule(t, wz):
    out = [s for s in re.split(r"(?<=[.!?])\s+", t) if re.search(wz, s, re.I)]
    return norm(" | ".join(out)) or "pusto"


FOKUS = {
    "kask": r"kask",
    "alkohol": r"alkohol|trzeźw|nietrzeźw|promil|intoksyk|upoj|piw",
    "przytomnosc": r"przytomno",
    "hosp": r"hospitaliz|oddzia|przyję|wypis|szpital|obserwacj",
    "naped": r"napęd|elektr|tradycyj|mięśni",
    "obraz": r"rtg|tk |tk\.|tk,|tomograf|usg|rezonans|obrazow|radiolog|zdjęci",
}
cecha = lambda p, t: klauzule(t, FOKUS[p]) if p in FOKUS else norm(t)
model = lambda: make_pipeline(TfidfVectorizer(ngram_range=(1, 3), min_df=2, sublinear_tf=True),
                              LogisticRegression(C=20, max_iter=2000, class_weight="balanced"))

K1, K2 = list(r1), list(r2)
reszta = [k for k in tekst if k not in r1 and k not in r2]
print(f"notatek razem {len(tekst)}: Haiku {len(K1)+len(K2)}, klasyfikator {len(reszta)}\n")

# 1) Uczciwy test: uczymy na 4/5 rundy 1 + całej rundzie 2, sprawdzamy na 1/5 rundy 1 (losowej).
print("pole          trafność na losowej próbie (poza uczeniem)   czułość rzadkich klas")
skf = StratifiedKFold(5, shuffle=True, random_state=0)
oof = {}
pred_reszta = {}
for p in POLA:
    y1 = np.array([et(r1[k], p) for k in K1])
    y2 = [et(r2[k], p) for k in K2]
    X1 = [cecha(p, tekst[k]) for k in K1]
    X2 = [cecha(p, tekst[k]) for k in K2]
    licz = collections.Counter(y1)
    strat = np.array([v if licz[v] >= 5 else "_" for v in y1])
    pr = np.empty(len(K1), dtype=object)
    cf = np.zeros(len(K1))
    for tr, te in skf.split(X1, strat):
        m = model().fit([X1[i] for i in tr] + X2, list(y1[tr]) + y2)
        pp = m.predict_proba([X1[i] for i in te])
        pr[te] = m.classes_[pp.argmax(1)]
        cf[te] = pp.max(1)
    oof[p] = (pr, cf, y1)
    acc = float(np.mean(pr == y1))
    rz = []
    for c, n in licz.most_common():
        if n / len(y1) < 0.12 and n >= 5:
            rz.append(f"{c} {100*np.mean(pr[y1==c]==c):.0f}% (n={n})")
    print(f"{p:13s} {100*acc:5.1f}%   " + ", ".join(rz))
    m = model().fit(X1 + X2, list(y1) + y2)
    pp = m.predict_proba([cecha(p, tekst[k]) for k in reszta])
    pred_reszta[p] = (m.classes_[pp.argmax(1)], pp.max(1))

# trafność tam, gdzie klasyfikator jest pewny (tak jak w części, której Haiku nie czytało)
print("\nW części nieczytanej przez Haiku klasyfikator jest z konstrukcji pewny. Na losowej próbie, przy pewności >= 0.5 we wszystkich polach kluczowych:")
klu = ["mech", "rola", "alkohol", "hosp", "przytomnosc", "kask", "glowa"]
pewne = np.ones(len(K1), dtype=bool)
for p in klu:
    pewne &= oof[p][1] >= 0.5
print(f" notatek pewnych: {pewne.sum()}/{len(K1)}")
for p in POLA:
    pr, cf, y1 = oof[p]
    print(f"  {p:13s} {100*np.mean(pr[pewne]==y1[pewne]):5.1f}%")
for p, c in [("alkohol", "TAK"), ("hosp", "True"), ("rola", "PIESZY")]:
    pr, cf, y1 = oof[p]
    ile = int(np.sum((y1 == c) & pewne & (pr != c)))
    print(f"  przeoczone {p}={c} wśród pewnych: {ile} na {pewne.sum()} ({100*ile/pewne.sum():.2f}%)")
if poza:
    print(" wartości spoza słownika zamienione na domyślne:", dict(poza))

# 2) Zapis pełnego odczytu
WIEK = [r"(\d{1,3})[- ]?letni", r"w wieku (\d{1,3})", r"lat (\d{1,3})\b", r"\b(\d{1,3}) lat\b", r"\b(\d{1,3})[- ]?latek",
        r"\b(\d{1,3})[- ]?latk", r"\bl\. ?(\d{1,3})\b", r"\b(\d{1,3}) ?l\.", r"\b(\d{1,3}) r\.ż", r"\b[mk] ?(\d{1,3})\b", r"\b(\d{1,3}) ?[mk]\b"]


def wiek(t):
    for w in WIEK:
        m = re.search(w, t, re.I)
        if m and 0 <= int(m.group(1)) <= 105:
            return int(m.group(1))
    return None


zw = [(wiek(tekst[k]), r.get("wiek")) for k, r in list(r1.items()) + list(r2.items())]
print(f"\nwiek regułą zgodny z Haiku: {100*np.mean([a==b for a,b in zw]):.1f}% (n={len(zw)}); reguła nie znalazła wieku w {sum(1 for a,b in zw if a is None and b is not None)}")

out = {}
for k, r in list(r1.items()) + list(r2.items()):
    d = {p: et(r, p) for p in POLA}
    d.update(wiek=r.get("wiek") if isinstance(r.get("wiek"), (int, float)) else wiek(tekst[k]), plec=r.get("plec"),
             przyczyna=r.get("przyczyna"), uwaga=r.get("uwaga"), zrodlo="haiku")
    out[k] = d
for i, k in enumerate(reszta):
    d = {p: str(pred_reszta[p][0][i]) for p in POLA}
    d.update(wiek=wiek(tekst[k]), plec=None, przyczyna=None, uwaga=None, zrodlo="klasyfikator",
             pewnosc=round(float(min(pred_reszta[p][1][i] for p in klu)), 3))
    out[k] = d
with open(f"{H}/out/odczyt_pelny.jsonl", "w", encoding="utf-8") as fo:
    for r in rows:
        k = klucz(r)
        d = {"k": k, "id": r["id_przypadku"], "dk": r["data_kontaktu"], "dn": r["data_notatki"], "nar": r["narodowosc"],
             "pojazd": "HULAJNOGA" if "hulajn" in r["tresc_notatki"].lower() else "ROWER"}
        d.update(out[k])
        d["glowa"] = d["glowa"] == "True"
        d["hosp"] = d["hosp"] == "True"
        fo.write(json.dumps(d, ensure_ascii=False) + "\n")
print(f"zapisano out/odczyt_pelny.jsonl ({len(rows)} notatek)")
