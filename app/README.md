# Aplikacja „Zapytaj Poznań”

## Uruchomienie
1. Skopiuj `../.env.example` do `../.env` i wpisz klucze GUS i PCSS.
2. `python3 app/server.py` i otwórz http://localhost:8000.

Bez zależności spoza Pythona 3. Wyniki modeli są zapamiętywane w `app/cache/` (w repozytorium): to samo pytanie drugi raz wraca od razu i nie zużywa tokenów. Gdy serwer PCSS nie odpowiada, ekran przechodzi na reguły z przeglądarki i oznacza liczby mieszkańców jako przykładowe.

## Co jest gdzie
- `server.py` – ekran i trzy usługi: `/api/understand`, `/api/people` (strumień postępu), `/api/summary`.
- `web/` – ekran (rozwinięcie `demo_v6/`).
- `population/` – 2 500 profili z danych GUS; źródła i założenia w `population/ZRODLA.md`.
- `sim/people.py` – symulacja na modelu decyzyjnym PCSS; `sim/language.py` – rozumienie pytania i wniosek.
- `notes/` – odczyt notatek SOR modelem PCSS; zgodność w `notes/ZGODNOSC.md`.

Gotowe pytania liczone są na wszystkich 2 500 profilach, wpisane ręcznie na próbie 600.

Ekran pochodzi z `demo_v6/`. Tutaj powstaje część licząca. Bez zależności spoza biblioteki standardowej Pythona 3 (serwer `http.server`, wywołania `urllib`), żeby dało się uruchomić na każdym laptopie.

## Zasady
- Klucze tylko z `../.env` (`GUS_API_KEY`, `PCSS_API_KEY`, `PCSS_BASE_URL`). Nigdy ich nie wypisuj i nie zapisuj w plikach ani logach.
- W aplikacji wolno używać wyłącznie modeli PCSS (żadnych innych dostawców).
- Do repo nie trafiają dane źródłowe: treści notatek SOR, odczyty per notatka, surowa baza policji. Tylko zliczenia.
- Każdy moduł ma swój katalog; nie edytuj cudzych plików ani `demo_v6/`. Nie rób commitów.
- Teksty widoczne dla użytkownika po polsku, prosto, bez żargonu.

## PCSS
- Model decyzyjny: `POST {BASE}/systemone`, body `{"model":"basal-omni-1.0-ultra-FP8","state":"<opis>","questions":{"klucz":{"type":"noul","instructions":"<zdanie twierdzące>"}}}`.
  Odpowiedź: `answers.klucz.noul` (prawdopodobieństwo 0–1) i `usage.input_tokens`. Typ `choice` ma `criteria: {ETYKIETA: opis}`. Przykład: `tools/test_basal.py`.
  Zmierzone: ok. 140 tokenów i 1,4 s na wywołanie, 64 wywołania równolegle (32 wątki) w 3,5 s bez błędów.
- Modele językowe: `POST {BASE}/chat/completions` (zgodne z OpenAI), np. `GLM-5.3-Flash`, `GLM-5.3`, `Bielik-11B-v3.0-Instruct`, `DeepSeek-V4.1-Flash`. Uwaga: część modeli zwraca rozumowanie w `reasoning_content` i zużywa na nie `max_tokens`.

## Kontrakt danych

### `app/data/profiles.json` (moduł `population/`)
Lista 2 500 obiektów, kolejność stała:
`{"id":int,"lon":float,"lat":float,"osiedle":str,"wiek":int,"plec":"K"|"M","status":"uczeń"|"student"|"pracuje"|"bezrobotny"|"emeryt"|"inne","wyksztalcenie":"podstawowe"|"zawodowe"|"średnie"|"wyższe","gospodarstwo":"sam"|"para"|"z dziećmi"|"z rodzicami"|"inne","dzieci":bool,"auto":bool,"transport":"auto"|"komunikacja"|"rower"|"hulajnoga"|"pieszo","opis":str}`
`opis` to 1–2 zdania po polsku w trzeciej osobie, używane jako `state` modelu decyzyjnego. Położenia i nazwy osiedli: `demo_v6/data.json` (`mieszkancy`, `osiedla`).

### `app/sim/people.py`
`simulate(statement, profiles, touched=None, on_progress=None, sample=None) -> dict`:
`{"statement":str,"n":int,"overall":float,"margin":float,"groups":[{"label":str,"pct":float,"n":int}],"touched":{"label":str,"pct":float,"n":int}|null,"rest":{"pct":float,"n":int}|null,"persons":[{"id":int,"label":str,"pct":float}],"votes":[float],"ids":[int],"model":str,"cached":bool,"tokens":int}`
Procenty 0–100, `margin` w punktach procentowych, `votes[i]` to prawdopodobieństwo poparcia profilu `ids[i]`. `on_progress(done,total)`. `touched` jak niżej.

### `app/sim/language.py`
`understand(question) -> dict|None`:
`{"u":{"vehicle":0|1|null,"age":int|null,"time":"wn"|"n"|null,"topic":"kask"|"alk"|"glowa"|null,"cars":bool,"area":str|null,"street":str|null,"road":bool,"fibre":"here"|"else"|null,"place":str|null},"is_proposal":bool,"statement":str,"touched":{"label":str,"where":{"transport":[str],"osiedle":[str],"wiek":[int,int],"dzieci":bool,"auto":bool}}|null}`
Znaczenie pól `u` jak w `demo_v6/engine.js` (`understand`). `statement`: neutralne zdanie twierdzące „Ta osoba popiera …” dla modelu decyzyjnego. `where`: wszystkie klucze opcjonalne, łączone przez „i”.
`summarize(question, u, facts) -> {"title":str,"text":str,"basis":str}|None`: wolno użyć tylko liczb z `facts`; jeśli w wyniku jest liczba spoza `facts`, zwróć `None`.
`None` oznacza „użyj reguł z przeglądarki”.

### `app/data/sor_cube.json` (moduł `notes/`)
Ten sam format co `sor` w `demo_v6/data.json`: wiersze `[vehicle, ageBand, timeBand, weekendNight, mech, helmet, alcohol, head, hosp, count]` (opis w `tools/buduj_dane_demo.py`).

## Uruchomienie bez kluczy

Katalog `app/cache/` jest w repozytorium. Zawiera zapamiętane odpowiedzi modeli PCSS dla pytań, które już zadano (rozumienie pytania, odpowiedzi profili, wniosek, położenie miejsca). Bez pliku `.env` program działa na tych pytaniach tak samo jak z kluczami: trzy gotowe pytania i wszystkie wcześniej zadane. Nowe pytanie bez kluczy przechodzi na proste reguły i pokazuje komunikat, że modele nie odpowiedziały.

W cache nie ma kluczy ani danych źródłowych, tylko wyniki dla profili syntetycznych.

## Założone położenie przypadków SOR

Notatki SOR nie podają miejsca zdarzenia. Dane są syntetyczne, więc `placeSor` w `app/web/engine.js` przypisuje każdemu z 8 100 przypadków przybliżony punkt: losuje (zawsze tak samo, stałe ziarno) zdarzenie policyjne z tym samym pojazdem i porą doby i przesuwa punkt o 20–110 m. Dzięki temu pytanie o miejsce zawęża też notatki. Rozkład przypadków w mieście jest więc wzorowany na policji, nie zmierzony; ekran i wniosek zawsze piszą „położenie założone”. Trzy gotowe pytania liczą notatki po staremu, bez miejsca.
