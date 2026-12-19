# Przestrzen (SEWIK realne): infrastruktura rowerowa, przejazdy, Hop&Go, osiedla, hotspoty i ich stabilnosc.
# Uruchom: python3 -I d_przestrzen.py <katalog hackathon> <sewik_xml_poznan_lite.json>
import json, sys, math, collections as C

H, LJ = sys.argv[1], sys.argv[2]
DP = H + '/dane_publiczne/'
ev = [e for e in json.load(open(LJ)) if e['lon'] and e['lat'] and 16.7 < e['lon'] < 17.15 and 52.28 < e['lat'] < 52.52]
print('zdarzenia z poprawnymi wspolrzednymi', len(ev))
pct = lambda a, b: f"{100*a/b:.1f}% ({a}/{b})" if b else "-"
LAT0 = 52.4; KX = 111320 * math.cos(math.radians(LAT0)); KY = 110540
P = lambda lon, lat: (lon * KX, lat * KY)
# --- siec rowerowa
rw = json.load(open(DP + 'rowery.geojson'))['features']
CELL = 100
segs = C.defaultdict(list)
def addseg(a, b, typ):
    ax, ay = P(*a); bx, by = P(*b)
    for cx in range(int(min(ax, bx) // CELL) - 1, int(max(ax, bx) // CELL) + 2):
        for cy in range(int(min(ay, by) // CELL) - 1, int(max(ay, by) // CELL) + 2):
            segs[(cx, cy)].append((ax, ay, bx, by, typ))
for f in rw:
    c = f['geometry']['coordinates']; t = f['properties']['OPIS_NAZWA']
    for a, b in zip(c, c[1:]): addseg(a, b, t)
def dseg(px, py, s):
    ax, ay, bx, by, _ = s
    dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy
    t = 0 if L == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))
def nearest(lon, lat, filt=None, R=3):
    px, py = P(lon, lat); cx, cy = int(px // CELL), int(py // CELL); best = 9e9
    for i in range(cx - R, cx + R + 1):
        for j in range(cy - R, cy + R + 1):
            for s in segs.get((i, j), ()):
                if filt and s[4] not in filt: continue
                best = min(best, dseg(px, py, s))
    return best
groups = {
    'rower/hul + auto': [e for e in ev if (e['bike'] or e['scoot']) and e['motor']],
    'rower/hul bez auta': [e for e in ev if (e['bike'] or e['scoot']) and not e['motor']],
    'tylko pojazdy silnikowe (odniesienie)': [e for e in ev if not (e['bike'] or e['scoot']) and not e['ped_motor']],
}
for k, E in groups.items():
    d_any = [nearest(e['lon'], e['lat']) for e in E]
    d_prz = [nearest(e['lon'], e['lat'], {'Przejazd'}) for e in E]
    print(k, len(E), '| <=20 m od infrastr. rower.', pct(sum(d <= 20 for d in d_any), len(E)), '| <=15 m od przejazdu rower.', pct(sum(d <= 15 for d in d_prz), len(E)),
          '| >100 m od jakiejkolwiek infrastr.', pct(sum(d > 100 for d in d_any), len(E)))
# per rok dla rower/hul+auto: udzial przy przejezdzie
E = groups['rower/hul + auto']
for y in range(2018, 2025):
    Ey = [e for e in E if e['yr'] == y]
    print('  przy przejezdzie (<=15 m)', y, pct(sum(nearest(e['lon'], e['lat'], {'Przejazd'}) <= 15 for e in Ey), len(Ey)))
# --- Hop&Go
hg = [f['geometry']['coordinates'] for f in json.load(open(DP + 'hopgo.geojson'))['features']]
hgp = [P(*c) for c in hg]
def near_hg(e, r):
    px, py = P(e['lon'], e['lat'])
    return any(math.hypot(px - x, py - y) <= r for x, y in hgp)
print('\nHop&Go punktow', len(hg))
for lab, E in [('hulajnoga', [e for e in ev if e['scoot']]), ('rower 2022-24', [e for e in ev if e['bike'] and e['yr'] >= 2022]), ('wszystkie 2022-24', [e for e in ev if e['yr'] >= 2022])]:
    print(' ', lab, len(E), '<=100 m od Hop&Go', pct(sum(near_hg(e, 100) for e in E), len(E)), '<=200 m', pct(sum(near_hg(e, 200) for e in E), len(E)))
# --- osiedla
os_ = json.load(open(DP + 'osiedla.geojson'))['features']
def pip(x, y, ring):
    ins = False; n = len(ring)
    for i in range(n):
        x1, y1 = ring[i]; x2, y2 = ring[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1 + 1e-15) + x1: ins = not ins
    return ins
def district(lon, lat):
    for f in os_:
        g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for poly in polys:
            if pip(lon, lat, poly[0]) and not any(pip(lon, lat, h) for h in poly[1:]):
                return f['properties']['NAZWA']
    return None
pop = {f['properties']['NAZWA']: f['properties']['LICZBA_MIESZKANCOW'] for f in os_}
print('\nludnosc osiedli suma', sum(pop.values()))
L = [e for e in ev if e['bike'] or e['scoot']]
for e in L: e['os'] = district(e['lon'], e['lat'])
c1 = C.Counter(e['os'] for e in L if e['yr'] <= 2021); c2 = C.Counter(e['os'] for e in L if e['yr'] >= 2022)
rows = []
for k in pop:
    rows.append((k, pop[k], c1[k], c2[k], 1e4 * (c1[k] / 4) / pop[k], 1e4 * (c2[k] / 3) / pop[k]))
rows.sort(key=lambda r: -(r[2] + r[3]))
print('osiedle | ludnosc | zdarz 2018-21 | 2022-24 | /10k/rok 18-21 | 22-24')
for r in rows[:15]: print(' ', r[0], r[1], r[2], r[3], f"{r[4]:.1f}", f"{r[5]:.1f}")
print('  poza osiedlami', c1[None], c2[None])
# korelacja rang (Spearman) liczby zdarzen 2018-21 vs 2022-24
def rank(v):
    s = sorted(range(len(v)), key=lambda i: v[i]); r = [0] * len(v)
    for k, i in enumerate(s): r[i] = k
    return r
a = rank([r[2] for r in rows]); b = rank([r[3] for r in rows]); n = len(rows)
ma, mb = sum(a) / n, sum(b) / n
rho = sum((x - ma) * (y - mb) for x, y in zip(a, b)) / math.sqrt(sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b))
print('Spearman rho liczby zdarzen osiedli 2018-21 vs 2022-24:', round(rho, 2))
cen = ['Stare Miasto', 'Centrum', 'Jeżyce', 'Wilda', 'Łazarz', 'Grunwald Północ', 'Św. Łazarz']
# --- hotspoty siatka 150 m
G = 150
cell = lambda e: (int(P(e['lon'], e['lat'])[0] // G), int(P(e['lon'], e['lat'])[1] // G))
h1 = C.Counter(cell(e) for e in L if e['yr'] <= 2021); h2 = C.Counter(cell(e) for e in L if e['yr'] >= 2022)
top = [c for c, _ in h1.most_common(20)]
print('\nhotspoty 150 m: komorek z >=1 zdarzeniem', len(set(h1) | set(h2)))
print('top20 komorek 2018-21 =', sum(h1[c] for c in top), 'zdarzen (', pct(sum(h1[c] for c in top), sum(h1.values())), ')',
      '; w 2022-24 te same komorki:', pct(sum(h2[c] for c in top), sum(h2.values())))
# oczekiwane przy losowosci: srednia liczba 2022-24 w losowych komorkach z >=1 zdarzeniem 2018-21
cells1 = [c for c in h1]
print('  srednio w 2022-24 na komorke z top20:', round(sum(h2[c] for c in top) / 20, 2), 'vs na dowolna komorke z >=1 zdarzeniem w 2018-21:', round(sum(h2[c] for c in cells1) / len(cells1), 2))
# nazwy top komorek
names = C.defaultdict(C.Counter)
for e in L: names[cell(e)][e['ul']] += 1
for c in top[:12]:
    print('  ', names[c].most_common(2), h1[c], '->', h2[c])
json.dump({'osiedla': rows}, open(LJ.replace('_lite.json', '_osiedla.json'), 'w'), ensure_ascii=False)
