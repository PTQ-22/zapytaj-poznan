"""Buduje app/data/profiles.json: 2 500 syntetycznych mieszkańców Poznania (15+) na podstawie GUS BDL.

Uruchomienie:  python3 app/population/build.py
- Dane GUS: gus.py (pobiera raz, potem czyta z raw/).
- Położenia i osiedla: demo_v6/data.json (`mieszkancy`, `osiedla`); kolejność i położenia zachowane.
- Losowanie z ustalonym ziarnem (SEED), wynik jest powtarzalny.
- Na końcu drukuje porównanie z GUS i wpisuje je do ZRODLA.md (między znacznikami).
Tylko biblioteka standardowa Pythona 3.
"""
import json, math, os, random, sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gus

ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DEMO = os.path.join(ROOT, "demo_v6", "data.json")
OUT = os.path.join(ROOT, "app", "data", "profiles.json")
DOC = os.path.join(HERE, "ZRODLA.md")
SEED = 20261219
rng = random.Random(SEED)

T = gus.load_all()
Y_POP, POP = gus.table(T, "ludnosc_wiek_plec")            # najnowszy rok (2025)
_, POP21 = gus.table(T, "ludnosc_wiek_plec", 2021)          # rok spisu, mianownik dla tabel NSP
_, EDU_AGE = gus.table(T, "wyksztalcenie_wiek")
_, EDU_SEX = gus.table(T, "wyksztalcenie_plec")
_, ACT = gus.table(T, "aktywnosc_ekonomiczna")
_, EMP = gus.table(T, "pracujacy_wiek_plec")
_, SRC = gus.table(T, "zrodlo_utrzymania")
Y_UN, UN = gus.table(T, "bezrobotni_wiek_plec")
_, UNR = gus.table(T, "stopa_bezrobocia")
_, HS = gus.table(T, "gospodarstwa_wielkosc")
_, FC = gus.table(T, "rodziny_dzieci")
_, FT = gus.table(T, "rodziny_typ")
Y_CAR, CARS = gus.table(T, "samochody")
GROUPS = [g for g in gus.AGE18 if g not in ("0-4", "5-9", "10-14")]   # 15-19 ... 85+


def glo(g):
    return (85, 99) if g == "85+" else tuple(map(int, g.split("-")))


# ============================================================ 1. położenia i osiedla
demo = json.load(open(DEMO, encoding="utf-8"))
PTS = demo["mieszkancy"]
OS = demo["osiedla"]
N = len(PTS)


def in_ring(x, y, ring):
    c, j = False, len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i]; xj, yj = ring[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            c = not c
        j = i
    return c


def edge_dist(x, y, ring):
    kx, ky = 67.9, 111.2   # km na stopień w Poznaniu
    best = 1e9
    for i in range(len(ring) - 1 if ring[0] == ring[-1] else len(ring)):
        (ax, ay), (bx, by) = ring[i], ring[(i + 1) % len(ring)]
        ax, ay, bx, by, px, py = ax * kx, ay * ky, bx * kx, by * ky, x * kx, y * ky
        dx, dy = bx - ax, by - ay
        L = dx * dx + dy * dy
        t = 0 if L == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
        best = min(best, math.hypot(px - ax - t * dx, py - ay - t * dy))
    return best


def osiedle_of(x, y):
    hits = [o for o in OS if any(in_ring(x, y, r) for r in o["r"])]
    if len(hits) == 1:
        return hits[0]["n"], "w"
    if hits:   # granice uproszczone nachodzą na siebie: bierzemy osiedle, w które punkt wchodzi najgłębiej
        return max(hits, key=lambda o: min(edge_dist(x, y, r) for r in o["r"]))["n"], "wiele"
    return min(OS, key=lambda o: min(edge_dist(x, y, r) for r in o["r"]))["n"], "poza"


PLACE = [osiedle_of(x, y) for x, y in PTS[:N]]
place_stats = Counter(k for _, k in PLACE)

# ============================================================ 2. wiek i płeć (GUS, najnowszy rok), kwoty
cells = [(s, g) for s in "MK" for g in GROUPS]
tot15 = sum(POP[s][g] for s, g in cells)
exact = {c: N * POP[c[0]][c[1]] / tot15 for c in cells}
alloc = {c: int(exact[c]) for c in cells}
for c in sorted(cells, key=lambda c: exact[c] - alloc[c], reverse=True)[:N - sum(alloc.values())]:
    alloc[c] += 1          # metoda największych reszt: liczby osób w komórkach wiek×płeć dokładnie jak w GUS
bag = [c for c in cells for _ in range(alloc[c])]
rng.shuffle(bag)           # przypisanie do położeń losowe: GUS nie daje struktury wieku osiedli
AGE85 = [0.8 ** k for k in range(15)]   # ZAŁOŻENIE: wiek 85-99 malejąco (co rok o 20% mniej osób)

P = []
for i, (s, g) in enumerate(bag):
    lo, hi = glo(g)
    age = 85 + rng.choices(range(15), weights=AGE85)[0] if g == "85+" else rng.randint(lo, hi)
    x, y = PTS[i][0], PTS[i][1]
    P.append({"id": i, "lon": x, "lat": y, "osiedle": PLACE[i][0], "wiek": age, "plec": s})

# ============================================================ 3. wykształcenie (NSP 2021 wg wieku, przechylone wg płci)
EDU = ["wyższe", "średnie", "zawodowe", "podstawowe"]


def edu_dist(d):
    v = [d["higher"], d["secondary_postsec_total"], d["basic_vocational"], d["lower_secondary_or_primary"] + d["below_primary_or_none"]]
    return [x / sum(v) for x in v]   # 'nieustalony' pomijamy


def odds(p):
    return p / (1 - p)


# ZAŁOŻENIE (jak w projekcie krakowskim): płeć zmienia tylko szansę wykształcenia wyższego, tak samo w każdym wieku
def _or(k):
    d = EDU_SEX[k]; t = EDU_SEX["total"]
    return odds(d["higher"] / (d["total"] - d["unknown"])) / odds(t["higher"] / (t["total"] - t["unknown"]))


OR_SEX = {"M": _or("M"), "K": _or("K")}


def edu_band(a):
    if a >= 65:
        return "65+"
    lo = 20 + (a - 20) // 5 * 5
    return f"{lo}-{lo + 4}"


for p in P:
    a = p["wiek"]
    if a <= 18:
        p["wyksztalcenie"] = "podstawowe"   # ZAŁOŻENIE: uczniowie 15-18 mają ukończoną szkołę podstawową
        continue
    if a == 19:   # ZAŁOŻENIE: 19-latkowie jak 20-24 bez wyższego (grupa NSP '19 i mniej' to głównie 13-18-latkowie)
        d = edu_dist(EDU_AGE["20-24"]); d = [0] + [x / (1 - d[0]) for x in d[1:]]
    else:
        d = edu_dist(EDU_AGE[edu_band(a)])
    h = d[0]
    if h > 0:
        o = odds(h) * OR_SEX[p["plec"]]; h2 = o / (1 + o)
        d = [h2] + [x * (1 - h2) / (1 - h) for x in d[1:]]
    p["wyksztalcenie"] = rng.choices(EDU, weights=d)[0]

# ============================================================ 4. praca (NSP 2021 pracujący wg wieku×płci)
EMP_BANDS = [("15-24", 15, 24), ("25-34", 25, 34), ("35-44", 35, 44), ("45-54", 45, 54), ("55-64", 55, 64), ("65+", 65, 120)]


def band_pop(Pp, s, lo, hi):
    return sum(Pp[s][g] for g in GROUPS if glo(g)[0] >= lo and (glo(g)[1] <= hi or hi >= 120))


raw_rate = {(b, s): EMP[s][b] / band_pop(POP21, s, lo, hi) for b, lo, hi in EMP_BANDS for s in "MK"}
# ZAŁOŻENIE: osoby o nieustalonym statusie (NSP) pracują tak często jak reszta -> skalujemy do wskaźnika zatrudnienia NSP
target_rate = ACT["total"]["employed"] / (ACT["total"]["population_15plus"] - ACT["total"]["status_unknown"])
pop15_21 = sum(band_pop(POP21, s, 15, 120) for s in "MK")
k_emp = target_rate / (sum(EMP[s]["total"] for s in "MK") / pop15_21)
EMP_RATE = {k: min(0.97, v * k_emp) for k, v in raw_rate.items()}
EDU_W = {"wyższe": 1.3, "średnie": 1.0, "zawodowe": 0.9, "podstawowe": 0.6}   # ZAŁOŻENIE: wykształceni częściej pracują


def age_w65(a):
    return 3.0 if a < 70 else 1.0 if a < 75 else 0.2   # ZAŁOŻENIE: wśród 65+ pracują głównie 65-69-latkowie


def pick(cands, k, w):
    """Losowanie k osób bez zwracania z wagami (powtarzalne)."""
    cands = list(cands)
    keys = sorted(cands, key=lambda c: -(rng.random() ** (1.0 / w(c))))   # Efraimidis-Spirakis
    return keys[:k]


for p in P:
    p["_emp"] = False
for b, lo, hi in EMP_BANDS:
    for s in "MK":
        cell = [p for p in P if p["plec"] == s and lo <= p["wiek"] <= hi]
        k = round(EMP_RATE[(b, s)] * len(cell))
        elig = [p for p in cell if p["wiek"] >= 19]     # 15-18: uczniowie (cała kwota pasma idzie na 19-24)
        for p in pick(elig, k, lambda p: EDU_W[p["wyksztalcenie"]] * (age_w65(p["wiek"]) if b == "65+" else 1)):
            p["_emp"] = True

# ============================================================ 5. status
for p in P:
    a = p["wiek"]
    if a <= 18:
        p["status"] = "uczeń"
    elif p["wyksztalcenie"] in ("średnie", "wyższe") and rng.random() < (
            (0.5 if p["_emp"] else 0.9) if a <= 24 else (0.1 if p["_emp"] else 0.2) if a <= 26 else 0):
        # ZAŁOŻENIE: studiuje 90% niepracujących i 50% pracujących 19-24 oraz 20% / 10% w wieku 25-26.
        # Pracujący student dostaje status „student” (NSP liczy go wśród pracujących).
        p["status"] = "student"
    elif p["_emp"]:
        p["status"] = "pracuje"
    else:
        p["status"] = None

RET = {"K": 60, "M": 65}
# bezrobotni: tyle, ilu zarejestrowanych w urzędzie pracy wg wieku×płci (najnowszy rok), w proporcji do ludności
UN_BANDS = [("<=24", 15, 24), ("25-34", 25, 34), ("35-44", 35, 44), ("45-54", 45, 54), ("55+", 55, 64)]
for b, lo, hi in UN_BANDS:
    for s in "MK":
        hi2 = min(hi, RET[s] - 1)
        rate = UN[b][s] / band_pop(POP, s, lo, hi2)   # 55+: tylko do wieku emerytalnego
        cell = [p for p in P if p["plec"] == s and lo <= p["wiek"] <= hi2]
        exp_k = rate * len(cell)
        k = int(exp_k) + (1 if rng.random() < exp_k - int(exp_k) else 0)
        for p in pick([p for p in cell if p["status"] is None], k, lambda p: 1.0):
            p["status"] = "bezrobotny"

# emeryci i renciści: NSP 2021 główne źródło utrzymania = emerytura lub renta, przeniesione na 2025 proporcjonalnie
# do liczby osób w wieku emerytalnym (K 60+, M 65+)
pens21 = SRC["total"]["old_age_pension"] + SRC["total"]["disability_pension"]
ret21 = band_pop(POP21, "K", 60, 120) + band_pop(POP21, "M", 65, 120)
ret25 = band_pop(POP, "K", 60, 120) + band_pop(POP, "M", 65, 120)
PENS_TARGET = round(N * pens21 * ret25 / ret21 / tot15)
for p in P:
    if p["status"] is None and p["wiek"] >= RET[p["plec"]]:
        p["status"] = "emeryt"
need = PENS_TARGET - sum(p["status"] == "emeryt" for p in P)
early = [p for p in P if p["status"] is None and p["wiek"] >= 40]
# ZAŁOŻENIE: brakujący emeryci/renciści to niepracujący 40+ przed wiekiem emerytalnym, częściej starsi (wcześniejsze emerytury, renty)
for p in pick(early, max(0, need), lambda p: (p["wiek"] - 38) ** 2):
    p["status"] = "emeryt"
for p in P:
    if p["status"] is None:
        p["status"] = "inne"

# ============================================================ 6. gospodarstwo domowe (NSP 2021, rozkład na osoby 15+)
HH = ["sam", "para", "z dziećmi", "z rodzicami", "inne"]
kids0_14 = sum(POP21[s][g] for s in "MK" for g in ("0-4", "5-9", "10-14"))
single_par = FT["single_mothers"] + FT["single_fathers"]
couples_wc = FC["with_children"] - single_par
P15_hh = HS["persons_in_households"] - kids0_14      # ZAŁOŻENIE: wszystkie dzieci 0-14 mieszkają w gospodarstwach domowych
HH_PERSONS = {"sam": HS["1p"], "para": 2 * FC["no_children"], "z dziećmi": 2 * couples_wc + single_par,
              "z rodzicami": FC["children_total"] - kids0_14}   # ZAŁOŻENIE: wszystkie dzieci 0-14 żyją w rodzinach
HH_PERSONS["inne"] = P15_hh - sum(HH_PERSONS.values())
HH_SHARE = {k: v / P15_hh for k, v in HH_PERSONS.items()}
for p in P:
    if p["wiek"] <= 18:
        p["gospodarstwo"] = "z rodzicami"   # ZAŁOŻENIE: uczniowie mieszkają z rodzicami


def hh_w(p):   # ZAŁOŻENIE: względne skłonności wg wieku (jak w Krakowie), potem dopasowane do sum z NSP
    a, s = p["wiek"], p["plec"]
    return [0.1 if a < 25 else 0.45 if a < 45 else 0.35 if a < 65 else 0.6 if a < 75 else 0.9,
            0.1 if a < 25 else 0.5 if a < 35 else 0.35 if a < 60 else 0.6 if a < 80 else 0.35,
            0.02 if a < 25 else 0.6 if a < 50 else 0.25 if a < 60 else 0.05,
            1.2 if a < 25 else 0.35 if a < 30 else 0.1 if a < 40 else 0.03 if a < 50 else 0.01 if a < 60 else 0.0,
            0.5 if a < 30 else 0.1 if a < 40 else 0.08 if a < 70 else 0.15]


adults = [p for p in P if p["wiek"] >= 19]
target = {k: HH_SHARE[k] * N for k in HH}
target["z rodzicami"] -= sum(p["wiek"] <= 18 for p in P)
W = [hh_w(p) for p in adults]
for _ in range(100):   # dopasowanie (raking) sum kolumn do celów z NSP
    W = [[x / sum(w) for x in w] for w in W]
    col = [sum(w[j] for w in W) for j in range(5)]
    W = [[w[j] * max(target[HH[j]], 0) / col[j] for j in range(5)] for w in W]
W = [[x / sum(w) for x in w] for w in W]
for p, w in zip(adults, W):
    p["gospodarstwo"] = rng.choices(HH, weights=w)[0]
# poprawka szumu losowania: przenosimy osoby z kategorii z nadmiarem do kategorii z niedoborem
# (wybierając te, dla których kategoria docelowa jest najbardziej prawdopodobna), aż liczby zgodzą się z NSP co do osoby
quota = {k: round(max(target[k], 0)) for k in HH}
quota[max(HH, key=lambda k: quota[k])] += len(adults) - sum(quota.values())
for _ in range(len(adults)):
    cnt = Counter(p["gospodarstwo"] for p in adults)
    over = [k for k in HH if cnt[k] > quota[k]]; under = [k for k in HH if cnt[k] < quota[k]]
    if not over or not under:
        break
    best = max(((p, w, u) for p, w in zip(adults, W) if p["gospodarstwo"] in over for u in under),
               key=lambda t: t[1][HH.index(t[2])] / t[1][HH.index(t[0]["gospodarstwo"])] * (0.5 + rng.random()))
    best[0]["gospodarstwo"] = best[2]
for p in P:
    p["dzieci"] = p["gospodarstwo"] == "z dziećmi"

# szczegóły do opisu (z danych NSP o rodzinach): samotny rodzic, małżeństwo czy związek, liczba dzieci
P_SINGLE = {"K": FT["single_mothers"] / (FT["single_mothers"] + couples_wc), "M": FT["single_fathers"] / (FT["single_fathers"] + couples_wc)}
P_MARRIED_NOKIDS = FT["married_no_children"] / (FT["married_no_children"] + FT["cohabiting_no_children"])
P_MARRIED_KIDS = FT["married_with_children"] / (FT["married_with_children"] + FT["cohabiting_with_children"])
KIDS_W = [FC["1_child"], FC["2_children"], FC["3_children"] + FC["4plus_children"]]
for p in P:
    g = p["gospodarstwo"]
    p["_single"] = g == "z dziećmi" and rng.random() < P_SINGLE[p["plec"]]
    p["_married"] = (g == "para" and rng.random() < P_MARRIED_NOKIDS) or (g == "z dziećmi" and not p["_single"] and rng.random() < P_MARRIED_KIDS)
    p["_kids"] = rng.choices([1, 2, 3], weights=KIDS_W)[0] if g == "z dziećmi" else 0

# ============================================================ 7. samochód i sposób poruszania się (ZAŁOŻENIA)
CAR_TARGET = 0.55   # ZAŁOŻENIE: 55% dorosłych (18+) ma na co dzień do dyspozycji samochód


def car_base(p):
    a = p["wiek"]
    if a < 18:
        return 0.0
    b = 0.12 if a < 20 else 0.30 if a < 25 else 0.50 if a < 30 else 0.68 if a < 65 else 0.55 if a < 75 else 0.33 if a < 85 else 0.12
    b *= {"student": 0.5, "bezrobotny": 0.6}.get(p["status"], 1.0)
    b *= {"z dziećmi": 1.2, "sam": 0.85}.get(p["gospodarstwo"], 1.0)
    b *= {"wyższe": 1.1, "podstawowe": 0.7}.get(p["wyksztalcenie"], 1.0)
    b *= (0.7 if a >= 65 else 0.9) if p["plec"] == "K" else 1.1
    return b


ad = [p for p in P if p["wiek"] >= 18]
lo_k, hi_k = 0.2, 5.0
for _ in range(60):
    k = (lo_k + hi_k) / 2
    m = sum(min(0.95, car_base(p) * k) for p in ad) / len(ad)
    lo_k, hi_k = (k, hi_k) if m < CAR_TARGET else (lo_k, k)
for p in P:
    p["auto"] = rng.random() < min(0.95, car_base(p) * k)

MODES = ["auto", "komunikacja", "rower", "hulajnoga", "pieszo"]


def mode_w(p):   # ZAŁOŻENIE: główny sposób poruszania się po mieście, wagi wg wieku i posiadania auta
    a = p["wiek"]
    if p["auto"]:
        return [0.78, 0.12, 0.07, 0.01 if a < 30 else 0.0, 0.03 if a < 65 else 0.05]
    if a < 19:  return [0, 0.62, 0.14, 0.05, 0.19]
    if a < 30:  return [0, 0.63, 0.16, 0.05, 0.16]
    if a < 45:  return [0, 0.63, 0.17, 0.02, 0.18]
    if a < 65:  return [0, 0.68, 0.12, 0.005, 0.195]
    if a < 75:  return [0, 0.70, 0.06, 0.0, 0.24]
    return [0, 0.65, 0.02, 0.0, 0.33]


for p in P:
    p["transport"] = rng.choices(MODES, weights=mode_w(p))[0]

# ============================================================ 8. opis po polsku
LOC = {
    "Wilda": "na Wildzie", "Ogrody": "na Ogrodach", "Rataje": "na Ratajach", "Sołacz": "na Sołaczu",
    "Stare Miasto": "na Starym Mieście", "Stare Winogrady": "na Starych Winogradach", "Stary Grunwald": "na Starym Grunwaldzie",
    "Strzeszyn": "na Strzeszynie", "Św. Łazarz": "na Łazarzu", "Świerczewo": "na Świerczewie", "Umultowo": "na Umultowie",
    "Piątkowo": "na Piątkowie", "Podolany": "na Podolanach", "Główna": "na Głównej", "Jeżyce": "na Jeżycach",
    "Naramowice": "na Naramowicach", "Kwiatowe": "na osiedlu Kwiatowym", "Ławica": "na Ławicy", "Żegrze": "na Żegrzu",
    "Głuszyna": "na Głuszynie", "Winiary": "na Winiarach", "Wola": "na Woli", "Zielony Dębiec": "na Zielonym Dębcu",
    "Górczyn": "na Górczynie", "Chartowo": "na Chartowie", "Junikowo": "na Junikowie", "Kiekrz": "w Kiekrzu",
}


def loc(n):
    return LOC.get(n, f"na osiedlu {n}")   # nazwy wieloczłonowe zostają w mianowniku po słowie „osiedle”


def lat_word(a):
    return "lata" if a % 10 in (2, 3, 4) and a % 100 not in (12, 13, 14) else "lat"


EDU_INSTR = {"wyższe": "wyższym", "średnie": "średnim", "zawodowe": "zasadniczym zawodowym", "podstawowe": "podstawowym"}


def household_phrase(p):
    K = p["plec"] == "K"; g = p["gospodarstwo"]; a = p["wiek"]
    if g == "sam":
        return "mieszka sama" if K else "mieszka sam"
    if g == "para":
        if p["_married"]:
            return "mieszka z mężem" if K else "mieszka z żoną"
        return "mieszka z partnerem" if K else "mieszka z partnerką"
    if g == "z dziećmi":
        old = a >= 62
        kids = ("z dorosłym dzieckiem" if p["_kids"] == 1 else "z dorosłymi dziećmi") if old else ("z dzieckiem" if p["_kids"] == 1 else "z dziećmi")
        if p["_single"]:
            return f"mieszka {'sama' if K else 'sam'} {kids}"
        who = ("z mężem" if K else "z żoną") if p["_married"] else ("z partnerem" if K else "z partnerką")
        return f"mieszka {who} i {kids.split(' ', 1)[1]}"
    if g == "z rodzicami":
        return "mieszka z rodzicami"
    # inne
    if a < 35:
        return "wynajmuje mieszkanie ze współlokatorami"
    return "mieszka z dalszą rodziną"


def describe(p):
    K = p["plec"] == "K"; a = p["wiek"]; st = p["status"]; e = EDU_INSTR[p["wyksztalcenie"]]
    head = f"{'Kobieta' if K else 'Mężczyzna'}, {a} {lat_word(a)}"
    hh = household_phrase(p) + " " + loc(p["osiedle"])
    if st == "uczeń":
        s1 = f"{head}, {'uczennica' if K else 'uczeń'}, {hh}."
    elif st == "student":
        s1 = f"{head}, {'studentka' if K else 'student'}, {hh}."
    elif st == "emeryt":
        s1 = f"{head}, {'emerytka' if K else 'emeryt'} z wykształceniem {e}, {hh}."
    elif st == "bezrobotny":
        s1 = f"{head}, {'bezrobotna' if K else 'bezrobotny'} z wykształceniem {e}, {hh}."
    elif st == "pracuje":
        s1 = f"{head}, z wykształceniem {e}, pracuje i {hh}."
    else:
        s1 = f"{head}, z wykształceniem {e}, nie pracuje zawodowo i {hh}."
    mode = {"komunikacja": "jeździ komunikacją miejską", "rower": "jeździ rowerem", "hulajnoga": "jeździ hulajnogą elektryczną",
            "pieszo": "porusza się pieszo", "auto": "jeździ samochodem"}[p["transport"]]
    if a < 18:
        s2 = f"Na co dzień {mode}."
    elif p["auto"]:
        s2 = "Ma samochód i na co dzień nim jeździ." if p["transport"] == "auto" else f"Ma samochód, ale na co dzień {mode}."
    else:
        s2 = f"Nie ma samochodu, na co dzień {mode}."
    return s1 + " " + s2


KEYS = ["id", "lon", "lat", "osiedle", "wiek", "plec", "status", "wyksztalcenie", "gospodarstwo", "dzieci", "auto", "transport", "opis"]
for p in P:
    p["opis"] = describe(p)
profiles = [{k: p[k] for k in KEYS} for p in P]
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(profiles, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

# ============================================================ 9. porównanie z GUS
def pct(x):
    return f"{100 * x:.1f}".replace(".", ",")


def row(label, model, ref, src):
    return f"| {label} | {pct(model)} | {pct(ref)} | {pct(model - ref) if model >= ref else '−' + pct(ref - model)} | {src} |"


L = ["| cecha | profile % | GUS % | różnica pkt proc. | źródło GUS |", "|---|---|---|---|---|"]
share = lambda f: sum(1 for p in P if f(p)) / N
for s, nm in (("K", "kobiety"), ("M", "mężczyźni")):
    L.append(row(f"płeć: {nm}", share(lambda p: p["plec"] == s), sum(POP[s][g] for g in GROUPS) / tot15, f"P2137, {Y_POP}, 15+"))
AGE_T = [("15-19", 15, 19), ("20-29", 20, 29), ("30-39", 30, 39), ("40-49", 40, 49), ("50-59", 50, 59), ("60-69", 60, 69), ("70-79", 70, 79), ("80+", 80, 120)]
for nm, lo, hi in AGE_T:
    ref = sum(band_pop(POP, s, lo, hi) for s in "MK") / tot15
    L.append(row(f"wiek {nm}", share(lambda p: lo <= p["wiek"] <= hi), ref, f"P2137, {Y_POP}"))
worst = max(abs(alloc[c] / N - POP[c[0]][c[1]] / tot15) for c in cells)
L.append(f"| *największa różnica w 36 komórkach wiek 5-letni × płeć* | | | {pct(worst)} | P2137, {Y_POP} |")
e = EDU_SEX["total"]; known = e["total"] - e["unknown"]
EREF = {"wyższe": e["higher"], "średnie": e["secondary_postsec_total"], "zawodowe": e["basic_vocational"],
        "podstawowe": e["lower_secondary"] + e["primary"] + e["below_primary_or_none"]}
for k in EDU:
    L.append(row(f"wykształcenie: {k}", share(lambda p: p["wyksztalcenie"] == k), EREF[k] / known, "P4318, NSP 2021, 13+ (bez nieustalonych)"))
L.append(row("pracujący 15+ (status „pracuje” + pracujący studenci)", share(lambda p: p["_emp"]), target_rate, "P4305, NSP 2021 (bez nieustalonych)"))
L.append(f"| status: pracuje | {pct(share(lambda p: p['status'] == 'pracuje'))} | — | — | bez pracujących studentów |")
L.append(row("bezrobotny", share(lambda p: p["status"] == "bezrobotny"), UN["total"]["total"] / tot15, f"P1946, {Y_UN}, zarejestrowani / ludność 15+"))
L.append(row("emeryt lub rencista", share(lambda p: p["status"] == "emeryt"), PENS_TARGET / N,
             "P4488, NSP 2021, przeniesione na 2025 wg liczby osób w wieku emerytalnym"))
for k in ("uczeń", "student", "inne"):
    L.append(f"| status: {k} | {pct(share(lambda p: p['status'] == k))} | — | — | brak bezpośredniego odpowiednika |")
for k in HH:
    L.append(row(f"gospodarstwo: {k}", share(lambda p: p["gospodarstwo"] == k), HH_SHARE[k], "P4287, P4227, P4226, NSP 2021 (osoby 15+)"))
L.append(f"| ma samochód (18+) | {pct(sum(p['auto'] for p in ad) / len(ad))} | — | — | założenie 55%; GUS P2420 {Y_CAR}: {str(CARS['cars_per_1000']).replace('.', ',')} aut/1000 mieszk. (z firmowymi) |")
for k in MODES:
    L.append(f"| transport: {k} | {pct(share(lambda p: p['transport'] == k))} | — | — | założenie |")
table_md = "\n".join(L)
print(table_md)
print(f"\nosiedla: punkt w 1 wielokącie {place_stats['w']}, w kilku (wzięte najgłębsze) {place_stats['wiele']}, poza wszystkimi (najbliższe) {place_stats['poza']}")
print(f"cel emerytów {PENS_TARGET}, współczynnik zatrudnienia k={k_emp:.3f}, zapisano {OUT} ({len(profiles)} rekordów)")

if os.path.exists(DOC):
    d = open(DOC, encoding="utf-8").read()
    a, b = "<!-- TABELA:START -->", "<!-- TABELA:KONIEC -->"
    if a in d and b in d:
        d = d[:d.index(a) + len(a)] + "\n" + table_md + "\n" + d[d.index(b):]
        open(DOC, "w", encoding="utf-8").write(d)
