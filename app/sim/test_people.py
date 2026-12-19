"""Testy bez sieci: python3 -m unittest app/sim/test_people.py (albo python3 app/sim/test_people.py)."""
import os, sys, tempfile, unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import people


def prof(i, **kw):
    p = {"id": i, "lon": 16.9, "lat": 52.4, "osiedle": "Jeżyce", "wiek": 40, "plec": "K", "status": "pracuje",
         "wyksztalcenie": "wyższe", "gospodarstwo": "para", "dzieci": False, "auto": True, "transport": "auto",
         "opis": f"Osoba {i}."}
    p.update(kw)
    return p


class Aggregate(unittest.TestCase):
    def test_overall_is_mean_of_probabilities(self):
        ps = [prof(i) for i in range(4)]
        out = people.aggregate("S", ps, [0.0, 0.2, 0.6, 1.0])
        self.assertEqual(out["overall"], 45.0)
        self.assertEqual(out["n"], 4)
        self.assertEqual(out["ids"], [0, 1, 2, 3])

    def test_margin(self):
        same = people.aggregate("S", [prof(i) for i in range(50)], [0.3] * 50)
        self.assertEqual(same["margin"], 0.0)
        spread = [0.0, 1.0] * 50
        m = people.bootstrap_margin(spread)
        # teoretycznie 1,96 * 0,5 / sqrt(100) ≈ 9,8 pkt
        self.assertTrue(7.5 < m < 12.0, m)
        self.assertEqual(m, people.bootstrap_margin(spread))  # powtarzalne

    def test_groups_skip_small(self):
        ps = [prof(i, wiek=70, status="emeryt") for i in range(15)] + [prof(100 + i, status="student", wiek=21)
                                                                        for i in range(14)]
        votes = [0.8] * 15 + [0.2] * 14
        g = {x["label"]: x for x in people.aggregate("S", ps, votes)["groups"]}
        self.assertEqual(g["Seniorzy 65+"], {"label": "Seniorzy 65+", "pct": 80.0, "n": 15})
        self.assertNotIn("Uczniowie i studenci", g)  # n=14 < 15
        self.assertEqual(g["Kobiety"]["n"], 29)

    def test_rower_or_hulajnoga(self):
        ps = [prof(i, transport="rower") for i in range(10)] + [prof(10 + i, transport="hulajnoga") for i in range(10)]
        g = {x["label"]: x for x in people.aggregate("S", ps, [0.1] * 10 + [0.3] * 10)["groups"]}
        self.assertEqual(g["Jeżdżący rowerem lub hulajnogą"]["n"], 20)
        self.assertAlmostEqual(g["Jeżdżący rowerem lub hulajnogą"]["pct"], 20.0)

    def test_persons(self):
        ps = [prof(1, plec="K", status="emeryt", wiek=74), prof(2, plec="M", status="student", wiek=22),
              prof(3, plec="M", wiek=41), prof(4), prof(5)]
        out = people.aggregate("S", ps, [0.9, 0.05, 0.5, 0.4, 0.6])
        ids = [p["id"] for p in out["persons"]]
        self.assertEqual(ids, [1, 2, 3])  # za, przeciw, mediana
        self.assertEqual(out["persons"][0]["label"], "Emerytka, 74 lata, Jeżyce")
        self.assertEqual(out["persons"][1]["label"], "Student, 22 lata, Jeżyce")
        self.assertEqual(out["persons"][2]["label"], "Mężczyzna, 41 lat, Jeżyce")
        self.assertEqual(out["persons"][0]["pct"], 90.0)

    def test_persons_distinct_for_one_profile(self):
        out = people.aggregate("S", [prof(7)], [0.5])
        self.assertEqual(len(out["persons"]), 1)

    def test_no_touched(self):
        out = people.aggregate("S", [prof(1)], [0.5])
        self.assertIsNone(out["touched"])
        self.assertIsNone(out["rest"])


class Touched(unittest.TestCase):
    def setUp(self):
        self.ps = [
            prof(1, transport="hulajnoga", wiek=19, auto=False, osiedle="Wilda"),
            prof(2, transport="hulajnoga", wiek=35, auto=True, osiedle="Jeżyce"),
            prof(3, transport="rower", wiek=30, dzieci=True, osiedle="Wilda"),
            prof(4, transport="auto", wiek=70, osiedle="Rataje"),
        ]
        self.votes = [0.1, 0.3, 0.5, 0.9]

    def split(self, where, label="Dotknięci"):
        out = people.aggregate("S", self.ps, self.votes, {"label": label, "where": where})
        return out["touched"], out["rest"]

    def test_transport(self):
        t, r = self.split({"transport": ["hulajnoga"]})
        self.assertEqual(t, {"label": "Dotknięci", "pct": 20.0, "n": 2})
        self.assertEqual(r, {"pct": 70.0, "n": 2})

    def test_and_of_keys(self):
        t, r = self.split({"transport": ["hulajnoga", "rower"], "osiedle": ["Wilda"]})
        self.assertEqual((t["n"], t["pct"]), (2, 30.0))
        self.assertEqual(r["n"], 2)

    def test_age_inclusive(self):
        t, _ = self.split({"wiek": [30, 70]})
        self.assertEqual(t["n"], 3)
        t, _ = self.split({"wiek": [65, None]})
        self.assertEqual(t["n"], 1)

    def test_bool_keys(self):
        self.assertEqual(self.split({"dzieci": True})[0]["n"], 1)
        self.assertEqual(self.split({"auto": False})[0]["n"], 1)
        self.assertEqual(self.split({"auto": True, "transport": ["hulajnoga"]})[0]["n"], 1)

    def test_empty_where_matches_all(self):
        t, r = self.split({})
        self.assertEqual(t["n"], 4)
        self.assertEqual(r, {"pct": None, "n": 0})

    def test_nobody(self):
        t, r = self.split({"osiedle": ["Kiekrz"]})
        self.assertEqual(t, {"label": "Dotknięci", "pct": None, "n": 0})
        self.assertEqual(r["n"], 4)


class Sample(unittest.TestCase):
    def test_stratified_and_reproducible(self):
        ps = [prof(i, wiek=w) for i, w in enumerate([16] * 100 + [20] * 100 + [30] * 400 + [50] * 200 + [70] * 200)]
        a = people.stratified_sample(ps, 100)
        b = people.stratified_sample(ps, 100)
        self.assertEqual([p["id"] for p in a], [p["id"] for p in b])
        self.assertEqual(len(a), 100)
        cnt = {}
        for p in a:
            cnt[p["wiek"]] = cnt.get(p["wiek"], 0) + 1
        self.assertEqual(cnt, {16: 10, 20: 10, 30: 40, 50: 20, 70: 20})
        self.assertEqual([p["id"] for p in a], sorted(p["id"] for p in a))

    def test_none_or_too_big_is_all(self):
        ps = [prof(i) for i in range(5)]
        self.assertEqual(people.stratified_sample(ps, None), ps)
        self.assertEqual(people.stratified_sample(ps, 50), ps)

    def test_rounding_sums_to_n(self):
        ps = [prof(i, wiek=[10, 20, 30][i % 3]) for i in range(10)]
        self.assertEqual(len(people.stratified_sample(ps, 7)), 7)


class Wording(unittest.TestCase):
    def test_negate(self):
        self.assertEqual(people.negate("Ta osoba popiera zakaz X."), "Ta osoba nie popiera zakaz X.")
        self.assertEqual(people.negate("Ta osoba nie popiera zakazu X."), "Ta osoba popiera zakazu X.")
        self.assertEqual(people.negate("Ta osoba uważa, że X."), "Ta osoba nie uważa, że X.")
        self.assertTrue(people.negate("Zakaz X jest dobry.").startswith("Ta osoba nie zgadza się"))

    def test_combine_both(self):
        pa = [0.1, 0.5, 0.9]
        pn = [0.8, 0.5, 0.2]
        votes, w = people.combine(pa, pn)
        self.assertEqual(w["mode"], "obie wersje")
        self.assertAlmostEqual(votes[0], 0.15)
        self.assertAlmostEqual(votes[2], 0.85)

    def test_combine_fallback_when_negation_is_noise(self):
        pa = [0.1, 0.5, 0.9, 0.3]
        pn = [0.3, 0.5, 0.6, 0.2]  # zaprzeczenie rośnie razem z poparciem → korelacja ujemna
        votes, w = people.combine(pa, pn)
        self.assertEqual(w["mode"], "tylko twierdząca")
        self.assertEqual(votes, pa)


class SimulateOffline(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.patches = [
            mock.patch.object(people, "CACHE_DIR", self.tmp.name),
            mock.patch.object(people, "_env", lambda: {"PCSS_BASE_URL": "http://x", "PCSS_API_KEY": "k"}),
            mock.patch.object(people.time, "sleep", lambda s: None),
        ]
        for p in self.patches:
            p.start()
        self.ps = [prof(i, wiek=20 + i, opis=f"opis {i}") for i in range(30)]

    def tearDown(self):
        for p in self.patches:
            p.stop()
        self.tmp.cleanup()

    def fake(self, fail_ids=(), flaky_ids=()):
        calls = {}

        def post(base, key, state, questions):
            i = int(state.rsplit(" ", 1)[1])
            calls[i] = calls.get(i, 0) + 1
            if i in fail_ids or (i in flaky_ids and calls[i] == 1):
                raise OSError("boom")
            pa = i / 30
            return {"answers": {"za": {"noul": pa}, "nie": {"noul": 1 - pa}}, "usage": {"input_tokens": 280}}
        return post, calls

    def test_run_retry_errors_and_cache(self):
        post, calls = self.fake(fail_ids={3}, flaky_ids={5})
        prog = []
        with mock.patch.object(people, "_post", post):
            out = people.simulate("Ta osoba popiera X.", self.ps, on_progress=lambda d, t: prog.append((d, t)))
        self.assertEqual(out["n"], 29)
        self.assertEqual(out["errors"], 1)
        self.assertEqual(calls[3], people.RETRIES)
        self.assertEqual(calls[5], 2)
        self.assertNotIn(3, out["ids"])
        self.assertEqual(out["tokens"], 29 * 280)
        self.assertFalse(out["cached"])
        self.assertEqual(prog[-1], (30, 30))
        self.assertEqual(len(out["votes"]), len(out["ids"]))
        # 1 błąd na 30 > 1% → bez zapisu do pamięci
        self.assertEqual(os.listdir(self.tmp.name), [])

    def test_cache_hit(self):
        post, calls = self.fake()
        with mock.patch.object(people, "_post", post):
            a = people.simulate("Ta osoba popiera X.", self.ps, sample=20)
        self.assertEqual(a["n"], 20)

        def boom(*a, **k):
            raise AssertionError("nie powinno wołać sieci")
        with mock.patch.object(people, "_post", boom):
            b = people.simulate("Ta osoba popiera X.", self.ps, sample=20,
                                touched={"label": "Starsi", "where": {"wiek": [40, 99]}})
        self.assertTrue(b["cached"])
        self.assertEqual(b["overall"], a["overall"])
        self.assertEqual(b["touched"]["n"], sum(1 for p in self.ps if p["id"] in b["ids"] and p["wiek"] >= 40))

    def test_fatal_stops(self):
        def post(*a, **k):
            raise people._Fatal("PCSS HTTP 401")
        with mock.patch.object(people, "_post", post):
            with self.assertRaises(RuntimeError):
                people.simulate("Ta osoba popiera X.", self.ps)


if __name__ == "__main__":
    unittest.main()
