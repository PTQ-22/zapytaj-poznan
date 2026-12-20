import pathlib
"""Serwer aplikacji „Zapytaj Poznań”: ekran z app/web i trzy usługi liczące na modelach PCSS.
Uruchomienie: python3 app/server.py [port]   (domyślnie 8000). Tylko biblioteka standardowa."""
import hashlib, json, os, sys, threading, urllib.parse, urllib.request
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / 'sim'))
import people, language  # noqa: E402

CACHE = ROOT / 'cache'
CACHE.mkdir(exist_ok=True)
PROFILES = json.loads((ROOT / 'data' / 'profiles.json').read_text(encoding='utf-8'))
BACKUP_MODEL = 'Qwen4-35B-A3B'  # drugi model językowy PCSS, gdy pierwszy nie odpowie na czas
LIVE_SAMPLE = 600  # pytania wpisane na żywo: próba; gotowe pytania: wszystkie profile


def locate(question):
    """Miejsce nazwane w pytaniu (lokal, plac, rondo, budynek) -> {"label", "point":[lon,lat]} albo None.
    Nazwę wyciąga model językowy PCSS, położenie podaje OpenStreetMap (Nominatim); wysyłamy tam tylko nazwę miejsca."""
    text, _ = language.chat([
        {'role': 'system', 'content': 'Z pytania urzędnika wypisz miejsce w Poznaniu, o które chodzi (lokal, budynek, plac, rondo, park, most, '
         'skrzyżowanie). Sama nazwa ulicy, dzielnicy albo miasta to nie jest takie miejsce. Zwróć JSON {"opis": "jak w pytaniu, w mianowniku, np. klub Czekolada", "nazwa": "sama nazwa własna do wyszukania na mapie, '
         'np. Czekolada"}. Gdy pytanie nie wymienia konkretnego miejsca albo wymienia tylko dzielnicę lub całe miasto, zwróć {"opis": null, "nazwa": null}.'},
        {'role': 'user', 'content': question}], max_tokens=120, timeout=8)
    if text is None:
        raise TimeoutError('model nie odpowiedział')
    out = language.parse_json(text) or {}
    name, label = out.get('nazwa'), out.get('opis')
    if not isinstance(name, str) or not name.strip():
        return None
    for q in dict.fromkeys([name.strip(), str(label or '').strip()]):
        if not q:
            continue
        url = 'https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode(
            {'q': q + ', Poznań', 'format': 'jsonv2', 'limit': 40, 'viewbox': '16.73,52.51,17.08,52.29', 'bounded': 1, 'polygon_geojson': 1})
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'zapytaj-miasto-demo/1.0'}), timeout=6) as r:
            hits = json.load(r)
        if hits:
            top = hits[0]
            out = {'label': (label or name).strip(), 'point': [round(float(top['lon']), 5), round(float(top['lat']), 5)]}
            # Trasa (np. Wartostrada) to w OpenStreetMap wiele odcinków o tej samej nazwie: bierzemy wszystkie, nie jeden punkt.
            if top.get('category') == 'highway' and top.get('geojson', {}).get('type') == 'LineString':
                route = [[[round(x, 5), round(y, 5)] for x, y in h['geojson']['coordinates']] for h in hits
                         if h.get('category') == 'highway' and h.get('name') == top.get('name') and h.get('geojson', {}).get('type') == 'LineString']
                metres = sum((((a[0] - b[0]) * 67900) ** 2 + ((a[1] - b[1]) * 111320) ** 2) ** .5 for seg in route for a, b in zip(seg, seg[1:]))
                if metres > 800:
                    out['route'] = route
            return out
    return None


def describe(where):
    """Etykieta grupy „kogo dotyczy” zbudowana z warunków, które naprawdę stosujemy do profili."""
    names = {'auto': 'kierowcy', 'komunikacja': 'pasażerowie komunikacji', 'rower': 'jeżdżący rowerem',
             'hulajnoga': 'jeżdżący hulajnogą', 'pieszo': 'chodzący pieszo'}
    parts = []
    if where.get('transport'):
        parts.append(' i '.join(names.get(t, t) for t in where['transport']))
    if where.get('dzieci'):
        parts.append('rodzice dzieci')
    if where.get('auto'):
        parts.append('mający samochód')
    if where.get('wiek'):
        lo, hi = where['wiek']
        parts.append(f'od {lo} lat' if hi >= 100 else f'do {hi} lat' if lo <= 15 else f'w wieku {lo}–{hi} lat')
    if where.get('osiedle'):
        parts.append('osiedle ' + ', '.join(where['osiedle']))
    text = ', '.join(parts)
    return text[:1].upper() + text[1:] if text else 'Wszyscy'


PINNED = {' '.join(k.split()).rstrip(' ?!.'): v for k, v in json.loads((pathlib.Path(__file__).parent / 'data' / 'presets.json').read_text(encoding='utf-8')).items()}


def qkey(q):
    """Pytanie bez wielkości liter, polskich znaków, zbędnych spacji i końcowej interpunkcji."""
    return ' '.join(language.norm(q).split()).rstrip(' ?!.')


def understand(q):
    """Rozumienie pytania (pamiętane) plus położenie nazwanego miejsca (pamiętane osobno; nieudane szukanie ponawiamy przy następnym pytaniu)."""
    pinned = PINNED.get(qkey(q))
    if pinned:  # gotowe pytania mają stałe rozumienie, żeby wynik na pokazie nie zależał od chwilowej odpowiedzi modelu
        return json.loads(json.dumps(pinned))
    # Miejsca szukamy równolegle z rozumieniem pytania i czekamy na nie najwyżej kilkanaście sekund.
    spot = {}

    def find():
        try:
            spot['found'] = cached('locate3', language.norm(q), lambda: {'found': locate(q)})['found']
        except Exception as e:
            sys.stderr.write(f'błąd lokalizacji: {type(e).__name__}\n')
    finder = threading.Thread(target=find, daemon=True)
    finder.start()
    res = cached('understand5', language.norm(q), lambda: language.understand(q) or language.understand(q, model=BACKUP_MODEL))
    if res and not res.get('off_topic'):
        finder.join(12)
        res['location'] = spot.get('found')
        if res.get('location'):
            res['u'].update(road=True, place='okolice: ' + res['location']['label'])
    return res


def cached(kind, key, make):
    """Wynik modelu językowego z pamięci na dysku; None nie jest zapamiętywane."""
    path = CACHE / f'{kind}-{hashlib.sha256(json.dumps(key, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:20]}.json'
    try:
        return json.loads(path.read_text(encoding='utf-8'))
    except (OSError, ValueError):  # brak pliku albo plik uszkodzony: liczymy od nowa
        pass
    out = make()
    if out is not None:
        try:  # zapis przez plik tymczasowy, żeby równoległe żądanie nie przeczytało połowy
            tmp = path.with_suffix(f'.{threading.get_ident()}.tmp')
            tmp.write_text(json.dumps(out, ensure_ascii=False), encoding='utf-8')
            tmp.replace(path)
        except OSError:
            pass
    return out


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        if self.path.startswith('/api/'):
            sys.stderr.write('%s %s\n' % (self.log_date_time_string(), fmt % args))

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def send_json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        try:
            body = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or b'{}')
        except ValueError:
            return self.send_json({'error': 'zły JSON'}, 400)
        try:
            if self.path == '/api/understand':
                q = str(body.get('question', '')).strip()
                return self.send_json(understand(q))
            if self.path == '/api/summary':
                q, u, facts = body.get('question', ''), body.get('u'), body.get('facts')
                return self.send_json(cached('summary', [q, facts], lambda: language.summarize(q, u, facts) or language.summarize(q, u, facts, model=BACKUP_MODEL)))
            if self.path == '/api/people':
                return self.people(body)
        except Exception as e:  # usługa nie może wywrócić ekranu: przeglądarka przejdzie na reguły
            sys.stderr.write(f'błąd {self.path}: {type(e).__name__}: {str(e)[:200]}\n')
            return self.send_json(None)
        self.send_json({'error': 'nie ma takiej usługi'}, 404)

    def people(self, body):
        """Strumień wierszy JSON: {"p":[zrobione, wszystkie]} ... {"result":{...}} albo {"error":"..."}."""
        self.send_response(200)
        self.send_header('Content-Type', 'application/x-ndjson; charset=utf-8')
        self.end_headers()
        lock, alive = threading.Lock(), [True]

        def line(obj):
            with lock:
                if not alive[0]:
                    return
                try:
                    self.wfile.write(json.dumps(obj, ensure_ascii=False).encode() + b'\n')
                    self.wfile.flush()
                except OSError:
                    alive[0] = False

        try:
            res = people.simulate(str(body['statement']), PROFILES, touched=body.get('touched'),
                                  on_progress=lambda done, total: line({'p': [done, total]}),
                                  sample=None if body.get('full') else LIVE_SAMPLE)
            t = body.get('touched')
            if t and (res.get('touched') or {}).get('n', 0) < 15 and 'osiedle' in t.get('where', {}):
                # za mało profili w jednym osiedlu: grupa bez ograniczenia do osiedla (wynik z pamięci)
                t = {'label': t['label'], 'where': {k: v for k, v in t['where'].items() if k != 'osiedle'}}
                res = people.simulate(str(body['statement']), PROFILES, touched=t,
                                      sample=None if body.get('full') else LIVE_SAMPLE)
            if t and res.get('touched'):
                res['touched']['label'] = describe(t.get('where') or {})
            line({'result': res})
        except Exception as e:
            sys.stderr.write(f'błąd symulacji: {type(e).__name__}: {str(e)[:200]}\n')
            line({'error': 'symulacja nie powiodła się'})


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get('PORT', 8000))
    srv = ThreadingHTTPServer((os.environ.get('HOST', '127.0.0.1'), port), partial(Handler, directory=str(ROOT / 'web')))
    srv.daemon_threads = True
    print(f'Zapytaj Poznań: http://localhost:{port}')
    srv.serve_forever()
