# Burza 4: wynalazca

Soczewka: mechanizmy nietypowe, nie dashboardy. Najpierw celowo pomijam front-runnera („Ask Poznań: lęk vs krzywda”) i wracam do niego dopiero w wyborze top 3.
Stan na 19.12.2026 wieczór. Sprawdzenia oryginalności to szybkie wyszukiwania ogólnymi frazami, bez danych zespołu i projektu. Każde to jedno lub dwa zapytania, więc „nie znalazłem” znaczy tylko tyle.

**Wspólna zasada dla wszystkich koncepcji:** liczby liczy kod. Bielik pisze tekst i czyta notatki. `basal-omni` odpowiada za syntetycznych mieszkańców. Ani Bielik, ani `basal-omni` nie wymyśla żadnej liczby.

---

## Koncepcje (15)

### 1. Rachunek strachu („Ile kosztuje strach?”)
- **Pitch:** Strach przed hulajnogą też jest urazem. Senior, który przestaje chodzić na spacery, traci zdrowie, chociaż nikt go nie potrącił. Liczymy obie straty w tej samej walucie (lata życia, złotówki) i układamy ranking działań miasta według obu.
- **Co widzi jury:** Mapa Poznania z kropkami syntetycznych mieszkańców. Pytamy miasto: „Czy z obawy przed hulajnogami/rowerami na chodniku ograniczasz piesze wyjścia? O ile minut tygodniowo?”. Kropki seniorów gasną: to wyjścia, z których rezygnują. Obok licznik: „utracone minuty marszu tygodniowo” → model zdrowotny WHO HEAT → „szacowane lata życia / zgony przedwczesne rocznie (przedział)”. Po drugiej stronie stoi krzywda faktyczna z SOR i SEWIK, np. 236 pieszych potrąconych przez rower/hulajnogę w danych SOR. Potem włączamy po kolei działania (porządek parkowania Hop&Go, 20 km/h na ciągach pieszo-rowerowych, nocny zakaz, Tempo 30, wydzielone drogi rowerowe). Każde ma dwa paski: ile urazów zapobiega (efekty z literatury na pasującym podzbiorze przypadków) i ile minut marszu oddaje.
- **Zasoby z briefu:** silnik AskTheLemurs i `basal-omni` (persony, archetypy, <1 mln tokenów na miasto), odczyt notatek SOR (piesi potrąceni, 60+), SEWIK z GPS (gdzie piesi są realnie zagrożeni), Hop&Go, sieć rowerowa, Tempo 30, siatka 500 m, cytat miasta o „gorącym odbiorze” i seniorach, prior_art (efekty interwencji).
- **Oryginalność:** Mapy „percepcja vs ryzyko” istnieją: SCPG (Budapeszt/Wiedeń, mapy poczucia bezpieczeństwa vs przestępczość), BikeSpot (postrzegane vs realne ryzyko dla rowerów), ankieta poczucia bezpieczeństwa w dashboardzie Vision Zero Sonoma. Literatura mówi, że strach przed ruchem zmniejsza chodzenie u starszych osób (przeglądy w PMC). WHO HEAT wycenia zdrowotne korzyści chodzenia (~10–11% niższa śmiertelność przy ~150 min/tydz.). **Nie znalazłem nikogo, kto przelicza strach na utraconą aktywność i dalej na zdrowie, a potem ustawia działania miasta według obu walut naraz.** To przesuwa „percepcję vs krzywdę” z porównania dwóch map na jeden rachunek.
- **Najsłabszy punkt:** Ułamek seniorów, którzy ograniczają wyjścia, pochodzi z modelu decyzyjnego, nie z ankiety. Wynik końcowy zależy od tego założenia liniowo. Trzeba go pokazać jako suwak z przedziałem i znaleźć kotwicę (np. pytanie o unikanie wyjść z polskiej ankiety jakości życia albo z literatury). Ryzyko polityczne: „mówicie, że strach seniorów jest groźniejszy od hulajnóg”, czyli trzeba to mówić ostrożnie.

### 2. Laboratorium komunikatu (przedtest kampanii na syntetycznym mieście)
- **Pitch:** Zanim miasto wyda pieniądze na kampanię „Jednośladem bezpiecznie”, testuje pięć wersji plakatu na 700 tys. syntetycznych osób i widzi, która uspokaja seniorów, a która przekonuje rodziców 12-latków do kasku. Bez tego może się okazać, że kampania podnosi strach i nie zmienia zachowań.
- **Co widzi jury:** Bielik pisze 4–5 wariantów komunikatu (statystyka, historia z SOR, apel do rodzica, norma społeczna, „ryzyko jest niskie”). `basal-omni` odpowiada za archetypy: zmiana obawy, zmiana intencji (kask, mniej jazdy w dwójkę, zgoda na hulajnogę dla dziecka). Macierz „komunikat × grupa” w kolorach. Najciekawszy wynik to ten, w którym komunikat uspokaja jedną grupę, a niepokoi inną.
- **Zasoby z briefu:** AskTheLemurs i `basal-omni`, Bielik (tekst kampanii po polsku), fakty z notatek (dzieci na hulajnogach 37,5% <16 lat, kask nienotowany w 72%), pytania urzędu (#5 i #23: jak mierzyć efekt kampanii).
- **Oryginalność:** PHORECAST (arXiv 2510.02535) wprost proponuje przedtest komunikatów zdrowia publicznego na symulowanych odbiorcach, jest też praca o syntetycznej populacji z „bankiem decyzji” i framingiem komunikatów (arXiv 2606.06360). Badania istnieją, ale nie znalazłem walidacji wobec realnych kampanii ani zastosowania przez miasto do bezpieczeństwa ruchu.
- **Najsłabszy punkt:** Model decyzyjny przewiduje deklaracje, nie zachowanie. Nie da się tego zwalidować do jutra. Grozi wrażenie „AI ocenia plakaty”.

### 3. Kalendarz odpowiedzi („Kiedy miasto będzie to wiedziało?”)
- **Pitch:** Narzędzie, które na każde pytanie radnego odpowiada jednym z trzech: „wiemy”, „nigdy się nie dowiemy z tych danych” albo „dowiemy się w miesiącu X, jeśli od jutra SOR zapisze pole Y”.
- **Co widzi jury:** Lista prawdziwych pytań z komisji (np. 3.09.2026: „nie znamy skali”, „czy ustawa 13+ działa?”). Dla „czy ustawa 13+ działa” instrument liczy z rozrzutu miesięcznego (25% przed, 25% po, 4 miesiące po): przy obecnym zapisie efekt rzędu −30% wykryjemy dopiero w <miesiąc/rok z obliczenia mocy>. Kask nienotowany w 72%, więc pytanie o kask jest **nierozstrzygalne nigdy**. Jedno pole „kask tak/nie/brak” w szablonie notatki przesuwa datę na <wcześniejszą>. Wizualnie: oś czasu z „datami prawdy” i suwak „co dopiszemy do karty SOR”.
- **Zasoby z briefu:** odczyt notatek (braki dokumentacji: kask 72%, alkohol 81%, utrata przytomności 47%), szereg miesięczny 2022–2026, pytania urzędu, kontrast SOR vs SEWIK, WCMC jako partner (mogą zmienić standard notatki).
- **Oryginalność:** Metoda (moc testu dla przerwanych szeregów czasowych, McLeod & Vingilis; wartość informacji) jest znana. **Nie znalazłem narzędzia, które odwraca to w „kalendarz, kiedy pytanie urzędu stanie się rozstrzygalne” i wycenia brakujące pole danych w miesiącach.** Model Cardiff pokazuje, że minimalny standard zapisu na SOR potrafi przekonać rządy.
- **Najsłabszy punkt:** Mało „wow” wizualnie i abstrakcyjne dla urzędników. Dane są syntetyczne, więc daty są ilustracją metody, nie prognozą dla Poznania.

### 4. Miasto jako pacjent (triaż SOR dla problemów bezpieczeństwa)
- **Pitch:** Przyjmujemy miasto na SOR. Każdy problem bezpieczeństwa dostaje kolor triażu (czerwony, pomarańczowy, żółty, zielony, niebieski), liczony z krzywdy, przyrostu, odbioru społecznego i tego, czy miasto w ogóle może działać. Bielik pisze kartę informacyjną z zaleceniami.
- **Co widzi jury:** Tablica triażu jak na prawdziwym SOR: „Dzieci 8–12 na hulajnogach: POMARAŃCZOWY. Piesi seniorzy, odbiór: ŻÓŁTY dla ciała, CZERWONY dla psychiki. Alkohol nocą: NIEBIESKI, brak danych”. Klik w pacjenta otwiera wywiad, badania (dane), rozpoznanie i zalecenia.
- **Zasoby z briefu:** wszystkie odczyty z notatek, SEWIK, ankieta syntetyczna (odbiór), kompetencje miasta („nie wszystko, co racjonalne, jest możliwe”), Bielik. Metafora pasuje do WCMC (lekarze w jury).
- **Oryginalność:** Nie szukałem osobno. Metafory „zdrowia miasta” istnieją (raporty o stanie miasta, „urban health check”), triaż SOR jako interfejs priorytetyzacji miejskiej to rzadki, ale prosty pomysł.
- **Najsłabszy punkt:** To opakowanie, nie mechanizm. Wagi triażu są arbitralne, więc łatwo o zarzut „kto ustalił, że to czerwone?”.

### 5. Poranny brief dla Miejskiego Inżyniera Ruchu
- **Pitch:** Codziennie o 7:00 jedna strona dla konkretnej osoby: jutro 31°C, sobota, koniec roku szkolnego, czyli spodziewaj się 2× więcej upadków dzieci, a oto jedna rzecz do zrobienia dziś.
- **Co widzi jury:** E-mail lub PDF napisany przez Bielika z liczbami z kodu (prognoza z pogody, kalendarza szkolnego i wydarzeń), mapka miejsc z SEWIK i jedna rekomendacja w granicach prawa (np. komunikat do operatorów, patrol SM w strefie szkoły).
- **Zasoby z briefu:** pogoda godzinowa (silny sygnał: ~1/dzień poniżej 0°C vs 10–12 powyżej 30°C), wydarzenia i roboty drogowe z GeoPoz, SEWIK, Bielik.
- **Oryginalność:** Niska. Prognozy ryzyka i alerty to typowy pomysł innych zespołów (hackathony.md, pkt 2 i 9).
- **Najsłabszy punkt:** Prognoza z pogody ledwo bije średnią miesięczną. Dobowa zmienność jest duża, a co miasto realnie zrobi z „jutro +30%”?

### 6. Dzień kontrfaktyczny („Ten sam 14 sierpnia, inny Poznań”)
- **Pitch:** Bierzemy jeden prawdziwy upalny dzień z danych i odtwarzamy go dwa razy: raz jak było, raz w Poznaniu z pakietem działań. Przypadki z SOR gasną jeden po drugim, każdy z powodem.
- **Co widzi jury:** Oś godzin 0–24, karty pacjentów pojawiają się w czasie (wiek, mechanizm, uraz). Włączamy „nocny zakaz + 20 km/h”: część kart blednie z dopiskiem „Helsinki OR 0,5 (0,4–0,6), dotyczy tylko hulajnóg wypożyczanych w nocy”. Na końcu dnia bilans: „z 14 przypadków zapobieglibyśmy 1,3 (0,8–1,9)”. Większość zostaje, bo to dzieci, które spadły z własnej hulajnogi w dzień.
- **Zasoby z briefu:** odczyt notatek z czasem, pogoda, efekty z prior_art, SEWIK.
- **Oryginalność:** Narracyjna forma „replay dnia” jest rzadka, ale to w gruncie rzeczy „poligon decyzji”, na który lider nie zareagował.
- **Najsłabszy punkt:** Dane syntetyczne bez lokalizacji, więc „dzień w Poznaniu” jest częściowo udawany. Uczciwy wynik („prawie nic nie znika”) może zgasić entuzjazm, choć to też jest odkrycie.

### 7. Głos 166 tysięcy niewidzialnych (konsultacje ważone ekspozycją, nie meldunkiem)
- **Pitch:** W dzień jest w Poznaniu ponad 700 tys. osób, a meldunek ma 534 tys. Konsultacje i wybory słyszą tylko mieszkańców, a ryzyko na drogach ponoszą też dojeżdżający. Pokazujemy, jak zmienia się poparcie dla działania, gdy głos waży się obecnością na ulicy, nie adresem.
- **Co widzi jury:** Dwie mapy obok siebie: „Poznań nocny” (mieszkańcy) i „Poznań dzienny” (+ syntetyczni dojeżdżający ze Swarzędza, Lubonia, Suchego Lasu wg przepływów GUS). To samo pytanie (np. zakaz jazdy po chodniku, ograniczenie hulajnóg w centrum) daje inny wynik. Kropki napływają rano jak przypływ.
- **Zasoby z briefu:** liczba 700k vs 534k (wprost od miasta, z prośbą o pamiętanie o dojeżdżających), AskTheLemurs, GTFS ZTM, siatka 500 m. GUS publikuje przepływy dojazdów do pracy, więc trzeba je pobrać.
- **Oryginalność:** Ludność dzienna z danych telefonicznych jest znana. Nie znalazłem konsultacji ważonych ekspozycją (nie sprawdzałem tego osobnym zapytaniem, to ocena z wiedzy ogólnej).
- **Najsłabszy punkt:** Wymaga zbudowania populacji dojeżdżających (dodatkowa praca), a sama różnica w poparciu może wyjść mała.

### 8. Gazeta z grudnia 2027
- **Pitch:** Dla każdej opcji decyzji Bielik pisze pierwszą stronę „Głosu Wielkopolskiego” za rok, a wszystkie liczby w artykule biorą się z kodu. Obok listy do redakcji od syntetycznych mieszkańców.
- **Co widzi jury:** Trzy okładki obok siebie (np. „nic nie robimy”, „nocny zakaz”, „porządek na chodnikach”). Najedziesz na liczbę, widzisz źródło. Na każdej okładce jest list od emerytki z Wildy i od 15-latka z Rataj.
- **Zasoby z briefu:** Bielik, efekty z prior_art, ankieta syntetyczna, odczyt notatek. Odpowiada wprost na „utkać narrację, którą miasto wykorzysta”.
- **Oryginalność:** Narzędzia foresight ze scenariuszami z AI istnieją (EnerGPT w Turynie, „decision theaters”, „Time Machine”). Nie znalazłem formy „gazety z przyszłości” z liczbami ugruntowanymi w danych.
- **Najsłabszy punkt:** Łatwo uznać to za gadżet. Ryzyko, że urzędnicy nie chcą „fikcyjnych artykułów” z logo prawdziwej gazety, więc trzeba użyć neutralnej, wymyślonej winiety.

### 9. Sesja Komisji na żywo z trzema syntetycznymi mieszkańcami
- **Pitch:** Jury jest komisją rady miasta. Przed nią trzy syntetyczne osoby (74-letnia emerytka, 15-letni uczeń, 34-letni użytkownik hulajnogi) zabierają głos w sprawie uchwały. Jury może przerwać i zadać pytanie.
- **Co widzi jury:** Stanowisko każdej osoby i jej prawdopodobieństwa liczy `basal-omni` (już przetestowane: 95% / 25% / 13% poparcia dla nocnego zakazu z limitem prędkości), wypowiedź pisze Bielik, a liczby pochodzą z danych z jej grupy („w mojej grupie wieku 6,4% rannych rowerzystów trafia na oddział”). Na koniec przybliżenie z trzech osób na 700 tys.
- **Zasoby z briefu:** test `basal-omni` z dzisiaj, Bielik, odczyty notatek według wieku.
- **Oryginalność:** Symulowane konsultacje z agentami LLM są w badaniach: referendum transportowe Northwestern (Chicago/Houston), Tsinghua (planowanie partycypacyjne), preprint 2026 o „town hall” z personami. Teatralna forma na żywo jest rzadsza.
- **Najsłabszy punkt:** Zarzut „AI udaje ludzi”. Trzy osoby to anegdota, nie dane, a potencjał „wow” łatwo przechodzi w „kicz”.

### 10. Trójkąt: co miasto MOŻE, czego ludzie CHCĄ, co faktycznie POMAGA
- **Pitch:** Każde proponowane działanie trafia na trzy osie: kompetencja prawna miasta (ustawy, umowy z operatorami), poparcie (syntetyczna populacja) i skutek (efekty z literatury na lokalnych danych). Narracja dla miasta leży w środku trójkąta, a najciekawsze są działania popularne, ale bezskuteczne albo poza kompetencją.
- **Co widzi jury:** Wykres w kształcie trójkąta z kulkami działań. Kulka „zakaz hulajnóg dla dzieci” jest wysoko na „chcą”, zero na „może” (to ustawa krajowa) i niewiadoma na „pomaga”. Klik pokazuje uzasadnienie z przepisem.
- **Zasoby z briefu:** pytania urzędu (co miasto może regulować), prior_art (efekty), AskTheLemurs, Bielik (opis prawny, sprawdzany przez człowieka).
- **Oryginalność:** Filtr wykonalności prawnej w narzędziach decyzyjnych to rzadkość. Nie szukałem osobno.
- **Najsłabszy punkt:** Oś prawna wymaga wiedzy prawniczej. Halucynacja LLM o przepisach przed urzędnikami to najgorszy możliwy błąd (casus NYC MyCity).

### 11. Ustawa pod lupą (naturalny eksperyment 13+ / kask <16)
- **Pitch:** Od marca 2026 dzieci <13 nie mogą jeździć hulajnogą. W danych SOR udział <13 lat: 25% przed i 25% po. Syntetyczni rodzice mówią, czy pozwalają dziecku jeździć mimo prawa i dlaczego. Pokazujemy, do kogo ustawa nie dociera.
- **Co widzi jury:** Wykres przed/po z SOR, obok syntetyczni rodzice dzieci 8–12 według dzielnicy z P(„pozwolę mimo zakazu”) i powodem (nie wiem o przepisie / własna hulajnoga, nie wypożyczalnia / dziecko jeździ i tak). Na koniec komunikat do szkół.
- **Zasoby z briefu:** odczyt notatek (dzieci, kask przed/po), `basal-omni`, OSM (szkoły).
- **Oryginalność:** Ocena polskiej ustawy z 2026 na danych SOR i syntetycznych rodzicach. Nic podobnego nie widziałem (temat zbyt nowy).
- **Najsłabszy punkt:** Wąski (hulajnogi i dzieci, czyli dokładnie to, czego lider się boi), 4 miesiące danych po zmianie, dane syntetyczne.

### 12. Światłowód jako świadek
- **Pitch:** Kable telekomunikacyjne, które już leżą pod ulicami, mogą mierzyć prędkość każdego pojazdu bez kamer i bez danych osobowych. Pokazujemy to na ul. Jana Pawła II i proponujemy pilotaż pod szkołami.
- **Co widzi jury:** Waterfall DAS z liniami pojazdów i prędkościami (z projektu uczelnianego), obok punkty SEWIK na tej samej ulicy i propozycja: „te 3 odcinki światłowodu przy szkołach = czujnik prędkości bez kamer”.
- **Zasoby z briefu:** projekt DAS (jeden dzień, tylko auta, nagrania nie na tej maszynie), SEWIK.
- **Oryginalność:** Badania nad DAS do ruchu miejskiego są (Chiny 2022, Tel Awiw 2024, Granada 2026), ale nie znalazłem miejskiego pilotażu z celem bezpieczeństwa.
- **Najsłabszy punkt:** Zero nowej pracy, czyli zero nowych wyników. Nie widać hulajnóg i rowerów (za lekkie?), a nagrań nie ma pod ręką. Nadaje się jako „slajd przyszłości”, nie jako rdzeń.

### 13. Ciemna liczba według grup (czego nie widzi policja)
- **Pitch:** Policja widzi ~160 rannych jednośladowców rocznie, szpital 1 350–1 760. Mnożnik „ciemnej liczby” liczymy dla każdej grupy: dzieci, seniorów, upadków solo.
- **Co widzi jury:** Dwie piramidy wieku (SEWIK vs SOR) i mnożnik dla każdej grupy. Wśród rannych hulajnogistów w SEWIK <16 lat jest tylko 10 z 273, w SOR 37,5%.
- **Zasoby z briefu:** SEWIK, odczyt notatek.
- **Oryginalność:** Niska. Badania z Toronto i San Francisco robią to od lat. Lider uznał to za zbyt proste. Dobre jako **cegiełka** do innych koncepcji, nie jako produkt.
- **Najsłabszy punkt:** Dane SOR syntetyczne, więc mnożnik opisuje generator.

### 14. Cennik urazu (giełda działań z budżetem)
- **Pitch:** Masz 1 mln zł. Każde działanie ma cenę i przedział zapobiegniętych urazów (i kosztów leczenia NFZ). Optymalizator składa portfel, a Bielik tłumaczy wybór radnemu.
- **Co widzi jury:** Suwak budżetu, portfel działań zmienia się na żywo, koszt jednego zapobiegniętego urazu w zł z przedziałem.
- **Zasoby z briefu:** efekty z prior_art, odczyt notatek (przyjęcia 3,5%, złamania 16,5%), budżety z pytań urzędu (doświetlenia 1,7 mln zł, holowanie 123 zł).
- **Oryginalność:** Zwycięzca ITE Vision Zero Sandbox 2021 wyceniał near-miss do analizy kosztów i korzyści, więc to znany i ceniony wzorzec. Na lokalnych danych SOR nowe.
- **Najsłabszy punkt:** Ceny działań i transfer efektów to założenia na założeniach. Wygląda jak Excel.

### 15. Pogoda urazowa (prognoza dla rodziców, nie dla urzędu)
- **Pitch:** Jak alert smogowy, tylko dla urazów: „jutro 30°C i wolna sobota, to dzień, w którym dzieci najczęściej spadają z hulajnogi”. Komunikat idzie do rodziców przez szkoły i aplikację miejską.
- **Co widzi jury:** Kalendarz z kolorami ryzyka na najbliższe 7 dni i jeden krótki komunikat na dzień, napisany przez Bielika.
- **Zasoby z briefu:** pogoda, odczyt notatek (dzieci), kalendarz szkolny.
- **Oryginalność:** Niska (alerty push to częsty pomysł).
- **Najsłabszy punkt:** Prognoza słaba. Ryzyko na poziomie dnia, a nie osoby, więc komunikat to w zasadzie „latem uważaj”.

---

## Top 3

1. **Rachunek strachu** (nr 1). Jedyny pomysł, który bierze najważniejsze zdanie miasta („sytuacja nie jest dramatyczna, ale odbiór jest gorący, seniorzy boją się wyjść”) i robi z niego liczbę. Łączy silnik z Krakowa, dane SOR i SEWIK i przy okazji wychodzi poza hulajnogi.
2. **Laboratorium komunikatu.** Naturalny drugi krok rachunku: skoro strach kosztuje, miasto potrzebuje komunikatu, który go zmniejsza bez usypiania czujności. Można go wpiąć w nr 1 jako jeden ekran.
3. **Kalendarz odpowiedzi.** Najuczciwszy i najbardziej „ekspercki” pomysł, mocny przy kryterium „użycie danych i jakość analizy” (25 pkt) i dla WCMC. Najlepiej jako końcowy slajd nr 1: „czego jeszcze nie wiemy i kiedy się dowiemy”.

Uwaga: nr 1 to w praktyce przebudowa front-runnera („lęk vs krzywda”). Zamiast stawiać dwie mapy obok siebie, przelicza strach na krzywdę. To właśnie zmienia „porównanie” w „odkrycie”.

---

## Nr 1 w szczegółach: Rachunek strachu

### Dwa zdania
Pytamy 700 tysięcy syntetycznych osób w Poznaniu nie tylko, czego się boją, ale co z powodu strachu przestają robić. Utracone spacery przeliczamy modelem zdrowotnym WHO na lata życia i stawiamy obok urazów z SOR i policji, a każde działanie miasta dostaje dwie oceny: ile urazów zapobiega i ile strachu (czyli zdrowia) oddaje.

### Dlaczego to nie jest „zbyt proste”
- **To nie jest porównanie, tylko przeliczenie.** Mapa „percepcja vs ryzyko” już istnieje (SCPG, BikeSpot). U nas strach i uraz trafiają do jednej waluty, a łańcuch ma trzy różne modele: model decyzyjny (`basal-omni`: kto i o ile ogranicza wyjścia), model zdrowotny (WHO HEAT: ryzyko względne śmierci w zależności od minut marszu) i model skutków (efekty z literatury na pasujący podzbiór przypadków z SOR i SEWIK). Żaden inny zespół nie zrobi tego w 20 godzin, a my mamy gotowy silnik.
- **Wynik jest nieoczywisty i może odwrócić ranking działań.** Działanie, które prawie nie zmniejsza urazów (np. egzekwowanie parkowania hulajnóg w punktach Hop&Go, porządek na chodnikach, 20 km/h na ciągach pieszo-rowerowych), może oddać najwięcej zdrowia, bo trafia w źródło lęku seniorów. Działanie najlepsze dla urazów (np. kaski dla dzieci) nie zmienia odbioru w ogóle. Nikt tego nie powie z prostych zliczeń.
- **Uczciwość jest wbudowana:** każda liczba ma przedział, a ułamek osób unikających wyjść to jawny suwak z kotwicą. Ekran „czego nie wiemy” (Kalendarz odpowiedzi) zamyka demo.

### Jak to się uogólnia poza hulajnogi
- Mechanizm „strach → utracona aktywność → zdrowie” działa dla każdego tematu bezpieczeństwa: ciemne przejścia i doświetlenia (budżet 1,7 mln zł w 2025), szerokie skrzyżowania, upał, strach przed przestępczością w parkach, rowerzyści, którzy nie jeżdżą, bo „za niebezpiecznie” (to samo dotyczy rowerów: utracona jazda do pracy też jest stratą zdrowia w HEAT).
- Pytanie, które jutro wpisujemy na żywo, nie musi dotyczyć hulajnóg. „Czy z powodu ciemności unikasz przejścia przez park wieczorem?” uruchamia ten sam łańcuch.
- Dla miasta to rama „bezpieczeństwo = poczucie + krzywda”, którą Wydział Rozwoju może wpisać do badań jakości życia: jedno dodatkowe pytanie w ich ankiecie („czy ograniczasz wyjścia z powodu…”) zastępuje nasz model prawdziwą kotwicą. To gotowy plan pilotażu.
- Dojeżdżający (700k vs 534k): rowerzysta z Lubonia, który nie przesiada się na rower, bo się boi, też jest w rachunku.

### Najbardziej zaskakująca rzecz na ekranie
Dwa liczniki obok siebie: po lewej „krzywda od jednośladów dla pieszych”, czyli kilka hospitalizacji i praktycznie zero zgonów rocznie, a po prawej „krzywda od strachu przed nimi” rzędu kilkunastu–kilkudziesięciu przedwczesnych zgonów rocznie wśród seniorów, z przedziałem. Rachunek ilustracyjny, do sprawdzenia: ~125 tys. osób 65+ (sprawdzić w BDL), 10% ogranicza marsz o 60 min/tydz., HEAT dla chodzenia RR ≈ 0,89 przy ~168 min/tydz. (sprawdzić w dokumentacji HEAT), bazowa śmiertelność 65+ ~4%/rok (sprawdzić w GUS) → ok. 20 zgonów/rok. Potem jeden ruch suwakiem „porządek na chodnikach” i prawy licznik spada bardziej niż lewy.
Zdanie do pitchu: **„Usłyszeliśmy od Państwa, że sytuacja nie jest dramatyczna, ale odbiór jest gorący. Policzyliśmy, że ten gorący odbiór też jest urazem, i pokażemy, które działania go leczą.”**

### Ryzyka i jak je rozbroić
- Założenie o unikaniu: suwak, przedział, kotwica z literatury lub polskiej ankiety. Mówić „rząd wielkości”, nie „liczba”.
- Nie wolno zbywać strachu seniorów („to tylko w głowie”). Ramujemy odwrotnie: strach jest realną krzywdą i zasługuje na działania.
- Efekty działań na strach są w danych najsłabsze. Pokazujemy je jako odpowiedzi syntetycznej populacji (zmiana deklaracji), z zaznaczeniem, że to hipoteza do sprawdzenia w ankiecie miasta.
- Modele: Bielik (tekst, czytanie notatek, porównanie z innym modelem na PCSS zgodnie z prośbą PCSS), `basal-omni` (decyzje), arytmetyka w kodzie. Koszt tokenów dla całego miasta poniżej 1 mln, więc w budżecie i do pokazania jury.

---

## Źródła sprawdzeń oryginalności
- Percepcja vs ryzyko: [SCPG booklet (Óbuda)](https://scpg.amk.uni-obuda.hu/SCPG_Booklet.pdf), [BikeSpot: perceptions of risk vs real risk](https://medium.com/crowdspot-blog/bikespot-perceptions-of-risk-vs-real-risk-549fde708c6f), [Sonoma County Vision Zero dashboard](https://storymaps.arcgis.com/stories/3199b07e942445068213291c6acbc4f0), [Visualising Data: feeling safe vs being safe](https://visualisingdata.com/2025/05/data-in-the-wild-11-feeling-safe-vs-being-safe/)
- Strach przed ruchem a chodzenie seniorów: [PMC4101912](https://pmc.ncbi.nlm.nih.gov/articles/PMC4101912), [PMC11402571](https://pmc.ncbi.nlm.nih.gov/articles/PMC11402571)
- WHO HEAT: [Development of HEAT for walking and cycling (WHO)](https://who-sandbox.squiz.cloud/__data/assets/pdf_file/0005/248900/Development-of-the-health-economic-assessment-tools-HEAT-for-walking-and-cycling.pdf), [Edinburgh: physical activity policy](https://www.ed.ac.uk/node/118915)
- Przedtest komunikatów: [PHORECAST arXiv 2510.02535](https://arxiv.org/html/2510.02535v1), [arXiv 2606.06360](https://arxiv.org/html/2606.06360)
- Symulowane konsultacje: [Northwestern, transit policy LLM agents (arXiv 2510.13139)](https://arxiv.org/html/2510.13139v1), [LLM for participatory urban planning (arXiv 2402.17161)](https://arxiv.org/abs/2402.17161v1), [town hall personas (arXiv 2604.16348)](https://arxiv.org/html/2604.16348v1)
- Moc testu dla szeregów czasowych: [McLeod & Vingilis](https://www.stats.uwo.ca/faculty/aim/vita/pdf/McLeodVingilis2008.pdf), [Using simulation to analyze ITS designs (arXiv 2002.05746)](https://arxiv.org/pdf/2002.05746)
- Wartość informacji: [The value of information in retrospect (arXiv 1806.01458)](https://arxiv.org/pdf/1806.01458)
- Foresight z AI: [OECD OPSI instant scenarios](https://oecd-opsi.org/blog/instant-scenarios/), [techpolicy.press: decision theaters](https://techpolicy.press/the-future-is-coded-how-ai-is-rewriting-the-rules-of-decision-theaters)
- DAS w mieście: [Urban DAS (PMC9785903)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9785903/), [DAS urban traffic (arXiv 2603.13903)](https://arxiv.org/pdf/2603.13903), [traffic speed DAS (arXiv 2402.09422)](https://arxiv.org/pdf/2402.09422)
