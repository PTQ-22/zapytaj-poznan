#!/usr/bin/env python3
"""Profil zbioru hackathonowego -- WYLACZNIE agregaty.

Skrypt nie wypisuje ani nie zapisuje zadnej tresci rekordow: tylko liczby,
rozklady i udzialy dopasowan do slownika zdefiniowanego ponizej.
Liczebnosci mniejsze niz K sa maskowane.

Uzycie:  python3 -I profil.py <plik.csv> <katalog_wyjsciowy>
"""
import csv
import hashlib
import io
import json
import os
import re
import sys
from collections import Counter, defaultdict
from datetime import datetime

K = 10
OCZEKIWANE = ["id_przypadku", "data_kontaktu", "data_notatki", "narodowosc", "tresc_notatki"]

# --- slownik orientacyjny (regex, bez rozumienia negacji) -------------------
SLOWNIK = {
    "pojazd": {
        "hulajnoga": r"hulajn",
        "hulajnoga_elektryczna": r"hulajn\w*\s+elektr|e-?hulajn|elektr\w*\s+hulajn",
        "rower": r"\browe[rz]",
        "rower_elektryczny": r"rower\w*\s+elektr|e-?rower|e-?bike|elektr\w*\s+rower|wspomagani",
        "UTO_UWR": r"\buto\b|transportu osobistego|\buwr\b|wspomagając\w+ ruch",
        "deskorolka_rolki_inne": r"deskorol|\brolk|longboard|monocykl|segway|onewheel",
        "motocykl_skuter": r"motocykl|skuter|motorower|\bquad",
        "samochod": r"samoch|\bauto\b|\bautem\b|\bauta\b|pojazd\w* mechan|osobow",
        "tramwaj_tory": r"tramwaj|torowisk|\bszyn",
        "autobus": r"autobus",
    },
    "rola": {
        "kierujacy": r"kieruj|kierowc|prowadząc|jadąc",
        "pasazer": r"pasażer",
        "pieszy": r"piesz",
    },
    "mechanizm": {
        "upadek": r"upad|przewróc|wywróc|wywrot",
        "zderzenie": r"zderz|kolizj|uderz|wjech|najech|wpad",
        "potracenie": r"potrąc",
        "nawierzchnia_przeszkoda": r"krawężnik|dziur|nawierzchn|poślizg|ślisk|oblodz|\blód|mokr|studzienk|kostk\w* bruk",
        "hamowanie": r"hamow",
        "drzwi_auta": r"drzwi",
    },
    "okolicznosci": {
        "kask_wzmianka": r"kask",
        "kask_brak": r"bez kasku|brak kasku|nie mia\w+ kasku|nie posiada\w* kasku|kask\w*\s*[-:]\s*nie",
        "alkohol": r"alkohol|etanol|nietrzeźw|promil|‰|upojeni|c2h5oh|pod wpływem",
        "alkohol_zaprzeczenie": r"neguje\s+\w*\s*alkohol|bez\s+\w*\s*alkoholu|nie spożywa|trzeźw",
        "substancje": r"narkot|odurz|psychoaktyw|\bthc\b|amfetamin|marihuan",
        "telefon_sluchawki": r"telefon|słuchawk|smartfon",
        "noc_wieczor": r"w nocy|nocą|wieczor",
        "predkosc": r"prędkoś|km/h",
        "wypozyczona_sharing": r"wypożycz|najem|\bbolt|\blime\b|\btier\b|\bdott\b|sharing|aplikacj",
        "kurier_dostawa": r"kurier|dostaw|glovo|\buber|wolt|pyszne",
        "praca_szkola": r"do pracy|z pracy|do szkoły|ze szkoły|uczelni|student",
        "dwie_osoby_na_pojezdzie": r"we dwie|we dwoje|we dwóch|dwie osoby|z koleg|z koleż|razem z",
    },
    "obrazenia": {
        "glowa_twarz": r"głow|czaszk|wstrząśnieni|mózg|twarz|szczęk|żuchw|\bzęb|\bząb|\bnos",
        "konczyna_gorna": r"nadgarst|przedrami|łokie|łokci|obojczyk|\bbark|ramieni|\bręk|\bręc|dłon|\bpalc|kciuk",
        "konczyna_dolna": r"kolan|podudzi|kostk|\bstop|\budo|udow|biodr|piszczel|strzałk",
        "klatka_brzuch": r"żebr|klatk|brzuch|śledzion|wątrob|odm[ay]\b",
        "kregoslup": r"kręgosłup|kręg\w* szyjn|\bkręg",
        "zlamanie": r"złaman",
        "rana_stluczenie": r"\bran[aęy]\b|otarci|stłuczeni|skręceni|zwichni",
        "utrata_przytomnosci": r"utrat\w+ przytomn|nieprzytomn|\bgcs\b|niepamię",
    },
    "przebieg": {
        "SOR_izba": r"\bsor\b|izb\w+ przyję",
        "hospitalizacja_oddzial": r"hospitaliz|oddzia",
        "operacja_zabieg": r"operac|zabieg|zespoleni|repozycj|szyci",
        "obrazowanie": r"\btk\b|tomograf|\brtg\b|rezonans|\busg\b",
        "ZRM_karetka": r"\bzrm\b|karetk|pogotowi|ratownictw|przywiezion",
        "policja": r"policj",
        "wypis_dom": r"wypis|do domu",
        "OIT": r"\boit\b|oaiit|intensywn",
        "zgon": r"\bzgon|zmarł",
        "kontrola_poradnia": r"kontrol|poradni",
    },
    "miejsce": {
        "ulica_skrzyzowanie": r"\bul\.|ulic|\bal\.|\balei|skrzyżowan|\brond",
        "droga_dla_rowerow": r"ścieżk\w* rower|drog\w* (dla )?rower|\bddr\b|pas\w* (dla )?rower",
        "chodnik": r"chodnik",
        "przejscie_przejazd": r"przejści\w* dla piesz|na pasach|przejazd\w* (dla )?rower",
        "park_las": r"\bpark|\blas\b|\blesie\b|cytadel|malt",
        "poznan_nazwa": r"pozna[nń]",
        "dzielnice_poznania": r"jeżyc|grunwald|wild|rataj|winograd|piątkow|stare miasto|łazarz|nowe miasto|naramowic|górczyn|dębiec|starołęk|strzeszyn|podolan|junikow",
        "poza_poznaniem": r"swarzędz|luboń|komornik|tarnowo|suchy las|czerwonak|kórnik|mosin|puszczykow|dopiew|rokietnic|kostrzyn|murowan|\bgmin|\bpowiat",
    },
    "osoba_w_tresci": {
        "wiek_podany": r"\b\d{1,3}\s*-?\s*(lat\b|letni|l\.|r\.\s?ż|rż)",
        "plec_zenska": r"pacjentk|\bkobiet|dziewczyn",
        "plec_meska": r"\bpacjent\b|mężczyzn|chłop",
        "dziecko_opiekun": r"dzieck|nieletni|opiekun|rodzic|\bmatk|\bojc",
        "cudzoziemiec_jezyk": r"turyst|obcokraj|cudzoziem|tłumacz|nie mówi po polsku|j\. ?ang|po angielsku|bariera język",
    },
    "format_i_kody": {
        "godzina_w_tresci": r"\b([01]?\d|2[0-3])[:.][0-5]\d\b|godz",
        "data_w_tresci": r"\b\d{1,2}[./-]\d{1,2}[./-]\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b",
        "kod_ICD10": r"\b[A-TV-Z]\d{2}(\.\d{1,2})?\b",
        "ciag_11_cyfr_mozliwy_PESEL": r"(?<!\d)\d{11}(?!\d)",
        "telefon_9_cyfr": r"(?<!\d)(\d{3}[ -]?){2}\d{3}(?!\d)",
        "email": r"[\w.+-]+@[\w-]+\.[\w.]+",
        "etykiety_sekcji": r"(?m)^\s*[A-ZŻŹĆĄŚĘŁÓŃ][\w ąćęłńóśźż/.\-]{1,30}:",
    },
}
MIKRO = r"hulajn|\browe[rz]|e-?bike|\buto\b|transportu osobistego"

FORMATY_DAT = [
    "%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%Y-%m-%d",
    "%Y-%m-%dT%H:%M:%S", "%Y-%m-%dT%H:%M",
    "%d.%m.%Y %H:%M:%S", "%d.%m.%Y %H:%M", "%d.%m.%Y",
    "%d-%m-%Y %H:%M:%S", "%d-%m-%Y %H:%M", "%d-%m-%Y",
    "%d/%m/%Y %H:%M:%S", "%d/%m/%Y %H:%M", "%d/%m/%Y",
    "%Y/%m/%d %H:%M:%S", "%Y/%m/%d %H:%M", "%Y/%m/%d",
]
DNI = ["pon", "wt", "sr", "czw", "pt", "sob", "nd"]


def maska(n):
    """Liczebnosc z maskowaniem malych komorek."""
    return n if (n == 0 or n >= K) else "<%d" % K


def proc(n, total):
    return round(100.0 * n / total, 1) if total else None


def kwantyle(vals):
    if not vals:
        return None
    s = sorted(vals)
    n = len(s)

    def q(p):
        return s[min(n - 1, max(0, int(round(p * (n - 1)))))]

    return {"n": n, "min": q(0), "p5": q(0.05), "p25": q(0.25), "mediana": q(0.5),
            "p75": q(0.75), "p95": q(0.95), "max": q(1), "srednia": round(sum(s) / n, 1)}


def ksztalt(s):
    """Zamienia cyfry na 9 i litery na A -- sam wzorzec, bez wartosci."""
    return re.sub(r"[^\W\d_]", "A", re.sub(r"\d", "9", s))[:40]


def parsuj_date(s):
    s = s.strip()
    if not s:
        return None, False
    try:
        d = datetime.fromisoformat(s.replace("Z", "+00:00"))
        if d.tzinfo is not None:
            d = d.replace(tzinfo=None)
        return d, (len(s) > 10)
    except ValueError:
        pass
    for f in FORMATY_DAT:
        try:
            return datetime.strptime(s, f), ("%H" in f)
        except ValueError:
            continue
    return None, False


def histogram(counter, klucze=None):
    klucze = klucze if klucze is not None else sorted(counter)
    return {str(k): maska(counter.get(k, 0)) for k in klucze}


def wczytaj(sciezka):
    rozmiar = os.path.getsize(sciezka)
    if rozmiar > 2 * 1024 ** 3:
        raise MemoryError
    with open(sciezka, "rb") as f:
        surowe = f.read()
    tekst, kodowanie = None, None
    for enc in ("utf-8-sig", "cp1250", "iso-8859-2"):
        try:
            tekst = surowe.decode(enc)
            kodowanie = enc
            break
        except UnicodeDecodeError:
            continue
    if tekst is None:
        tekst = surowe.decode("utf-8", errors="replace")
        kodowanie = "utf-8 (z bledami)"
    pierwsza = tekst.split("\n", 1)[0]
    kandydaci = {d: pierwsza.count(d) for d in ("\t", ";", ",", "|")}
    separator = max(kandydaci, key=kandydaci.get)
    csv.field_size_limit(2 ** 31 - 1)
    wiersze = list(csv.reader(io.StringIO(tekst, newline=""), delimiter=separator))
    return wiersze, {"rozmiar_bajty": rozmiar, "kodowanie": kodowanie,
                     "separator": {"\t": "TAB", ";": "srednik", ",": "przecinek", "|": "pipe"}[separator]}


def profil_dat(nazwa, wartosci):
    daty, z_godzina, nieparsowalne, puste = [], 0, 0, 0
    ksztalty = Counter()
    for v in wartosci:
        if not v.strip():
            puste += 1
            daty.append(None)
            continue
        ksztalty[ksztalt(v.strip())] += 1
        d, ma_godz = parsuj_date(v)
        if d is None:
            nieparsowalne += 1
        elif ma_godz:
            z_godzina += 1
        daty.append(d)
    ok = [d for d in daty if d is not None]
    wynik = {
        "puste": maska(puste), "nieparsowalne": maska(nieparsowalne), "sparsowane": len(ok),
        "z_godzina": z_godzina,
        "wzorce_zapisu": {k: maska(v) for k, v in ksztalty.most_common(5) if v >= K},
    }
    if ok:
        wynik["zakres_miesiecy"] = [min(ok).strftime("%Y-%m"), max(ok).strftime("%Y-%m")]
        wynik["wg_roku"] = histogram(Counter(d.year for d in ok))
        wynik["wg_miesiaca"] = histogram(Counter(d.strftime("%Y-%m") for d in ok))
        wd = Counter(d.weekday() for d in ok)
        wynik["wg_dnia_tygodnia"] = {DNI[i]: maska(wd.get(i, 0)) for i in range(7)}
        if z_godzina:
            niezerowe = sum(1 for d in ok if (d.hour, d.minute) != (0, 0))
            wynik["udzial_godzina_inna_niz_0000_proc"] = proc(niezerowe, len(ok))
            wynik["wg_godziny"] = histogram(Counter(d.hour for d in ok), list(range(24)))
    return daty, wynik


def main():
    sciezka, katalog = sys.argv[1], sys.argv[2]
    wiersze, meta = wczytaj(sciezka)
    if not wiersze:
        raise ValueError
    naglowek = [h.strip().lower() for h in wiersze[0]]
    zgodny = all(k in naglowek for k in OCZEKIWANE)
    if zgodny:
        idx = {k: naglowek.index(k) for k in OCZEKIWANE}
        dane = wiersze[1:]
    elif len(naglowek) == len(OCZEKIWANE):
        idx = {k: i for i, k in enumerate(OCZEKIWANE)}
        dane = wiersze[1:]
    else:
        raise KeyError
    meta["naglowek_zgodny_z_oczekiwanym"] = zgodny
    meta["liczba_kolumn_w_naglowku"] = len(naglowek)
    meta["dodatkowe_kolumny"] = len(naglowek) - len(OCZEKIWANE) if zgodny else None
    szer = len(naglowek)
    meta["wiersze_o_innej_liczbie_pol"] = maska(sum(1 for w in dane if len(w) != szer))
    dane = [w + [""] * (szer - len(w)) for w in dane if any(c.strip() for c in w)]
    n = len(dane)
    meta["liczba_wierszy"] = n

    def kol(nazwa):
        i = idx[nazwa]
        return [w[i] if i < len(w) else "" for w in dane]

    wynik = {"UWAGA": "wylacznie agregaty; liczebnosci < %d zamaskowane; slownik regex jest orientacyjny" % K,
             "plik": meta}

    # --- id_przypadku ------------------------------------------------------
    ids = [v.strip() for v in kol("id_przypadku")]
    licz = Counter(ids)
    na_przypadek = Counter(min(c, 6) for c in licz.values())
    wynik["id_przypadku"] = {
        "puste": maska(sum(1 for v in ids if not v)),
        "unikalne": len(licz),
        "notatek_na_przypadek": {("6+" if k == 6 else str(k)): maska(v) for k, v in sorted(na_przypadek.items())},
        "max_notatek_na_przypadek": max(licz.values()),
        "wzorce_zapisu": {k: maska(v) for k, v in Counter(ksztalt(v) for v in ids).most_common(3) if v >= K},
    }

    # --- daty ----------------------------------------------------------------
    d_kont, p_kont = profil_dat("data_kontaktu", kol("data_kontaktu"))
    d_not, p_not = profil_dat("data_notatki", kol("data_notatki"))
    wynik["data_kontaktu"] = p_kont
    wynik["data_notatki"] = p_not
    opoz = [(b - a).total_seconds() / 86400.0 for a, b in zip(d_kont, d_not) if a and b]
    if opoz:
        wynik["notatka_minus_kontakt_dni"] = {
            "kwantyle": {k: (round(v, 2) if isinstance(v, float) else v) for k, v in kwantyle(opoz).items()},
            "ujemne_proc": proc(sum(1 for x in opoz if x < 0), len(opoz)),
            "ten_sam_dzien_proc": proc(sum(1 for a, b in zip(d_kont, d_not) if a and b and a.date() == b.date()), len(opoz)),
        }
    na_id_kont, na_id_not = defaultdict(set), defaultdict(list)
    for i, a, b in zip(ids, d_kont, d_not):
        if a:
            na_id_kont[i].add(a.date())
        if b:
            na_id_not[i].append(b)
    wynik["przypadki_wielonotatkowe"] = {
        "przypadki_z_wiecej_niz_jedna_data_kontaktu": maska(sum(1 for v in na_id_kont.values() if len(v) > 1)),
        "rozpietosc_notatek_dni": kwantyle([round((max(v) - min(v)).total_seconds() / 86400.0, 1)
                                            for v in na_id_not.values() if len(v) > 1]),
    }

    # --- narodowosc ----------------------------------------------------------
    nar = [v.strip().lower() for v in kol("narodowosc")]
    cn = Counter(nar)
    jawne, ukryte_wart, ukryte_rek = {}, 0, 0
    for v, c in cn.most_common():
        if v and c >= K and len(v) <= 40 and re.fullmatch(r"[^\W\d_][\w \-/().]*", v) and not re.search(r"\d", v):
            jawne[v] = c
        elif v:
            ukryte_wart += 1
            ukryte_rek += c
    na_id_nar = defaultdict(set)
    for i, v in zip(ids, nar):
        na_id_nar[i].add(v)
    wynik["narodowosc"] = {
        "puste": maska(cn.get("", 0)), "liczba_roznych_wartosci": len([v for v in cn if v]),
        "wartosci": jawne,
        "pozostale_zamaskowane": {"liczba_wartosci": ukryte_wart, "liczba_rekordow": maska(ukryte_rek)},
        "przypadki_z_niespojna_narodowoscia": maska(sum(1 for v in na_id_nar.values() if len(v) > 1)),
    }

    # --- tresc_notatki -------------------------------------------------------
    tresci = kol("tresc_notatki")
    niepuste = [t for t in tresci if t.strip()]
    hashe = Counter(hashlib.sha1(t.strip().encode("utf-8")).hexdigest() for t in niepuste)
    znaki = [len(t) for t in niepuste]
    wynik["tresc_notatki"] = {
        "puste": maska(n - len(niepuste)),
        "dlugosc_znaki": kwantyle(znaki),
        "dlugosc_slowa": kwantyle([len(t.split()) for t in niepuste]),
        "liczba_linii": kwantyle([t.count("\n") + 1 for t in niepuste]),
        "suma_znakow": sum(znaki),
        "szacunek_tokenow_calosc": int(sum(znaki) / 3.0),
        "dokladne_duplikaty_tresci": maska(sum(c - 1 for c in hashe.values() if c > 1)),
        "bez_polskich_znakow_proc": proc(sum(1 for t in niepuste if not re.search(r"[ąćęłńóśźż]", t.lower())), len(niepuste)),
    }

    male = [t.lower() for t in tresci]
    flagi = {}
    slownik_wynik = {}
    for grupa, wzorce in SLOWNIK.items():
        slownik_wynik[grupa] = {}
        for nazwa, wz in wzorce.items():
            rx = re.compile(wz, re.IGNORECASE)
            zrodlo = tresci if grupa == "format_i_kody" else male
            f = [bool(rx.search(t)) for t in zrodlo]
            flagi[nazwa] = f
            c = sum(f)
            slownik_wynik[grupa][nazwa] = {"notatek": maska(c), "proc": proc(c, n)}
    wynik["slownik_udzial_notatek"] = slownik_wynik

    mikro = [bool(re.search(MIKRO, t)) for t in male]
    wynik["mikromobilnosc"] = {
        "notatki_z_jakakolwiek_wzmianka_proc": proc(sum(mikro), n),
        "przypadki_z_jakakolwiek_wzmianka_proc": proc(len({i for i, m in zip(ids, mikro) if m}), len(licz)),
    }

    # --- przekroje na poziomie przypadku (flaga = wystapila w ktorejkolwiek notatce)
    przyp = defaultdict(lambda: {"h": False, "r": False, "e": False, "pieszy": False, "alk": False,
                                 "kask": False, "glowa": False, "hosp": False, "d": None, "nar": ""})
    for j, i in enumerate(ids):
        p = przyp[i]
        p["h"] |= flagi["hulajnoga"][j]
        p["r"] |= flagi["rower"][j]
        p["e"] |= flagi["hulajnoga_elektryczna"][j] or flagi["rower_elektryczny"][j]
        p["pieszy"] |= flagi["pieszy"][j]
        p["alk"] |= flagi["alkohol"][j]
        p["kask"] |= flagi["kask_wzmianka"][j]
        p["glowa"] |= flagi["glowa_twarz"][j]
        p["hosp"] |= flagi["hospitalizacja_oddzial"][j]
        if d_kont[j] and (p["d"] is None or d_kont[j] < p["d"]):
            p["d"] = d_kont[j]
        if nar[j]:
            p["nar"] = nar[j]

    def typ(p):
        if p["h"] and p["r"]:
            return "hulajnoga_i_rower"
        if p["h"]:
            return "tylko_hulajnoga"
        if p["r"]:
            return "tylko_rower"
        return "brak_wzmianki"

    typy = Counter(typ(p) for p in przyp.values())
    przekroje = {"typ_pojazdu_przypadki": {k: maska(v) for k, v in typy.items()}}
    cechy = ["e", "pieszy", "alk", "kask", "glowa", "hosp"]
    nazwy = {"e": "elektryczny", "pieszy": "pieszy", "alk": "alkohol", "kask": "kask_wzmianka",
             "glowa": "glowa_twarz", "hosp": "hospitalizacja"}
    wg_typu = {}
    for t in typy:
        grupa = [p for p in przyp.values() if typ(p) == t]
        wg_typu[t] = {"n": maska(len(grupa))}
        if len(grupa) >= K:
            for c in cechy:
                wg_typu[t][nazwy[c] + "_proc"] = proc(sum(1 for p in grupa if p[c]), len(grupa))
    przekroje["cechy_wg_typu_pojazdu"] = wg_typu

    def tabela(klucz_fn, etykiety=None):
        t = defaultdict(Counter)
        for p in przyp.values():
            k = klucz_fn(p)
            if k is not None:
                t[k][typ(p)] += 1
        klucze = etykiety if etykiety is not None else sorted(t)
        return {str(k): {ty: maska(t[k].get(ty, 0)) for ty in sorted(typy)} for k in klucze if k in t}

    przekroje["typ_wg_miesiaca_kalendarzowego"] = tabela(lambda p: p["d"].month if p["d"] else None)
    przekroje["typ_wg_dnia_tygodnia"] = {DNI[int(k)]: v for k, v in
                                         tabela(lambda p: p["d"].weekday() if p["d"] else None).items()}
    if p_kont.get("z_godzina") and (p_kont.get("udzial_godzina_inna_niz_0000_proc") or 0) > 50:
        przekroje["typ_wg_godziny_kontaktu"] = tabela(lambda p: p["d"].hour if p["d"] else None)
        noc = [p for p in przyp.values() if p["d"] and (p["d"].hour >= 22 or p["d"].hour < 6)]
        dzien = [p for p in przyp.values() if p["d"] and 6 <= p["d"].hour < 22]
        przekroje["alkohol_noc_vs_dzien_proc"] = {
            "noc_22_6": {"n": maska(len(noc)), "alkohol_proc": proc(sum(1 for p in noc if p["alk"]), len(noc)) if len(noc) >= K else None},
            "dzien_6_22": {"n": maska(len(dzien)), "alkohol_proc": proc(sum(1 for p in dzien if p["alk"]), len(dzien)) if len(dzien) >= K else None},
        }
    top_nar = [v for v in list(jawne)[:8]]
    przekroje["typ_wg_narodowosci_top8"] = tabela(lambda p: p["nar"] if p["nar"] in top_nar else None, top_nar)
    wynik["przekroje_przypadki"] = przekroje

    os.makedirs(katalog, exist_ok=True)
    cel = os.path.join(katalog, "profil_bezpieczny.json")
    with open(cel, "w", encoding="utf-8") as f:
        json.dump(wynik, f, ensure_ascii=False, indent=1)
    print("OK")


if __name__ == "__main__":
    try:
        if len(sys.argv) != 3:
            print("BLAD: zla liczba argumentow")
            sys.exit(2)
        main()
    except SystemExit:
        raise
    except BaseException as e:  # celowo bez komunikatu wyjatku -- moglby zawierac tresc danych
        tb = e.__traceback__
        while tb.tb_next:
            tb = tb.tb_next
        print("BLAD: %s w linii %d skryptu" % (type(e).__name__, tb.tb_lineno))
        sys.exit(1)
