# Analiza danych SOR (syntetycznych): odtworzenie liczb z briefu + nowe przekroje.
# Uruchom: python3 -I a_szpital.py <katalog hackathon>
import json, sys, collections as C, datetime as D, math

H = sys.argv[1]
rows = [json.loads(l) for l in open(H + '/out/odczyt_pelny.jsonl')]
# najwczesniejsza notatka per przypadek
first = {}
for r in rows:
    key = (r['dn'], r['dk'])
    if r['id'] not in first or key < (first[r['id']]['dn'], first[r['id']]['dk']):
        first[r['id']] = r
cases = list(first.values())
n = len(cases)
pct = lambda a, b: f"{100*a/b:.1f}% ({a}/{b})" if b else "-"
def share(lst, f):
    return pct(sum(1 for x in lst if f(x)), len(lst))
print('== ODTWORZENIE ==')
print('notatki', len(rows), 'przypadki', n)
print('rower', share(cases, lambda x: x['pojazd'] == 'ROWER'))
print('elektr.', share(cases, lambda x: x['naped'] == 'ELEKTRYCZNY'))
for m in ['UPADEK', 'POTRACENIE', 'ZDERZENIE', 'NIEUSTALONY']:
    print('mech', m, share(cases, lambda x: x['mech'] == m))
print('pieszy', share(cases, lambda x: x['rola'] == 'PIESZY'))
print('glowa', share(cases, lambda x: x['glowa']))
print('hosp', share(cases, lambda x: x['hosp']))
print('zlamanie', share(cases, lambda x: x['uraz'] == 'ZLAMANIE'))
print('alk TAK', share(cases, lambda x: x['alkohol'] == 'TAK'))
hr = lambda x: int(x['dk'][11:13])
night = [x for x in cases if hr(x) >= 22 or hr(x) < 6]
print('alk TAK noc 22-6', share(night, lambda x: x['alkohol'] == 'TAK'))
night2 = [x for x in cases if hr(x) >= 20 or hr(x) < 6]
print('alk TAK noc 20-6', share(night2, lambda x: x['alkohol'] == 'TAK'))
print('[notatki] kask brak', share(rows, lambda x: x['kask'] == 'BRAK_DANYCH'))
print('[notatki] alk brak', share(rows, lambda x: x['alkohol'] == 'BRAK_DANYCH'))
print('[notatki] przyt brak', share(rows, lambda x: x['przytomnosc'] == 'BRAK_DANYCH'))
print('[przypadki] kask brak', share(cases, lambda x: x['kask'] == 'BRAK_DANYCH'))
print('[przypadki] alk brak', share(cases, lambda x: x['alkohol'] == 'BRAK_DANYCH'))
print('[przypadki] przyt brak', share(cases, lambda x: x['przytomnosc'] == 'BRAK_DANYCH'))
for k in ['TAK', 'NIE']:
    s = [x for x in cases if x['kask'] == k]
    print('kask', k, 'glowa', share(s, lambda x: x['glowa']), 'hosp', share(s, lambda x: x['hosp']))
    s2 = [x for x in rows if x['kask'] == k]
    print('  [notatki] kask', k, 'glowa', share(s2, lambda x: x['glowa']), 'hosp', share(s2, lambda x: x['hosp']))
riders = [x for x in cases if x['rola'] == 'KIERUJACY' and x['wiek'] is not None]
sc = [x for x in riders if x['pojazd'] == 'HULAJNOGA']
bk = [x for x in riders if x['pojazd'] == 'ROWER']
print('hulajnoga <16', share(sc, lambda x: x['wiek'] < 16), '<13', share(sc, lambda x: x['wiek'] < 13))
print('rower <16', share(bk, lambda x: x['wiek'] < 16))
print('hulajnoga 60+', share(sc, lambda x: x['wiek'] >= 60))
b60 = [x for x in bk if x['wiek'] >= 60]
print('rower 60+ hosp', share(b60, lambda x: x['hosp']), 'zlam', share(b60, lambda x: x['uraz'] == 'ZLAMANIE'))
# prawo: 3.03.2026 i 3.06.2026
pre = [x for x in sc if x['dk'] < '2026-03-03']; post = [x for x in sc if x['dk'] >= '2026-03-03']
print('hul <13 przed', share(pre, lambda x: x['wiek'] < 13), 'po', share(post, lambda x: x['wiek'] < 13))
for lab, s in [('przed', [x for x in riders if x['dk'] < '2026-06-03' and x['wiek'] < 16]), ('po', [x for x in riders if x['dk'] >= '2026-06-03' and x['wiek'] < 16])]:
    print('kask TAK <16', lab, share(s, lambda x: x['kask'] == 'TAK'))
# sezonowosc tego samego okresu (mar-paz) w latach poprzednich jako kontrola
for y in range(2022, 2027):
    s = [x for x in sc if x['dk'][:4] == str(y) and '03-03' <= x['dk'][5:10] <= '10-12']
    print('  kontrola hul <13 mar-paz', y, share(s, lambda x: x['wiek'] < 13))

print('\n== PROFILE CZASOWE ==')
def agegrp(a):
    if a is None: return 'brak'
    if a < 13: return '0-12'
    if a < 16: return '13-15'
    if a < 19: return '16-18'
    if a < 30: return '19-29'
    if a < 45: return '30-44'
    if a < 60: return '45-59'
    return '60+'
G = ['0-12', '13-15', '16-18', '19-29', '30-44', '45-59', '60+']
dt = lambda x: D.datetime.strptime(x['dk'], '%Y-%m-%d %H:%M')
print('godzina x wiek (udzial % w grupie)')
hb = lambda h: f"{h:02d}"
byg = C.defaultdict(C.Counter)
for x in cases:
    byg[agegrp(x['wiek'])][hr(x)] += 1
print('h    ' + ' '.join(f"{g:>6}" for g in G) + '   all')
tot = C.Counter(hr(x) for x in cases)
for h in range(24):
    print(hb(h), '  ' + ' '.join(f"{100*byg[g][h]/max(1,sum(byg[g].values())):6.1f}" for g in G), f"{100*tot[h]/n:6.1f}")
print('liczebnosc grup', {g: sum(byg[g].values()) for g in G + ['brak']})
print('dzien tygodnia x wiek')
byd = C.defaultdict(C.Counter)
for x in cases:
    byd[agegrp(x['wiek'])][dt(x).weekday()] += 1
for g in G:
    t = sum(byd[g].values())
    print(g, ' '.join(f"{100*byd[g][d]/t:5.1f}" for d in range(7)))
t = C.Counter(dt(x).weekday() for x in cases)
print('all', ' '.join(f"{100*t[d]/n:5.1f}" for d in range(7)))
# dzieci: dni szkolne 7-8 i 13-16 vs weekend
kids = [x for x in cases if x['wiek'] is not None and x['wiek'] < 16]
def wk_school(x):
    d = dt(x); return d.weekday() < 5
print('dzieci <16 w dni robocze godz 7-8:', share([x for x in kids if wk_school(x)], lambda x: hr(x) in (7, 8)),
      ' dorosli 19-59:', share([x for x in cases if x['wiek'] and 19 <= x['wiek'] < 60 and wk_school(x)], lambda x: hr(x) in (7, 8)))
# piatek/sobota noc
nightfn = lambda x: hr(x) >= 22 or hr(x) < 4
print('noc 22-4 udzial: wszystkie', share(cases, nightfn))
for d in range(7):
    s = [x for x in cases if (dt(x) - D.timedelta(hours=4)).weekday() == d]
    print('  noc po dniu', d, share(s, nightfn))

print('\n== WAKACJE vs ROK SZKOLNY (dzieci) ==')
def wakacje(d):
    md = d.strftime('%m-%d')
    return '06-24' <= md <= '08-31'
for lab, f in [('0-15', lambda a: a is not None and a < 16), ('19-59', lambda a: a is not None and 19 <= a < 60), ('60+', lambda a: a is not None and a >= 60)]:
    s = [x for x in cases if f(x['wiek'])]
    w = sum(1 for x in s if wakacje(dt(x)))
    # udzial maja-czerwca-wrzesnia jako odniesienie
    print(lab, 'wakacje 24.06-31.08 udzial', pct(w, len(s)))
# udzial dzieci w przypadkach: miesiac
print('udzial <16 wg miesiaca')
for m in range(1, 13):
    s = [x for x in cases if dt(x).month == m and x['wiek'] is not None]
    print(m, share(s, lambda x: x['wiek'] < 16))

print('\n== NARODOWOSC ==')
for nat in ['Polska', 'Ukraina', 'Białoruś', 'inna_kategoria', 'nieustalony']:
    s = [x for x in cases if x['nar'] == nat]
    if not s: continue
    print(nat, len(s), 'hul', share(s, lambda x: x['pojazd'] == 'HULAJNOGA'), 'hosp', share(s, lambda x: x['hosp']),
          'kask brak', share(s, lambda x: x['kask'] == 'BRAK_DANYCH'), 'el', share(s, lambda x: x['naped'] == 'ELEKTRYCZNY'),
          'noc', share(s, nightfn), 'wiek<16', share([y for y in s if y['wiek'] is not None], lambda y: y['wiek'] < 16),
          'glowa', share(s, lambda x: x['glowa']))
    yrs = C.Counter(x['dk'][:4] for x in s); print('   lata', sorted(yrs.items()))

print('\n== CIEZKOSC wg godziny ==')
sev = lambda x: x['hosp'] or x['uraz'] == 'ZLAMANIE' or x['przytomnosc'] == 'UTRATA'
for a, b in [(0, 6), (6, 10), (10, 14), (14, 18), (18, 22), (22, 24)]:
    s = [x for x in cases if a <= hr(x) < b]
    print(f"{a}-{b}", len(s), 'hosp', share(s, lambda x: x['hosp']), 'ciezki(hosp|zlam|utr.przyt)', share(s, sev),
          'glowa', share(s, lambda x: x['glowa']), 'alk', share(s, lambda x: x['alkohol'] == 'TAK'))

print('\n== POWTORNE WIZYTY ==')
byid = C.Counter(r['id'] for r in rows)
multi = [i for i, c in byid.items() if c > 1]
print('przypadki z >1 notatka', pct(len(multi), n), 'rozklad', C.Counter(byid.values()))
gaps = []
for i in multi:
    ns = sorted([r for r in rows if r['id'] == i], key=lambda r: r['dn'])
    gaps.append((D.datetime.strptime(ns[-1]['dn'], '%Y-%m-%d %H:%M') - D.datetime.strptime(ns[0]['dn'], '%Y-%m-%d %H:%M')).days)
print('odstep dni', sorted(C.Counter(min(g, 30) for g in gaps).items()))
ctl = [first[i] for i in multi]
print('kto wraca: glowa', share(ctl, lambda x: x['glowa']), 'vs all', share(cases, lambda x: x['glowa']))
print('kto wraca: zlamanie', share(ctl, lambda x: x['uraz'] == 'ZLAMANIE'), 'vs all', share(cases, lambda x: x['uraz'] == 'ZLAMANIE'))
print('kto wraca: hul', share(ctl, lambda x: x['pojazd'] == 'HULAJNOGA'))
print('kto wraca: <16', share([x for x in ctl if x['wiek'] is not None], lambda x: x['wiek'] < 16))
print('kto wraca: 60+', share([x for x in ctl if x['wiek'] is not None], lambda x: x['wiek'] >= 60), 'vs', share([x for x in cases if x['wiek'] is not None], lambda x: x['wiek'] >= 60))
# drugi wypadek tego samego id? (id ponownie po >30 dniach)
print('max odstep', max(gaps) if gaps else None)

print('\n== PIESI POTRACENI (szpital) ==')
ped = [x for x in cases if x['rola'] == 'PIESZY']
pa = [x['wiek'] for x in ped if x['wiek'] is not None]
print('n', len(ped), 'wiek znany', len(pa), '60+', pct(sum(a >= 60 for a in pa), len(pa)), '70+', pct(sum(a >= 70 for a in pa), len(pa)),
      '<16', pct(sum(a < 16 for a in pa), len(pa)), 'mediana', sorted(pa)[len(pa)//2] if pa else None)
print('pieszy: sprawca hul?', share(ped, lambda x: x['pojazd'] == 'HULAJNOGA'), 'hosp', share(ped, lambda x: x['hosp']), 'zlam', share(ped, lambda x: x['uraz'] == 'ZLAMANIE'))
pp = [x for x in ped if x['wiek'] is not None and x['wiek'] >= 60]
print('pieszy 60+ hosp', share(pp, lambda x: x['hosp']), 'zlam', share(pp, lambda x: x['uraz'] == 'ZLAMANIE'))
print('pieszy roczne', sorted(C.Counter(x['dk'][:4] for x in ped).items()))
print('wiek ogolem (kierujacy) mediana', sorted([x['wiek'] for x in riders])[len(riders)//2])

print('\n== LATA / MIESIACE ==')
yc = C.Counter(x['dk'][:4] for x in cases)
print(sorted(yc.items()))
for y in sorted(yc):
    s = [x for x in cases if x['dk'][:4] == y]
    print(y, 'hul', share(s, lambda x: x['pojazd'] == 'HULAJNOGA'), 'el', share(s, lambda x: x['naped'] == 'ELEKTRYCZNY'),
          '<16', share([z for z in s if z['wiek'] is not None], lambda z: z['wiek'] < 16), 'hosp', share(s, lambda x: x['hosp']))
mc = C.Counter(dt(x).month for x in cases)
print('miesiac', sorted(mc.items()))
json.dump({'tot_h': [tot[h] for h in range(24)]}, open('/dev/null', 'w'))
