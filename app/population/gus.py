"""Pobieranie danych z GUS BDL (Bank Danych Lokalnych) dla Poznania, z pamięcią w raw/.

Każda tabela to jedno (czasem dwa) zapytanie /data/by-unit/{jednostka} ze wszystkimi latami.
Surowa odpowiedź API trafia do raw/<nazwa>.json; jeśli plik istnieje, API nie jest pytane.
Opisy zmiennych (do sprawdzenia, czy identyfikatory znaczą to, co myślimy) trafiają do raw/meta_<temat>.json.
Klucz: GUS_API_KEY w ../../.env (nagłówek X-ClientId). Odstęp między zapytaniami >= 1,2 s.
Tylko biblioteka standardowa.
"""
import json, os, time, urllib.parse, urllib.request

BASE = "https://bdl.stat.gov.pl/api/v1"
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "raw")
ENV = os.path.join(HERE, "..", "..", ".env")

# Jednostki (znalezione przez /units/search?name=Poznań)
UNITS = {"gmina": "023016264011",    # Poznań (gmina miejska, poziom 6)
         "powiat": "023016264000"}   # Powiat m. Poznań (poziom 5) - to samo terytorium


def seq(start, labels, step=1):
    return {l: start + i * step for i, l in enumerate(labels)}


AGE18 = ['0-4', '5-9', '10-14', '15-19', '20-24', '25-29', '30-34', '35-39', '40-44', '45-49', '50-54',
         '55-59', '60-64', '65-69', '70-74', '75-79', '80-84', '85+']
SEX = ["total", "M", "K"]
EDU10 = ["total", "higher", "secondary_postsec_total", "secondary_general", "secondary_vocational",
         "basic_vocational", "lower_secondary", "primary", "below_primary_or_none", "unknown"]
EDU9 = ["total", "higher", "secondary_postsec_total", "secondary_general", "secondary_vocational",
        "basic_vocational", "lower_secondary_or_primary", "below_primary_or_none", "unknown"]
AGE12 = ["total", "<=19", "20-24", "25-29", "30-34", "35-39", "40-44", "45-49", "50-54", "55-59", "60-64", "65+"]
LAB9 = ["population_15plus", "active", "employed", "unemployed", "inactive", "status_unknown",
        "activity_rate_pct", "employment_rate_pct", "unemployment_rate_pct"]

# (nazwa, jednostka, temat BDL, identyfikatory zmiennych, opis po polsku)
# Identyfikatory zmiennych są ogólnopolskie (wzięte z projektu krakowskiego); sprawdzamy je w meta_*.json.
TABLES = [
    ("ludnosc_wiek_plec", "gmina", "P2137",
     {"M": dict(zip(AGE18, [72301, 72302, 72303, 72304, 47711, 47736, 47724, 47712, 47725, 47728, 47706, 47715, 47721, 72243, 76018, 76019, 76020, 76021])),
      "K": dict(zip(AGE18, [72296, 72297, 72298, 72299, 47738, 47696, 47695, 47716, 47698, 47727, 47723, 47702, 47693, 72241, 76014, 76015, 76016, 76017])),
      "total": 72305},
     "Ludność wg grup wieku i płci (stan 31 XII)"),
    ("wyksztalcenie_plec", "gmina", "P4318", {s: seq(1719968 + 10 * i, EDU10) for i, s in enumerate(SEX)},
     "NSP 2021: ludność rezydująca 13+ wg poziomu wykształcenia i płci"),
    ("wyksztalcenie_wiek", "powiat", "P4320", {a: seq(1701450 + 9 * i, EDU9) for i, a in enumerate(AGE12)},
     "NSP 2021: ludność rezydująca 13+ wg poziomu wykształcenia i wieku ('<=19' = 13-19 lat)"),
    ("aktywnosc_ekonomiczna", "gmina", "P4305", {s: seq(1655473 + 9 * i, LAB9) for i, s in enumerate(SEX)},
     "NSP 2021: ludność rezydująca 15+ wg statusu na rynku pracy i płci"),
    ("pracujacy_wiek_plec", "gmina", "P4409",
     {s: seq(1725076 + 7 * i, ["total", "15-24", "25-34", "35-44", "45-54", "55-64", "65+"]) for i, s in enumerate(SEX)},
     "NSP 2021: pracujący wg wieku i płci"),
    ("zrodlo_utrzymania", "powiat", "P4488",
     {s: seq(1735107 + 7 * i, ["total", "employment", "self_employment", "old_age_pension", "disability_pension", "other_sources", "dependent_or_unknown"]) for i, s in enumerate(SEX)},
     "NSP 2021: ludność wg głównego źródła utrzymania i płci"),
    ("bezrobotni_wiek_plec", "powiat", "P1946",
     {"total": {"total": 34041, "M": 34042, "K": 34043}, "<=24": {"total": 8813, "M": 33573, "K": 8814}, "25-34": {"total": 8815, "M": 33576, "K": 8816},
      "35-44": {"total": 8817, "M": 33579, "K": 8818}, "45-54": {"total": 8819, "M": 33582, "K": 8820}, "55+": {"total": 8821, "M": 33585, "K": 8822}},
     "Bezrobotni zarejestrowani wg wieku i płci (stan 31 XII)"),
    ("stopa_bezrobocia", "powiat", "P2392", {"rate_pct": 60270}, "Stopa bezrobocia rejestrowanego (%)"),
    ("gospodarstwa_wielkosc", "gmina", "P4287",
     seq(1652549, ["total", "1p", "2p", "3p", "4p", "5p_plus", "persons_in_households", "avg_household_size"]),
     "NSP 2021: gospodarstwa domowe wg liczby osób"),
    ("rodziny_dzieci", "gmina", "P4227",
     seq(1641728, ["total", "no_children", "with_children", "1_child", "2_children", "3_children", "4plus_children", "children_total", "avg_children_per_family"]),
     "NSP 2021: rodziny wg liczby dzieci (dzieci własne w rodzinie, w każdym wieku)"),
    ("rodziny_typ", "gmina", "P4226",
     seq(1641716, ["total", "married_total", "married_no_children", "married_with_children", "cohabiting_total", "cohabiting_no_children", "cohabiting_with_children", "single_mothers", "single_fathers"]),
     "NSP 2021: rodziny wg typu"),
    ("samochody", "powiat", "P2420", {"cars_per_1000": 60533}, "Samochody osobowe na 1000 ludności"),
    ("samochody_razem", "powiat", "P3583", {"total": 1752922}, "Samochody osobowe zarejestrowane ogółem"),
    ("studenci", "gmina", "P3226", {"students_total": 377822, "students_K": 377825, "students_M": 377823},
     "Studenci uczelni z siedzibą w Poznaniu (rok = początek roku akademickiego)"),
]

_last = [0.0]


def _key():
    for line in open(ENV, encoding="utf-8"):
        if line.startswith("GUS_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise SystemExit("Brak GUS_API_KEY w .env")


def _get(path, params):
    time.sleep(max(0.0, 1.25 - (time.time() - _last[0])))
    _last[0] = time.time()
    url = BASE + path + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"X-ClientId": _key(), "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def leaves(d):
    if isinstance(d, int):
        yield d
    else:
        for v in d.values():
            yield from leaves(v)


def fetch_table(name, unit, ids):
    """Surowe odpowiedzi API (lista stron) z pamięcią w raw/<name>.json."""
    path = os.path.join(RAW, name + ".json")
    if os.path.exists(path):
        return json.load(open(path, encoding="utf-8"))
    ids = sorted(set(leaves(ids)))
    pages = []
    for i in range(0, len(ids), 100):
        params = [("var-id", v) for v in ids[i:i + 100]] + [("page-size", 100), ("format", "json")]
        page = 0
        while True:
            j = _get(f"/data/by-unit/{UNITS[unit]}", params + [("page", page)])
            pages.append(j)
            if not j.get("links", {}).get("next"):
                break
            page += 1
    out = {"_zapytanie": f"{BASE}/data/by-unit/{UNITS[unit]} var-id={ids}", "_pobrano": time.strftime("%Y-%m-%d"), "strony": pages}
    os.makedirs(RAW, exist_ok=True)
    json.dump(out, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return out


def fetch_meta(subject):
    """Opisy zmiennych tematu (raw/meta_<temat>.json)."""
    path = os.path.join(RAW, f"meta_{subject}.json")
    if os.path.exists(path):
        return json.load(open(path, encoding="utf-8"))
    res, page = [], 0
    while True:
        j = _get("/variables", [("subject-id", subject), ("page-size", 100), ("page", page), ("format", "json"), ("lang", "pl")])
        res += j["results"]
        if not j.get("links", {}).get("next"):
            break
        page += 1
    subj = _get(f"/subjects/{subject}", [("format", "json"), ("lang", "pl")])
    out = {"temat": subj, "zmienne": res}
    json.dump(out, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return out


def values(raw):
    """{id zmiennej: {rok: wartość}} z surowej odpowiedzi."""
    out = {}
    for p in raw["strony"]:
        for x in p.get("results", []):
            out[x["id"]] = {int(v["year"]): v["val"] for v in x["values"] if v["val"] is not None}
    return out


def load_all():
    """Wszystkie tabele: {nazwa: {"unit","subject","ids","note","vals"}}; pobiera brakujące."""
    out = {}
    for name, unit, subj, ids, note in TABLES:
        raw = fetch_table(name, unit, ids)
        fetch_meta(subj)
        out[name] = {"unit": unit, "unit_id": UNITS[unit], "subject": subj, "ids": ids, "note": note, "vals": values(raw)}
    return out


def table(T, name, year=None):
    """Wartości tabeli dla roku (domyślnie: ostatni rok, w którym są wszystkie zmienne). Zwraca (rok, dict)."""
    t = T[name]
    ids = list(leaves(t["ids"]))
    years = [y for y in set().union(*(t["vals"].get(i, {}).keys() for i in ids)) if all(y in t["vals"].get(i, {}) for i in ids)]
    if year is None:
        if not years:
            raise SystemExit(f"{name}: brak roku z kompletem danych")
        year = max(years)
    fill = lambda d: t["vals"].get(d, {}).get(year) if isinstance(d, int) else {k: fill(v) for k, v in d.items()}
    return year, fill(t["ids"])


def var_label(subject, var_id):
    m = json.load(open(os.path.join(RAW, f"meta_{subject}.json"), encoding="utf-8"))
    for v in m["zmienne"]:
        if v["id"] == var_id:
            return " | ".join(v.get(f"n{i}") for i in range(1, 6) if v.get(f"n{i}"))
    return None


if __name__ == "__main__":
    T = load_all()
    for name in T:
        t = T[name]
        ys = sorted(set().union(*(v.keys() for v in t["vals"].values()))) if t["vals"] else []
        print(f"{name:24s} {t['subject']} zmiennych z danymi {len(t['vals'])}/{len(list(leaves(t['ids'])))} lata {ys[:1]}..{ys[-1:]}")
