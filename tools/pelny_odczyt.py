"""Odczyt WSZYSTKICH notatek lokalnym klasyfikatorem uczonym na 1500 odczytach Haiku.
Użycie: python3 -I pelny_odczyt.py <csv> <katalog_z_sklearn>
Wynik: out/odczyt_pelny.jsonl (jedna linia na notatkę) + trafność w 5-krotnej walidacji krzyżowej.
"""
import sys, csv, json, re, os, collections
sys.path.insert(0, sys.argv[2])
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import cross_val_predict, StratifiedKFold

H = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(open(sys.argv[1], encoding="utf-8-sig")))
klucz = lambda r: f"{r['id_przypadku']}|{r['data_notatki']}"
tekst = {klucz(r): r["tresc_notatki"] for r in rows}
haiku = {r["k"]: r for r in json.load(open(f"{H}/haiku/wszystko.json", encoding="utf-8"))}


def norm(t):
    return re.sub(r"\d+", "N", t.lower())


def klauzule(t, wz):
    out = []
    for s in re.split(r"(?<=[.!?])\s+", t):
        if re.search(wz, s, re.I):
            out.append(s)
    return norm(" | ".join(out)) or "pusto"


FOKUS = {
    "kask": r"kask",
    "alkohol": r"alkohol|trzeźw|nietrzeźw|promil|intoksyk|upoj",
    "przytomnosc": r"przytomno",
    "hosp": r"hospitaliz|oddzia|przyję|wypis|szpital|obserwacj",
    "naped": r"napęd|elektr|tradycyj|mięśni",
    "glowa": r"głow|twarz|czaszk|wstrząśn|czoł|potylic|skroni|żuchw|nos|warg|łuk brwiow|oczodoł|zęb",
    "obraz": r"rtg|tk |tk\.|tk,|tomograf|usg|rezonans|obrazow|radiolog|zdjęci",
}
POLA = ["typ", "pojazd", "naped", "rola", "mech", "kask", "alkohol", "glowa", "przytomnosc", "hosp", "okolica", "uraz", "obraz"]
POPRAW = {"uraz": {"INNE": "INNY"}}
RZADKIE = {"alkohol": ["TAK"], "hosp": ["True"], "rola": ["PIESZY", "PASAZER"], "typ": ["KONTROLA"], "przytomnosc": ["UTRATA"], "mech": ["ZDERZENIE", "POTRACENIE"]}

klucze_h = [k for k in haiku if k in tekst]
wszystkie = list(tekst)
skf = StratifiedKFold(5, shuffle=True, random_state=0)


def model():
    return make_pipeline(
        TfidfVectorizer(ngram_range=(1, 3), min_df=2, sublinear_tf=True),
        LogisticRegression(C=20, max_iter=2000, class_weight="balanced"),
    )


wynik = {k: {} for k in wszystkie}
print(f"notatek: {len(wszystkie)}, wzorcowych (Haiku): {len(klucze_h)}\n")
print("pole          wariant  trafność CV   (klasa: czułość/n)")
for p in POLA:
    y = [str(POPRAW.get(p, {}).get(haiku[k].get(p), haiku[k].get(p))) for k in klucze_h]
    licz = collections.Counter(y)
    # klasy rzadsze niż 5 nie nadają się do CV: zostają w uczeniu, ale stratyfikacja wymaga >=5
    ok = [i for i, v in enumerate(y) if licz[v] >= 5]
    warianty = {"pełny": lambda t: norm(t)}
    if p in FOKUS:
        warianty["fokus"] = lambda t, wz=FOKUS[p]: klauzule(t, wz)
    najl = None
    for nazwa, f in warianty.items():
        X = [f(tekst[k]) for k in klucze_h]
        Xo, yo = [X[i] for i in ok], [y[i] for i in ok]
        pr = cross_val_predict(model(), Xo, yo, cv=skf)
        acc = float(np.mean([a == b for a, b in zip(pr, yo)]))
        if najl is None or acc > najl[0]:
            najl = (acc, nazwa, f, pr, yo, X)
    acc, nazwa, f, pr, yo, X = najl
    cz = []
    for c in sorted(set(yo), key=lambda c: -licz[c]):
        n = sum(1 for v in yo if v == c)
        t = sum(1 for a, b in zip(pr, yo) if b == c and a == c)
        cz.append(f"{c}: {100*t/n:.0f}%/{n}")
    print(f"{p:13s} {nazwa:7s} {100*acc:5.1f}%   " + ", ".join(cz))
    m = model().fit(X, y)
    Xa = [f(tekst[k]) for k in wszystkie]
    proba = m.predict_proba(Xa)
    kl = m.classes_
    for k, pp in zip(wszystkie, proba):
        i = int(pp.argmax())
        wynik[k][p] = kl[i]
        wynik[k]["c_" + p] = round(float(pp[i]), 3)
        for rz in RZADKIE.get(p, []):
            if rz in kl:
                wynik[k][f"p_{p}_{rz}"] = round(float(pp[list(kl).index(rz)]), 3)

# wiek i płeć regułami, sprawdzone na odczytach Haiku
WIEK = [r"(\d{1,3})[- ]?letni", r"w wieku (\d{1,3})", r"lat (\d{1,3})\b", r"\b(\d{1,3}) lat\b", r"\b(\d{1,3})[- ]?latek", r"\b(\d{1,3})[- ]?latk", r"\bl\. ?(\d{1,3})\b", r"\b(\d{1,3}) ?l\.", r"\b(\d{1,3}) r\.ż"]


def wiek(t):
    for w in WIEK:
        m = re.search(w, t, re.I)
        if m and 0 <= int(m.group(1)) <= 105:
            return int(m.group(1))
    return None


def plec(t):
    l = t.lower()
    k = len(re.findall(r"pacjentk|kobiet|dziewczyn|letnia\b|rowerzystk|\bk,|pacjent k\b|płeć k|poszkodowana|kierująca", l))
    m = len(re.findall(r"mężczyzn|chłop|letni\b|pacjent m\b|\bm,|płeć m|poszkodowany|rowerzysta\b", l))
    if k > m:
        return "K"
    if m > k:
        return "M"
    return None


zw = sum(1 for k in klucze_h if wiek(tekst[k]) == haiku[k].get("wiek"))
zp = sum(1 for k in klucze_h if plec(tekst[k]) == haiku[k].get("plec"))
print(f"\nwiek (reguły) zgodny z Haiku: {zw}/{len(klucze_h)} = {100*zw/len(klucze_h):.1f}%")
print(f"płeć (reguły) zgodna z Haiku: {zp}/{len(klucze_h)} = {100*zp/len(klucze_h):.1f}%")
roz = [(k, wiek(tekst[k]), haiku[k].get("wiek")) for k in klucze_h if wiek(tekst[k]) != haiku[k].get("wiek")][:8]
print(" przykłady rozbieżności wieku (reguła, Haiku):", [(a, b) for _, a, b in roz])

with open(f"{H}/out/odczyt_pelny.jsonl", "w", encoding="utf-8") as fo:
    for r in rows:
        k = klucz(r)
        d = {"k": k, "id": r["id_przypadku"], "dk": r["data_kontaktu"], "dn": r["data_notatki"], "nar": r["narodowosc"],
             "wiek": wiek(r["tresc_notatki"]), "plec": plec(r["tresc_notatki"]), "zrodlo": "haiku" if k in haiku else "klasyfikator"}
        d.update(wynik[k])
        d["pojazd"] = "HULAJNOGA" if "hulajn" in r["tresc_notatki"].lower() else "ROWER"
        fo.write(json.dumps(d, ensure_ascii=False) + "\n")
print("\nzapisano out/odczyt_pelny.jsonl")
