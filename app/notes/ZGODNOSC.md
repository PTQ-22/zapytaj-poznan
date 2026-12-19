# Notatki SOR: odczyt modelem PCSS i zgodność z poprzednim odczytem

## Jak czytamy
- Przypadek = notatka z pierwszego kontaktu (`data_notatki == data_kontaktu`, kolumny CSV). Każdy z 8 100 pacjentów ma dokładnie jedną taką notatkę. Notatek kontrolnych (939) nie czytamy, bo nie wchodzą do kostki.
- Model decyzyjny PCSS `basal-omni-1.0-ultra-FP8` (`/systemone`), skrypt `read_pcss.py`:
  - jedno wywołanie na pełnej notatce: mechanizm (wybór z 4), uraz głowy lub twarzy (tak/nie), przyjęcie na oddział lub skierowanie do szpitala (tak/nie);
  - kask i alkohol tylko wtedy, gdy notatka w ogóle zawiera takie słowo; wtedy osobne krótkie wywołanie, w którym modelowi dajemy tylko zdania z tym słowem. Bez słowa: „brak danych”. Na 2 606 starych odczytach to założenie myli się w 3 notatkach.
- Reguły, bez modelu: pojazd = słowo „hulajn” w treści (w każdej notatce jest dokładnie jedno ze słów rower/hulajnoga; zgodność ze starym odczytem 100%); wiek = wyrażenia regularne („34-letni”, „lat 34”, „42 lata”, „siedmioletni”, „roczny”…); godzina i dzień tygodnia z `data_kontaktu`.
- Pasma: wiek do 15 / 16–24 / 25–44 / 45–64 / 65+ / brak; pora 22–6 / 6–10 / 10–14 / 14–18 / 18–22; noc weekendowa = pt 22:00 – sob 6:00 oraz sob 22:00 – nd 6:00.
- Progi (`build_cube.py`): tak/nie przy prawdopodobieństwie ≥ 0,5; dla kasku i alkoholu wygrywa wyższa z odpowiedzi TAK/NIE, jeśli ma ≥ 0,5, inaczej „brak danych”. Na próbie wynik prawie nie zależy od progu (0,2–0,8).
- Treść notatek i odczyty per notatka zostają poza repo. W repo są tylko skrypty i zliczenia.

## Sprawdzenie, że rozumiemy starą kostkę
Według powyższych reguł stary odczyt (`odczyt_pelny.jsonl`) daje dokładnie kostkę `sor` z `demo_v6/data.json`: 0 różnic w 1 548 wierszach. Stara kostka pomijała 9 pacjentów, których jedyną notatkę stary klasyfikator uznał za kontrolną (8 091 zamiast 8 100). Ręcznie sprawdziłem wszystkie 9: 5 to zwykłe pierwsze wizyty, a 4 brzmią jak konsultacja lub kontrola. Mimo to w danych to jedyny kontakt tych pacjentów, więc teraz liczymy wszystkie 9.

## Koszt
Średnio 1 072 tokeny na notatkę (pomiar na 30 notatkach: 943). Pełny odczyt: 8 100 notatek, 8,68 mln tokenów, 9,5 min przy 32 wątkach, 0 błędów. Cała praca razem z pomiarami i próbami: ok. 9,7 mln tokenów.

## Zgodność ze starym odczytem
Za wzorzec biorę 2 606 notatek odczytanych wcześniej przez model językowy (Haiku). Sformułowania pytań poprawiłem na losowej próbie 300 z nich, więc wynik na tej próbie jest zawyżony. Uczciwy sprawdzian to pozostałe 2 069 notatek z pierwszego kontaktu, których nie używałem przy poprawkach:

| pole | próba 300 (po poprawkach) | 2 069 nieużytych przy poprawkach |
|---|---|---|
| pojazd | 100% | 100% |
| wiek | 100% | 99,2% |
| mechanizm | 99,7% | 99,3% |
| kask | 98,7% | 99,4% |
| alkohol | 97,7% (przed poprawką 93,3%) | 96,9% |
| uraz głowy | 99,7% (przed poprawką 98,7%) | 99,1% |
| skierowanie do szpitala | 98,3% | 97,9% |

Mechanizm na 2 069 notatkach (wiersze: stary odczyt, kolumny: PCSS):

| | upadek | potrącenie | zderzenie | nieustalony |
|---|---|---|---|---|
| upadek | 1296 | 0 | 0 | 7 |
| potrącenie | 1 | 434 | 0 | 1 |
| zderzenie | 0 | 1 | 116 | 1 |
| nieustalony | 0 | 1 | 3 | 208 |

W pozostałych 5 763 notatkach stary odczyt pochodził z klasyfikatora uczonego na odczytach Haiku. Tam zgodność mechanizmu wynosi 95,8%: w 120 przypadkach klasyfikator wpisał „upadek”, a PCSS „nieustalony”. W 8 losowo sprawdzonych z tych przypadków rację miał PCSS: notatka mówi wprost „mechanizm nieustalony” i nie wspomina o upadku.

Co poprawiłem po przejrzeniu rozbieżności:
- Alkohol: „zaprzeczano spożyciu” model brał za brak danych, a „odnotowano spożycie” też. Pomogło nazwanie odpowiedzi wprost („pił / nie pił / nie wiadomo”) z przykładami.
- Kask: „nie podano danych nt. kasku” model brał za „bez kasku”. Pomogło to samo.
- Uraz głowy: sama utrata przytomności była liczona jako uraz głowy. Pomogło wymienienie rodzajów urazu.
- Dzielenie na zdania psuło skróty („nieudok. alkoholu”), więc zdanie dzielę tylko przed wielką literą.

## Stare i nowe liczby

| | stare | nowe |
|---|---|---|
| przypadki | 8 091 | 8 100 |
| rowery / hulajnogi | 6 008 / 2 083 | 6 016 / 2 084 |
| hulajnogi w weekendowe noce | 110 z 2 083 | 110 z 2 084 |
| rowery: upadki | 78,2% | 76,3% |
| rowery: potrącenia i zderzenia | 13,7% | 14,3% |
| dzieci do 15 lat | 2 151 | 2 209 |
| dzieci: uraz głowy w kasku | 34,2% (z 301) | 35,4% (z 308) |
| dzieci: uraz głowy bez kasku | 42,7% (z 363) | 44,1% (z 363) |
| mechanizm nieustalony | 620 | 740 |
| alkohol stwierdzony | 74 | 88 |
| uraz głowy | 2 715 | 2 762 |
| skierowanie do szpitala | 283 | 329 |
| wiek nieustalony | 266 | 107 |

Spadek udziału upadków wśród rowerów to głównie poprawka: stary klasyfikator przypisywał „upadek” notatkom z nieustalonym mechanizmem. Więcej dzieci wynika z lepszej reguły wieku („42 lata”, „siedmioletni”, „roczny”). Ze starą regułą wieku i nowym odczytem wyszłoby 2 114 dzieci, a uraz głowy w kasku i bez kasku: 34,9% i 44,2%.

## Znane słabości
- Skierowanie do szpitala to najsłabsze pole (97,9%). Model nie uznaje „Zakończono pobyt szpitalny” ani „obserwacji w warunkach szpitalnych” za hospitalizację (szablon „Zakończono pobyt szpitalny” występuje w 23 notatkach). Z drugiej strony „Przyjęto [pacjenta]… wypisany do domu” bywa liczone jako przyjęcie na oddział. Zmiana sformułowania tego pytania wypadła na próbie gorzej (293/300 zamiast 295/300), więc zostało stare.
- Alkohol: zdania typu „brak danych sugerujących spożycie” czy „nie odnotowano wpływu alkoholu” są dwuznaczne. PCSS i stary odczyt rozstrzygają je różnie, w obie strony.
- Uraz głowy: rzadko pomija przeczenie bez polskich znaków („Bez UT przytomnosci, urazu glowy”) albo traktuje samą utratę przytomności jako uraz.
- Wiek: reguła nie znajduje go w 107 notatkach z 8 100 i w kilku przypadkach odczytuje zły wiek.
- Kask i alkohol pytamy tylko przy notatkach, w których pada słowo kluczowe. Synonimu spoza listy nie zauważymy.
- Wzorcem jest inny model, a nie człowiek. „Zgodność” to nie to samo co „trafność”. Ręcznie przejrzałem ok. 60 rozbieżności.
