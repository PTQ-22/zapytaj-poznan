# Analiza SEWIK (realne dane Policji) dla Poznania 2018-2024.
# Uruchom: python3 -I c_policja.py <katalog hackathon> <sewik_xml_poznan.json>
import re, json, sys, math, collections as C, datetime as D, statistics as S

H, XJ = sys.argv[1], sys.argv[2]
ev = json.load(open(XJ))
BIKE = {'IS101', 'IS201'}; SCOOT = {'IS240', 'IS241'}
LIGHT = BIKE | SCOOT | {None}
pct = lambda a, b: f"{100*a/b:.1f}% ({a}/{b})" if b else "-"

def coord(s):
    if s is None: return None
    s = s.strip().replace(',', '.')
    if '*' in s:
        m = re.match(r"(\d+)\*(\d+)'(\d+)", s)
        if not m: return None
        dg, mn, th = m.groups()
        return int(dg) + (int(mn) + int(th) / 1000) / 60
    try: return float(s)
    except: return None
def age(o, dt):
    if not o['ur']: return None
    try:
        b = D.date.fromisoformat(o['ur'][:10]); d = D.date.fromisoformat(dt[:10])
        a = d.year - b.year - ((d.month, d.day) < (b.month, b.day))
        return a if 0 <= a < 105 else None
    except: return None
for e in ev:
    e['lon'], e['lat'] = coord(e['x']), coord(e['y'])
    e['yr'] = int(e['dt'][:4]); e['h'] = int(e['dt'][11:13]); e['d'] = D.datetime.fromisoformat(e['dt'][:19])
    pj = set(e['poj'])
    e['bike'] = bool(pj & BIKE); e['scoot'] = bool(pj & SCOOT)
    e['motor'] = any(p not in LIGHT for p in e['poj'])
    e['ped'] = [o for o in e['os'] if o['ssru'] == 'I']
    for o in e['os']: o['a'] = age(o, e['dt'])
light_ev = [e for e in ev if e['bike'] or e['scoot']]
print('zdarzenia ogolem', len(ev), 'z rowerem/hulajnoga', len(light_ev), 'rower', sum(e['bike'] for e in ev), 'hulajnoga', sum(e['scoot'] for e in ev))
print('\n== ROCZNIE ==')
print('rok  zdarz_rower zdarz_hul  ranni_rowerz ranni_hul  w tym ciezko+zab  zabici  udzial_z_motor')
riders = []  # (e, o, kind)
for e in light_ev:
    for o in e['os']:
        if o['ssru'] == 'K' and o['poj'] in BIKE | SCOOT:
            riders.append((e, o, 'rower' if o['poj'] in BIKE else 'hul'))
for y in range(2018, 2025):
    E = [e for e in light_ev if e['yr'] == y]
    R = [(e, o, k) for e, o, k in riders if e['yr'] == y]
    rb = sum(1 for e, o, k in R if k == 'rower' and o['stuc']); rh = sum(1 for e, o, k in R if k == 'hul' and o['stuc'])
    sev = sum(1 for e, o, k in R if o['stuc'] in ('RC', 'ZM', 'ZC')); dead = sum(1 for e, o, k in R if o['stuc'] in ('ZM', 'ZC'))
    print(y, sum(e['bike'] for e in E), sum(e['scoot'] for e in E), rb, rh, sev, dead, pct(sum(e['motor'] for e in E), len(E)))
inj_r = [(e, o, k) for e, o, k in riders if o['stuc']]
print('ranni kierujacy rower/hul ogolem', len(inj_r), 'na rok', round(len(inj_r) / 7, 1))
print('hulajnoga: kierujacy ogolem', sum(1 for _, _, k in riders if k == 'hul'), '<16', sum(1 for _, o, k in riders if k == 'hul' and o['a'] is not None and o['a'] < 16))
# zdarzenia wszystkie z rannymi i z rannymi rowerzystami
print('udzial z pojazdem silnikowym (wszystkie zdarzenia rower/hul)', pct(sum(e['motor'] for e in light_ev), len(light_ev)))

print('\n== PIESI: kto ich rani? ==')
def ped_stats(E, lab):
    P = [(e, o) for e in E for o in e['ped']]
    inj = [(e, o) for e, o in P if o['stuc']]
    sev = [(e, o) for e, o in P if o['stuc'] in ('RC', 'ZM', 'ZC')]
    dead = [(e, o) for e, o in P if o['stuc'] in ('ZM', 'ZC')]
    ag = [o['a'] for e, o in inj if o['a'] is not None]
    print(f"{lab}: zdarzen {len(E)}, pieszych {len(P)}, rannych/zab {len(inj)} ({len(inj)/7:.1f}/rok), ciezko+zab {len(sev)}, zabitych {len(dead)}; "
          f"wiek rannych: 60+ {pct(sum(a>=60 for a in ag), len(ag))}, 70+ {pct(sum(a>=70 for a in ag), len(ag))}, <16 {pct(sum(a<16 for a in ag), len(ag))}, mediana {S.median(ag) if ag else '-'}")
    return P, inj, sev, dead, ag
pe_light = [e for e in ev if e['ped'] and (e['bike'] or e['scoot']) and not e['motor']]
pe_motor = [e for e in ev if e['ped'] and e['motor']]
pe_bike = [e for e in pe_light if e['bike']]; pe_sc = [e for e in pe_light if e['scoot']]
a = ped_stats(pe_light, 'piesi vs rower/hulajnoga (bez pojazdu silnikowego)')
ped_stats(pe_bike, '  - rower'); ped_stats(pe_sc, '  - hulajnoga (2022-24)')
b = ped_stats(pe_motor, 'piesi vs pojazd silnikowy')
print('rocznie piesi ranni przez rower/hul vs silnikowe:')
for y in range(2018, 2025):
    l = sum(1 for e in pe_light if e['yr'] == y for o in e['ped'] if o['stuc'])
    m = sum(1 for e in pe_motor if e['yr'] == y for o in e['ped'] if o['stuc'])
    ls = sum(1 for e in pe_light if e['yr'] == y for o in e['ped'] if o['stuc'] in ('RC','ZM','ZC'))
    ms = sum(1 for e in pe_motor if e['yr'] == y for o in e['ped'] if o['stuc'] in ('RC','ZM','ZC'))
    print(' ', y, 'lekkie', l, 'ciezko', ls, '| silnikowe', m, 'ciezko', ms)
# seniorzy piesi
sen_l = sum(1 for e, o in a[1] if o['a'] is not None and o['a'] >= 60)
sen_m = sum(1 for e, o in b[1] if o['a'] is not None and o['a'] >= 60)
sen_ml = sum(1 for e, o in b[2] if o['a'] is not None and o['a'] >= 60)
print('piesi 60+ ranni: przez rower/hul', sen_l, 'przez pojazdy silnikowe', sen_m, '(ciezko/zab przez silnikowe', sen_ml, ')')
# ranni rowerzysci 60+ jako uczestnicy (sami kierujacy)
sen_r = sum(1 for e, o, k in inj_r if o['a'] is not None and o['a'] >= 60)
print('ranni kierujacy rower/hul 60+', sen_r)
# wszystkie ofiary wg roli, by pokazac proporcje
print('\n== PROPORCJE: wszyscy ranni/zabici w Poznaniu 2018-2024 ==')
cat = C.Counter(); catsev = C.Counter(); catdead = C.Counter()
for e in ev:
    for o in e['os']:
        if not o['stuc']: continue
        if o['ssru'] == 'I':
            k = 'pieszy (sprawca: rower/hul)' if (not e['motor'] and (e['bike'] or e['scoot'])) else 'pieszy (pojazd silnikowy/inne)'
        elif o['poj'] in BIKE: k = 'rowerzysta'
        elif o['poj'] in SCOOT: k = 'hulajnoga'
        else: k = 'kierowca/pasazer pojazdu silnikowego'
        cat[k] += 1
        if o['stuc'] in ('RC', 'ZM', 'ZC'): catsev[k] += 1
        if o['stuc'] in ('ZM', 'ZC'): catdead[k] += 1
T = sum(cat.values())
for k, v in cat.most_common():
    print(f"  {k}: ranni+zab {v} ({100*v/T:.1f}%), ciezko+zab {catsev[k]}, zabici {catdead[k]}")
print('  razem', T, 'ciezko+zab', sum(catsev.values()), 'zabici', sum(catdead.values()))

print('\n== KTO ZAWINIL (rower vs samochod) ==')
# spsz = przyczyny kierowcy - przypisane do osoby uznanej za sprawce
cm = [e for e in light_ev if e['motor']]
who = C.Counter()
for e in cm:
    lb = any(o['spsz'] for o in e['os'] if o['poj'] in BIKE | SCOOT)
    mb = any(o['spsz'] for o in e['os'] if o['poj'] not in LIGHT and o['poj'])
    who['oboje' if lb and mb else 'kierowca auta' if mb else 'rowerzysta/hul' if lb else 'brak'] += 1
print('zdarzenia rower/hul + pojazd silnikowy', len(cm), dict(who))
for k in ('rower', 'hul'):
    E = [e for e in cm if (e['bike'] if k == 'rower' else e['scoot'])]
    w = C.Counter()
    for e in E:
        lb = any(o['spsz'] for o in e['os'] if o['poj'] in BIKE | SCOOT)
        mb = any(o['spsz'] for o in e['os'] if o['poj'] not in LIGHT and o['poj'])
        w['oboje' if lb and mb else 'kierowca' if mb else 'lekki' if lb else 'brak'] += 1
    print(' ', k, len(E), {x: pct(v, len(E)) for x, v in w.items()})
    for y in range(2018, 2025):
        Ey = [e for e in E if e['yr'] == y]
        if not Ey: continue
        mb = sum(1 for e in Ey if any(o['spsz'] for o in e['os'] if o['poj'] not in LIGHT and o['poj']))
        print('    ', y, 'kierowca winny', pct(mb, len(Ey)))
print('najczestsze przyczyny kierowcow aut w zdarzeniach z rowerem:', C.Counter(c for e in cm if e['bike'] for o in e['os'] if o['poj'] not in LIGHT and o['poj'] for c in o['spsz']).most_common(8))
print('najczestsze przyczyny rowerzystow:', C.Counter(c for e in cm if e['bike'] for o in e['os'] if o['poj'] in BIKE for c in o['spsz']).most_common(8))
print('najczestsze przyczyny hulajnogistow:', C.Counter(c for e in light_ev if e['scoot'] for o in e['os'] if o['poj'] in SCOOT for c in o['spsz']).most_common(8))

print('\n== MIEJSCE: charakter, rodzaj zdarzenia ==')
print('chmz rower/hul', C.Counter(c for e in light_ev for c in e['chmz']).most_common(8))
print('chmz wszystkie', C.Counter(c for e in ev for c in e['chmz']).most_common(8))
print('B1 (prawdop. przejazd dla rowerzystow) wsrod rower/hul+silnik:', pct(sum('B1' in e['chmz'] for e in cm), len(cm)))
print('szrd rower/hul+silnik', C.Counter(e['szrd'] for e in cm).most_common(5))
print('predkosc dopuszczalna: rower/hul vs wszystkie')
vl = C.Counter(e['v'] for e in light_ev); va = C.Counter(e['v'] for e in ev)
for v in ['20', '30', '40', '50', '60', '70']:
    print(' ', v, pct(vl[v], len(light_ev)), 'vs', pct(va[v], len(ev)))
# trend udzialu v<=30
for y in range(2018, 2025):
    E = [e for e in light_ev if e['yr'] == y]; A = [e for e in ev if e['yr'] == y]
    print('  v<=30', y, pct(sum(1 for e in E if e['v'] and int(e['v']) <= 30), len(E)), 'wszystkie', pct(sum(1 for e in A if e['v'] and int(e['v']) <= 30), len(A)))
print('ulice top (rower/hul):', C.Counter(e['ul'] for e in light_ev).most_common(15))
print('ulice top hulajnoga:', C.Counter(e['ul'] for e in light_ev if e['scoot']).most_common(10))
# stabilnosc ulic: 2018-21 vs 2022-24
u1 = C.Counter(e['ul'] for e in light_ev if e['yr'] <= 2021); u2 = C.Counter(e['ul'] for e in light_ev if e['yr'] >= 2022)
top1 = [u for u, _ in u1.most_common(10)]
print('top10 ulic 2018-21 i ich liczby w 2022-24:', [(u, u1[u], u2[u]) for u in top1])
print('udzial top10 ulic (2018-21) w zdarzeniach 2022-24:', pct(sum(u2[u] for u in top1), sum(u2.values())))

print('\n== GODZINY / DNI / MIESIACE (policja) ==')
inj_ev = [e for e in light_ev]
hc = C.Counter(e['h'] for e in light_ev); n = len(light_ev)
print('godz', ' '.join(f"{h}:{100*hc[h]/n:.1f}" for h in range(24)))
kid = [(e, o) for e, o, k in riders if o['a'] is not None and o['a'] < 16]
print('dzieci <16 jako kierujacy rower/hul w SEWIK:', len(kid), 'z tego hul', sum(1 for e, o in kid if o['poj'] in SCOOT))
dw = C.Counter(e['d'].weekday() for e in light_ev); print('dzien tyg', [f"{100*dw[i]/n:.1f}" for i in range(7)])
mc = C.Counter(e['d'].month for e in light_ev); print('miesiac', [f"{100*mc[i]/n:.1f}" for i in range(1, 13)])
# wiek kierujacych rower/hul w SEWIK
ar = [o['a'] for e, o, k in riders if o['a'] is not None]
def ag(a):
    return '0-12' if a < 13 else '13-15' if a < 16 else '16-18' if a < 19 else '19-29' if a < 30 else '30-44' if a < 45 else '45-59' if a < 60 else '60+'
for k in ('rower', 'hul'):
    A = [o['a'] for e, o, kk in riders if kk == k and o['a'] is not None]
    c = C.Counter(ag(x) for x in A)
    print('wiek kierujacych', k, len(A), {g: f"{100*c[g]/len(A):.1f}" for g in ['0-12', '13-15', '16-18', '19-29', '30-44', '45-59', '60+']})
    Ai = [o['a'] for e, o, kk in riders if kk == k and o['a'] is not None and o['stuc']]
    c = C.Counter(ag(x) for x in Ai)
    print('  ranni', len(Ai), {g: f"{100*c[g]/len(Ai):.1f}" for g in ['0-12', '13-15', '16-18', '19-29', '30-44', '45-59', '60+']})
# ciezkosc wg wieku rowerzysty (policja)
for g in ['0-12', '13-15', '16-18', '19-29', '30-44', '45-59', '60+']:
    I = [o for e, o, k in riders if o['a'] is not None and ag(o['a']) == g and o['stuc']]
    print('  ciezko+zab wsrod rannych kierujacych', g, pct(sum(o['stuc'] in ('RC', 'ZM', 'ZC') for o in I), len(I)))
I = [o for e, o, k in riders if o['stuc']]
print('ogolem ciezko+zab wsrod rannych rower/hul', pct(sum(o['stuc'] in ('RC','ZM','ZC') for o in I), len(I)))
for k in ('rower','hul'):
    I = [o for e, o, kk in riders if kk==k and o['stuc'] and e['yr']>=2022]
    print('  2022-24', k, pct(sum(o['stuc'] in ('RC','ZM','ZC') for o in I), len(I)))
# ciezkosc noc vs dzien (policja)
for lab, f in [('noc 22-5', lambda h: h >= 22 or h < 6), ('dzien', lambda h: 6 <= h < 22)]:
    I = [o for e, o, k in riders if o['stuc'] and f(e['h'])]
    print('ciezko+zab', lab, pct(sum(o['stuc'] in ('RC','ZM','ZC') for o in I), len(I)))
# oswietlenie szos
print('szos rower/hul', C.Counter(e['szos'] for e in light_ev), 'wszystkie', C.Counter(e['szos'] for e in ev))

print('\n== OBYWATELSTWO (policja) ==')
for k in ('rower', 'hul'):
    for y in range(2018, 2025):
        R = [o for e, o, kk in riders if kk == k and e['yr'] == y and o['soby']]
        if not R: continue
        print(' ', k, y, 'cudzoziemcy', pct(sum(o['soby'] != 'PL' for o in R), len(R)), C.Counter(o['soby'] for o in R if o['soby'] != 'PL').most_common(4))
for y in range(2018, 2025):
    R = [o for e in ev if e['yr'] == y for o in e['os'] if o['ssru'] == 'K' and o['poj'] not in LIGHT and o['soby']]
    print('  kierowcy aut', y, 'cudzoziemcy', pct(sum(o['soby'] != 'PL' for o in R), len(R)))
# cudzoziemcy rowerzysci a godzina i wiek (kurierzy?)
R = [(e, o) for e, o, k in riders if k == 'rower' and e['yr'] >= 2022 and o['soby']]
F = [(e, o) for e, o in R if o['soby'] != 'PL']; Pp = [(e, o) for e, o in R if o['soby'] == 'PL']
for lab, X in [('cudzoz.', F), ('PL', Pp)]:
    ages = [o['a'] for e, o in X if o['a'] is not None]
    print(' ', lab, 'rowerzysci 2022-24', len(X), 'wieczor/noc 19-5', pct(sum(1 for e, o in X if e['h'] >= 19 or e['h'] < 6), len(X)),
          'mediana wieku', S.median(ages) if ages else '-', 'mezczyzni', pct(sum(o['plec'] == 'M' for e, o in X), len(X)),
          'sprawca', pct(sum(1 for e, o in X if o['spsz']), len(X)))
H_ = [(e, o) for e, o, k in riders if k == 'hul' and o['soby']]
for lab, X in [('cudzoz.', [x for x in H_ if x[1]['soby'] != 'PL']), ('PL', [x for x in H_ if x[1]['soby'] == 'PL'])]:
    ages = [o['a'] for e, o in X if o['a'] is not None]
    print(' ', lab, 'hulajnoga', len(X), 'wieczor/noc 19-5', pct(sum(1 for e, o in X if e['h'] >= 19 or e['h'] < 6), len(X)), 'mediana wieku', S.median(ages) if ages else '-')

print('\n== CZAS PRZYJAZDU POLICJI (min od zgloszenia) ==')
def resp(e):
    try:
        z = D.datetime.fromisoformat(e['zgl'][:19]); p = D.datetime.fromisoformat(e['przyj'][:19])
        m = (p - z).total_seconds() / 60
        return m if 0 <= m <= 600 else None
    except: return None
for e in ev: e['rt'] = resp(e)
def rs(E, lab):
    v = sorted(e['rt'] for e in E if e['rt'] is not None)
    if not v: return
    print(f"  {lab}: n={len(v)} mediana {S.median(v):.0f} min, P75 {v[int(.75*len(v))]:.0f}, P90 {v[int(.9*len(v))]:.0f}, >30 min {pct(sum(x>30 for x in v), len(v))}")
inj_any = lambda e: any(o['stuc'] for o in e['os'])
rs(ev, 'wszystkie'); rs([e for e in ev if inj_any(e)], 'wszystkie z rannymi')
rs([e for e in ev if not inj_any(e)], 'kolizje bez rannych')
rs(light_ev, 'rower/hul'); rs([e for e in light_ev if inj_any(e)], 'rower/hul z rannymi')
rs([e for e in light_ev if not e['motor']], 'rower/hul bez pojazdu silnik.')
rs(pe_light, 'pieszy vs rower/hul'); rs(pe_motor, 'pieszy vs silnikowy')
for y in range(2018, 2025):
    rs([e for e in ev if e['yr'] == y and inj_any(e)], f'z rannymi {y}')
for a_, b_ in [(6, 10), (10, 14), (14, 18), (18, 22), (22, 6)]:
    rs([e for e in ev if inj_any(e) and ((a_ <= e['h'] < b_) if a_ < b_ else (e['h'] >= a_ or e['h'] < b_))], f'z rannymi godz {a_}-{b_}')
json.dump([{k: e[k] for k in ('dt', 'lon', 'lat', 'bike', 'scoot', 'motor', 'v', 'ul', 'rt', 'yr', 'h')} | {
    'inj': inj_any(e), 'rider_inj': any(o['stuc'] for o in e['os'] if o['poj'] in BIKE | SCOOT),
    'ped_light': (bool(e['ped']) and not e['motor'] and (e['bike'] or e['scoot'])), 'ped_motor': bool(e['ped']) and e['motor'],
    'ped_inj_ages': [o['a'] for o in e['ped'] if o['stuc']]} for e in ev], open(XJ.replace('.json', '_lite.json'), 'w'))
