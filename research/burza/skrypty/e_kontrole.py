# Kontrole: kod B1 vs odleglosc od przejazdu; wersje liczb 60+ z briefu; pierwszy cieply weekend; pogoda vs policja; profil godzinowy policja vs szpital.
# Uruchom: python3 -I e_kontrole.py <katalog hackathon>
import json, sys, math, collections as C, datetime as D, statistics as S, importlib.util
H = sys.argv[1]; B = H + '/research/burza/5_skrypty/'
spec = importlib.util.spec_from_file_location('dp', B + 'd_przestrzen.py')
pct = lambda a, b: f"{100*a/b:.1f}% ({a}/{b})" if b else "-"
full = json.load(open(B + 'sewik_xml_poznan.json'))
lite = json.load(open(B + 'sewik_xml_poznan_lite.json'))
# B1 vs Przejazd: odleglosc mediana
import math
LAT0 = 52.4; KX = 111320 * math.cos(math.radians(LAT0)); KY = 110540
rw = json.load(open(H + '/dane_publiczne/rowery.geojson'))['features']
prz = []
for f in rw:
    if f['properties']['OPIS_NAZWA'] == 'Przejazd':
        c = f['geometry']['coordinates']; prz.append((sum(p[0] for p in c) / len(c) * KX, sum(p[1] for p in c) / len(c) * KY))
def dprz(lon, lat):
    x, y = lon * KX, lat * KY
    return min(math.hypot(x - a, y - b) for a, b in prz)
withB1 = [(f, l) for f, l in zip(full, lite) if l['lon'] and 'B1' in f['chmz']]
other = [(f, l) for f, l in zip(full, lite) if l['lon'] and (l['bike'] or l['scoot']) and l['motor'] and 'B1' not in f['chmz']]
for lab, X in [('B1', withB1), ('rower+auto bez B1', other[:600])]:
    d = sorted(dprz(l['lon'], l['lat']) for f, l in X)
    print(lab, len(d), 'mediana odl. do srodka przejazdu', round(S.median(d)), 'm; <=30 m', pct(sum(x <= 30 for x in d), len(d)), '<=60 m', pct(sum(x <= 60 for x in d), len(d)))
print('B1 a rodzaj pojazdu: z rowerem/hul', sum(1 for f, l in withB1 if l['bike'] or l['scoot']), 'z', len(withB1))
# przyczyny kierowcy w zdarzeniach B1
BIKE = {'IS101', 'IS201', 'IS240', 'IS241'}
print('przyczyny kierowcow aut przy B1', C.Counter(c for f, l in withB1 for o in f['os'] if o['poj'] and o['poj'] not in BIKE for c in o['spsz']).most_common(5))
print('B1 udzial wg lat (wsrod rower/hul+auto):')
for y in range(2018, 2025):
    X = [(f, l) for f, l in zip(full, lite) if l['yr'] == y and (l['bike'] or l['scoot']) and l['motor']]
    print('  ', y, pct(sum('B1' in f['chmz'] for f, l in X), len(X)))

# --- szpital: wersje liczb 60+
rows = [json.loads(x) for x in open(H + '/out/odczyt_pelny.jsonl')]
first = {}
for r in rows:
    if r['id'] not in first or r['dn'] < first[r['id']]['dn']: first[r['id']] = r
cases = list(first.values())
for lab, f in [('rower 60+ wszystkie role', lambda x: x['pojazd'] == 'ROWER'), ('rower 60+ kier+niejasna', lambda x: x['pojazd'] == 'ROWER' and x['rola'] in ('KIERUJACY', 'NIEJASNA'))]:
    s = [x for x in cases if f(x) and x['wiek'] is not None and x['wiek'] >= 60]
    print(lab, 'hosp', pct(sum(x['hosp'] for x in s), len(s)), 'zlam', pct(sum(x['uraz'] == 'ZLAMANIE' for x in s), len(s)))
s = [x for x in rows if x['pojazd'] == 'ROWER' and x['wiek'] is not None and x['wiek'] >= 60]
print('[notatki] rower 60+ hosp', pct(sum(x['hosp'] for x in s), len(s)), 'zlam', pct(sum(x['uraz'] == 'ZLAMANIE' for x in s), len(s)))
sc = [x for x in cases if x['pojazd'] == 'HULAJNOGA' and x['wiek'] is not None]
print('hul 60+ wszystkie role', pct(sum(x['wiek'] >= 60 for x in sc), len(sc)), '<16', pct(sum(x['wiek'] < 16 for x in sc), len(sc)), '<13', pct(sum(x['wiek'] < 13 for x in sc), len(sc)))
# grupy wiekowe: hosp i zlamanie (szpital) dla rowerzystow-kierujacych
def ag(a):
    return '0-12' if a < 13 else '13-15' if a < 16 else '16-18' if a < 19 else '19-29' if a < 30 else '30-44' if a < 45 else '45-59' if a < 60 else '60+'
for g in ['0-12', '13-15', '16-18', '19-29', '30-44', '45-59', '60+']:
    s = [x for x in cases if x['wiek'] is not None and ag(x['wiek']) == g and x['rola'] == 'KIERUJACY']
    print('  szpital', g, len(s), 'hosp', pct(sum(x['hosp'] for x in s), len(s)), 'zlam', pct(sum(x['uraz'] == 'ZLAMANIE' for x in s), len(s)))

# --- pogoda
W = json.load(open(H + '/dane_publiczne/pogoda_poznan_godzinowa.json'))['hourly']
print('pogoda od', W['time'][0], 'do', W['time'][-1])
tmax = C.defaultdict(lambda: -99); rain = C.Counter()
for t, T, p in zip(W['time'], W['temperature_2m'], W['precipitation']):
    if T is None: continue
    d = t[:10]; h = int(t[11:13])
    if 8 <= h <= 20: tmax[d] = max(tmax[d], T); rain[d] += p or 0
hosp_day = C.Counter(x['dk'][:10] for x in cases)
pol_day = C.Counter(l['dt'][:10] for l in lite if l['bike'] or l['scoot'])
def first_warm(y, thr=18):
    d = D.date(y, 3, 1)
    while d.month < 6:
        if d.weekday() >= 5 and tmax.get(d.isoformat(), -99) >= thr: return d
        d += D.timedelta(days=1)
print('\nPierwszy cieply dzien weekendowy (tmax>=18) i porownanie z dniami weekendowymi o podobnej temp. (+-2C) w ciagu kolejnych 8 tygodni')
for src, cnt, yrs in [('szpital', hosp_day, range(2022, 2027)), ('policja', pol_day, range(2022, 2025))]:
    fw_tot = ref_tot = 0; refn = 0
    for y in yrs:
        fw = first_warm(y)
        if not fw: continue
        days = [fw] + ([fw + D.timedelta(days=1)] if (fw + D.timedelta(days=1)).weekday() == 6 else [])
        c = sum(cnt[d.isoformat()] for d in days) / len(days)
        T0 = tmax[fw.isoformat()]
        ref = [cnt[(fw + D.timedelta(days=k)).isoformat()] for k in range(7, 57) if (fw + D.timedelta(days=k)).weekday() >= 5 and abs(tmax[(fw + D.timedelta(days=k)).isoformat()] - T0) <= 2 and rain[(fw + D.timedelta(days=k)).isoformat()] < 1]
        r = S.mean(ref) if ref else float('nan')
        print(f"  {src} {y}: {fw} tmax {T0:.0f}C deszcz {rain[fw.isoformat()]:.1f}mm  przypadkow/dzien {c:.1f}  vs podobne weekendy {r:.1f} (n={len(ref)})")
# temperatura vs policja (dni 2022-2024)
print('\nPolicja: zdarzenia rower/hul na dzien wg tmax (2022-2024)')
bins = C.defaultdict(list)
d = D.date(2022, 1, 1)
while d <= D.date(2024, 12, 31):
    t = tmax.get(d.isoformat())
    if t is not None and t > -90: bins[min(30, max(-5, int(t // 5) * 5))].append((pol_day[d.isoformat()], hosp_day[d.isoformat()], d.weekday() < 5, rain[d.isoformat()]))
    d += D.timedelta(days=1)
for k in sorted(bins):
    v = bins[k]
    print(f"  tmax {k}..{k+5}C dni {len(v)} policja {S.mean(x[0] for x in v):.2f}/dzien szpital {S.mean(x[1] for x in v):.2f}/dzien  ratio szpital/policja {S.mean(x[1] for x in v)/max(.01,S.mean(x[0] for x in v)):.1f}")
for lab, f in [('roboczy', lambda x: x[2]), ('weekend', lambda x: not x[2])]:
    v = [x for k in bins for x in bins[k] if f(x) and k >= 15]
    print(f"  tmax>=15 {lab}: policja {S.mean(x[0] for x in v):.2f} szpital {S.mean(x[1] for x in v):.2f}")
for lab, f in [('sucho', lambda x: x[3] < 0.5), ('deszcz>=2mm', lambda x: x[3] >= 2)]:
    v = [x for k in bins for x in bins[k] if f(x) and k >= 15]
    print(f"  tmax>=15 {lab}: dni {len(v)} policja {S.mean(x[0] for x in v):.2f} szpital {S.mean(x[1] for x in v):.2f}")

# --- profil godzinowy i dni tygodnia: policja (2018-24 rower/hul) vs szpital
ph = C.Counter(l['h'] for l in lite if l['bike'] or l['scoot']); np_ = sum(ph.values())
hh = C.Counter(int(x['dk'][11:13]) for x in cases)
print('\nGodzina: policja% | szpital%')
for h in range(24): print(f"  {h:02d} {100*ph[h]/np_:5.1f} | {100*hh[h]/len(cases):5.1f}")
pw = C.Counter(D.datetime.fromisoformat(l['dt'][:19]).weekday() for l in lite if l['bike'] or l['scoot'])
hw = C.Counter(D.datetime.strptime(x['dk'], '%Y-%m-%d %H:%M').weekday() for x in cases)
print('Dzien tyg policja', [f"{100*pw[i]/np_:.1f}" for i in range(7)], 'szpital', [f"{100*hw[i]/len(cases):.1f}" for i in range(7)])
# szpital: czy kierujacy dorosli maja szczyty dojazdowe w dni robocze?
wd = [x for x in cases if D.datetime.strptime(x['dk'], '%Y-%m-%d %H:%M').weekday() < 5 and x['wiek'] and 19 <= x['wiek'] < 60]
c = C.Counter(int(x['dk'][11:13]) for x in wd)
print('szpital dorosli 19-59 dni robocze godz 7-9:', pct(sum(c[h] for h in (7, 8)), len(wd)), ' policja wszyscy 7-9:', pct(ph[7] + ph[8], np_))
# policja vs szpital: pojazd silnikowy
print('szpital: potracenie/zderzenie', pct(sum(x['mech'] in ('POTRACENIE', 'ZDERZENIE') for x in cases), len(cases)))
