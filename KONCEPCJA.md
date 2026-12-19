# Koncepcja (stan na 19.12.2026 wieczór)

## Pomysł w jednym akapicie

„Zapytaj Poznań” to narzędzie dla urzędu miasta, które prowadzi od pytania do decyzji w sprawie bezpieczeństwa ruchu. Działa na całym mieście, a pełną pętlę pokazujemy na jednym przykładzie: przejeździe rowerowym przy **rondzie Śródka** (Jana Pawła II / Wyszyńskiego). Łączy cztery źródła, z których żadne osobno nie wystarcza do decyzji.

## Pięć kroków

| Krok | Pytanie | Źródło | Rodzaj danych | Czego to źródło nie powie |
|---|---|---|---|---|
| 1. Zapytaj miasto | Jak mieszkańcy przyjmą zmianę? | Profile syntetyczne wg statystyk GUS i ludności osiedli; odpowiada model decyzyjny PCSS (`basal-omni`) | symulacja, nie sondaż | gdzie faktycznie dochodzi do zdarzeń |
| 2. Miejsca | Gdzie dochodzi do zdarzeń i czy wracają? | Policyjna baza zdarzeń (SEWIK) 2018–2024 + miejska mapa dróg rowerowych | rzeczywiste | upadków bez auta; co stało się z człowiekiem |
| 3. Szpital | Co dzieje się z człowiekiem? | Notatki SOR szpitala WCMC, odczytane modelem językowym | syntetyczne dane hackathonu, bez lokalizacji | gdzie to się stało; efekt zmiany widać po latach |
| 4. Światłowód | Jak szybko jeżdżą pojazdy? | Czujnik DAS w kablu przy Jana Pawła II, nagranie z 7.05.2024 | rzeczywiste | nie widzi rowerów i pieszych, nie rozróżnia pojazdów |
| 5. Karta decyzji | Co miasto ma zrobić? | Wszystkie cztery | razem | |

Argument za światłowodem („dwa zegary”): przy ok. 1 zdarzeniu rocznie szansa na kwartał bez zdarzenia wynosi 78% nawet bez żadnej zmiany, więc statystyka wypadków potwierdzi efekt po latach. Prędkość pojazdów da się porównać przed zmianą i po niej w kilka tygodni, bez kamer.

Zaczep w realnej decyzji miasta: interpelacja w BIP nr 381.2026 (RM-VI.0003.381.2026, złożona 15.11.2026) o przebudowę ronda Śródka. Istnienie interpelacji jest sprawdzone. Treść odpowiedzi (7.12.2026, dwa warianty: rondo albo skrzyżowanie skanalizowane) pochodzi z recenzji i nie była czytana przez nas.

## Decyzje zespołu, których nie ruszać

- **Światłowód jest pełnym filarem**, nie dodatkiem na jeden slajd. Wyróżnia zespół (mają własny projekt wykrywania pojazdów z DAS).
- **Produkt pyta cały Poznań.** Śródka to pokaz pełnej pętli, nie zawężenie produktu.
- **Nie implementujemy.** Liczy się pomysł, pitch i makieta.
- **W finalnym rozwiązaniu tylko modele PCSS lub lokalne** (regulamin §3.4). Kwestia regulaminu jest z organizatorem wyjaśniona.
- **Limit PCSS to 150 mln tokenów na zespół** i jury zobaczy zużycie. Nie puszczać dużych przebiegów bez zgody zespołu. Pełna ekstrakcja modelem decyzyjnym (ok. 32 mln tokenów) nie była uruchomiona.
- Na slajdach nie pokazywać surowych notatek organizatora (§3.3). Notatka w demo jest napisana samodzielnie.

## Sprawdzone liczby

Policja (SEWIK, Poznań 2018–2024):
- 56 871 zdarzeń, w tym 2 589 z rowerem lub hulajnogą i poprawnym GPS (rocznie 323/304/316/314/421/438/473).
- Zdarzenia rowerowe przypisane do najbliższego z 1 572 przejazdów rowerowych w promieniu 20 m.
- **26 przejazdów z ≥3 zdarzeniami w 2018–2021; na 22 z nich doszło do kolejnego w 2022–2024.** Średnio 2,31 późniejszego zdarzenia wobec 0,59 dla przejazdów z 1–2 wcześniejszymi.
- Przejazd przy Śródce (obiekt 13503): 7 zdarzeń rowerowych (2018 ciężkie, 2019, 2020, 2022 ciężkie, 2023, 2024, 2024 ciężkie), wszystkie z pojazdem silnikowym.
- Jana Pawła II po nazwie ulicy: ok. 965 zdarzeń, 62 rannych, 13 ciężko rannych lub zabitych, 20 zdarzeń z rowerem lub hulajnogą.
- Piesi w całym mieście: 1 140 rannych i zabitych łącznie (w tym 46 zabitych) w zdarzeniach z pojazdami silnikowymi; 68 w zdarzeniach z rowerem lub hulajnogą, 0 zabitych.

**Uwaga na GPS w SEWIK:** format `16*57'220` to stopnie, minuty i sekundy×10, czyli `st + min/60 + ogon/36000`. Ogony ≥600 (ok. 0,7%) są błędne i trzeba je pomijać. Starsze skrypty w `research/burza/skrypty/` liczyły ogon jako tysięczne minuty i przesuwały punkty do ok. 465 m. Poprawna wersja jest w `tools/buduj_dane_demo.py`.

Szpital (9 039 notatek, 8 100 przypadków, 2022 – 10.2026):
- Skierowanie do szpitala: upadki 2,7%, zderzenia i potrącenia 7,0%. Upadki dają 64% wszystkich skierowań.
- Rower 74%, hulajnoga 26%. Poszkodowani na hulajnogach poniżej 16 lat: 38% (wszystkie hulajnogi, także dziecięce).
- Rowerzyści 60+: skierowanie 6,4% wobec 3,5% ogółem.
- Kask: brak informacji w 72% notatek.
- Odczyt: 2 606 notatek przez LLM, reszta klasyfikatorem uczonym na tych odczytach. Znane błędy na zaprzeczeniach („nie upadła”).

Światłowód (notebook zespołu na prawdziwym nagraniu):
- 260 m kabla, 52 kanały. 48 śladów w 6 minutach, mediany 56/60/56 km/h. Przykładowy ślad: ok. 249 m w 15,9 s = 56 km/h.

Symulacja mieszkańców:
- Prawdziwe odpowiedzi modelu PCSS tylko dla trzech profili i jednego pytania (limit 12 km/h dla hulajnóg i zakaz wypożyczeń w noce weekendowe): emerytka 74 l. 95%, uczeń 15 l. 25%, użytkownik hulajnogi 34 l. 13%. Ok. 640 tokenów i 50 ms na zapytanie.
- Reszta wyników mieszkańców w demo jest przykładowa.

Hulajnogi w bazie policji (policzone 19.12 z surowego SEWIK, pole `dt` zawiera godzinę):
- 237 zdarzeń z hulajnogą bez roweru z poprawnym GPS, wszystkie z lat 2022–2024 (76/70/91), 32 z ciężkim urazem.
- W noce weekendowe (pt 22:00 – nd 6:00): 9 z 237 (4%). W nocy 22–6 w dowolny dzień: 27 (11%). Szczyt 14–17.
- Osiedla: Wilda 33, Stare Miasto 29, Jeżyce 28, Św. Łazarz 25, Grunwald Południe 18, Rataje 15.
- Policja nie zapisuje, czy hulajnoga była wypożyczona. Brak liczby przejazdów, więc to nie jest ryzyko na przejazd.
- Skierowania do szpitala po upadkach: 2,7% liczone po notatkach (196/7 141), 2,8% po przypadkach (182/6 442). Makiety używają obu, trzeba ujednolicić.

Mechanizm dla dowolnego pytania (ustalony 19.12 wieczorem, pokazany w demo_v6):
- Pytanie → rozpoznanie (w produkcie model językowy PCSS, w makiecie reguły): pojazd, kto, kiedy, gdzie, temat, czy drogowe.
- Zawsze: profile mieszkańców (model decyzyjny PCSS, profile docelowo z GUS) i notatki SOR (filtr po polach odczytanych z tekstu).
- Tylko pytania drogowe: baza policji (filtr po pojeździe, miejscu, porze) i światłowód (gdy pytanie dotyczy ruchu aut).
- SOR, noce weekendowe: 110 z 2 083 poszkodowanych na hulajnodze (5,3%), liczone po 8 091 przypadkach (pierwsza notatka pacjenta). Zgadza się z policją (9 z 237).

## Niesprawdzone lub otwarte

- **Położenie kabla** na Jana Pawła II (które 260 m) nie jest potwierdzone. Brak pomiaru referencyjnego prędkości.
- Przeliczenie 42 minut nagrania (292 ślady, 82 z 127 długich powyżej 50 km/h) pochodzi z recenzji i nie zostało odtworzone.
- Symulacja mieszkańców nie ma walidacji. Kandydat na punkt odniesienia: raport Rowerowego Poznania z 12.11.2026 (z recenzji, niezweryfikowany).
- Notatki SOR nie mają lokalizacji, więc urazów nie da się położyć na mapie. Postulat do szpitala: jedno pole z miejscem zdarzenia.
- **Danych GUS nikt jeszcze nie pobrał.** Profile „wg GUS” to założenie koncepcji. W demo kropki mieszkańców są tylko rozłożone według liczby mieszkańców osiedli z miejskiego pliku osiedli. API BDL GUS działa bez klucza, więc da się to uzupełnić.
- W demo poparcie grup jest wpisane na sztywno i nie wynika z kolorów kropek.
- Skrypt pitchu trzeba przepisać pod pięć kroków. Nazwa nie jest ostateczna.

## Kryteria oceny

Użyteczność dla miasta 30, wykorzystanie danych i jakość analizy 25, wykonalność 20, innowacyjność 15, potencjał rozwoju 10.
