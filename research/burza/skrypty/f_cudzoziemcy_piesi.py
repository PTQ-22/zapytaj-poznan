# Dodatkowe kontrole: cudzoziemcy-rowerzysci (kompletnosc pola, godziny, dni, osiedla), piesi potraceni przez rower/hul (miejsce, wina), kompletnosc czasow przyjazdu.
# Uruchom: python3 -I f_cudzoziemcy_piesi.py <katalog 5_skrypty>
import json, sys, collections as C, datetime as D, statistics as S
B = sys.argv[1]
full = json.load(open(B + '/sewik_xml_poznan.json')); lite = json.load(open(B + '/sewik_xml_poznan_lite.json'))
pct = lambda a, b: f"{100*a/b:.1f}% ({a}/{b})" if b else "-"
BIKE = {'IS101', 'IS201'}; SC = {'IS240', 'IS241'}; LIGHT = BIKE | SC | {None}
R = []
for f, l in zip(full, lite):
    for o in f['os']:
        if o['ssru'] == 'K' and o['poj'] in BIKE: R.append((f, l, o))
print('kompletnosc SOBY wsrod rowerzystow-kierujacych wg roku:')
for y in range(2018, 2025):
    X = [o for f, l, o in R if l['yr'] == y]
    print(' ', y, 'brak SOBY', pct(sum(not o['soby'] for o in X), len(X)), '| OBCOKRAJOWIEC=T', pct(sum(o['obc'] == 'T' for o in X), len(X)), '| obc pole puste', pct(sum(o['obc'] is None for o in X), len(X)))
X = [(f, l, o) for f, l, o in R if l['yr'] >= 2022 and o['soby']]
for lab, sel in [('cudzoz', lambda o: o['soby'] != 'PL'), ('PL', lambda o: o['soby'] == 'PL')]:
    Y = [(f, l, o) for f, l, o in X if sel(o)]
    wd = C.Counter(D.datetime.fromisoformat(l['dt'][:19]).weekday() for f, l, o in Y)
    hr = C.Counter(l['h'] for f, l, o in Y)
    inj = [o for f, l, o in Y if o['stuc']]
    print(lab, len(Y), 'weekend', pct(wd[5] + wd[6], len(Y)), 'godz 7-9', pct(hr[7] + hr[8], len(Y)), 'godz 17-22', pct(sum(hr[h] for h in range(17, 23)), len(Y)),
          'ranny', pct(len(inj), len(Y)), 'ciezko', pct(sum(o['stuc'] in ('RC', 'ZM', 'ZC') for o in inj), len(inj)), 'z autem', pct(sum(l['motor'] for f, l, o in Y), len(Y)),
          'kask', C.Counter(c for f, l, o in Y for c in o['kask']))
    print('   ulice', C.Counter(l['ul'] for f, l, o in Y).most_common(6))
    print('   przyczyny', C.Counter(c for f, l, o in Y for c in o['spsz']).most_common(5))
# cudzoziemcy rowerzysci a wiek <30 i mezczyzni - kontrola: wsrod PL mlodych mezczyzn tez czesciej sprawcy?
for lab, sel in [('cudzoz M 18-35', lambda o, a: o['soby'] != 'PL'), ('PL M 18-35', lambda o, a: o['soby'] == 'PL')]:
    Y = []
    for f, l, o in X:
        try: a = (D.date.fromisoformat(l['dt'][:10]) - D.date.fromisoformat(o['ur'][:10])).days // 365
        except: continue
        if o['plec'] == 'M' and 18 <= a <= 35 and sel(o, a) and l['motor']: Y.append((f, l, o))
    print(lab, 'z autem', len(Y), 'uznany za sprawce', pct(sum(1 for f, l, o in Y if o['spsz']), len(Y)))
# piesi vs rower/hul
pe = [(f, l) for f, l in zip(full, lite) if l['ped_light']]
print('\npiesi vs rower/hul: zdarzen', len(pe), 'chmz', C.Counter(c for f, l in pe for c in f['chmz']).most_common(6), 'szrd', C.Counter(f['szrd'] for f, l in pe).most_common(4))
print('  wina: pieszy (sppi)', sum(1 for f, l in pe if any(o['sppi'] for o in f['os'] if o['ssru'] == 'I')), 'rowerzysta/hul (spsz)', sum(1 for f, l in pe if any(o['spsz'] for o in f['os'] if o['poj'] in BIKE | SC)))
print('  godz', sorted(C.Counter(l['h'] for f, l in pe).items()))
print('  ulice', C.Counter(l['ul'] for f, l in pe).most_common(8))
print('  2018-20 vs 2022-24: lekkie', sum(1 for f, l in pe if l['yr'] <= 2020 for a in l['ped_inj_ages']), sum(1 for f, l in pe if l['yr'] >= 2022 for a in l['ped_inj_ages']))
pm = [l for l in lite if l['ped_motor']]
print('  silnikowe ranni 2018-20 vs 2022-24', sum(len(l['ped_inj_ages']) for l in pm if l['yr'] <= 2020), sum(len(l['ped_inj_ages']) for l in pm if l['yr'] >= 2022))
# czasy przyjazdu: kompletnosc
print('\nkompletnosc czasu przyjazdu, zdarzenia z rannymi:')
for y in range(2018, 2025):
    X = [(f, l) for f, l in zip(full, lite) if l['yr'] == y and l['inj']]
    print(' ', y, 'z czasem', pct(sum(1 for f, l in X if l['rt'] is not None), len(X)), 'mediana', S.median([l['rt'] for f, l in X if l['rt'] is not None]))
# zgloszenie = czas zdarzenia?
X = [f for f in full if f['zgl'] and f['dt']]
print('zgl==dt (do minuty)', pct(sum(f['zgl'][:16] == f['dt'][:16] for f in X), len(X)))
