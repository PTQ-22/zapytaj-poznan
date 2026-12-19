# Wyciag zdarzen z Poznania (POWIAT POZNAN) z surowych XML SEWIK, z polami, ktorych nie ma w sewik_poznan.json
# (czas zgloszenia/przyjazdu, rodzaj zdarzenia, charakter miejsca, oswietlenie, obywatelstwo, przyczyny).
# Uruchom: python3 -I b_wyciag_sewik.py <katalog sewik> <plik wyjsciowy>
import sys, json, glob
import xml.etree.ElementTree as ET

src, out = sys.argv[1], sys.argv[2]
res = []
def txt(el, tag):
    x = el.find(tag)
    return x.text if x is not None else None
def codes(el, tag):
    return [c.text for c in el.iter(tag) if c.text and c.text.strip()]
for f in sorted(glob.glob(src + '/*/*.xml')):
    for ev, el in ET.iterparse(f, events=('end',)):
        if el.tag != 'ZDARZENIE':
            continue
        if txt(el, 'POWIAT') == 'POWIAT POZNAŃ':
            pojs = {}
            pe = el.find('POJAZDY')
            if pe is not None:
                for p in pe.findall('POJAZD'):
                    pojs[txt(p, 'ID')] = txt(p, 'RODZAJ_POJAZDU')
            os_ = []
            ue = el.find('UCZESTNICY')
            if ue is not None:
                for o in ue.findall('OSOBA'):
                    os_.append({
                        'poj': pojs.get(txt(o, 'ZSPO_ID')), 'ssru': txt(o, 'SSRU_KOD'), 'ur': txt(o, 'DATA_UR'),
                        'plec': txt(o, 'PLEC'), 'stuc': txt(o, 'STUC_KOD'), 'sruz': txt(o, 'SRUZ_KOD'),
                        'susu': txt(o, 'SUSU_KOD'), 'obc': txt(o, 'OBCOKRAJOWIEC'), 'soby': txt(o, 'SOBY_KOD'),
                        'spsz': codes(o, 'SPSZ_KOD'), 'sppi': codes(o, 'SPPI_KOD'), 'kask': codes(o, 'SUSB_KOD'),
                    })
            res.append({
                'id': txt(el, 'ID'), 'dt': txt(el, 'DATA_ZDARZENIA'), 'zgl': txt(el, 'DATA_ZGLOSZENIA'),
                'przyj': txt(el, 'DATA_PRZYJAZDU'), 'x': txt(el, 'WSP_GPS_X'), 'y': txt(el, 'WSP_GPS_Y'),
                'v': txt(el, 'PREDKOSC_DOPUSZCZALNA'), 'ul': txt(el, 'ULICA_ADRES'), 'ul2': txt(el, 'ULICA_SKRZYZ'),
                'szrd': txt(el, 'SZRD_KOD'), 'szos': txt(el, 'SZOS_KOD'), 'chmz': codes(el, 'CHMZ_KOD'),
                'sswa': codes(el, 'SSWA_KOD'), 'sysw': codes(el, 'SYSW_KOD'), 'spip': codes(el, 'SPIP_KOD'),
                'strefa': txt(el, 'STREFA_RUCHU'), 'strefa_z': txt(el, 'STREFA_ZAMIESZKALA'),
                'poj': list(pojs.values()), 'os': os_,
            })
        el.clear()
    print(f, len(res), file=sys.stderr)
json.dump(res, open(out, 'w'), ensure_ascii=False)
