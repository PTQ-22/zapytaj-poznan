"""Testy language.py.

Bez sieci:      python3 -m unittest test_language          (w katalogu app/sim)
Na żywo (PCSS): ZP_LIVE=1 python3 -m unittest test_language -v
Na żywo zużywa ok. 30–40 tys. tokenów (15 pytań + 3 wnioski).
"""
import json
import os
import time
import unittest
from unittest import mock

import language as L

# 15 pytań do porównania modeli i testu na żywo. Oczekiwane wartości wg reguł engine.js.
QUESTIONS = [
    ("Czy warto spowolnić auta przed przejazdem rowerowym przy rondzie Śródka?",
     dict(vehicle=0, age=None, time=None, topic=None, cars=True, area=None, street="Jana Pawła Ii", road=True, is_proposal=True)),
    ("Czy wprowadzić limit 12 km/h dla hulajnóg w centrum i zakaz wypożyczeń w weekendowe noce?",
     dict(vehicle=1, age=None, time="wn", topic=None, cars=False, area="Stare Miasto", street=None, road=True, is_proposal=True)),
    ("Czy rozdawać dzieciom kaski w szkołach?",
     dict(vehicle=None, age=0, time=None, topic="kask", cars=False, area=None, street=None, road=False, is_proposal=True)),
    ("Czy na Grunwaldzkiej jest niebezpiecznie dla rowerzystów nocą?",
     dict(vehicle=0, age=None, time="n", topic=None, cars=False, area=None, street="Grunwaldzka", road=True, is_proposal=False)),
    ("Czy wprowadzić strefę tempo 30 na Jeżycach?",
     dict(vehicle=None, age=None, time=None, topic=None, cars=True, area="Jeżyce", street=None, road=True, is_proposal=True)),
    ("Czy seniorzy jeżdżący rowerem częściej trafiają do szpitala?",
     dict(vehicle=0, age=4, time=None, topic=None, cars=False, area=None, street=None, road=False, is_proposal=False)),
    ("Ilu użytkowników hulajnóg trafia na SOR po alkoholu w weekendowe noce?",
     dict(vehicle=1, age=None, time="wn", topic="alk", cars=False, area=None, street=None, road=False, is_proposal=False)),
    ("Czy zbudować wydzieloną drogę rowerową wzdłuż ulicy Święty Marcin?",
     dict(vehicle=0, age=None, time=None, topic=None, cars=False, area=None, street="Św.Marcin", road=True, is_proposal=True)),
    ("czy dzieci jezdza na hulajnogach bez kaskow na ratajach",
     dict(vehicle=1, age=0, time=None, topic="kask", cars=False, area="Rataje", street=None, road=True, is_proposal=False)),
    ("Czy postawić fotoradar na ul. Garbarry przy przejeździe rowerowym?",
     dict(vehicle=0, age=None, time=None, topic=None, cars=True, area=None, street="Garbary", road=True, is_proposal=True)),
    ("Czy wprowadzić obowiązek jazdy w kasku dla dzieci na rowerach i obniżyć prędkość aut przy szkołach?",
     dict(vehicle=0, age=0, time=None, topic="kask", cars=True, area=None, street=None, road=True, is_proposal=True)),
    ("Jak często rowerzyści z urazem głowy trafiają na SOR po upadku?",
     dict(vehicle=0, age=None, time=None, topic="glowa", cars=False, area=None, street=None, road=False, is_proposal=False)),
    ("Czy na Piątkowie jest bezpiecznie dla pieszych i rowerzystów?",
     dict(vehicle=0, age=None, time=None, topic=None, cars=False, area="Piątkowo", street=None, road=True, is_proposal=False)),
    ("Kiedy otworzą nowy basen na Ratajach i ile będą kosztować bilety?", dict(off_topic=True)),
    ("Czy zamknąć Półwiejską dla samochodów w weekendy?",
     dict(vehicle=None, age=None, time=None, topic=None, cars=True, area=None, street="Półwiejska", road=True, is_proposal=True)),
]

FACTS = {
    "policja": {"pasuje": 9, "z": 237, "ciezkie": 1, "szczyt_godzin": "14–17", "lata": "2022–2024"},
    "sor": {"pasuje": 110, "z": 2083, "skierowani_do_szpitala_proc": 4.5},
    "mieszkancy": {"poparcie": 68, "margines": 4, "dotyczy": {"label": "Korzystający z hulajnóg", "pct": 22}},
}


def raw(**over):
    """Poprawna surowa odpowiedź modelu dla understand()."""
    r = {"off_topic": False, "vehicle": "rower", "age": None, "time": "noc", "topic": None, "cars": False,
         "area": None, "street": "Grunwaldzka", "road": True, "is_proposal": False,
         "statement": "Ta osoba popiera dodatkowe działania poprawiające bezpieczeństwo rowerzystów na ul. Grunwaldzkiej nocą.",
         "touched": {"label": "Rowerzyści", "where": {"transport": ["rower"]}}}
    r.update(over)
    return r


def fake_chat(replies):
    """Podmienia L.chat na kolejne gotowe odpowiedzi (tekst)."""
    it = iter(replies)
    calls = []

    def chat(messages, **kw):
        calls.append(messages)
        return next(it), 0.01
    return chat, calls


class UnderstandSchema(unittest.TestCase):
    def test_valid(self):
        res = L.validate_understanding(raw(), "Czy na Grunwaldzkiej jest niebezpiecznie dla rowerzystów nocą?")
        self.assertEqual(res["u"], {"vehicle": 0, "age": None, "time": "n", "topic": None, "cars": False, "area": None,
                                    "street": "Grunwaldzka", "road": True, "fibre": None, "place": "ul. Grunwaldzka"})
        self.assertFalse(res["is_proposal"])
        self.assertEqual(res["touched"], {"label": "Rowerzyści", "where": {"transport": ["rower"]}})
        self.assertNotIn("off_topic", res)

    def test_contract_keys(self):
        res = L.validate_understanding(raw(), "")
        self.assertEqual(set(res), {"u", "is_proposal", "statement", "touched"})
        self.assertEqual(set(res["u"]), {"vehicle", "age", "time", "topic", "cars", "area", "street", "road", "fibre", "place"})

    def test_rejects(self):
        bad = [
            raw(vehicle="samochód"), raw(age=4), raw(age="dzieci"), raw(time="wieczór"), raw(topic="pasy"),
            raw(cars="tak"), raw(road=1), raw(is_proposal=None), raw(area="Bronx"), raw(area=""),
            raw(statement="Ta osoba chce ścieżek."), raw(statement="Ta osoba popiera to, bo jest niebezpiecznie!"),
            raw(statement="Ta osoba popiera dodatkowe działania poprawiające bezpieczeństwo rowerzystów"),
            raw(touched={"label": "", "where": {"transport": ["rower"]}}),
            raw(touched={"label": "X", "where": {}}),
            raw(touched={"label": "X", "where": {"transport": ["tramwaj"]}}),
            raw(touched={"label": "X", "where": {"osiedle": ["Manhattan"]}}),
            raw(touched={"label": "X", "where": {"wiek": [70, 60]}}),
            raw(touched={"label": "X", "where": {"wiek": [18]}}),
            raw(touched={"label": "X", "where": {"dzieci": "tak"}}),
            raw(touched={"label": "X", "where": {"plec": "K"}}),
            {k: v for k, v in raw().items() if k != "road"},
            dict(raw(), extra=1),
            None, [], "tekst",
        ]
        for b in bad:
            with self.subTest(b=b):
                self.assertIsNone(L.validate_understanding(b, "pytanie"))

    def test_derived_fields_like_engine(self):
        # rondo Śródka -> ul. Jana Pawła II, światłowód "here"
        res = L.validate_understanding(raw(street="Śródka", cars=True, road=False, time=None),
                                       "Czy spowolnić auta przy rondzie Śródka?")
        self.assertEqual(res["u"]["street"], "Jana Pawła Ii")
        self.assertEqual(res["u"]["place"], "ul. Jana Pawła II")
        self.assertEqual(res["u"]["fibre"], "here")
        # auta + osiedle -> road i fibre "else"
        res = L.validate_understanding(raw(street=None, area="Jeżyce", cars=True, road=False), "tempo 30 na Jeżycach")
        self.assertEqual((res["u"]["road"], res["u"]["fibre"], res["u"]["place"]), (True, "else", "Jeżyce"))
        # bez miejsca i aut
        res = L.validate_understanding(raw(street=None, road=False), "kaski")
        self.assertEqual((res["u"]["road"], res["u"]["fibre"], res["u"]["place"]), (False, None, None))

    def test_street_forms(self):
        self.assertEqual(L.resolve_street("Św. Marcin"), "Św.Marcin")
        self.assertEqual(L.resolve_street("Święty Marcin"), "Św.Marcin")
        self.assertEqual(L.resolve_street("ul. Garbarry"), "Garbary")
        self.assertEqual(L.resolve_street("Aleja Niepodległości"), "Al.Niepodległości")
        self.assertEqual(L.resolve_street("Królowej Jadwigi"), "Królowej  Jadwigi")  # pierwsza w data.ulice
        self.assertIsNone(L.resolve_street("Marszałkowska Wschodnia Długa"))
        self.assertIsNone(L.resolve_street(None))
        # nieznana ulica nie psuje wyniku, tylko daje street = None
        res = L.validate_understanding(raw(street="Nieistniejąca"), "")
        self.assertIsNone(res["u"]["street"])
        self.assertEqual(L.place_of("Św.Marcin", None), "ul. Św. Marcin")

    def test_area_case_insensitive(self):
        self.assertEqual(L.resolve_area("jezyce"), "Jeżyce")
        self.assertEqual(L.resolve_area("Św. Łazarz"), "Św. Łazarz")
        self.assertIsNone(L.resolve_area("Centrum"))

    def test_off_topic(self):
        r = raw(off_topic=True, vehicle=None, time=None, street=None, road=False, statement="", touched=None)
        res = L.validate_understanding(r, "basen")
        self.assertTrue(res["off_topic"])
        self.assertEqual(res["statement"], "")
        self.assertIsNone(res["touched"])

    def test_retry_then_ok(self):
        chat, calls = fake_chat(["to nie JSON", json.dumps(raw())])
        with mock.patch.object(L, "chat", chat):
            res = L.understand("Czy na Grunwaldzkiej jest niebezpiecznie dla rowerzystów nocą?")
        self.assertIsNotNone(res)
        self.assertEqual(len(calls), 2)
        self.assertIn("niepoprawny", calls[1][-1]["content"])

    def test_retry_then_none(self):
        chat, calls = fake_chat([json.dumps(raw(vehicle="auto")), "```json\n" + json.dumps(raw(age=99)) + "\n```"])
        with mock.patch.object(L, "chat", chat):
            self.assertIsNone(L.understand("pytanie"))
        self.assertEqual(len(calls), 2)

    def test_network_failure(self):
        with mock.patch.object(L, "chat", lambda *a, **k: (None, 0.0)):
            self.assertIsNone(L.understand("Czy wprowadzić tempo 30?"))
        self.assertIsNone(L.understand(""))


GOOD = {"title": "Rozpatrz limit i nocny zakaz osobno.",
        "text": "W weekendowe noce policja odnotowała 9 z 237 zdarzeń z hulajnogą. Na SOR trafiło wtedy 110 z 2 083 poszkodowanych.",
        "basis": "Policja (rzeczywiste, 2022–2024), notatki SOR (syntetyczne), symulacja mieszkańców: poparcie 68% ± 4."}


class SummaryChecks(unittest.TestCase):
    def test_good(self):
        self.assertEqual(L.check_summary(GOOD, FACTS), [])

    def test_number_normalization(self):
        self.assertEqual(L.numbers_in("2 083 i 2\u00a0083 i 4,5 i 14–17"), {"2083", "4.5", "14", "17"})
        self.assertIn("4.5", L.fact_numbers({"a": 4.5}))
        self.assertIn("4.5", L.fact_numbers({"a": "4,5%"}))
        self.assertIn("68", L.fact_numbers({"a": 68.0}))
        self.assertIn("33.3", L.fact_numbers({"a": 33.33333}))  # wolno zaokrąglić do 1 miejsca
        self.assertEqual(L.fact_numbers({"a": True, "b": None}), set())

    def test_foreign_number(self):
        for bad in ({**GOOD, "text": "Policja: 9 z 237 zdarzeń, czyli 3,8%. Na SOR 110 osób."},
                    {**GOOD, "title": "Rozpatrz limit 12 km/h osobno."},
                    {**GOOD, "basis": "Policja 2018–2024, symulacja."}):
            with self.subTest(bad=bad):
                self.assertTrue(any("spoza facts" in p for p in L.check_summary(bad, FACTS)))

    def test_style_rules(self):
        cases = {
            "wykrzyknik": {**GOOD, "title": "Rozpatrz limit osobno!"},
            "długi tytuł": {**GOOD, "title": "Rozpatrz limit prędkości oraz nocny zakaz wypożyczeń osobno w centrum."},
            "słownie": {**GOOD, "text": "Policja odnotowała dziewięć zdarzeń z 237. Na SOR trafiło 110 osób."},
            "przyczyna": {**GOOD, "text": "Zakaz spowoduje spadek o 9 zdarzeń. Na SOR trafiło 110 osób."},
            "ocena": {**GOOD, "text": "To niepokojące 9 z 237 zdarzeń. Na SOR trafiło 110 osób."},
            "jedno zdanie": {**GOOD, "text": "Policja odnotowała 9 z 237 zdarzeń."},
            "pięć zdań": {**GOOD, "text": "Jest 9. Jest 237. Jest 110. Jest 2083. Jest 9."},
            "bez symulacji": {**GOOD, "basis": "Policja i SOR, poparcie mieszkańców 68%."},
            "zły kształt": {"title": "x", "text": "y"},
        }
        for name, out in cases.items():
            with self.subTest(name=name):
                self.assertTrue(L.check_summary(out, FACTS), name)

    def test_abbreviations_do_not_split(self):
        self.assertEqual(len(L.sentences("Na ul. Grunwaldzkiej było 9 zdarzeń. Na SOR trafiło 110 osób.")), 2)

    def test_retry_then_ok(self):
        first = {**GOOD, "text": "Policja: 9 z 237, czyli 3,8%. Na SOR trafiło 110 z 2 083 osób."}
        chat, calls = fake_chat([json.dumps(first, ensure_ascii=False), json.dumps(GOOD, ensure_ascii=False)])
        with mock.patch.object(L, "chat", chat):
            res = L.summarize("Czy wprowadzić limit?", {"vehicle": 1}, FACTS)
        self.assertEqual(res, GOOD)
        self.assertIn("3.8", calls[1][-1]["content"])

    def test_retry_then_none(self):
        bad = json.dumps({**GOOD, "title": "Zakaz uratuje 50 osób."}, ensure_ascii=False)
        chat, calls = fake_chat([bad, bad])
        with mock.patch.object(L, "chat", chat):
            self.assertIsNone(L.summarize("Czy wprowadzić limit?", {}, FACTS))
        self.assertEqual(len(calls), 2)

    def test_bad_input(self):
        self.assertIsNone(L.summarize("q", {}, {}))
        self.assertIsNone(L.summarize("q", {}, None))


@unittest.skipUnless(os.environ.get("ZP_LIVE"), "test na żywo: ustaw ZP_LIVE=1")
class Live(unittest.TestCase):
    def test_understand_15(self):
        ok_fields = total = 0
        times = []
        for q, exp in QUESTIONS:
            t = time.time()
            res = L.understand(q)
            times.append(time.time() - t)
            self.assertIsNotNone(res, q)
            if exp.get("off_topic"):
                self.assertTrue(res.get("off_topic"), q)
                continue
            self.assertTrue(res["statement"].startswith("Ta osoba popiera "))
            got = dict(res["u"], is_proposal=res["is_proposal"])
            for k, v in exp.items():
                total += 1
                ok_fields += got[k] == v
                if got[k] != v:
                    print(f"\n  różnica: {q!r} {k}={got[k]!r}, oczekiwano {v!r}")
        times.sort()
        print(f"\n  understand: {ok_fields}/{total} pól, mediana {times[len(times) // 2]:.2f}s, max {times[-1]:.2f}s,"
              f" tokeny {L.USAGE}")
        self.assertGreaterEqual(ok_fields / total, 0.9)

    def test_summarize(self):
        res = L.summarize("Czy wprowadzić limit 12 km/h dla hulajnóg w centrum i zakaz wypożyczeń w weekendowe noce?",
                          {"vehicle": 1, "time": "wn", "place": "Stare Miasto"}, FACTS)
        self.assertIsNotNone(res)
        self.assertEqual(L.check_summary(res, FACTS), [])
        print("\n ", json.dumps(res, ensure_ascii=False), L.USAGE)


if __name__ == "__main__":
    unittest.main()
