"""Serwer aplikacji „Zapytaj Poznań”: ekran z app/web i trzy usługi liczące na modelach PCSS.
Uruchomienie: python3 app/server.py [port]   (domyślnie 8000). Tylko biblioteka standardowa."""
import hashlib, json, sys, threading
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


def cached(kind, key, make):
    """Wynik modelu językowego z pamięci na dysku; None nie jest zapamiętywane."""
    path = CACHE / f'{kind}-{hashlib.sha256(json.dumps(key, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:20]}.json'
    if path.exists():
        return json.loads(path.read_text(encoding='utf-8'))
    out = make()
    if out is not None:
        path.write_text(json.dumps(out, ensure_ascii=False), encoding='utf-8')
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
                return self.send_json(cached('understand', language.norm(q), lambda: language.understand(q) or language.understand(q, model=BACKUP_MODEL)))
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
            line({'result': res})
        except Exception as e:
            sys.stderr.write(f'błąd symulacji: {type(e).__name__}: {str(e)[:200]}\n')
            line({'error': 'symulacja nie powiodła się'})


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    srv = ThreadingHTTPServer(('127.0.0.1', port), partial(Handler, directory=str(ROOT / 'web')))
    srv.daemon_threads = True
    print(f'Zapytaj Poznań: http://localhost:{port}')
    srv.serve_forever()
