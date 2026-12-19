# Zapytaj Poznań

Zmockowane demo na hackathon Fabryka PIAST AI (Politechnika Poznańska, 19–20.12.2026), temat „AI for safer city”.

Demo pokazuje, jak urząd miasta przechodzi od pytania do decyzji w pięciu krokach, na przykładzie przejazdu rowerowego przy rondzie Śródka (Jana Pawła II / Wyszyńskiego).

To makieta wizualna. Pod spodem nie ma backendu ani wywołań modeli.

## Uruchomienie

```sh
python3 -m http.server 8000
```

Potem otwórz http://localhost:8000. Potrzebny jest serwer, bo strona wczytuje `data.json` (otwarcie `index.html` z dysku nie zadziała). Czcionka ładuje się z Google Fonts, reszta działa offline.

## Pięć kroków i ich dane

| Krok | Pytanie | Źródło | Rodzaj danych |
|---|---|---|---|
| 1. Zapytaj miasto | Jak mieszkańcy przyjmą zmianę? | Profile wg statystyk GUS + model decyzyjny PCSS | symulacja |
| 2. Miejsca | Gdzie dochodzi do zdarzeń? | Policyjna baza zdarzeń 2018–2024 + miejska mapa dróg rowerowych | rzeczywiste |
| 3. Szpital | Co dzieje się z człowiekiem? | Notatki SOR szpitala WCMC (dane hackathonu) | syntetyczne |
| 4. Światłowód | Jak szybko jeżdżą pojazdy? | Czujnik DAS w kablu przy Jana Pawła II, nagranie z 7.05.2024 | rzeczywiste |
| 5. Karta decyzji | Co miasto ma zrobić? | Wszystkie cztery źródła | razem |

## Co jest prawdziwe, a co zainscenizowane

Policzone na danych:

- Krok 2: zdarzenia z rowerem lub hulajnogą (2 589 z GPS), 26 przejazdów z co najmniej 3 zdarzeniami w latach 2018–2021, 7 zdarzeń przy Śródce.
- Krok 3: odsetki skierowań do szpitala (7,0% i 2,7%), udział upadków (64%), podział rower/hulajnoga.
- Krok 4: 48 śladów w 6 minutach, mediany 56/60/56 km/h.
- Krok 1: trzy profile (emerytka 95%, uczeń 25%, użytkownik hulajnogi 13%) to odpowiedzi modelu PCSS.

Zainscenizowane:

- Krok 1: poparcie według grup, wynik ogólny i kolory kropek. Kropki są rozłożone według ludności osiedli, ale pełnych profili z GUS w demo nie ma.
- Krok 3: notatka w „Odczycie notatek” jest napisana na potrzeby demo, licznik to animacja.
- Krok 4: tempo odtwarzania i przybliżony przebieg linii śladów. Położenie kabla na ulicy nie jest potwierdzone.
- Schemat ulic przy rondzie.

## Pliki

- `index.html`, `style.css` – strona i wygląd
- `app.js` – stan, szyna etapów, kroki 1–2
- `evidence.js` – kroki 3–5
- `sources.js` – oznaczenia źródeł, ekran „Wszystkie źródła”, odczyt notatek
- `map.js`, `art.js` – mapa na canvasie, ikony
- `data.json` – osiedla, punkty mieszkańców, zdarzenia policyjne, przejazdy
- `slady.json`, `sygnal.png` – ślady i obraz sygnału ze światłowodu

Repozytorium nie zawiera danych organizatora (notatek SOR), tylko liczby zbiorcze.
