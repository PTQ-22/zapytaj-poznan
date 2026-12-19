# Recenzja: jedna ulica, jedna decyzja

**Zostawiłbym Jana Pawła II, ale zawęził historię jeszcze bardziej: do wlotu na rondo Śródka i konkretnego przejazdu rowerowego.** Znalazłem tam powtarzające się zdarzenia, trzy ciężkie obrażenia rowerzystów, zgłoszenia mieszkańców dotyczące infrastruktury i — co najważniejsze — rzeczywistą, aktualną decyzję projektową miasta.

Nie musicie wymyślać problemu, który Poznań mógłby kiedyś rozwiązywać. Poznań właśnie go rozwiązuje.

Podczas recenzji znalazłem też **błąd w przeliczaniu GPS w dotychczasowej analizie SEWiK**, który po poprawieniu otwiera zupełnie nowe możliwości łączenia danych, oraz przeliczyłem istniejącym detektorem dodatkowe 36 minut prawdziwych nagrań światłowodowych.

Oznaczenia w raporcie:

- **[PLIK]** — sprawdziłem w lokalnych materiałach.
- **[OBLICZENIA]** — samodzielnie policzyłem na udostępnionych danych.
- **[SIEĆ]** — znalazłem w źródłach publicznych; podaję odnośniki.
- **[OCENA]** — moja interpretacja, rekomendacja lub hipoteza.

Nie zmieniałem plików, nie korzystałem z API PCSS ani nie wysyłałem danych zespołu do usług zewnętrznych.

---

# 1. Werdykt dla obecnego planu

**[OCENA] Obecny koncept: 76/100. Po proponowanych zmianach widzę potencjał na 90–93/100.**

| Kryterium | Obecnie | Potencjał | Uzasadnienie |
|---|---:|---:|---|
| Przydatność dla miasta | 23/30 | 29/30 | Jest rzeczywista ulica i obietnica pomiaru efektów. Brakuje konkretnej decyzji, którą urząd obecnie musi podjąć. |
| Dane i jakość analizy | 16/25 | 23/25 | Imponująca liczba źródeł, ale dotychczas przede wszystkim zestawianych, nie łączonych analitycznie. Problem z GPS i niepewność odczytu SOR. |
| Wykonalność | 14/20 | 17/20 | Dwa istniejące projekty są ogromnym atutem. Brakuje walidacji pomiaru DAS względem rzeczywistych pojazdów oraz sprawdzenia mieszkańców w Poznaniu. |
| Innowacyjność | 14/15 | 15/15 | Światłowód, dokumentacja medyczna i społeczne skutki decyzji są bardzo nietypowym połączeniem. |
| Potencjał rozwoju | 9/10 | 9/10 | Naturalne rozszerzenie na inne skrzyżowania i powtarzalny proces oceny inwestycji. |
| **Razem** | **76/100** | **93/100** | |

### Największe ryzyko: trzy ciekawe technologie zamiast jednego odkrycia

**[OCENA]** W obecnej wersji juror może powiedzieć:

> Rozumiem, że umiecie czytać notatki, wykrywać samochody i symulować mieszkańców. Ale co właściwie odkryliście dzięki temu, że zrobiliście wszystkie trzy rzeczy naraz?

Na to pytanie potrzebujecie odpowiedzi będącej **wynikiem analizy**, a nie opisem architektury.

Moja odpowiedź:

> Wybraliśmy konkretny przejazd, na którym powtarzają się ciężkie zdarzenia rowerowe. Policja wskazała miejsce. Dokumentacja medyczna pokazuje, dlaczego samo ograniczenie prędkości nie rozwiązuje całego problemu. Mieszkańcy wskazują koszt źle zaprojektowanej zmiany. Światłowód pozwala zmierzyć jedną z jej najważniejszych konsekwencji jeszcze zanim uzbierają się kolejne wypadki.

**[PLIK]** To szczególnie pasuje do otwarcia: miasto mówiło o powiązaniu danych z miejscami i grupami społecznymi, o dojeżdżających, o różnicy między strachem a zdarzeniami oraz o potrzebie narracji, którą urząd wykorzysta.

[Transkrypcja_2026-12-19.txt](file:///Users/ptq-22/Downloads/hack-put-pcss/Transkrypcja_2026-12-19.txt)

### Cztery rzeczy, które najbardziej grożą utratą punktów

- **[OBLICZENIA]** Liczby policyjne wymagają korekty. Analiza pomija sytuacje, gdy Jana Pawła II występuje jako druga ulica skrzyżowania.
- **[PLIK]** Detektor DAS nie rozpoznaje każdego pojazdu, nie klasyfikuje wiarygodnie rodzaju pojazdu i nie ma niezależnie zmierzonych prędkości referencyjnych na prawdziwym nagraniu.
- **[OBLICZENIA]** W odczycie medycznym znalazłem konkretne błędy interpretacji zaprzeczeń. Wysoka zgodność ogólna nie oznacza poprawności każdej interesującej podgrupy.
- **[OCENA]** „Pierwsza ulica, o której wiemy wszystko” jest ambitną, ale niepotrzebnie łatwą do obalenia obietnicą. Nie znacie dokładnej lokalizacji pacjentów, ekspozycji rowerzystów ani rzeczywistej opinii osób korzystających z ulicy.

---

# 2. Najważniejsze odkrycie: macie lepsze dane przestrzenne, niż sądzicie

## 2.1. Błąd GPS zmienia wnioski wcześniejszej analizy

**[PLIK]** W skrypcie analizującym SEWiK znajduje się przeliczenie:

`stopnie + (minuty + końcówka / 1000) / 60`

[c_policja.py:10-20](file://<lokalnie>/hackathon/research/burza/5_skrypty/c_policja.py#L10-L20)

**[OBLICZENIA]** Dla zdecydowanej większości analizowanych rekordów końcówka zachowuje się jednak jak **sekundy z dokładnością do jednej dziesiątej sekundy**, a nie tysięczne części minuty.

Przykład zdarzenia rowerowego na Śródce:

- zapis SEWiK: `16*57'220`, `52*24'351`;
- dotychczas: `16.953667, 52.405850`;
- po zmianie interpretacji: `16.956111, 52.409750`.

Różnica wynosi około **465 metrów**. To wystarcza, żeby całkowicie zepsuć analizę bliskości przejazdów, chodników i infrastruktury.

Nowe przeliczenie to:

`stopnie + minuty / 60 + końcówka / 36000`

Nie stosowałbym go bezwarunkowo. Końcówki od 600 wzwyż i nieprawidłowe formaty wymagają osobnej obsługi.

### Test na całym Poznaniu

**[OBLICZENIA]** Wziąłem 624 zdarzenia rowerowe i hulajnogowe z kodem miejsca `B1` oraz współrzędnymi zgodnymi z powyższym formatem. Policzyłem odległość od najbliższego odcinka oznaczonego w miejskim GeoJSON jako „Przejazd”.

| Wynik | Stare przeliczenie | Nowe przeliczenie |
|---|---:|---:|
| Mediana odległości | 149,0 m | **6,4 m** |
| Zdarzenia do 15 m | 7 | **434** |
| Zdarzenia do 20 m | 13 | **466** |
| Zdarzenia do 50 m | 82 | **521** |

**[OBLICZENIA]** Dla samej Jana Pawła II, uwzględniając oba pola ulic, mediana odległości 13 zdarzeń z kodem `B1` spada z 53,2 m do **2,0 m**. Do 20 metrów trafia 11 z 13 zdarzeń zamiast zera.

To bardzo mocna empiryczna weryfikacja interpretacji współrzędnych i znaczenia kodu. Nie oznacza jednak, że każdy GPS jest dokładny ani że wszystkie przejazdy istniały w obecnej formie w dniu zdarzenia.

Źródła:

[sewik_xml_poznan.json](file://<lokalnie>/hackathon/research/burza/5_skrypty/sewik_xml_poznan.json)

[rowery.geojson](file://<lokalnie>/hackathon/dane_publiczne/rowery.geojson)

**[OCENA]** Konsekwencja dla zespołu jest ogromna: wcześniejszy wniosek, że GPS jest za słaby do analiz infrastruktury, należy wycofać. Możecie przejść od ulicy do **konkretnego elementu infrastruktury miejskiej**.

Nie używajcie też obecnej ręcznie narysowanej osi Jana Pawła II z makiety jako geometrii analitycznej.

[index.html:326-331](file://<lokalnie>/hackathon/makieta2/index.html#L326-L331)

## 2.2. Poprawione liczby dla Jana Pawła II

**[OBLICZENIA]** Usunąłem spacje z nazw ulic i dopasowywałem dokładnie `JANAPAWŁAII`, bez pomylenia ulicy z parkiem Jana Pawła II. Osobno policzyłem zdarzenia z nazwą w adresie głównym oraz w dowolnym z dwóch pól adresowych.

| SEWiK 2018–2024 | Tylko adres główny | Adres lub ulica skrzyżowania |
|---|---:|---:|
| Zdarzenia | 965 | **1 570** |
| Zdarzenia z poszkodowanymi | 53 | 94 |
| Ranni i zabici łącznie | 62 | 118 |
| W tym ciężko ranni lub zabici | 13 | 25 |
| Poszkodowani piesi | 17 | 21 |
| Zdarzenia z rowerem lub hulajnogą | 20 | **30** |
| Poszkodowani kierujący rowerem lub hulajnogą | 8 | 11 |
| W tym ciężko ranni | 3 | **5** |
| Rekordy z limitem 50 km/h | 928 | 1 520 |

**[OBLICZENIA]** Dotychczasowe 966 daje się odtworzyć, włączając błędnie również `PARK JANA PAWŁA II`. Nie odtworzyłem 19 poszkodowanych pieszych w tej samej definicji — wychodzi 17, z czego jedna osoba zginęła.

**[OCENA]** Nie eksponowałbym rankingu ulic. Przedstawiałbym 1 570 jako „zdarzenia przypisane do ulicy lub jej skrzyżowań”, a nie „wypadki na tej jezdni”. W przeciwnym przypadku dokładacie do ulicy również zdarzenia na innych wlotach dużych rond.

## 2.3. Konkretne miejsce: przejazd rowerowy 13503

**[OBLICZENIA]** W miejskiej warstwie rowerowej znalazłem obiekt `OBJECT_ID = 13503`, oznaczony jako „Przejazd”, w południowo-zachodniej części ronda Śródka, przy Jana Pawła II i Wyszyńskiego.

Środek odcinka: około **52.40976, 16.95609**.

[Zobacz lokalizację na OpenStreetMap](https://www.openstreetmap.org/?mlat=52.40976&mlon=16.95609#map=19/52.40976/16.95609)

W promieniu 20 m od jego geometrii znalazłem:

| Rok | Zdarzenie | Odległość od przejazdu | Skutek dla rowerzysty |
|---|---|---:|---|
| 2018 | Rower i dwa samochody | 1,5 m | **Ciężko ranny** |
| 2019 | Rower i samochód | 3,4 m | Bez odnotowanych obrażeń |
| 2020 | Rower i samochód | 0,9 m | Bez odnotowanych obrażeń |
| 2022 | Rower i samochód | 0,1 m | **Ciężko ranny** |
| 2023 | Rower i samochód | 15,4 m | Bez odnotowanych obrażeń |
| 2024 | Rower i samochód | 9,5 m | Bez odnotowanych obrażeń |
| 2024 | Rower i inny pojazd silnikowy | 0,4 m | **Ciężko ranny** |

Cztery z siedmiu zdarzeń mają bezpośrednio kod miejsca `B1`. Wszystkie siedem ma tę samą parę ulic w polach adresowych.

**[OBLICZENIA] To jeden niewielki fragment infrastruktury, obok którego odnotowano trzy z pięciu ciężkich obrażeń rowerzystów na całym korytarzu Jana Pawła II i jego skrzyżowaniach.**

Nie twierdzę, że te siedem zdarzeń zostało spowodowanych przez konstrukcję przejazdu ani że wszystkie wydarzyły się dokładnie na nim. Twierdzę, że jest to bardzo dobry kandydat do audytu.

### Czy wybraliśmy ten punkt dopiero po zobaczeniu wszystkich wypadków?

**[OBLICZENIA]** Sprawdziłem to retrospektywnie na całym Poznaniu, osobno dla samych rowerów, aby nie mieszać zmieniającej się klasyfikacji hulajnóg.

Przypisałem zdarzenie do najbliższego miejskiego odcinka przejazdu w odległości do 20 m. Następnie podzieliłem dane na okresy:

- 2018–2021: wybór miejsc z przynajmniej trzema zdarzeniami;
- 2022–2024: sprawdzenie, co się tam później wydarzyło.

Wynik:

- **26 odcinków** miało wcześniej minimum trzy zdarzenia rowerowe.
- Na **22 z 26** później ponownie odnotowano zdarzenie.
- Średnio odnotowano tam **2,31 zdarzenia**, wobec **0,59** na odcinkach z jednym lub dwoma wcześniejszymi zdarzeniami.
- Wybrany przejazd na Śródce: **3 zdarzenia wcześniej, 4 później**, w tym dwa późniejsze z ciężko rannymi.

Sprawdziłem również progi 10, 15 i 30 m. Podstawowy wniosek o powtarzalności pozostaje.

**[OCENA]** To jest znacznie mocniejszy wynik na hackathon niż „Jana Pawła II jest ósmą ulicą pod względem liczby zdarzeń”.

Zastrzeżenie: to analiza eksploracyjna, a nie prospektywnie zaplanowany test. Używam dzisiejszej warstwy infrastruktury również dla starszych lat. Nie mam historycznego natężenia ruchu rowerowego na każdym przejeździe. Pokazuję koncentrację i powtarzalność zgłoszeń, nie ryzyko pojedynczego przejazdu.

---

# 3. Jak uczynić SOR niezbędnym

**[OCENA]** Najważniejsza zmiana koncepcyjna: nie próbujcie używać SOR do wskazywania miejsca. Niech SOR decyduje, **jakiego rodzaju interwencji należy szukać i jakich szkód nie wolno pominąć przy projektowaniu ulicy**.

Policja odpowiada na „gdzie?”. Medycyna na „co może się wydarzyć człowiekowi i w jakim mechanizmie?”. Światłowód na „co dzieje się z ruchem?”. To różne, uzupełniające się pytania.

## Pomysł 1. Dwie drogi do szpitala — i dwa różne sposoby zapobiegania

**[OBLICZENIA]** Przeliczyłem 8 100 przypadków, biorąc najwcześniejszą notatkę każdego przypadku.

| Mechanizm odczytany z notatki | Przypadki | Oznaczenie hospitalizacji | Odsetek |
|---|---:|---:|---:|
| Upadek | 6 442 | 182 | 2,8% |
| Potrącenie lub zderzenie | 1 035 | 72 | **7,0%** |
| Nieustalony | 623 | 29 | 4,7% |

Z tego wynikają dwie różne obserwacje:

- W pojedynczym przypadku zderzenia lub potrącenia oznaczenie hospitalizacji występuje około **2,46 razy częściej** niż przy upadku.
- Jednocześnie **182 z 283**, czyli **64% wszystkich oznaczeń hospitalizacji**, przypada na upadki.

**[OBLICZENIA]** Sprawdziłem również pierwotną losową próbę notatek, odczytaną przed doborem trudniejszych przypadków. Wychodzi odpowiednio 12/179 (6,7%) i 34/1048 (3,2%). Kierunek jest ten sam, choć liczebność mniejsza.

Źródła:

[odczyt_pelny.jsonl](file://<lokalnie>/hackathon/out/odczyt_pelny.jsonl)

[wszystko.json](file://<lokalnie>/hackathon/haiku/wszystko.json)

**[OCENA]** To może być główna obserwacja medyczna projektu.

Gdybyśmy projektowali ulicę tylko na podstawie SEWiK, koncentrowalibyśmy się na konfliktach pojazdów. Gdybyśmy mierzyli ją tylko światłowodem, koncentrowalibyśmy się na prędkości.

Dzięki SOR dochodzi drugi warunek dobrej inwestycji: **bezpieczna jazda i hamowanie również wtedy, gdy nie dochodzi do kolizji z innym pojazdem**.

To uzasadnia ocenę nawierzchni, krawężników, torowisk, miejsca oczekiwania i przewidywalności przejazdu, oprócz prędkości samochodów.

Ważne ograniczenie: „upadek” nie oznacza automatycznie zdarzenia bez udziału innego pojazdu. A „potrącenie” nie oznacza automatycznie samochodu. Są to klasy mechanizmu, nie rekonstrukcja wypadku.

## Pomysł 2. Dwa urazy przy 12–13 km/h — dlaczego sam limit nie wystarcza

To mój ulubiony moment dla jurora WCMC.

**[OBLICZENIA]** Przeszukałem bezpośrednio surowe notatki, a nie tylko gotowy odczyt. Znalazłem 23 pierwsze notatki zawierające liczbową informację o prędkości w km/h. Wszystkie dotyczą, według odczytu, hulajnóg elektrycznych.

Wśród nich znajdują się następujące konkretne przypadki, sprawdzone przeze mnie w tekście:

- `SYN-0007950` — hulajnoga elektryczna, około **12 km/h**, utrata przyczepności na mokrej kostce na łuku drogi, złamanie kości promieniowej potwierdzone w RTG.
- `SYN-0001375` — hulajnoga elektryczna, **13 km/h** przed hamowaniem na mokrym asfalcie, kask, złamanie kości promieniowej potwierdzone w RTG.
- `SYN-0007859` — hulajnoga elektryczna, **8–10 km/h**, przejazd przez torowisko, poślizg przedniego koła na mokrej szynie, uraz twarzy i dłoni.
- `SYN-0004301` — hamowanie przed przejazdem i upadek przez kierownicę.
- `SYN-0006853` — przednie koło blokuje się między nierówno ułożonymi kostkami brukowymi.

[hackathon_dane.csv](file:///Users/ptq-22/Downloads/hack-put-pcss/hackathon_dane.csv)

**[OCENA]** Wyobraźcie sobie demo:

1. Na ekranie świeci się prawdziwy ślad DAS z prędkością 56 km/h.
2. Jury spodziewa się wniosku: trzeba obniżyć prędkość.
3. Obok pojawia się syntetyczna notatka: 12 km/h, mokra kostka, złamanie.
4. Pojawia się druga: 13 km/h, mokry asfalt, złamanie.
5. Zmienia się rekomendacja: oprócz prędkości trzeba sprawdzić, czy infrastruktura pozwala bezpiecznie zahamować.

To **nie są przypadki z Jana Pawła II**. Nie próbujcie tego sugerować. Pokazujecie mechanizmy, których projektant tego miejsca nie powinien przeoczyć.

Liczba 23 jest zbyt mała i zbyt selektywna do wnioskowania o rozkładzie prędkości powodujących urazy. Jako demonstracja jakościowego odczytu jest świetna.

## Pomysł 3. Zamienić notatki na checklistę audytu ulicy

**[OCENA]** Obecny odczyt kończy się o jeden krok za wcześnie. Wydobywacie informacje medyczne, ale urząd potrzebuje ich tłumaczenia na możliwe działania.

Zrobiłbym dodatkową warstwę:

| Wzorzec w SOR | Pytanie do inżyniera ruchu | Czym to sprawdzić lokalnie |
|---|---|---|
| Hamowanie przed przejazdem | Czy przejazd i jego sygnalizacja są dostatecznie wcześnie widoczne? | Wizja lokalna, program sygnalizacji, obserwacja |
| Poślizg na mokrej powierzchni | Czy nawierzchnia, oznakowanie i torowisko pozwalają na bezpieczny manewr? | Audyt nawierzchni po deszczu |
| Zablokowanie małego koła | Czy są uskoki, szczeliny, krawężniki i nieciągłości? | Pomiar terenowy i zgłoszenia Smart City |
| Potrącenie na trasie | Czy ruch skrętny przecina tor rowerzystów? | SEWiK, geometria, fazy świateł |
| Uraz przy omijaniu przeszkody | Czy rowerzyści mają wystarczającą przestrzeń oczekiwania i omijania? | Obserwacja i wizja lokalna |

**[OBLICZENIA]** Sprawdziłem, czy da się tę checklistę połączyć z lokalnymi danymi. W odległości do 20 m od geometrii przejazdu 13503 znalazłem w Smart City Poznań:

- 32 zgłoszenia ogółem,
- **10 zgłoszeń „uszkodzony znak/sygnalizacja”**,
- **7 zgłoszeń „uszkodzony chodnik/ulica”**.

Te siedem zgłoszeń dotyczących infrastruktury drogowej pochodzi z lat 2023–2025. Nie są to automatycznie odrębne usterki ani dowód na ich obecny stan. Część może dotyczyć chodnika lub sąsiedniej jezdni.

[smartcity.json](file://<lokalnie>/hackathon/dane_publiczne/smartcity.json)

**[OCENA]** To jest prawdziwe połączenie danych:

**Mechanizm urazu z SOR → element infrastruktury do sprawdzenia → lokalne zgłoszenia → zadanie dla ZDM.**

Nie trzeba mieć GPS pacjenta, żeby ze szpitalnej dokumentacji wyprowadzić użyteczny katalog mechanizmów i sprawdzić ich lokalne odpowiedniki.

## Pomysł 4. Pokazać, w czym hulajnoga elektryczna różni się od ogólnej kategorii „hulajnoga”

**[OBLICZENIA]** Wśród kierujących hulajnogami:

- 1 927 przypadków ogółem;
- 646 przypadków z odczytanym napędem elektrycznym;
- 591 z tych 646 sklasyfikowano jako upadek;
- 148 z 594 kierujących e-hulajnogami ze znanym wiekiem ma poniżej 16 lat — **24,9%**;
- dla wszystkich hulajnóg ze znanym wiekiem jest to 696 z 1 838 — **37,9%**.

**[OCENA]** To ważna korekta: nie powtarzajcie, że „38% poszkodowanych na e-hulajnogach stanowią dzieci”. To wynik dla wszystkich hulajnóg, w tym dziecięcych i z nieokreślonym napędem.

Osobiście zrobiłbym z tego przełącznik w demo: „wszystkie hulajnogi / jawnie elektryczne”. Juror widzi, że odpowiedź zmienia się po poprawnym doprecyzowaniu pytania, a zespół rozumie medyczne ograniczenia materiału.

## Pomysł 5. WCMC nie dostaje tylko postulatu „dodajcie GPS”, lecz gotowy schemat zbierania informacji

**[OCENA]** Zaproponowałbym bardzo krótki formularz uzupełniający, najlepiej wypełniany przez pacjenta lub opiekuna, niekoniecznie przez lekarza:

1. Gdzie wydarzył się uraz? Wskazanie skrzyżowania lub odcinka na mapie, z opcją „nie wiem”.
2. Kiedy wydarzył się uraz? Przybliżona godzina zdarzenia, nie godzina wizyty.
3. Co zapoczątkowało uraz? Inny pojazd, hamowanie, przeszkoda, nawierzchnia, torowisko, utrata równowagi, nie wiadomo.
4. Jaki pojazd? Elektryczny, tradycyjny, nie wiadomo; własny lub współdzielony, jeżeli wiadomo.

Resztę — rodzaj obrażeń, diagnostykę i dalsze leczenie — system odczytuje z już istniejącej dokumentacji.

**[PLIK]** Taki kierunek jest spójny z opisanym w researchu Cardiff Model, gdzie znaczenie miało uzupełnienie dokumentacji o miejsce, czas i mechanizm zdarzenia oraz przekazywanie zagregowanych informacji samorządowi. To analogia organizacyjna, nie dowód takiej samej skuteczności dla rowerów.

[prior_art.md](file://<lokalnie>/hackathon/research/prior_art.md)

### Krytyczna uwaga o jakości odczytu

**[OBLICZENIA]** Znalazłem siedem przypadków oznaczonych jako `UPADEK`, w których występuje wprost zaprzeczenie upadku, np. „nie upadła”, „nie przewrócił się”, „bez upadku”.

Przykład `SYN-0005732`: pacjentka postawiła stopę na krawędzi chodnika, doszło do podwinięcia stopy i złamania kostki. Tekst wyraźnie stwierdza, że nie upadła.

Występują też przypadki, w których `ZLAMANIE` odnosi się do podejrzenia, negacji lub wywiadu o wcześniejszym urazie.

**[PLIK]** Pole `hosp` obejmuje również skierowanie do dalszej opieki szpitalnej. Nie zawsze jest to potwierdzona hospitalizacja.

[INSTRUKCJA.md](file://<lokalnie>/hackathon/haiku/INSTRUKCJA.md)

**[OCENA]** Przed prezentacją zweryfikujcie ręcznie materiał stanowiący podstawę najważniejszych wykresów. Nie musicie poprawiać całych 9 tys. notatek. Wystarczy dobrze dobrana próba plus wszystkie przykłady używane na scenie. Pokazanie jednego wykrytego i naprawionego błędu może nawet zwiększyć wiarygodność w oczach WCMC.

---

# 4. Światłowód: co naprawdę macie

## 4.1. To jest pełnoprawny prototyp pomiarowy

**[PLIK]** W repozytorium rzeczywiście znajduje się więcej niż prezentacyjna wizualizacja. Są surowe nagrania, cały pipeline, detektor, ocena eksperymentalna, notebook z wynikami oraz interaktywne GUI.

[README.md](file:///Users/ptq-22/code/das-moving-objects/README.md)

[analysis.ipynb](file:///Users/ptq-22/code/das-moving-objects/analysis.ipynb)

[report.html](file:///Users/ptq-22/code/das-moving-objects/docs/report.html)

**[PLIK]** Parametry:

- 7 maja 2024 r.;
- 259 plików po 10 sekund;
- 52 kanały rozmieszczone co około 5,11 m;
- długość osi pomiarowej około **260 m**;
- dwa ciągłe odcinki czasowe;
- trzy dwuminutowe przedziały przeliczone i opisane w notebooku.

**[PLIK]** W samym notebooku:

- 48 wykrytych kandydatów na trajektorie;
- mediany prędkości 56, 60 i 56 km/h;
- odnaleziono 32 z 34 wybranych wizualnie widocznych śladów referencyjnych;
- na danych syntetycznych średni F1 = 0,94 i średni bezwzględny błąd prędkości 2,68 km/h.

Parametry były wybierane na tych danych. Wynik syntetyczny nie jest miarą dokładności na poznańskiej ulicy.

## 4.2. Przeliczyłem dodatkowe nagrania

**[OBLICZENIA]** Uruchomiłem istniejący `run_pipeline` z domyślnymi parametrami, bez zmieniania kodu.

Najpierw odtworzyłem wyniki notebooka, a następnie przetworzyłem resztę dostępnych nagrań w niezachodzących na siebie pełnych dwuminutowych blokach, bez przechodzenia przez przerwy i bez ponownego użycia oryginalnych segmentów.

| Zakres | Czas | Kandydaci na trajektorie | Mediana dopasowanej prędkości | Powyżej 50 km/h |
|---|---:|---:|---:|---:|
| Notebook | 6 min | 48 | 56,3 km/h | 35 |
| Dodatkowe nagrania | 36 min | 244 | 59,8 km/h | 182 |
| **Łącznie** | **42 min** | **292** | **59,1 km/h** | **217** |

Dodatkowe 70 sekund nie pasowało do pełnych bloków.

**[OBLICZENIA]** Sprawdziłem też wpływ odrzucenia krótkich śladów. Dla trajektorii obejmujących co najmniej 200 m światłowodu zostaje:

- **127 długich trajektorii**,
- **82 z oszacowaną prędkością powyżej 50 km/h**,
- mediana **55,6 km/h**.

To 64,6% długich śladów, wobec 74,3% wszystkich kandydatów.

**[OCENA]** Właśnie tę analizę odporności wyniku pokazałbym jury. Jest bardziej wiarygodna niż wybieranie najbardziej efektownego śladu jadącego 102 km/h.

Nie mówcie:

> 74% kierowców łamie przepisy.

Powiedzcie:

> W 42 minutach prawdziwego nagrania znaleźliśmy 292 trajektorie. Nawet gdy zostawimy tylko te widoczne na ponad 200 metrach kabla, 82 ze 127 mają oszacowaną prędkość powyżej 50 km/h. To sygnał, który warto zweryfikować pomiarem referencyjnym.

Próg 50 km/h traktujcie jako **próg analityczny**, dopóki nie potwierdzicie oznakowania konkretnego fragmentu i dnia.

## 4.3. Najlepsza pojedyncza wizualizacja

**[PLIK]** Gotowy materiał zespołu:

![Wyniki detekcji na trzech prawdziwych nagraniach DAS](/Users/ptq-22/code/das-moving-objects/docs/img/09_results.png)

**[OCENA]** Nie pokazywałbym całego powyższego obrazu na scenie. Wybrałbym środkowy wiersz, konkretnie trajektorię numer 5 w segmencie `164214`.

**[OBLICZENIA]** Odtworzyłem z detektora jej parametry:

- czas początku: 19,09 s;
- czas końca: 34,96 s;
- czas obserwacji: około 15,87 s;
- droga wzdłuż światłowodu: około 249 m;
- dopasowana prędkość: **56,37 km/h**.

Moment demo:

1. Ciemny ekran i sam surowy sygnał.
2. Podświetlenie jednej ukośnej smugi.
3. Na jej końcach pojawiają się znaczniki: 249 m i 15,9 s.
4. Obok wynik: 56 km/h.
5. Odsłonięcie pozostałych śladów.
6. Przejście do wyniku z 42 minut i filtra „tylko długie trajektorie”.

W jednej chwili każdy juror rozumie, skąd wziął się pomiar. Bez tłumaczenia transformacji Hougha czy filtrów częstotliwości.

### Czego obecnie nie udowodniliście

**[PLIK + OBLICZENIA]**

- Liczba śladów nie jest liczbą pojazdów. Tory mogą się łączyć, rozdzielać i powtarzać.
- Dominują ślady poruszające się w jednym kierunku osi: 259 z 292. Przy długich śladach to 118 ze 127. Nie wiadomo, czy wynika to z ruchu czy z położenia i czułości kabla.
- Nie ma niezależnego ground truth rzeczywistych prędkości.
- Gruby ślad nie jest automatycznie tramwajem, a cienki samochodem.
- Nie ma podstaw do wykrywania hulajnóg ani pieszych.
- Nie potwierdziłem dokładnego położenia końców mierzonego odcinka na planie ulicy.
- W nagraniach nie ma pełnego dnia ani sytuacji przed i po zmianie.

Ostatnia kwestia przestrzenna jest szczególnie istotna. Nie przypisujcie pomiaru do przejazdu 13503 tylko dlatego, że oba znajdują się na Jana Pawła II.

## 4.4. Jak obiecać rozwój technologii

**[SIEĆ]** Laboratorium Technologii Optycznych i Kwantowych PCSS mieści się przy **Jana Pawła II 10** i oficjalnie wymienia aparaturę do pomiarów optycznych, w tym akustycznych.

[Laboratorium technologii optycznych i kwantowych PCSS](https://www.pcss.pl/laboratoria/laboratorium-technologii-optycznych-i-kwantowych/)

**[SIEĆ]** Miasto opisuje też odcinek dobudowanego pasa ruchu między wjazdem na dworzec na Śródce i wjazdem do PCSS.

[Ul. Jana Pawła II z trzecim pasem — Miasto Poznań](https://www.poznan.pl/mim/smartcity/news,1185/ul-jana-pawla-ii-z-trzecim-pasem,146850.html)

**[OCENA]** Wasz naturalny partner do kolejnego eksperymentu prawdopodobnie siedzi na sali.

Proponowany pilot:

- PCSS/Politechnika potwierdza geometrię włókna i możliwość ponownego pomiaru.
- ZDM wykonuje jednoczesny pomiar referencyjny prędkości i natężenia.
- Zespół sprawdza błąd, wykrywalność i zależność od kierunku ruchu.
- Dopiero potem DAS służy do porównywania rozkładów prędkości przed zmianą i po niej.
- Liczniki rowerowe lub obserwacja terenowa dostarczają odrębnej informacji o ruchu rowerowym.

Nie obiecujcie, że dowolny istniejący światłowód wystarczy. Potrzebny jest odpowiedni sprzęt pomiarowy, dostęp do włókna, znajomość jego trasy i odpowiednie sprzężenie z gruntem.

---

# 5. Czy Jana Pawła II jest rzeczywiście dobrą ulicą?

**[OCENA] Tak, ale nie jako poznańska stolica wypadków hulajnogowych. Jako miejsce przecinania się ruchu samochodowego, tramwajowego, rowerowego i pieszego — zdecydowanie tak.**

## Argument pierwszy: rzeczywiste skupisko ciężkich zdarzeń

**[OBLICZENIA]** W promieniu 100 m od przyjętego środka ronda Śródka znalazłem w latach 2018–2024:

- 841 zdarzeń wszystkich typów,
- 15 zdarzeń z rowerem lub hulajnogą, wszystkie z udziałem pojazdu silnikowego,
- siedmiu poszkodowanych rowerzystów, w tym czterech ciężko rannych,
- siedmiu poszkodowanych pieszych, w tym jednego zabitego.

To szerszy obszar ronda, obejmujący również inne ulice. Nie należy dodawać tych wartości do statystyk Jana Pawła II.

## Argument drugi: sytuacja komunikacyjna uległa zmianie

**[SIEĆ]** W 2026 r. miasto oficjalnie informowało o ukończeniu około 350 m nowej infrastruktury łączącej Mosty Berdychowskie z Jana Pawła II i Baraniaka, w tym drogi rowerowej o szerokości 3 m oraz chodnika.

[Pierwsza majówka z berdychowskim łącznikiem — 29.04.2026](https://www.poznan.pl/mim/smartcity/news,1185/pierwsza-majowka-z-berdychowskim-lacznikiem,277339.html)

**[SIEĆ]** Na tym skrzyżowaniu przebudowano także sygnalizację. Miasto wprost pisało o obserwacji jej funkcjonowania pod kątem optymalizacji.

[Budowa nowej drogi rowerowej dobiega końca — 10.12.2025](https://www.poznan.pl/mim/smartcity/infoteka,1016/budowa-nowej-drogi-rowerowej-dobiega-konca,268275.html)

**[SIEĆ]** Rowerowy Poznań podaje w analizie za 2024 r. 445 396 przejazdów na liczniku Malta Pd oraz 407 401 na Kórnickiej Pd. ZDM informował natomiast o około 1,8 tys. przejazdów dziennie na nowo otwartych Mostach Berdychowskich w kwietniu 2025 r.

[Analiza ruchu rowerowego w 2024 roku](https://rowerowypoznan.pl/analiza-ruchu-rowerowego-w-2024-roku/)

[ZDM: Mosty Berdychowskie oraz Malta zostaną połączone](https://zdm.poznan.pl/aktualnosc/mosty-berdychowskie-oraz-malta-zostana-polaczone-droga-rowerowa-i-chodnikiem)

**[OCENA]** To uzasadnia badanie całego korytarza, ale nie są to mianowniki ryzyka dla wybranego przejazdu. Nie dzielcie liczby zdarzeń na Śródce przez liczbę przejazdów nad Maltą.

## Argument trzeci: miasto właśnie przygotowuje przebudowę ronda

To jest dla mnie najważniejsze odkrycie z publicznych źródeł.

**[SIEĆ]** Przeczytałem bezpośrednio odpowiedź zastępcy prezydenta Poznania Bartosza Derecha z **7 grudnia 2026 r.** na zapytanie radnego Andrzeja Prendkego, nr 381.2026.

Miasto informuje, że:

- PIM planuje do końca roku ogłosić przetarg na dokumentację projektową przebudowy ronda Śródka;
- ZDM rozszerzył zakres dokumentacji o analizy ruchu z wykorzystaniem modeli makro- i mikrosymulacyjnych;
- mają być sprawdzone dwa warianty: **rondo oraz skrzyżowanie skanalizowane**.

[BIP Poznań — zapytanie nr 381.2026](https://bip.poznan.pl/bip/zapytania/zapytanie,NT000839F2/)

[Bezpośredni dokument odpowiedzi z 7.12.2026 — DOCX](https://bip.poznan.pl/public/bip/zapytania.html?co=show&noteid=NT000839F2&id=8849)

Nie potwierdziłem, czy po tej odpowiedzi przetarg został już ogłoszony.

**[SIEĆ]** Rowerowy Poznań opublikował również w marcu 2026 r. szczegółowe rekomendacje dotyczące przebudowy ronda, między innymi ciągłości tras, oddzielenia pieszych od rowerzystów i ograniczania liczby przecięć torów ruchu.

[Rowerowy Poznań: Przebudowa Ronda Śródka](https://rowerowypoznan.pl/przebudowa-ronda-srodka-dostepnosc-czytelnosc-bezpieczenstwo/)

**[OCENA]** W tym momencie projekt przestaje być eksperymentem na przypadkowej ulicy, do której akurat mieliście nagranie. Staje się propozycją uzupełnienia **konkretnego procesu inwestycyjnego**, aktualnego dwa tygodnie przed hackathonem.

---

# 6. Syntetyczni mieszkańcy: znalazłem bardzo dobry poznański benchmark

## 6.1. Nie musicie zaczynać od ogólnopolskiego sondażu

**[SIEĆ]** 12 listopada 2026 r. Rowerowy Poznań opublikował raport **„Ruch rowerowy w Poznaniu – co o nim wiemy?”**.

Przeczytałem tekst raportu. To wyjątkowo trafny materiał dla Waszej koncepcji.

[Raport Rowerowego Poznania — PDF](https://rowerowypoznan.pl/wp-content/uploads/2026/11/Raport-Ruch-rowerowy-w-Poznaniu-co-o-nim-wiemy.pdf)

W ankiecie internetowej uczestniczyło 228 osób, w tym 201 mieszkańców Poznania. Próba jest dobrowolna i niereprezentatywna, nadreprezentuje regularnych rowerzystów.

### Gotowe pytania referencyjne

**[SIEĆ]** Poniżej parafrazy pytań i wyniki raportu dla poznańskich respondentów.

| Pytanie | Wynik referencyjny |
|---|---:|
| Czy czujesz się niebezpiecznie w kontakcie z hulajnogami i pojazdami elektrycznymi podobnymi do rowerów? | 81% |
| Czy czujesz się niebezpiecznie w kontakcie z samochodem? | 38% |
| Czy czujesz się niebezpiecznie w kontakcie z innym rowerzystą? | 13% |
| Czy nadmierna prędkość pojazdów należy do najbardziej niebezpiecznych sytuacji? | 84% |
| Czy przeszkodą są nagłe zakończenia lub zmiany przebiegu trasy? | 74% |
| Czy przeszkodą są nierówności, uskoki i krawężniki? | 67% |
| Czy przeszkodą jest długie oczekiwanie na światłach? | 40% |

Jeszcze lepsze od ogólnych procentów są różnice między grupami:

- Długi czas oczekiwania: **50% codziennych rowerzystów wobec 31% jeżdżących rzadko**.
- Wątpliwości przy zmianie pasa lub kierunku ruchu: **6% wobec 31%**.
- Bezpieczeństwo w kontakcie z elektrycznymi jednośladami: średnia **1,84 wobec 1,40** na skali 1–5, odpowiednio dla codziennych i jeżdżących rzadziej niż raz w tygodniu.

**[OCENA]** To jest dokładnie taki materiał, jakiego potrzebujecie. Łączy:

- napięcie społeczne wokół e-hulajnóg;
- prędkość mierzoną przez DAS;
- nierówności i krawężniki obecne w SOR;
- konflikt między bezpieczeństwem przejazdu a czasem oczekiwania.

I co ważne, powstał zaledwie kilka tygodni wcześniej.

## 6.2. Jak tanio przeprowadzić test

**[OCENA]** Nie uruchamiałbym całego wirtualnego Poznania do pierwszej walidacji.

1. Zbudować 100–200 archetypów odpowiadających strukturze respondentów raportu, a nie całego miasta. Wśród poznańskich respondentów 50% jeździ codziennie, 67% ma 30–49 lat, 43% to kobiety.
2. Przygotować pytania z identyczną skalą odpowiedzi, zasadami wielokrotnego wyboru i ograniczeniem liczby zaznaczeń tam, gdzie występowało.
3. Uruchomić model bez dostępu do wyników referencyjnych.
4. Sprawdzić kolejność wskazanych zagrożeń, błąd w punktach procentowych oraz kierunek różnic między grupami.
5. Powtórzyć po zmianie kolejności odpowiedzi i neutralnym przeformułowaniu pytania.
6. Pokazać zarówno trafienia, jak i pomyłki. Nie dopasowywać modelu na pytaniach, które później przedstawicie jako niezależny test.

Za sensowny wynik demonstracyjny uznałbym odtworzenie kolejności najważniejszych obaw oraz przynajmniej dwóch kontrastów grupowych. Nie traktowałbym tego jako potwierdzenia, że model trafnie prognozuje poparcie dla każdej inwestycji.

**[PLIK]** Krakowski projekt ma dobrą historię walidacji, ale również uczciwie opisuje porażkę w przewidywaniu wyników budżetu obywatelskiego. To pokazuje, że zespół rozumie granice tej metody.

[README.md](file:///Users/ptq-22/code/askthelemurs/README.md)

[CONTEXT.md](file:///Users/ptq-22/code/askthelemurs/docs/CONTEXT.md)

## 6.3. Dwa dodatkowe punkty odniesienia

**[SIEĆ]** Oficjalny raport monitoringu strategii Poznania za 2024 r. podaje najczęściej wybierany środek transportu mieszkańców:

- samochód 37%,
- transport zbiorowy 34%,
- pieszo 21%,
- rower 8%.

[Raport Badam Poznań za 2024 r., tabela 7](https://badam.poznan.pl/wp-content/uploads/2025/05/Zalacznik-Nr-1-_Raport-z-monitoringu-Strategii-Rozwoju-Miasta-2020-za-2024-rok.pdf)

**[SIEĆ]** Plan Zrównoważonej Mobilności dla Metropolii Poznań zawiera badanie 2 105 osób w gospodarstwach domowych, w tym 901 w Poznaniu i 1 204 poza nim. W badaniu gospodarstw domowych rower w codziennych podróżach wskazało 15,25%, hulajnogę elektryczną 4,75%, samochód 55,91%. Można było wskazywać więcej niż jeden środek.

[SUMP Metropolii Poznań — tabela 2.6](https://bip.poznan.pl/public/bip/attachments.att?co=show&id=439132&instance=1018&lang=pl&parent=92497)

**[OCENA]** Pierwsze źródło służy do sprawdzenia struktury populacji i zachowań transportowych. Drugie — do uwzględnienia metropolii. Raport Rowerowego Poznania — do weryfikacji opinii i różnic między grupami.

Nie mieszajcie tych trzech mianowników.

## 6.4. Najbardziej obronialna funkcja symulacji

**[OCENA]** Nie „cyfrowe referendum”. **Wstępny test konfliktów interesów przed prawdziwymi konsultacjami.**

Dla wybranego wariantu projektu pokażcie, jak reagują:

- mieszkaniec Śródki regularnie chodzący pieszo;
- rodzic z dzieckiem;
- rowerzysta rekreacyjny;
- codzienny rowerzysta jadący przez rondo;
- pasażer tramwaju lub autobusu;
- kierowca dojeżdżający z innej gminy.

Przykładowe pytanie decyzyjne:

> Czy wybierasz wariant przejazdu, w którym samochody nie przecinają równocześnie toru ruchu rowerzystów, jeżeli oznacza to przeciętnie 15 sekund dłuższego oczekiwania?

Potem zmieniacie koszt czasowy na 30 i 60 sekund. Są to założenia scenariusza, nie wyniki modelu ruchu.

Najbardziej interesujące jest nie to, czy wyszło 61 czy 68% poparcia, ale:

- przy jakim koszcie zmienia się preferencja;
- która grupa reaguje najbardziej;
- czy rozwiązanie projektowane dla bezpieczeństwa nie prowadzi do omijania przejazdu;
- jakie pytanie warto następnie zadać rzeczywistym mieszkańcom.

Jeżeli nie macie danych o strukturze użytkowników konkretnego wlotu, nie agregujcie odpowiedzi do jednego procentu „poparcia ulicy”. Pokażcie osobno grupy.

---

# 7. Jaka powinna być jedna decyzja dla ulicy?

## Kandydat A — mój wybór: bezpieczny przejazd na Śródce jako warunek oceny przebudowy

**[OCENA]** Decyzja:

> Czy miasto powinno włączyć do oceny obu wariantów przebudowy ronda Śródka obowiązkowy test bezpieczeństwa przejazdu pieszo-rowerowego od strony Jana Pawła II i Wyszyńskiego, a następnie zweryfikować go pomiarami terenowymi?

Nie chodzi o to, żeby zespół samodzielnie rozstrzygnął, czy lepsze jest rondo, czy skrzyżowanie skanalizowane. Nie macie projektów obu rozwiązań ani pełnej symulacji ruchu. Możecie natomiast zaproponować, **jakie warunki oba projekty powinny spełnić i jak miasto ma to sprawdzić**.

Rozważyłbym dwa przykładowe warianty organizacji tego przejazdu:

- **A:** obecna lub zbliżona organizacja, dopracowanie widoczności, oznakowania i dojazdu;
- **B:** rozdzielenie w czasie konfliktowych relacji skrętnych i ruchu rowerowego, z płynnym, pozbawionym uskoków dojazdem i miejscem oczekiwania.

Warianty są hipotezami projektowymi do sprawdzenia przez inżyniera, nie stwierdzeniem, jak obecnie pracuje sterownik.

**Rola każdej technologii:**

- **SEWiK:** uzasadnia wybór konkretnego przejazdu i potrzebę sprawdzenia konfliktów.
- **SOR:** wymusza ocenę także upadków, hamowania, uskoku, nawierzchni i torowiska.
- **DAS:** dostarcza pomiaru rozkładu prędkości na potwierdzonym odcinku korytarza oraz po walidacji pozwala porównać efekt zmiany.
- **Syntetyczni mieszkańcy:** sprawdzają akceptowalność kosztu czasowego i identyfikują grupy wymagające konsultacji.
- **Smart City:** wskazuje dodatkowe zagadnienia wymagające kontroli terenowej.

**[SIEĆ]** Miejski Inżynier Ruchu ma w kompetencjach zlecanie projektów organizacji ruchu, ich zatwierdzanie, kontrolę sygnalizacji i urządzeń bezpieczeństwa oraz nadzór nad zadaniami realizowanymi przez ZDM.

[BIP — zakres zadań Miejskiego Inżyniera Ruchu](https://bip.poznan.pl/bip/stanowiska-specjalistyczne/stanowisko-specjalistyczne-miejski-inzynier-ruchu,18433,269/)

**[OCENA]** Największa zaleta: rozwiązujecie prawdziwy, aktualny problem miasta. Największa wada: trzeba rzetelnie oddzielić mierzoną część ulicy od lokalizacji przejazdu.

## Kandydat B — najszybszy pilot: optymalizacja sygnalizacji przy Berdychowie i Baraniaka

**[SIEĆ + OBLICZENIA]** Jest tam nowa trasa rowerowa, przebudowana sygnalizacja i w promieniu 100 m od przyjętego środka skrzyżowania 199 wcześniejszych zdarzeń, w tym sześć z rowerem lub hulajnogą. W Smart City znalazłem w tym obszarze 20 zgłoszeń kategorii znak/sygnalizacja.

**[OCENA]** Decyzja brzmi:

> Czy po uruchomieniu nowego łącznika należy zmienić koordynację świateł i sposób przekraczania Jana Pawła II przez rowerzystów i pieszych?

To dobra opcja, jeśli potwierdzicie, że światłowód rzeczywiście mierzy ruch przy tym skrzyżowaniu. Zaletą jest możliwość przeprowadzenia odwracalnego eksperymentu bez oczekiwania na wielką przebudowę.

Wada: dane SEWiK kończą się przed ukończeniem inwestycji. Nie wolno przedstawiać ich jako opisu bezpieczeństwa nowej infrastruktury.

## Kandydat C — lokalne uspokojenie dojazdu do przejazdu

**[OCENA]** Decyzja:

> Czy na potwierdzonym odcinku przed przejazdem wdrożyć lokalny pilotaż uspokojenia ruchu, połączony z audytem nawierzchni i oznakowania?

To najprostszy wariant do zademonstrowania i najmocniejszy dla DAS, ale słabszy dla SOR i mniej oryginalny strategicznie. Nie rekomendowałbym arbitralnego ograniczenia do 30 km/h na całej arterii.

### Ranking

**[OCENA]**

1. **Śródka — wymagania bezpieczeństwa dla rzeczywistej przebudowy.** Najmocniejsza historia dla jury.
2. **Berdychowo — ponowna ocena działającej sygnalizacji po inwestycji.** Najbardziej praktyczny szybki eksperyment.
3. **Lokalne uspokojenie ruchu.** Wariant awaryjny, jeżeli geometria kabla lub czas wykluczą pozostałe.

---

# 8. Pięć nowych pomysłów, które mogą wyróżnić projekt

## 1. „Czy znaleźlibyśmy to miejsce, zanim ktoś został ciężko ranny?”

**[OBLICZENIA + OCENA]** Na mapie ustawcie rok 2021. Widać trzy wcześniejsze zdarzenia przy przejeździe 13503.

Następnie odsłońcie lata 2022–2024. Pojawiają się kolejne cztery zdarzenia, w tym dwa ciężkie obrażenia.

Nie przewidujecie konkretnych wypadków. Pokazujecie, że **procedura wyboru miejsc do sprawdzenia mogła wskazać ten punkt wcześniej**, a podobne zachowanie występuje również na innych przejazdach miasta.

To jest prawdziwy, policzony, retrospektywny test Waszej metody. Moim zdaniem najlepszy moment analityczny demo.

## 2. „Czego nie załatwiłby sam limit?”

**[OBLICZENIA + OCENA]** Wprowadźcie przełącznik między rekomendacjami:

- tylko obniżenie prędkości;
- tylko naprawa infrastruktury;
- wariant łączący ochronę przed kolizją i bezpieczną geometrię przejazdu.

Zamiast wymyślać procent uratowanych ludzi, pokażcie, które zidentyfikowane mechanizmy każda rekomendacja obejmuje, a których nie adresuje.

Przykład z poślizgiem na mokrej szynie przy 8–10 km/h pozostaje na ekranie przy opcji „tylko limit”. To bardzo obrazowy argument, dlaczego projekt potrzebuje medycyny, a nie wyłącznie pomiaru ruchu.

## 3. „Dwa liczniki czasu” — kiedy naprawdę dowiemy się, czy zmiana działa?

**[OBLICZENIA]** Na wybranym przejeździe wystąpiło siedem zdarzeń rowerowych w siedem lat. To przeciętnie jedno na rok.

Przy ilustracyjnym założeniu stałej intensywności i rozkładu Poissona:

- prawdopodobieństwo braku zdarzenia przez kwartał nawet bez zmiany wynosi około **78%**;
- prawdopodobieństwo braku zdarzenia przez dwa tygodnie wynosi około **96%**.

**[OCENA]** To jest kapitalne uzasadnienie dla światłowodu.

> Przez trzy miesiące nie było wypadku. Czy nasza inwestycja zadziałała? Nie wiemy. Najprawdopodobniej bez niej również nie byłoby wypadku.

Obok dwa zegary:

- **minuty–tygodnie:** prędkości, ruch, czas oczekiwania, zachowania;
- **miesiące–lata:** rzeczywiste zdarzenia i następstwa medyczne.

Nie obiecujcie, że SOR i policja potwierdzą skuteczność na jednym przejeździe po kwartale. Nie mają do tego odpowiedniej liczby obserwacji.

To nie osłabia projektu. To jest **powód, dla którego światłowód jest potrzebny**.

## 4. „Trzy niezależne ślady tego samego problemu”

**[OBLICZENIA + SIEĆ + OCENA]** Na jednym ekranie pokażcie:

- **Medycyna:** przypadki złamań po utracie przyczepności i po hamowaniu przy małej prędkości.
- **Mieszkańcy:** 67% poznańskich respondentów ankiety Rowerowego Poznania wskazuje nierówności, uskoki i krawężniki jako przeszkodę.
- **Konkretne miejsce:** siedem zgłoszeń uszkodzonego chodnika lub ulicy w odległości 20 m od badanego przejazdu.

Wniosek: **sprawdzić jakość dojazdu podczas wizji lokalnej**, a nie „udowodniliśmy, że zły chodnik spowodował te obrażenia”.

To znakomity przykład pracy na danych o różnych poziomach szczegółowości bez udawania, że da się połączyć ich rekordy.

## 5. „Co konkretnie dopisalibyśmy do dokumentacji inwestycji?”

**[SIEĆ + OCENA]** Ostatni ekran demo nie powinien być dashboardem. Powinien być krótką kartą gotową do wykorzystania przez osobę odpowiedzialną za przebudowę ronda.

Przykładowa zawartość:

**Rondo Śródka — dodatkowy zakres oceny wariantów**

- Lokalizacja: przejazd rowerowy 13503 i dojścia.
- Powód: siedem zdarzeń rowerowych w sąsiedztwie, trzy ciężkie obrażenia, powtarzalność w dwóch okresach.
- Wymaganie 1: ocena konfliktów ruchu skrętnego z ruchem rowerowym.
- Wymaganie 2: audyt ciągłości, przyczepności i geometrii dojazdu.
- Wymaganie 3: rozkład prędkości na dojeździe oraz wpływ na transport zbiorowy.
- Wymaganie 4: czas oczekiwania pieszych i rowerzystów oraz konsultacja z osobami regularnie korzystającymi z węzła.
- Warunek pomiaru: potwierdzenie geometrii i walidacja DAS.
- Odpowiedzialni: MIR, ZDM i PIM; partnerzy badawczy: PCSS, PP i WCMC.

**[OCENA]** To ma szansę zostać w pamięci urzędników bardziej niż dowolna liczba wykresów. Odpowiada również bardzo konkretnie na ich prośbę o coś, co będą mogli wykorzystać.

---

# 9. Jak przeprowadziłbym pięciominutowe demo

**[OCENA]** Poniżej kolejność odkryć, nie gotowy tekst pitchu.

| Czas | Co pokazujecie | Co jury powinno zrozumieć |
|---|---|---|
| 0:00–0:35 | Prawdziwy sygnał DAS, pojedyncza trajektoria, 249 m / 15,9 s | Zespół potrafi zmierzyć coś nieoczywistego na prawdziwej ulicy. |
| 0:35–1:05 | 42 minuty nagrania, 292 kandydatów, filtr długich trajektorii | To nie jest obrazek ani jeden wybrany przykład. |
| 1:05–1:50 | Mapa Śródki, przejazd 13503, odsłonięcie lat 2022–2024 | Zdarzenia wracają w konkretne miejsce. |
| 1:50–2:40 | SOR: dwa mechanizmy, hospitalizacje, notatki o urazach przy 12 i 13 km/h | Sama prędkość nie opisuje całego problemu. |
| 2:40–3:15 | Zgłoszenia przy przejeździe, warstwowa checklista projektu | Z danych medycznych wynika konkretne zadanie dla miasta. |
| 3:15–3:55 | Test mieszkańców i scenariusze różnego kosztu czasowego | Decyzja ma konsekwencje dla różnych grup. |
| 3:55–4:30 | Dwa zegary weryfikacji efektów, powrót do światłowodu | Nie trzeba czekać na wypadki, żeby sprawdzić zmianę prędkości. |
| 4:30–5:00 | Autentyczna odpowiedź miasta z 7 grudnia i karta wymagań | To projekt dla inwestycji, którą Poznań właśnie przygotowuje. |

**[OCENA]** Światłowód występuje tu dwa razy: otwiera historię jako działająca technologia i zamyka ją jako narzędzie ewaluacji. Nie jest dodatkiem ani obietnicą na przyszłość.

---

# 10. Lista prac do 20 grudnia, 14:00

## P0 — rzeczy, bez których nie ryzykowałbym prezentacji

**1. Poprawić współrzędne SEWiK i zamrozić definicje liczb.**  
[OBLICZENIA + OCENA] Około 45–75 minut.

- Poprawić interpretację zapisu GPS.
- Wykluczyć błędne formaty lub obsłużyć je osobno.
- Uwzględnić oba pola ulic.
- Przygotować wycinek miasta z przejazdem 13503.
- Zweryfikować siedem zdarzeń i trzy ciężkie obrażenia.
- Nie aktualizować w pośpiechu wszystkich analiz miejskich. Wystarczy to, co pojawi się w demo.

**2. Potwierdzić dokładny przebieg światłowodu.**  
[OCENA] Najlepiej zapytać od razu opiekuna projektu albo przedstawiciela PCSS na miejscu.

Potrzebujecie odpowiedzi na trzy pytania: gdzie jest kanał 0, gdzie jest kanał 51 i w którą stronę rośnie numer kanału. Dodatkowo: czy znany jest limit i czy pomiar może zostać powtórzony.

Jeżeli odpowiedzi nie będzie, pozostajecie przy zdaniu „pomiar na korytarzu Jana Pawła II”, bez zaznaczania niepotwierdzonego odcinka.

**3. Odtworzyć rozszerzony wynik DAS.**  
[OBLICZENIA + OCENA] Około 30–45 minut.

Zespół ma wszystko potrzebne w repozytorium. Wystarczy zastosować istniejący detektor do pełnych bloków poza pierwotnymi trzema segmentami, a następnie policzyć osobno trajektorie o rozpiętości co najmniej 200 m. Odtworzyłem ten wynik lokalnie: 292/217 oraz 127/82.

[detection.py](file:///Users/ptq-22/code/das-moving-objects/das/detection.py)

**4. Przygotować właściwy wynik SOR i zweryfikować negacje.**  
[OCENA] Około 60–90 minut.

Priorytet: mechanizm × dalsze leczenie, następnie kilka ręcznie sprawdzonych przypadków e-hulajnóg. Rozdzielić „złamanie potwierdzone” od „podejrzenie złamania”, a „brak informacji” od zaprzeczenia.

## P1 — największy przyrost szans na wygraną

**5. Przeprowadzić mały test syntetycznych mieszkańców na raporcie Rowerowego Poznania.**  
[OCENA] Około 1–2 godzin pracy równoległej.

Jeżeli model nie odtworzy różnic, pokażcie symulację jako narzędzie generowania hipotez do konsultacji, nie jako procentową prognozę poparcia.

**6. Zrobić jeden ekran mapy z ujawnianiem przyszłości.**  
[OCENA] Około 60–90 minut.

Nie mapa całego Poznania z setkami punktów. Jeden przejazd, siedem zdarzeń, przełącznik okresu, konkretne zgłoszenia i elementy do audytu.

**7. Przerobić istniejącą makietę, a nie pisać aplikację.**  
[OCENA] Około 2–3 godzin.

[index.html](file://<lokalnie>/hackathon/makieta2/index.html)

Zachowałbym obsługę kroków, lokalne dane i istniejące wizualizacje. Zmieniłbym kolejność, geometrię mapy, dane i finał. Żadnych wymaganych wywołań modelu podczas wystąpienia.

## P2 — końcówka

**8. Jedna strona z decyzją, źródłami, kosztem i planem pilota.**

**9. Przećwiczyć pytania jury:**

- Skąd wiecie, że pacjenci pochodzą z tej ulicy?
- Skąd wiecie, że ślad pochodzi od samochodu?
- Czy to rzeczywiste przekroczenia prędkości?
- Czy siedem zdarzeń wystarcza do podjęcia decyzji?
- Dlaczego symulacja mieszkańców ma być wiarygodna?
- Co miasto może zrobić w poniedziałek po hackathonie?

**10. [OCENA] Najpóźniej o 12:00 zamrozić zakres.** Ostatnie dwie godziny przeznaczyć na próbę z zegarkiem, sprawdzenie wszystkich liczb, scenariusz awaryjny offline ićwiczenie odpowiedzi.

---

# Ostateczna rekomendacja

**[OCENA]** Nie sprzedawałbym tego jako „cyfrowego bliźniaka ulicy”, który wszystko przewidzi. Sprzedawałbym jako **system sprawdzania bezpieczeństwa inwestycji miejskich, zanim pojawią się kolejne ofiary**.

Macie do tego cztery naprawdę mocne, niezależnie obronialne elementy:

1. **Miejsce:** przejazd przy Śródce, który można było wskazać już na podstawie danych do 2021 r., zanim wydarzyły się dwa kolejne ciężkie urazy rowerzystów.
2. **Medycyna:** dwa odmienne mechanizmy szkody — zderzenia częściej wiążą się z dalszą opieką szpitalną, ale większość takich przypadków liczbowo pochodzi z upadków.
3. **Pomiar:** rzeczywisty światłowód na Jana Pawła II, 42 minuty przetworzonych nagrań i 127 długich śladów, których prędkość da się oszacować bez kamer.
4. **Decyzja:** autentyczny dokument z 7 grudnia, w którym miasto zapowiada porównanie dwóch wariantów przebudowy ronda Śródka.

Syntetyczni mieszkańcy są przy tym narzędziem do wykrywania kosztów społecznych różnych rozwiązań, a nie substytutem prawdziwych mieszkańców.

**Najbardziej przekonuje mnie to, że każda warstwa zmienia decyzję.** Bez policji nie wiadomo, gdzie zacząć. Bez SOR projektant może przeoczyć urazy bez kolizji. Bez mieszkańców może zaprojektować rozwiązanie, którego ludzie nie będą chcieli używać. Bez światłowodu będzie musiał długo czekać na wiarygodną informację, czy ruch rzeczywiście się zmienił.

To już nie są trzy projekty połączone na hackathon. To jeden sensowny proces podejmowania decyzji.