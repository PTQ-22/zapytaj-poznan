# Soczewka 1: jury

Data: 19.12.2026, wieczór. Autor: jeden z sześciu „myślicieli”. Przeczytałem: BRIEF.md, całą transkrypcję (z częściami miasta, WCMC i PCSS), regulamin PDF, `pytania_urzedu.md`, `prior_art.md`, `hackathony.md`, README AskTheLemurs. Do tego kilka wyszukiwań w sieci (zapytania ogólne, bez danych zespołu).

Oznaczenia: **[SPR]** = sprawdziłem na stronie źródłowej. **[NSPR]** = nie zweryfikowałem albo to moja interpretacja.

---

## 0. Trzy fakty z researchu, które zmieniają ocenę

1. **Prawdziwy sondaż o hulajnogach z podziałem na wiek już istnieje.** IBRiS dla PAP, 22–26.10.2026, N=1000, CATI, cała Polska **[SPR]** (biznes.interia.pl, nId 23565673):
   - niższy limit prędkości w miastach: 78,2% za; 99% wśród osób 70+, 86% w grupie 60–69, 54% w grupie 18–29;
   - strefy zakazu wjazdu hulajnóg: 76,5% za; 83% wśród 70+, 60% w grupie 40–49;
   - całkowity zakaz w dużych miastach: 43,2% za, 48,5% przeciw; 62–68% za wśród 60+, 30% za w grupie 18–29;
   - rodzice dzieci w wieku szkolnym popierają limit prędkości rzadziej (61%) niż pozostali (82%).

   Wniosek: syntetycznych mieszkańców (basal-omni) da się skalibrować na prawdziwych danych, tak jak w Krakowie (59% vs 61%). To jest „szacunek z solidnymi podstawami”, o który prosiła pani z Wydziału Rozwoju. Zastrzeżenie: sondaż jest ogólnopolski, a nie poznański.
2. **Miasto właśnie przygotowuje kampanię.** Komisja Bezpieczeństwa RMP, 3.09.2026 **[SPR]** (poznan.pl/mim/rm, news 285463):
   - zastępczyni prezydenta M. Pietrusik-Adamska zapowiedziała działania dla młodzieży i rodziców o skutkach wypadków i o kaskach;
   - radna Danelska: „nie znamy skali”, bo wiele zdarzeń nie jest zgłaszanych;
   - Straż Miejska prowadzi prewencję w szkołach;
   - były spotkania z kurierami;
   - policja: wiele narzędzi zależy od prawa krajowego (np. brak obowiązkowego OC).

   Wniosek: rzecz „na poniedziałek” to **brief do tej kampanii** oraz odpowiedź na pytanie o skalę. Nowy system nie jest potrzebny.
3. **Na wynajmowane hulajnogi wsiada się od 18 lat.** Tak jest u Bolta i Lime **[SPR w prasie; dla Dott NSPR]**. Wniosek: każde porozumienie miasta z operatorami (strefy wolnej jazdy, nocne limity, Hop&Go) z definicji **nie dotyczy dzieci**, a dzieci to 37,5% rannych na hulajnogach w danych szpitalnych. Do tego napęd elektryczny jest zapisany tylko w 9% notatek, więc część „hulajnóg” dzieci to zapewne zwykłe hulajnogi bez silnika **[NSPR, wniosek z danych]**. To jest najostrzejsze odkrycie, jakie zespół ma w ręku, i prawie nikt w debacie o tym nie mówi.

Do tego z regulaminu (§4.8, §3.3, §4.5) **[SPR]**:
- dalszy rozwój projektu wolno opierać tylko na danych publicznych;
- materiały pokazywane publicznie nie mogą zawierać danych niepublicznych, więc **na slajdach nie pokazywać surowych notatek, tylko agregaty**;
- nie wolno łączyć danych w celu ponownej identyfikacji osób. Porównanie SOR z SEWiK robić wyłącznie na agregatach, bez łączenia rekordów.

---

## 1. Model każdej grupy jurorów

### A. Wydział Rozwoju Miasta i Współpracy Międzynarodowej (główny głos jury, 30 pkt za przydatność)

Wydział robi raporty, nie aplikacje. Na badam.poznan.pl publikuje raporty o stanie miasta, „Bezpieczeństwo publiczne w Poznaniu w 2025 r.”, „Transport w Poznaniu”, statystyki miesięczne i prezentację „Mieszkańcy Poznania 2025 w liczbach” **[SPR]**. Nie znalazłem tam raportu z badania jakości życia ani materiału o mikromobilności **[SPR: brak na stronie głównej]**.

Co mówią ich własne słowa:
- „brakuje świeżości”;
- odnieść dane „do grup społecznych, do miejsc, do czasu reagowania”;
- „odbiór społeczny jest niezwykle gorący”, choć „prawdopodobieństwo nie jest aż tak duże”;
- „nie wszystko, co racjonalne, jest możliwe” (prawo);
- dwa razy: „utkać narrację, którą miasto wykorzysta”;
- decyzje opierają się na statystyce **i** na rozmowach z mieszkańcami, a preferencji mieszkańców „nie znajdziecie w sieci”, więc wolno szacować, ale na solidnych podstawach;
- 700 tys. osób w dzień, połowa aglomeracji dojeżdża.

**Kiedy powiedzą „chcemy to w poniedziałek”:**
1. Dostają gotowe zdanie do raportu i do komisji, poparte liczbą i źródłem. Wzór: „Strach dotyczy pieszych, a szkoda dotyczy dzieci i seniorów na rowerach”.
2. Widzą działania podzielone na te, które miasto **może** podjąć (kampania, szkoły, porozumienie z operatorami, organizacja ruchu, uchwała alkoholowa), i te, które leżą w prawie krajowym.
3. Widzą wynik **według grup społecznych** (dzieci, rodzice, seniorzy, dojeżdżający, kurierzy). To jest dokładnie to, o co prosili, a czego ich proste wykresy nie dawały.
4. Dostają odpowiedź na pytanie, jak rozmawiać z przestraszonymi seniorami, nie lekceważąc ich. To mówi „odbiór społeczny” językiem komunikacji, a nie samą statystyką.

**Czego nie kupią:**
- mapy, która udaje lokalizacje (dane SOR nie mają miejsca);
- AI, które „mówi za mieszkańców” bez kalibracji;
- zaleceń nielegalnych, np. „zakazać hulajnóg” albo „podnieść wiek”;
- żargonu.

### B. Biuro Cyfryzacji / Poznań City Lab (Miechowska i Tabisz; mentorzy z Capgemini i CDV, startupowcy)
- Chcą widzieć użycie **ich** platformy: poznan.pl/opendata, GeoPoz WFS (sieć rowerowa, Tempo 30, siatka 500 m, Hop&Go).
- Chcą zobaczyć, że rzecz da się uruchomić i rozwijać w ekosystemie miasto–nauka–biznes.
- Mikucki z Capgemini przypomniał kryterium „użyteczne dla mieszkańców”.
- Startupowcy patrzą, czy z tego może być produkt i czy przekładasz potrzebę biznesową na technologię.
- **Co ich ujmie:** warstwa Hop&Go i Tempo 30 z GeoPoz w demie oraz jedno zdanie o tym, że ten sam silnik odpowie na kolejne pytanie miasta, np. o nocną sprzedaż alkoholu od 1.01.2027 (komisja jednogłośnie za tą datą **[SPR]**; czy uchwałę przyjęto, **[NSPR]**).

### C. WCMC (dyrektor centrum, Uniwersytet Medyczny)
- Dał „najnudniejsze dane”, ścianę tekstu, celowo.
- Zasugerował, że podejście regułowe (regex) polegnie.
- Najważniejsze jest dla niego „zrozumienie kontekstu medycznego”.
- Miasto już wcześniej prosiło WCMC o dane o hulajnogach. WCMC przejrzał jeden rok ręcznie: „mam nadzieję, że urzędowi się przydały”.
- Ma bezpieczny sandbox, 4 karty Blackwell i ok. 4 mln rekordów.

**Co go zaimponuje:**
1. **Pułapka negacji pokazana na liczbach.** Regex daje „alkohol 34%”, rzeczywistość to 0,9%. Do tego zgodność 92–99% na polach i walidacja na ręcznie oznaczonej próbce.
2. **Luka w dokumentacji:**
   - kask nieopisany w 72% notatek, alkohol w 81%, utrata przytomności w 47%;
   - propozycja minimalnego standardu zapisu na SOR (pola: kask, alkohol, utrata przytomności, typ pojazdu z napędem, prywatny czy wynajem, miejsce zdarzenia na poziomie ulicy lub osiedla).

   To jest wartość dla nich samych, nie tylko dla miasta.
3. **Architektura, w której dane nie wychodzą ze szpitala.** Model działa lokalnie lub na PCSS w ich środowisku, a do miasta trafiają tylko agregaty co kwartał. Wzór: model Cardiff (BMJ 2011, IRR 0,58 dla przyjęć z powodu przemocy) **[S w prior_art, nie czytałem oryginału]**.
4. **Uczciwość:** dane są syntetyczne, więc wnioski opisują generator. Pipeline jest gotowy na prawdziwe dane.

**Co go zirytuje:** medyczne nonsensy (np. „kask nie chroni głowy” wyczytane z danych syntetycznych), wnioski przyczynowe z korelacji, pokazywanie surowych notatek.

### D. PCSS (dział infrastruktury, admin HPC)
- Polecił Bielika i prosił, żeby **porównać go z innymi modelami**.
- Zliczy tokeny każdego zespołu.
- „Kapituła będzie mogła podsumować spodziewane koszty pracy waszych rozwiązań, to jeden z istotnych elementów”.
- Odradzał wypalanie całego limitu.
- Sam wskazał basal-omni jako model „bardziej decyzyjny niż LLM”.

**Co ich zaimponuje:**
1. Tabela porównawcza na próbce: Bielik vs DeepSeek vs GPT-OSS. Kolumny: zgodność na każdym polu (zwłaszcza negacje), tokeny na notatkę, czas.
2. Projekt oszczędny z założenia: LLM czyta 2 606 notatek, a resztę tani klasyfikator. Do tego jawny koszt odświeżenia, np. „kwartał danych = X tokenów”, i koszt pytania do całego miasta (poniżej 1 mln tokenów, ok. 1 400 archetypów, ok. 640 tokenów na archetyp).
3. **Użycie basal-omni**, ich własnego modelu, do czegoś, czego LLM nie robi dobrze: skalibrowanych prawdopodobieństw. Prawie żaden zespół go nie użyje, a PCSS sam go wskazał.

**Co ich zirytuje:** spalenie dziesiątek milionów tokenów bez uzasadnienia i brak liczb o koszcie.

---

## 2. Ocena koncepcji tak, jak oceniłoby to jury

Skala: przydatność 30, dane i analiza 25, wykonalność 20, innowacyjność 15, rozwój 10.

### K1. „SOR jako czujnik miasta” (odczyt notatek → mapa → prognoza)

| Kryterium | Pkt | Uzasadnienie jury |
|---|---|---|
| Przydatność | 14/30 | Miasto nie wie, co zrobić z prognozą dziennej liczby urazów. Mapa nie może pochodzić z SOR (brak lokalizacji). |
| Dane | 15/25 | Odczyt dobry, ale prognoza ledwo bije średnią miesięczną. Mapa musiałaby być pożyczona z SEWiK, a to myli. |
| Wykonalność | 17/20 | Większość już działa. |
| Innowacyjność | 5/15 | Tak samo zrobi większość zespołów: ekstrakcja, heatmapa, prognoza. |
| Rozwój | 6/10 | Ma sens tylko po dodaniu lokalizacji na SOR. |
| **Razem** | **57** | |

### K2. „Zapytaj SOR” (chatbot)

| Kryterium | Pkt | Uzasadnienie jury |
|---|---|---|
| Przydatność | 11/30 | Urzędnik nie wie, o co zapytać, a odpowiedź nie jest narracją. |
| Dane | 13/25 | Jakość analizy przykryta interfejsem. |
| Wykonalność | 17/20 | Łatwe. |
| Innowacyjność | 3/15 | Robi to co drugi zespół. |
| Rozwój | 5/10 | Ryzyko halucynacji (przykład MyCity w NYC). |
| **Razem** | **49** | |

### K3. „Poligon decyzji” (przełączasz działanie miasta i widzisz, których przypadków dotyczy)

| Kryterium | Pkt | Uzasadnienie jury |
|---|---|---|
| Przydatność | 22/30 | Mówi językiem decyzji i prawa. Wynik w stylu „porozumienie z operatorami dotyczy 0% rannych dzieci” to zdanie na komisję. |
| Dane | 19/25 | Fakty o tym, kogo dotyczy działanie, da się policzyć z pól (wiek, pora, pojazd, mechanizm, alkohol). Skuteczność trzeba brać z literatury, w przedziałach. |
| Wykonalność | 15/20 | Lista działań i reguły to praca na kilka godzin. Ryzyko: zbyt wiele założeń. |
| Innowacyjność | 10/15 | W researchu nie znaleziono podobnego narzędzia. |
| Rozwój | 7/10 | Rośnie z każdym nowym działaniem. |
| **Razem** | **73** | Niedoceniona. Lider nie zareagował, a jury by zareagowało. |

### K4. „Czego nie widzi policja” + standard zapisu na SOR

| Kryterium | Pkt | Uzasadnienie jury |
|---|---|---|
| Przydatność | 22/30 | Wprost odpowiada na pytanie radnej Danelskiej o skalę. Około 160 rannych rocznie w danych policji wobec 1 350–1 760 przypadków w danych SOR. |
| Dane | 20/25 | Jedyne prawdziwe połączenie źródeł: szpital i policja. WCMC zobaczy kontekst medyczny. Słabość: liczby SOR są syntetyczne, więc skala to „rząd wielkości wg generatora”. |
| Wykonalność | 18/20 | Praktycznie gotowe. |
| Innowacyjność | 8/15 | Wzór Cardiff jest znany, ale na hackathonach nikt go nie robi. Wygląda skromnie. |
| Rozwój | 8/10 | Standard zapisu i kwartalne agregaty z WCMC to realny pilotaż. |
| **Razem** | **76** | Lider uznał to za „za proste”. Jury oceni to wyżej niż on, ale samo nie wygra: brakuje „wow” i warstwy mieszkańców. |

### K5. „Zapytaj Poznań: strach a szkoda” (obecny faworyt)

Ocena bez taryfy ulgowej.

| Kryterium | Pkt | Uzasadnienie jury |
|---|---|---|
| Przydatność | 24/30 | Trafia w najmocniejsze zdanie miasta („odbiór gorący, prawdopodobieństwo małe”) i w „rozmowy z mieszkańcami”. Ale jeśli kończy się na „seniorzy się boją”, miasto zapyta: „i co mamy zrobić?”. |
| Dane | 16/25 | **Największa słabość:** obie strony porównania są syntetyczne. Strach pochodzi od symulowanych mieszkańców, szkoda z syntetycznego SOR. Ratunek: kalibracja na IBRiS 10/2026 i oparcie szkody na prawdziwym SEWiK. Bez tego analityk z badam powie „wymyśliliście obie połowy”. Basal-omni szacuje poparcie, a sam „strach” nie ma danych do kalibracji (badania CBOS o lęku przed hulajnogami nie znalazłem **[NSPR]**). |
| Wykonalność | 12/20 | Nic jeszcze nie jest przeniesione. Port na Poznań (siatka NSP 1 km, BDL, podmiana modelu na PCSS) trzeba zrobić w ok. 18 h, razem z demem. Ryzyko awarii na żywo. |
| Innowacyjność | 13/15 | Mapa kropek z odpowiadającymi mieszkańcami robi wrażenie i nikt inny tego nie ma. |
| Rozwój | 8/10 | Silnik wielokrotnego użytku dla każdej decyzji miasta. |
| **Razem** | **73** | Mocne „wow”, słaba wiarygodność, jeśli pokazane solo. „Za dużo hulajnóg” to nie problem: miasto samo powiedziało, że to dla nich „bardzo, bardzo ważne”. Problemem jest to, że nie kończy się działaniem. |

**Wniosek z punktacji:** żaden pojedynczy pomysł nie przekracza ok. 76 pkt. K3, K4 i K5 mają komplementarne braki:
- K4 ma twarde dane, ale nie ma „wow”;
- K5 ma „wow”, ale nie ma twardych danych ani działania;
- K3 ma działanie, ale nie ma mieszkańców.

Połączenie łata wszystkie trzy.

---

## 3. Koncepcja, która moim zdaniem wygrywa

### Nazwa robocza: **„Kompas działań: kogo uspokoi, kogo ochroni”**
(alternatywy: „Strach, szkoda, działanie”; „Poznański test działań”)

**Dwa zdania, które urzędnik powtórzy koledze:**
> „Pokazali, że to, czego ludzie boją się najbardziej, czyli pieszy potrącony przez hulajnogę, to około 3% urazów na SOR, a naprawdę ranne są dzieci na własnych hulajnogach i seniorzy, którzy sami przewracają się na rowerze. Policja tego w ogóle nie widzi, a porozumienia z operatorami nie dotyczą dzieci, bo wynajem jest od 18 lat. Do każdego działania, które miasto może zgodnie z prawem podjąć, ich narzędzie pokazuje naraz, ilu urazów ono realnie dotyczy i które grupy mieszkańców je poprą. Dzięki temu wiemy, które działanie uspokoi ludzi, które ich ochroni i jak mamy to powiedzieć.”

(Pierwsze zdanie jest długie celowo. Wersja skrócona do przemówienia: „Strach dotyczy pieszych, szkoda dotyczy dzieci i seniorów, a narzędzie mówi, które działanie miasta trafia w strach, a które w szkodę”.)

### Jak to wygląda (3 warstwy, jedna plansza)

1. **Szkoda** (SOR + SEWiK, prawdziwe agregaty)
   - Kto jest ranny, według grup: dzieci poniżej 13 i 13–15 lat, młodzi dorośli, 60+, piesi.
   - Czym: rower, hulajnoga z napędem lub bez, z zastrzeżeniem „napęd zapisany w 9%”.
   - Jak: upadek samodzielny czy zderzenie.
   - Kiedy: pora, sezon, pogoda.
   - Obok to, co widzi policja: ok. 160 rannych rocznie, 85% z udziałem auta, 10 z 273 rannych na hulajnogach poniżej 16 lat.
   - Mapa **tylko z SEWiK** (prawdziwe GPS) plus warstwy miejskie (Tempo 30, sieć rowerowa, Hop&Go, szkoły).
2. **Odbiór** (syntetyczni mieszkańcy Poznania na basal-omni, skalibrowani na IBRiS 10/2026 według wieku)
   - Mapa kropek: kto popiera które działanie i kto deklaruje obawę.
   - Na kartach dzielnic: seniorzy, rodzice, młodzi.
   - Odchyłka od sondażu pokazana na ekranie, np. „model 97% vs IBRiS 99% dla 70+”.
   - Populacja dzienna, nie tylko meldunkowa (700 tys.; dojeżdżający jako osobna grupa). To ukłon wobec tego, co miasto powiedziało wprost.
3. **Działanie** (Kompas). Lista tylko legalnych dźwigni z oznaczeniem, kto decyduje (miasto / operator przez porozumienie / prawo krajowe). Przykładowe pozycje:
   - kampania dla rodziców 8–15 lat przed sezonem;
   - program szkolny ze Strażą Miejską;
   - strefy wolnej jazdy 12 km/h w porozumieniu z operatorami (wzór warszawski **[SPR, prasa]**);
   - nocne ograniczenia wynajmu;
   - Tempo 30 i oddzielenie dróg rowerowych od chodników w miejscach skarg pieszych;
   - uchwała o nocnej sprzedaży alkoholu;
   - standard zapisu na SOR (WCMC);
   - kaski dla kurierów (przez platformy).

   Każda pozycja dostaje dwie liczby:
   - **ile urazów jest w zasięgu** (z pól SOR i SEWiK; to fakt o danych);
   - **jakie poparcie** (symulacja z przedziałem).

   Wynik to wykres 2×2 z czterema ćwiartkami:
   - „uspokaja i chroni”;
   - „uspokaja, ale nie chroni”, np. nocny zakaz wynajmu: dotyczy niewielu przypadków (alkohol 2,5% w nocy), ale jest popularny;
   - „chroni, ale mało kto o tym mówi”, np. kampania dla rodziców dzieci na prywatnych hulajnogach albo bezpieczeństwo rowerzystów 60+ (najwyższy odsetek złamań i przyjęć);
   - „ani jedno, ani drugie”.

   Skuteczność (o ile spadnie) podana tylko tam, gdzie jest literatura, w przedziałach i z oznaczeniem jakości. Gdzie jej nie ma, narzędzie mówi wprost: „brak dowodów” (np. minimalny wiek).
4. **Narracja dla każdej grupy** (Bielik pisze, liczby wyłącznie z obliczeń). Przykładowy akapit do raportu i do komunikacji ze seniorami: „Twoja obawa jest zrozumiała; ryzyko potrącenia jest niskie; miasto robi X”.

### Dlaczego to „świeże” (innowacyjność)
- Nikt w researchu nie łączy trzech rzeczy: **szkody** ze szpitala i policji, **odbioru** z symulowanej populacji skalibrowanej na sondażu oraz **legalnych dźwigni** miasta.
- Odpowiada wprost na zdanie miasta „odbiór gorący, prawdopodobieństwo małe”: mierzy tę lukę i zamienia ją w decyzję.

### Co miasto może zrobić w tygodniu po hackathonie (konkretnie)
1. **Brief do kampanii zastępczyni prezydenta** (pon–wt): jedna strona z kluczowymi faktami.
   - Adresaci: rodzice dzieci 8–15 lat jeżdżących na *własnych* hulajnogach i rowerach.
   - Termin: marzec–kwiecień, przed wzrostem urazów wraz z temperaturą.
   - Przekaz: kask (dziś w dokumentacji SOR 14–15% użycia poniżej 16 lat; przepis z 3.06.2026 bez widocznego efektu po 4 miesiącach, czyli za wcześnie na ocenę, a nie dowód porażki).
   - Kanał: szkoły i Straż Miejska, które już robią prewencję.
2. **Akapit i wykres do raportu „Bezpieczeństwo w Poznaniu 2026”** na badam: „SOR widzi około 10× więcej rannych niż statystyka policyjna; to głównie upadki bez udziału auta”. Etykieta: szacunek metodą X, dane syntetyczne WCMC jako wzorzec.
3. **Odpowiedź dla Komisji Bezpieczeństwa** (pytanie o skalę z 3.09.2026) z przedziałem i opisem metody.
4. **Pismo do WCMC:** pilotaż kwartalnych agregatów liczonych *wewnątrz* WCMC tym samym pipeline'em na prawdziwych danych (model lokalny, Bielik na PCSS albo na Blackwellach WCMC) plus minimalny standard zapisu. Do miasta wychodzą tylko tabele.
5. **Lista na rozmowy z operatorami:** strefy wolnej jazdy tam, gdzie skargi pieszych spotykają się ze skupiskiem seniorów (w danych miejskich: zgłoszenia Smart City; siatka 500 m). Z jasnym zastrzeżeniem, że to działanie „na odbiór”, a dzieci chroni inna dźwignia.

### Wykonalność do 20.12, 14:00 (realistycznie, czego nie ciąć)

**Must:**
- warstwa 1 (jest prawie gotowa);
- kompas z ok. 8 działaniami i liczbą urazów w zasięgu (kilka godzin);
- tabela Bielik vs inne modele;
- liczby tokenów.

**Should:**
- syntetyczni mieszkańcy na poziomie archetypów (ok. 1 400 wywołań basal-omni) skalibrowani na IBRiS;
- wynik na mapie dzielnic (choropleta z junction-astra), bez pełnego portu kropek.

**Nice:**
- pełna mapa kropek jak w Krakowie (siatka NSP 1 km dla Poznania; w CONTEXT.md AskTheLemurs opisano, jak ją wyciąć).

Jeśli kropek nie będzie, „wow” daje ćwiartka 2×2 przełączana na żywo plus jedno pytanie zadane na scenie, np. „strefa 12 km/h na Starym Rynku”, z odpowiedzią mieszkańców w kilka sekund.

**Światłowód (DAS):** maksymalnie jedno zdanie w części o rozwoju („przyszłe źródło prędkości bez kamer”). W tej chwili to tylko samochody i jeden dzień, więc nie warto poświęcać mu czasu na scenie.

### Ocena mojej koncepcji oczami jury

| Kryterium | Pkt | Uzasadnienie |
|---|---|---|
| Przydatność | 26/30 | Brief kampanii, raport, komisja i operatorzy: konkretne dźwignie i grupy. |
| Dane | 20/25 | Prawdziwy SEWiK, porządny odczyt notatek, kalibracja na sondażu. Minus za syntetyczny SOR. |
| Wykonalność | 14/20 | Ryzyko po stronie mieszkańców. Warstwy 1 i 3 są pewne. |
| Innowacyjność | 13/15 | |
| Rozwój | 9/10 | Kwartalny pipeline z WCMC i kolejne pytania miasta (np. alkohol). |
| **Razem** | **≈82** | Szacunek, nie pomiar. |

---

## 4. Pięć rzeczy, które pitch MUSI powiedzieć lub pokazać (słowami jurorów)

1. **„Odbiór społeczny jest gorący, prawdopodobieństwo małe: zmierzyliśmy tę lukę”.** Jedna plansza: strach (pieszy potrącony) wobec szkody (2,9% pieszych; dzieci poniżej 16 lat to 37,5% rannych na hulajnogach; rowerzyści 60+ mają najwięcej złamań i przyjęć), w podziale **na grupy społeczne**. Plus zdanie: „porozumienia z operatorami nie dotyczą dzieci, bo wynajem jest od 18 lat”.
2. **„Narracja, którą miasto wykorzysta”, zakończona tym, co miasto zrobi w poniedziałek.** Brief do kampanii dla młodzieży i rodziców, którą zapowiedziała zastępczyni prezydenta; akapit do raportu na badam; odpowiedź na pytanie Komisji o skalę. Każde działanie oznaczone: miasto / operator / prawo krajowe (bo „nie wszystko, co racjonalne, jest możliwe”).
3. **„Szacunek musi mieć solidne podstawy”.** Syntetyczni mieszkańcy skalibrowani na sondażu IBRiS/PAP z października 2026, z rozbiciem na wiek, oraz liczba odchyłki pokazana na ekranie. Do tego populacja dzienna 700 tys. z dojeżdżającymi. Wyraźna etykieta „to symulacja, nie sondaż”.
4. **Kontekst medyczny i dane bez wycieku.** Pułapka negacji (regex 34% alkoholu vs 0,9%), luka dokumentacji (kask nieopisany w 72%) i proponowany standard zapisu dla WCMC. Pipeline może działać w środowisku WCMC, a na zewnątrz wychodzą tylko agregaty (wzór Cardiff). Wprost: „dane syntetyczne, więc liczby opisują generator; metoda jest gotowa na prawdziwe”.
5. **Liczby dla PCSS.** Tabela Bielik vs 2–3 inne modele na ręcznie oznaczonej próbce (zgodność, negacje, tokeny na notatkę), łączne zużycie tokenów, koszt odświeżenia na kwartał i koszt pytania do całego miasta (poniżej 1 mln tokenów). Basal-omni pokazany jako silnik decyzyjny mieszkańców, „model bardziej decyzyjny niż LLM”, ich własnymi słowami.

## 5. Pięć rzeczy, których pitch MUSI unikać

1. **Mapy przypadków ze szpitala.** Dane SOR nie mają lokalizacji. Każdy punkt na mapie musi pochodzić z SEWiK albo z warstwy miejskiej. Wymyślona geografia zniszczy wiarygodność u WCMC i u analityków.
2. **Mówienia „mieszkańcy uważają…” bez kalibracji i etykiety**, a także podawania syntetycznych liczb z SOR jako faktów o Poznaniu. Obie połowy porównania nie mogą wyglądać na wymyślone.
3. **Zaleceń poza kompetencją miasta jako „rozwiązania”:** całkowity zakaz hulajnóg, podniesienie wieku, obowiązkowe OC. Również ogłaszania, że „ustawa o kaskach nie działa” na podstawie 4 miesięcy danych syntetycznych albo że „kask nie chroni” (artefakt danych).
4. **Chatbota albo prognozy pogodowej jako centrum demo,** wykładu o architekturze, embeddingach i F1 dla urzędników, rozbijania „AI dla bezpieczniejszego miasta” na pięć luźnych wątków i długiej historii o światłowodzie.
5. **Pokazywania surowych notatek na slajdach** (§3.3 regulaminu: tylko agregaty) i **stygmatyzowania grup:** narodowości (kolumna istnieje, nie budować na niej narracji), dzieci jako „winnych” czy kurierów. Rama to ochrona grup, nie obwinianie.

---

## 6. Czego nie zweryfikowałem
- Czy uchwała o nocnej sprzedaży alkoholu w całym Poznaniu została przyjęta i od kiedy obowiązuje.
- Wiek minimalny w Dott oraz czy w Poznaniu działa dziś Hop&Go z limitami prędkości w aplikacji.
- Treść raportu „Bezpieczeństwo publiczne w Poznaniu w 2025 r.” (nie otwierałem PDF), więc nie wiem, czy ma już dane o hulajnogach według wieku.
- Czy Poznań prowadzi własne badanie jakości życia z pytaniem o poczucie bezpieczeństwa wobec hulajnóg. Nie znalazłem go na stronie głównej badam.
- Podstawa prawna stref wolnej jazdy w Warszawie: porozumienie z operatorami, a nie akt prawa miejscowego (według prasy).
- Wynik z danych, że dziecięce „hulajnogi” to w dużej części hulajnogi bez napędu, to mój wniosek z 9% wzmianek o napędzie, a nie fakt.
- Imiona i nazwiska jurorów pochodzą z automatycznej transkrypcji i mogą być zniekształcone, więc w pitchu nie używać nazwisk z transkryptu bez sprawdzenia.

Źródła sieciowe:
- https://biznes.interia.pl/gospodarka/news-hulajnogi-elektryczne-pod-lupa-polacy-wskazali-co-nalezy-zmi,nId,23565673
- https://www.poznan.pl/mim/rm/news,10522/hulajnoga-nie-hulaj-dusza,285463.html
- https://badam.poznan.pl/
- https://motoryzacja.interia.pl/wiadomosci/news-koniec-samowolki-na-hulajnogach-nowe-zakazy-limity-i-mandaty,nId,23486544
- wiek 18+ u operatorów: wyniki wyszukiwania (uniqa.pl, antyweb.pl), nieotwierane osobno.
