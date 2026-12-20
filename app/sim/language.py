"""Rozumienie pytania i pisanie wniosku modelem językowym PCSS.

understand(question) -> dict | None
summarize(question, u, facts) -> {"title", "text", "basis"} | None

None oznacza „użyj reguł z przeglądarki”. Tylko biblioteka standardowa.
Klucze z ../.env (PCSS_API_KEY, PCSS_BASE_URL); nigdy ich nie wypisujemy.
"""
import json, sys
import os
import re
import threading
import time
import unicodedata
import urllib.error
import urllib.request
from difflib import SequenceMatcher
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ENV_PATH = ROOT / '.env'
DATA_PATH = ROOT / 'demo_v6' / 'data.json'

# Wybrany po porównaniu (zob. test_language.py, LIVE). Można nadpisać zmienną ZP_LANG_MODEL.
MODEL = os.environ.get('ZP_LANG_MODEL', 'DeepSeek-V4.1-Flash')
# Jak wyłączyć rozumowanie w danym modelu (sprawdzone na PCSS 19.12.2026).
NO_THINKING = {
    'DeepSeek-V4.1-Flash': {'chat_template_kwargs': {'enable_thinking': False}},
    'Qwen4-35B-A3B': {'chat_template_kwargs': {'enable_thinking': False}},
    'GLM-5.3-Flash': {'reasoning_effort': 'low'},
}
TIMEOUT = 20  # sekundy; understand używa 8 s na próbę

# Zużycie tokenów w tym procesie (do raportu i testów).
USAGE = {'calls': 0, 'prompt_tokens': 0, 'completion_tokens': 0, 'total_tokens': 0}
_lock = threading.Lock()


# ---------------------------------------------------------------- narzędzia

def norm(s):
    """Jak norm() w engine.js: małe litery, bez znaków diakrytycznych, ł -> l."""
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(c for c in s if not unicodedata.combining(c)).replace('ł', 'l')


def _env():
    env = {}
    try:
        for line in ENV_PATH.read_text(encoding='utf-8').splitlines():
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                k, v = line.split('=', 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    except OSError:
        pass
    for k in ('PCSS_API_KEY', 'PCSS_BASE_URL'):  # na serwerze klucze przychodzą ze zmiennych środowiska
        if os.environ.get(k):
            env[k] = os.environ[k]
    return env


_data = None


def _load_data():
    global _data
    if _data is None:
        d = json.loads(DATA_PATH.read_text(encoding='utf-8'))
        _data = {'osiedla': [o['n'] for o in d['osiedla']], 'ulice': d['ulice']}
    return _data


def chat(messages, model=None, max_tokens=700, temperature=0.0, json_mode=True, timeout=None):
    """Jedno wywołanie /chat/completions. Zwraca (treść|None, sekundy)."""
    model = model or MODEL
    env = _env()
    key, base = env.get('PCSS_API_KEY'), env.get('PCSS_BASE_URL', '').rstrip('/')
    if not key or not base:
        return None, 0.0
    body = {'model': model, 'messages': messages, 'max_tokens': max_tokens, 'temperature': temperature}
    if json_mode:
        body['response_format'] = {'type': 'json_object'}
    body.update(NO_THINKING.get(model, {}))
    req = urllib.request.Request(base + '/chat/completions', data=json.dumps(body).encode(),
                                 headers={'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'})
    t = time.time()
    try:
        with urllib.request.urlopen(req, timeout=timeout or TIMEOUT) as r:
            out = json.load(r)
    except (urllib.error.URLError, TimeoutError, ValueError, OSError):
        return None, time.time() - t
    dt = time.time() - t
    usage = out.get('usage') or {}
    with _lock:
        USAGE['calls'] += 1
        for k in ('prompt_tokens', 'completion_tokens', 'total_tokens'):
            USAGE[k] += int(usage.get(k) or 0)
    try:
        return out['choices'][0]['message'].get('content'), dt
    except (KeyError, IndexError, TypeError):
        return None, dt


def parse_json(text):
    """Obiekt JSON z odpowiedzi; toleruje otoczkę ```json."""
    if not isinstance(text, str):
        return None
    t = text.strip()
    m = re.search(r'\{.*\}', t, re.S)
    if not m:
        return None
    try:
        v = json.loads(m.group(0))
    except ValueError:
        return None
    return v if isinstance(v, dict) else None


# ---------------------------------------------------------------- ulice i osiedla

_PREFIX = re.compile(r'^(ulica|ulicy|ul|aleja|alei|aleje|al|osiedle|os|plac|pl|swietego|swietej|swiety|sw|'
                     r'generala|gen|arcybiskupa|abp|ksiedza|ks|rondo|ronda)\.?\s*')


def _street_key(name):
    s = norm(name).strip()
    for _ in range(3):
        s2 = _PREFIX.sub('', s)
        if s2 == s:
            break
        s = s2
    return re.sub(r'[^a-z0-9]', '', s)


def resolve_street(name, question=''):
    """Nazwa z odpowiedzi modelu -> nazwa w formie data.ulice (jak engine.js) albo None."""
    ulice = _load_data()['ulice']
    q = norm(question)
    # engine.js: wzmianka o Śródce lub Jana Pawła oznacza ul. Jana Pawła II (nagranie światłowodu)
    if re.search(r'srodk[ae]\b|srodce', q) or 'jana pawla' in q:
        return next(n for n in ulice if norm(n).startswith('jana pawla'))
    if not isinstance(name, str) or not name.strip():
        return None
    key = _street_key(name)
    if not key:
        return None
    if key == 'srodka':
        return next(n for n in ulice if norm(n).startswith('jana pawla'))
    for n in ulice:
        if n and _street_key(n) == key:
            return n
    best, score = None, 0.0
    for n in ulice:
        if not n:
            continue
        r = SequenceMatcher(None, key, _street_key(n)).ratio()
        if r > score:
            best, score = n, r
    return best if score >= 0.88 and len(key) >= 5 else None


def resolve_area(name):
    if not isinstance(name, str):
        return None
    osiedla = _load_data()['osiedla']
    k = norm(name).strip()
    for n in osiedla:
        if norm(n) == k:
            return n
    return None


def place_of(street, area):
    if street:
        return 'ul. ' + re.sub(r'\.(?=\S)', '. ', street.replace(' Ii', ' II'), count=1)
    return area


# ---------------------------------------------------------------- understand

AGE_MAP = {'do15': 0, '16-24': 1, '25-44': 2, '45-64': 3, '65+': 4}
TIME_MAP = {'noc_weekend': 'wn', 'noc': 'n', 'wieczor_noc': 'w'}
TOPIC_MAP = {'kask': 'kask', 'alkohol': 'alk', 'glowa': 'glowa'}
VEHICLE_MAP = {'rower': 0, 'hulajnoga': 1}
TRANSPORT = {'auto', 'komunikacja', 'rower', 'hulajnoga', 'pieszo'}
BAD_WORDS = ('niebezpieczn', 'skandal', 'absurd', 'koniecznie', 'oczywisci', 'wreszcie', 'dramat', 'fataln',
             'patologi', 'piraci', 'pirat', 'bandyt')


def _understand_prompt():
    osiedla = ', '.join(_load_data()['osiedla'])
    return f"""Jesteś analitykiem urzędu miasta Poznania. Urzędnik pyta o bezpieczeństwo w mieście, zwykle o rowery i hulajnogi. Rozbierz pytanie na pola i zwróć wyłącznie obiekt JSON:
{{"off_topic": bool, "vehicle": "rower"|"hulajnoga"|null, "age": "do15"|"16-24"|"25-44"|"45-64"|"65+"|null, "time": "noc_weekend"|"noc"|"wieczor_noc"|null, "topic": "kask"|"alkohol"|"glowa"|null, "cars": bool, "area": str|null, "street": str|null, "road": bool, "is_proposal": bool, "statement": str, "touched": {{"label": str, "where": {{...}}}}|null}}

Zasady:
- off_topic: true, gdy pytanie nie dotyczy bezpieczeństwa ludzi w Poznaniu (ruch, drogi, urazy, policja, porządek). Wtedy pozostałe pola: null/false, statement "", touched null.
- vehicle: "rower", gdy pytanie wspomina rowery, rowerzystów, przejazd lub drogę rowerową, a nie hulajnogi (piesi i auta tego nie zmieniają); "hulajnoga", gdy wspomina hulajnogi, a nie rowery; gdy oba albo żadne: null.
- age: "do15" dla dzieci, uczniów szkół, nastolatków, niepełnoletnich; "65+" dla seniorów, emerytów, starszych; inne przedziały tylko gdy pytanie wprost je podaje; inaczej null.
- time: pora ciemna. "noc_weekend", gdy pytanie mówi o nocy w weekend (noc z piątku lub soboty); "noc", gdy o nocy bez weekendu; "wieczor_noc", gdy mówi o wieczorze, zmroku, ciemności lub jeździe po zmroku (np. „po zmroku”, „wieczorem”, „po ciemku”, „bez świateł”); sam weekend lub dzień: null.
- topic: "kask" gdy pytanie dotyczy kasków; "alkohol" gdy alkoholu/nietrzeźwości; "glowa" gdy urazów głowy; inaczej null.
- cars: true, gdy pytanie dotyczy samochodów, kierowców, prędkości aut, spowalniania lub uspokajania ruchu (np. tempo 30, progi, fotoradar).
- area: osiedle z listy, dokładnie w tej pisowni, tylko gdy pytanie wprost nazywa osiedle albo centrum (centrum, Śródmieście = "Stare Miasto"). Nie zgaduj osiedla z nazwy ulicy. Inaczej null. Lista: {osiedla}.
- street: nazwa ulicy w mianowniku, bez "ul.", np. "Grunwaldzka", "Św. Marcin", "Jana Pawła II", "Garbary"; rondo Śródka leży na "Jana Pawła II"; inaczej null. Popraw oczywiste literówki.
- road: true, gdy pytanie dotyczy przestrzeni ulicy lub przepisów ruchu: konkretne miejsce, ulica, skrzyżowanie, rondo, przejazd, przejście, droga lub ścieżka rowerowa, chodnik, sygnalizacja, limit prędkości, strefa, zakaz, kontrole policji, mandaty, wypożyczalnie. false dla pytań tylko o urazy, zdrowie, edukację, wyposażenie.
- is_proposal: true, gdy pytanie proponuje zmianę, którą można poprzeć lub odrzucić („Czy wprowadzić…”, „Czy warto…”, „Czy zbudować…”); false, gdy pyta o stan („Czy jest niebezpiecznie…”, „Ile…”, „Czy częściej…”).
- statement: jedno neutralne zdanie twierdzące zaczynające się od „Ta osoba popiera ” i kończące kropką, bez ocen i bez argumentów. Dla pytania o stan opisz najbliższą sensowną zmianę, np. „Ta osoba popiera dodatkowe działania poprawiające bezpieczeństwo rowerzystów na ul. Grunwaldzkiej nocą.” Dwie zmiany w jednym pytaniu połącz spójnikiem „i”, nie wybieraj jednej i nie dodawaj własnych. Gdy pytanie dotyczy odczuć lub opinii o jakiejś zmianie (np. „czy podniesienie limitu zmniejszy poczucie bezpieczeństwa”), zdanie to poparcie dla samej zmiany, np. „Ta osoba popiera podniesienie limitu prędkości w mieście do 120 km/h.”; nie dopisuj nic o ocenianiu, sprawdzaniu ani odczuciach. Zachowaj liczby z pytania.
- touched: kogo zmiana bezpośrednio dotyczy. label: krótka etykieta po polsku, np. „Rowerzyści z Jeżyc”. where: warunki na profilu mieszkańca (wszystkie klucze opcjonalne, łączone przez „i”): "transport": lista z ["auto","komunikacja","rower","hulajnoga","pieszo"] (główny środek transportu), "osiedle": lista osiedli z listy wyżej, "wiek": [od, do] w latach, "dzieci": bool (ma dzieci), "auto": bool (ma samochód). Profile to osoby od 15 lat: zmianę dotyczącą dzieci opisz jako rodziców ("dzieci": true), np. label „Rodzice dzieci”. Zmiana w jednym miejscu dotyczy mieszkańców tego osiedla albo korzystających z danego środka transportu. touched: null tylko, gdy zmiana dotyczy wszystkich mieszkańców w podobnym stopniu.

Przykład: „Czy zakazać jazdy rowerem po chodnikach na Ratajach?” ->
{{"off_topic": false, "vehicle": "rower", "age": null, "time": null, "topic": null, "cars": false, "area": "Rataje", "street": null, "road": true, "is_proposal": true, "statement": "Ta osoba popiera zakaz jazdy rowerem po chodnikach na Ratajach.", "touched": {{"label": "Rowerzyści z Rataj", "where": {{"transport": ["rower"], "osiedle": ["Rataje"]}}}}}}
Przykład: „Czy starsi piesi częściej trafiają na SOR zimą?” ->
{{"off_topic": false, "vehicle": null, "age": "65+", "time": null, "topic": null, "cars": false, "area": null, "street": null, "road": false, "is_proposal": false, "statement": "Ta osoba popiera dodatkowe działania chroniące starszych pieszych przed urazami zimą.", "touched": {{"label": "Piesi od 65 lat", "where": {{"transport": ["pieszo"], "wiek": [65, 120]}}}}}}"""


def _is_bool(v):
    return isinstance(v, bool)


def _is_int(v):
    return isinstance(v, int) and not isinstance(v, bool)


def validate_touched(t):
    """Sprawdza i porządkuje touched. Zwraca (ok, wartość)."""
    if t is None:
        return True, None
    if not isinstance(t, dict) or set(t) - {'label', 'where'}:
        return False, None
    label, where = t.get('label'), t.get('where')
    if not isinstance(label, str) or not label.strip() or len(label) > 80:
        return False, None
    if not isinstance(where, dict) or not where or set(where) - {'transport', 'osiedle', 'wiek', 'dzieci', 'auto'}:
        return False, None
    out = {}
    if 'transport' in where:
        v = where['transport']
        if not isinstance(v, list) or not v or any(x not in TRANSPORT for x in v):
            return False, None
        out['transport'] = list(dict.fromkeys(v))
    if 'osiedle' in where:
        v = where['osiedle']
        if not isinstance(v, list) or not v:
            return False, None
        names = [resolve_area(x) for x in v]
        if any(n is None for n in names):
            return False, None
        out['osiedle'] = list(dict.fromkeys(names))
    if 'wiek' in where:
        v = where['wiek']
        if not (isinstance(v, list) and len(v) == 2 and all(_is_int(x) for x in v) and 0 <= v[0] <= v[1] <= 120):
            return False, None
        out['wiek'] = [v[0], v[1]]
    for k in ('dzieci', 'auto'):
        if k in where:
            if not _is_bool(where[k]):
                return False, None
            out[k] = where[k]
    return True, {'label': label.strip(), 'where': out}


def validate_understanding(raw, question=''):
    """Surowy JSON modelu -> wynik wg kontraktu albo None, gdy cokolwiek się nie zgadza."""
    return _validate(raw, question)[0]


def _validate(raw, question=''):
    """(wynik, None) albo (None, powód)."""
    if not isinstance(raw, dict):
        return None, 'to nie jest obiekt JSON'
    res = _validate_inner(raw, question)
    return (res, None) if isinstance(res, dict) else (None, res)


def _validate_inner(raw, question):
    keys = {'off_topic', 'vehicle', 'age', 'time', 'topic', 'cars', 'area', 'street', 'road',
            'is_proposal', 'statement', 'touched'}
    if set(raw) != keys:
        return 'zły zestaw kluczy'
    if not all(_is_bool(raw[k]) for k in ('off_topic', 'cars', 'road', 'is_proposal')):
        return 'pola off_topic, cars, road, is_proposal muszą być true/false'
    for k, allowed in (('vehicle', VEHICLE_MAP), ('age', AGE_MAP), ('time', TIME_MAP), ('topic', TOPIC_MAP)):
        if raw[k] is not None and raw[k] not in allowed:
            return f'niedozwolona wartość pola {k}'
    for k in ('area', 'street'):
        if raw[k] is not None and (not isinstance(raw[k], str) or not raw[k].strip()):
            return 'area i street muszą być tekstem albo null'
    st = raw['statement']
    if not isinstance(st, str):
        return 'statement musi być tekstem'
    off = raw['off_topic']
    if off:
        u = {'vehicle': None, 'age': None, 'time': None, 'topic': None, 'cars': False, 'area': None,
             'street': None, 'road': False, 'fibre': None, 'place': None}
        return {'u': u, 'is_proposal': False, 'statement': '', 'touched': None, 'off_topic': True}
    st = st.strip()
    if not st.startswith('Ta osoba popiera ') or not st.endswith('.') or len(st) > 260 or len(st) < 25:
        return 'statement musi zaczynać się od „Ta osoba popiera ”, kończyć kropką i mieć 25–260 znaków'
    if '?' in st or '!' in st or '\n' in st or any(w in norm(st) for w in BAD_WORDS):
        return 'statement zawiera pytajnik, wykrzyknik lub słowo nacechowane'
    area = None
    if raw['area'] is not None:
        area = resolve_area(raw['area'])
        if area is None:
            return 'area spoza listy osiedli'
    street = resolve_street(raw['street'], question)
    ok, touched = validate_touched(raw['touched'])
    if not ok:
        return 'touched ma zły format'
    cars = raw['cars']
    road = raw['road'] or cars or street is not None or area is not None
    fibre = 'here' if street and norm(street).startswith('jana pawla') else ('else' if road and cars else None)
    u = {'vehicle': VEHICLE_MAP.get(raw['vehicle']), 'age': AGE_MAP.get(raw['age']),
         'time': TIME_MAP.get(raw['time']), 'topic': TOPIC_MAP.get(raw['topic']), 'cars': cars,
         'area': area, 'street': street, 'road': road, 'fibre': fibre, 'place': place_of(street, area)}
    return {'u': u, 'is_proposal': raw['is_proposal'], 'statement': st, 'touched': touched}


def understand(question, model=None, _info=None):
    """Pytanie -> {"u", "is_proposal", "statement", "touched"[, "off_topic"]} albo None."""
    if not isinstance(question, str) or not question.strip() or len(question) > 600:
        return None
    msgs = [{'role': 'system', 'content': _understand_prompt()},
            {'role': 'user', 'content': 'Pytanie: ' + question.strip()}]
    for attempt in range(2):
        text, dt = chat(msgs, model=model, max_tokens=600, timeout=8)
        res, why = _validate(parse_json(text), question)
        if _info is not None:
            _info.setdefault('times', []).append(dt)
            _info.setdefault('raw', []).append(text)
            _info.setdefault('problems', []).append(why)
        if res is not None:
            return res
        msgs = msgs[:2] + [{'role': 'assistant', 'content': text or ''},
                           {'role': 'user', 'content': f'Wynik niepoprawny: {why}. Zwróć cały JSON jeszcze raz.'}]
    return None


# ---------------------------------------------------------------- summarize

NUM_RE = re.compile(r'\d+(?:[ \u00a0\u202f]\d{3})*(?:[.,]\d+)?')
NUMBER_WORDS = re.compile(
    r'\b(dwa|dwie|dwóch|trzy|trzech|cztery|czterech|pięć|pięciu|sześć|sześciu|siedem|siedmiu|osiem|ośmiu|'
    r'dziewięć|dziewięciu|dziesięć|dziesięciu|\w+naście|\w+naściu|dwadzieścia|trzydzieści|czterdzieści|'
    r'\w+dziesiąt|\w+dziesięciu|sto|stu|setki|tysiąc|tysiące|tysięcy|połowa|połowy|połowę|ćwierć|'
    r'jedna trzecia|dwie trzecie|kilkanaście|kilkadziesiąt|dwukrotnie|trzykrotnie|dwa razy|trzy razy)\b', re.I)
CAUSAL = ('spowoduje', 'powoduje', 'spowodował', 'skutkuje', 'doprowadzi', 'zapobiegnie', 'uratuje',
          'przyczyną', 'z powodu', 'dzięki', 'wynika z tego, że', 'udowadnia', 'dowodzi')
# Czasowniki, którymi model zapowiada skutek zmiany; dane tego nie pokazują.
EFFECT = (' zmniejszy ', ' ograniczy ', ' poprawi ', ' zwiększy bezpiecz', ' obniży liczb', ' zredukuje ')
EVALUATIVE = ('alarmując', 'niepokojąc', 'dramatyczn', 'ogromn', 'znacząc', 'istotn', 'kluczow', 'niezwykle',
              'bardzo', 'poważn', 'drastyczn', 'rekordow', 'skandal', 'świetn', 'doskonał', 'niestety',
              'na szczęście', 'zaledwie', 'aż ')  # „tylko” i „jedynie” opisują też zakres danych, więc ich nie odrzucamy
SIM_KEYS = ('mieszk', 'symul', 'poparc', 'profil')
_ABBR = re.compile(r'\b(ul|al|os|pl|św|gen|abp|ks|np|tzw|r|ok|tj|m\.in|godz|min|nr|im|wg)\.\s', re.I)


def _canon_num(s):
    s = re.sub(r'[ \u00a0\u202f]', '', s).replace(',', '.')
    if '.' in s:
        s = s.rstrip('0').rstrip('.')
    return s.lstrip('0') or '0'


def numbers_in(text):
    return {_canon_num(m) for m in NUM_RE.findall(text)}


def fact_numbers(obj):
    out = set()
    if isinstance(obj, bool) or obj is None:
        return out
    if isinstance(obj, (int, float)):
        v = float(obj)
        out.add(_canon_num(str(int(v)) if v.is_integer() else repr(v)))
        if not v.is_integer():  # ten sam ułamek zaokrąglony do 1 miejsca
            out.add(_canon_num(f'{v:.1f}'))
        return out
    if isinstance(obj, str):
        return numbers_in(obj)
    if isinstance(obj, dict):
        for k, v in obj.items():
            out |= numbers_in(str(k)) | fact_numbers(v)
        return out
    if isinstance(obj, (list, tuple)):
        for v in obj:
            out |= fact_numbers(v)
    return out


def sentences(text):
    t = _ABBR.sub(lambda m: m.group(0).replace('. ', '.\u2060'), text.strip())
    parts = [p for p in re.split(r'(?<=[.!?])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ0-9„])', t) if p.strip()]
    return parts


def check_summary(out, facts, question=''):
    """Zwraca listę problemów (pusta = wynik dobry)."""
    if not isinstance(out, dict) or set(out) != {'title', 'text', 'basis'}:
        return ['zły kształt']
    if not all(isinstance(out[k], str) and out[k].strip() for k in out):
        return ['puste pole']
    title, text, basis = (out[k].strip() for k in ('title', 'text', 'basis'))
    probs = []
    if len(title) > 60:
        probs.append('tytuł dłuższy niż 60 znaków')
    if len(sentences(title)) != 1:
        probs.append('tytuł to nie jedno zdanie')
    if not 2 <= len(sentences(text)) <= 4:
        probs.append(f'tekst ma {len(sentences(text))} zdań')
    whole = ' '.join((title, text, basis))
    allowed = fact_numbers(facts) | numbers_in(question)  # liczby z pytania (np. „12 km/h”) wolno powtórzyć
    extra = sorted(numbers_in(whole) - allowed)
    if extra:
        probs.append('liczby spoza facts: ' + ', '.join(extra))
    low = whole.lower()
    if '!' in whole:
        probs.append('wykrzyknik')
    if NUMBER_WORDS.search(whole):
        probs.append('liczba słownie: ' + NUMBER_WORDS.search(whole).group(0))
    for w in CAUSAL:
        if w in low:
            probs.append('wniosek przyczynowy: ' + w)
    for w in EVALUATIVE:
        if w in low:
            probs.append('słowo oceniające: ' + w.strip())
    if isinstance(facts, dict) and any(s in norm(str(k)) for k in facts for s in SIM_KEYS):
        if 'symulac' not in low:
            probs.append('brak słowa „symulacja”')
    sor = facts.get('notatki_sor') if isinstance(facts, dict) else None
    if isinstance(sor, dict) and sor.get('miejsce') and 'sor' in low and 'założon' not in low:
        probs.append('liczby SOR dla miejsca bez słów „założone położenie”')
    for w in EFFECT:
        if w in low:
            probs.append('przewidywanie skutku zmiany: ' + w.strip())
    return probs


SUMMARY_PROMPT = """Piszesz krótki wniosek dla urzędnika miasta Poznania na podstawie liczb z kilku źródeł. Zwróć wyłącznie JSON {"title": str, "text": str, "basis": str}.
- title: jedno zdanie do 60 znaków, z kropką na końcu: najważniejsze ustalenie z danych, najlepiej z liczbą, np. „Na Jeżycach tempo 30 popiera 49%, kierowcy 14%.” albo „Nocą na SOR trafiło 766 rowerzystów.” Rekomendacja w tytule tylko wtedy, gdy wprost wynika z liczb, np. „Rozpatrz limit i nocny zakaz osobno.” Nie pisz tytułów typu „Sprawdź dane…”.
- text: 2–3 krótkie zdania z liczbami z danych, np. „W weekendowe noce policja odnotowała 9 z 237 zdarzeń z hulajnogą, a na SOR trafiło wtedy 110 z 2083 poszkodowanych.”
- basis: z czego to wynika, jednym zdaniem lub równoważnikiem, np. „Policja (rzeczywiste, 2022–2024), notatki SOR (syntetyczne), symulacja mieszkańców na modelu PCSS (nie sondaż).”
Zasady:
- Najpierw odpowiedz na to, o co urzędnik pyta. Tytuł i pierwsze zdanie mają dotyczyć tematu pytania, nie pierwszej liczby z danych. Gdy pytanie dotyczy zmiany, opinii albo odczuć mieszkańców, tytuł i pierwsze zdanie to wynik symulacji dla zdania z „zdanie_oceniane” (np. „Limit 120 km/h popiera 7% w symulacji, kierowcy 13%.”), a policja i SOR to tło w kolejnym zdaniu.
- Każde źródło opisuj tak, jak jest opisane w danych: miejsce z pola „miejsce”, zakres z pola „zakres_danych”. Gdy źródło ma „uwaga_o_zakresie”, powiedz to jednym krótkim zdaniem, żeby liczby nie wyglądały na odpowiedź na pytanie, którego nie dotyczą.
- Używaj wyłącznie liczb, które są w danych albo w pytaniu, dokładnie w tej postaci (wolno zapisać 2083 jako 2 083 i 4.5 jako 4,5). Nie licz procentów ani różnic, nie zaokrąglaj. Liczby zawsze cyframi.
- Nie pisz, że coś jest przyczyną czegoś, i nie przewiduj skutków zmiany. Nie rekomenduj więcej, niż pokazują liczby; gdy dane są skąpe, rekomenduj sprawdzenie lub pomiar.
- Wynik mieszkańców to symulacja na profilach syntetycznych, nie sondaż: zawsze nazwij go symulacją. Zwykle „poparcie” i „pct” to procent poparcia (pisz ze znakiem %), „margines” to niepewność w punktach procentowych, „n” to liczba profili, „dotyczy” to grupa, której zmiana dotyczy bezpośrednio, z jej własnym poparciem.
- „pasuje” i „z” czytaj jako „X z Y”.
- Gdy „rodzaj_pytania” mówi, że to pytanie o stan lub fakty, odpowiedz na nie wprost liczbą w tytule i w pierwszym zdaniu. Gdy dane nie pozwalają odpowiedzieć, napisz to wprost i nazwij, czego brakuje.
- Źródło, które ma w danych „uwaga” o braku związku z pytaniem, pomiń albo skwituj jednym krótkim zdaniem; nie cytuj jego liczb.
- Pisz o tym, co różni grupy mieszkańców (najwyższe i najniższe poparcie), nie tylko o średniej.
- Gdy pytanie stawia warunek, którego nie ma w „zastosowane_filtry” źródła (rok, dzień tygodnia, godziny, odcinek ulicy, wiek w danych policji, wypożyczona hulajnoga), napisz w pierwszym zdaniu, że dane tego warunku nie uwzględniają, i dopiero potem podaj liczby jako tło.
- Gdy pytanie dotyczy podgrupy (np. urazów głowy, skierowań do szpitala, upadków), w tytule podaj liczbę tej podgrupy, a nie wszystkich przypadków.
- Gdy w danych jest „swiatlowod” z liczbami, a pytanie dotyczy prędkości lub ruchu aut, podaj te liczby i zaznacz, że to odczyt przybliżony, nie potwierdzone wykroczenia.
- Notatki SOR są syntetyczne. Gdy ich opis w danych mówi, że położenie przypadków jest założone, podaj liczbę dla miejsca z pola „miejsce” i dopisz krótko „przy założonym położeniu”. W innym razie nie przypisuj notatek do ulicy ani osiedla.
- Język urzędowy, ale ludzki: krótkie zdania, bez żargonu, bez przymiotników oceniających („istotny”, „poważny”, „niepokojący”), bez słów „aż”, „tylko”, „zaledwie”, bez wykrzykników.
- Pisz po polsku. Tytuł to zdanie oznajmujące z ustaleniem albo rozkazujące z konkretną rekomendacją."""


def summarize(question, u, facts, model=None, _info=None):
    """Wniosek z liczb. Każda liczba musi być w facts; inaczej jedna poprawka, potem None."""
    if not isinstance(question, str) or not isinstance(facts, dict) or not facts:
        return None
    ctx = {}
    if isinstance(u, dict):
        for k in ('vehicle', 'age', 'time', 'topic', 'place'):
            if u.get(k) is not None:
                ctx[k] = u[k]
    # bez cyfr: liczby w zakresie nie pochodzą z facts i nie mogą trafić do wniosku
    explain = {'vehicle': {0: 'rower', 1: 'hulajnoga'}, 'time': {'wn': 'weekendowe noce', 'n': 'noce', 'w': 'wieczór i noc (po zmroku)'},
               'age': {0: 'dzieci', 1: 'młodzież i młodzi dorośli', 2: 'dorośli', 3: 'osoby w średnim wieku',
                       4: 'seniorzy'},
               'topic': {'kask': 'kask', 'alk': 'alkohol', 'glowa': 'urazy głowy'}}
    scope = '; '.join(f'{k}: {explain.get(k, {}).get(v, v)}' for k, v in ctx.items()) or 'cały Poznań, bez zawężeń'
    user = (f'Pytanie urzędnika: {question.strip()}\nZakres pytania: {scope}\n'
            f'Dane (JSON):\n{json.dumps(facts, ensure_ascii=False)}')
    msgs = [{'role': 'system', 'content': SUMMARY_PROMPT}, {'role': 'user', 'content': user}]
    for attempt in range(2):
        text, dt = chat(msgs, model=model, max_tokens=700, temperature=0.2)
        out = parse_json(text)
        probs = check_summary(out, facts, question)
        if _info is not None:
            _info.setdefault('times', []).append(dt)
            _info.setdefault('problems', []).append(probs)
            _info.setdefault('raw', []).append(text)
        if not probs:
            return {k: out[k].strip() for k in ('title', 'text', 'basis')}
        msgs = msgs[:2] + [{'role': 'assistant', 'content': text or ''},
                           {'role': 'user', 'content': 'Popraw wynik. Problemy: ' + '; '.join(probs)
                            + '. Zwróć cały JSON jeszcze raz.'}]
    sys.stderr.write('wniosek odrzucony: ' + '; '.join(probs) + '\n')
    return None
