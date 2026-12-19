# Burza 2: reżyseria pitchu i demo (5 minut)

Soczewka: jury ocenia tylko to, co zobaczy i usłyszy w 5 minut. Wszystkie liczby pochodzą z BRIEF.md. Gdzie liczby jeszcze nie ma, piszę **[DO POLICZENIA]** i nie zgaduję.

---

## 0. Co wygrywa krótkie pitche (research, w skrócie)

1. **Demo zajmuje mniej więcej połowę czasu**, a problem i rozwiązanie mieszczą się w pierwszych 30 s. Na końcu jest konkretny następny krok (reskilll, AngelHack, Next Media Accelerator; źródła na dole).
2. **Jedno zadanie, dobrze zrobione** („do less but do it well”: juror Hack Heroes 2018). Szerokość nie wygrywa. Wygrywa jedno zdanie, które jurorzy powtórzą przy obradach.
3. **Nazwany klient i jego własny problem.** Zwycięzcy Hack2React odpowiadali na problem konkretnego miasta. Jury warszawskie (2026) pytało, czy zespół trafnie nazwał problem miasta i czy rozwiązanie dotyczy konkretnej potrzeby mieszkańców. Tu klient sam podał nam zdanie („odbiór społeczny… niezwykle gorący”) i lukę („nie znamy skali”, radna, 3.09.2026).
4. **Decydent jest w systemie.** MotoAI 2025 wygrał między innymi panelem dla decydenta i pętlą „ryzyko → działanie miasta”.
5. **Ograniczenia podane wprost i z liczbą budują wiarygodność.** DrivenData nagrodził nawet „najlepszy wynik zerowy”. MotoAI karał brak metryk i niejasną drogę do wdrożenia. Ograniczenie mówimy razem z tym, co z nim robimy, nie jako przeprosiny.
6. **Kopia demo jest obowiązkowa.** Nagranie wideo plus spokojne przełączenie. Jury szanuje opanowanie bardziej niż demo bez potknięć.
7. **Panel urzędników (Civic I/O, SXSW)** wybiera to, co da się pokazać mieszkańcom i co przynosi miastu bezpośrednią korzyść. Żargon ML tylko szkodzi.
8. **Jeden moment, który się pamięta.** Jurorzy zapamiętują obraz i zdanie, a nie architekturę. Ten moment trzeba zaplanować z zegarkiem w ręku.

---

## 1. Wybór koncepcji i dlaczego

**Wybieram front-runnera „lęk kontra szkoda”, ale przebudowanego.** Po pierwsze, to nie jest „produkt o hulajnogach”, tylko **narzędzie do rozmowy miasta z mieszkańcami o bezpieczeństwie na jednośladach**. Po drugie, cała historia stoi na jednym ruchu na scenie: **ta sama populacja kropek zamienia się z mapy strachu w obraz szkody**.

Dlaczego to, a nie inne pomysły z briefu:

- **Odpowiada na zdanie jury, nie na zadanie techniczne.** Urząd sam powiedział, że problem jest w rozjeździe między odbiorem a faktami („prawdopodobieństwo tego nie jest aż tak duże”, „odbiór… niezwykle gorący”) i że chce „utkać narrację, którą miasto wykorzysta”. Inne zespoły pokażą ekstrakcję, heatmapę, chatbota i prognozę, czyli 4 z 10 najczęstszych pomysłów (`hackathony.md`). My pokazujemy **dwie strony tego samego zdania**.
- **Jest świeże** (kryterium innowacji i słowo „świeżość” urzędu). Syntetyczni mieszkańcy z GUS na mapie Poznania to rzecz, której nikt inny nie ma. Połączenie notatek SOR z danymi miasta to według `hackathony.md` biała plama.
- **Zdejmuje obawę „za dużo hulajnóg”.** Strona szkody wychodzi szerzej niż hulajnogi: 74% przypadków to rowery, a najcięższe urazy mają rowerzyści 60+. Hulajnoga jest tylko wejściem, bo o niej mówi miasto.
- **Ma wow jak mapa z Krakowa**, ale z puentą, której mapa krakowska nie miała: kropki przestają być mapą i układają się w grupy, a widz sam widzi rozjazd.
- **Wykonalność.** Silnik decyzyjny istnieje (AskTheLemurs, `basal-omni` ma ten sam kształt wywołania i był dziś przetestowany na 3 poznańskich personach). Odczyt 8 100 notatek jest gotowy. Dane SEWIK z GPS są gotowe. Do zrobienia zostaje port na Poznań i jeden widok „przejścia”.
- **Światłowód (DAS)** zostaje poza 5 minutami. Pada w jednym zdaniu w odpowiedzi na pytanie o potencjał rozwoju. W pitchu rozprasza i jest „tylko samochody, jeden dzień”.

### Obietnica w jednym zdaniu
> **„W jednym widoku pokazujemy, kogo w Poznaniu boli strach, a kogo boli asfalt, i każdy pomysł na przepis sprawdzamy po obu stronach, zanim trafi na komisję.”**

Wersja techniczna dla PCSS: *syntetyczny Poznań (GUS) pytany modelem decyzyjnym `basal-omni` plus 8 100 notatek SOR odczytanych modelem językowym z PCSS, zestawione grupa po grupie.*

### Nazwa (5 propozycji)
1. **Dwa Poznanie**: rekomendacja. Krótka i obrazowa. Od razu niesie puentę: Poznań, który się boi, i Poznań, który trafia na SOR. Podtytuł: *„strach i szkoda na jednej mapie”*.
2. **Lęk kontra szkoda**: nazwa robocza. Precyzyjna, ale brzmi jak tytuł raportu, nie narzędzia.
3. **Zapytaj Poznań**: dobra dla modułu pytania mieszkańców. Gubi jednak drugą stronę (SOR) i brzmi jak chatbot, a chatboty zbuduje pół sali.
4. **Rozjazd**: słowo z ruchu drogowego i z wykresu jednocześnie („gdzie strach rozjeżdża się ze szkodą”). Ryzyko, że bez wyjaśnienia nic nie mówi.
5. **Termometr odbioru**: nawiązuje do „gorącego” odbioru społecznego z wypowiedzi urzędu, ale przemilcza szkodę.

---

## 2. Pierwsze 20 sekund (słowo w słowo)

Na ekranie: czarne tło, biały cytat z wczorajszej sesji otwierającej, bez logo:

> *„Ludzie się czasami boją wyjść na spacer… chociaż prawdopodobieństwo tego nie jest aż tak duże.”*
> *Urząd Miasta Poznania, 19 grudnia*

Mówca (spokojnie, patrząc na przedstawicieli miasta):

> „Wczoraj usłyszeliśmy od Państwa to zdanie. Starsi ludzie boją się wyjść na spacer, chociaż prawdopodobieństwo nie jest duże. Przeczytaliśmy wszystkie osiem tysięcy sto przypadków z SOR, które dostaliśmy. Pieszy potrącony przez rower albo hulajnogę to w nich niecałe trzy przypadki na sto. Czyli macie Państwo rację. I dlatego macie dwa problemy, a nie jeden. Pokażemy oba.”

(Około 55 słów, 20 s w spokojnym tempie. Ostatnie zdanie jest mostem do demo. Słowa „macie Państwo rację” to cel: urzędnik słyszy, że jego intuicję potwierdzono danymi.)

---

## 3. Scenariusz 5 minut, sekunda po sekundzie

Role: **M** = mówca (jedna osoba przez cały czas). **K** = osoba przy klawiaturze (nic nie mówi, klika na umówione słowo-klucz). Demo to jedna aplikacja w przeglądarce na pełnym ekranie. Slajdy pojawiają się tylko na otwarciu i zamknięciu.

| Czas | Na ekranie | Co mówi M (sens, nie dosłownie) | Co klika K |
|---|---|---|---|
| **0:00–0:20** | Cytat urzędu (pkt 2) | Otwarcie z pkt 2 | — |
| **0:20–0:40** | Dwie kolumny, napis „Dwa Poznanie”: lewa „boi się”, prawa „trafia na SOR”. Pod spodem cytat radnej z 3.09.2026: „nie znamy skali”. | „Problem pierwszy: strach, który jest prawdziwy, nawet gdy ryzyko jest małe. Problem drugi: urazy, których nikt nie liczy. Radna Danelska powiedziała we wrześniu: nie znamy skali. Zbudowaliśmy narzędzie, które pokazuje oba naraz.” | na „pokazuje”: przejście do aplikacji |
| **0:40–1:25** | **Strona szkody.** Licznik przewija się do 8 100 notatek. Obok jedna prawdziwa (syntetyczna) notatka z podświetlonymi przeczeniami, np. „nie spożywał alkoholu”, „kasku nie odnotowano”. Dwa paski: „regex: alkohol 34%” (przekreślony na czerwono) i „model: 0,9%”. | „SOR pisze ścianą tekstu z przeczeniami. Proste wyszukiwanie słów daje alkohol w 34% przypadków. Model językowy z PCSS, który rozumie zaprzeczenie, daje 0,9%. Każdą notatkę przeczytaliśmy tak, żeby wiedzieć: kto, czym, jak i jak ciężko.” | na „34%”: animacja przekreślenia |
| **1:25–1:50** | **Liczba 1** (pkt 4): 10 ikon rannych, świeci 1. „Policja ~160 rannych na rok, SOR 1 350–1 760.” | „Policja widzi u siebie około 160 rannych rowerzystów i hulajnogistów rocznie, prawie wszystkich w zderzeniu z autem. W danych szpitalnych jest ich około dziesięć razy więcej, a większość przewróciła się sama. To jest ta nieznana skala.” | — |
| **1:50–2:35** | **Strona strachu.** Mapa Poznania (42 osiedla), tysiące kropek, czyli syntetycznych mieszkańców z danych GUS. Pole pytania z tekstem: *„Czy boi się Pan/Pani chodzić po chodnikach przez hulajnogi i rowery elektryczne?”* Kropki zapalają się falą, osiedla dostają kolor. | „A to jest Poznań, który się boi. Syntetyczni mieszkańcy zbudowani tylko z publicznych danych GUS. Każdego pytamy modelem decyzyjnym PCSS. W Krakowie ta metoda trafiła w prawdziwy sondaż: 59 procent wobec 61.” | na „pytamy”: Enter (odpowiedź z cache, pkt 7) |
| **2:35–2:50** | Klik w kropkę: karta „Halina, 74 lata, emerytka, Wilda” (imię i osiedle przykładowe). Pasek strachu wysoki, poparcie dla nocnego zakazu hulajnóg na minuty 95%. | „Pani Halina. Boi się. Popiera nocny zakaz i limit prędkości w 95 procentach.” | klik w kropkę |
| **2:50–3:20** | **★ WOW: „przesypanie”.** Przycisk „Pokaż, kto trafia na SOR”. Kropki odrywają się od mapy i w 3 s zsypują w poziome pasy według grup (dzieci <16 na hulajnodze, młodzi, dorośli, 60+ na rowerze, piesi potrąceni). Każdy pas ma dwie długości: **jasna = udział w strachu, ciemna = udział w szkodzie**. Pas „piesi potrąceni” jest krótki i ciemny, pas „dzieci na hulajnogach” długi. Na koniec pojawia się druga karta obok karty Haliny: „Kuba, 12 lat, hulajnoga, upadek sam, kask: nie odnotowano.” | (cisza przez 3 s animacji, potem) „Ten sam Poznań, ułożony według tego, kto naprawdę trafia na SOR. Pani Halina boi się hulajnogi na chodniku. Na SOR trafia Kuba: dwanaście lat, przewrócił się sam, nikt nie zapisał, czy miał kask. Prawie co czwarty ranny hulajnogista ma mniej niż 13 lat. A kiedy na SOR trafia sześćdziesięciolatek, to najczęściej z własnego roweru, i to z najcięższymi urazami: co piąty ze złamaniem.” | na „ułożony”: przycisk; na „Kuba”: druga karta |
| **3:20–3:55** | **Test decyzji.** Lista działań miasta (Tempo 30, nocny zakaz hulajnóg na minuty, kampania w szkołach, punkty Hop&Go przy szkołach). M wybiera „nocny zakaz hulajnóg na minuty”. Dwa wskaźniki obok siebie: **„Kogo uspokaja”** (poparcie według grup) i **„Do których urazów sięga”** (udział przypadków SOR w nocy na hulajnodze **[DO POLICZENIA]**). Przy pozycjach z prawa krajowego (wiek 13, kask do 16) widnieje etykieta „prawo krajowe: miasto nie decyduje”. | „Tak testujemy pomysł, zanim trafi na komisję. Nocny zakaz uspokaja seniorów, ale sięga do [X] procent urazów. Kampania dla rodziców i szkół nie uspokoi Pani Haliny, ale celuje w największą grupę rannych. Potrzebne jest jedno i drugie, tylko każde do kogoś innego. Przy każdym działaniu widać też, czy w ogóle leży w kompetencji miasta.” | wybór 1, potem 2 działań |
| **3:55–4:20** | **Narracja, którą miasto wykorzysta.** Przycisk „Napisz komunikat”. Pojawiają się dwie karty tekstu (Bielik na PCSS): *„Do seniorów”* (spokojnie: czego naprawdę dotyczy ryzyko i jak miasto reaguje) oraz *„Do rodziców 10–15-latków”* (kask, wiek 13 lat, upadki). Każde zdanie z liczbą ma przypisek do źródła. | „Prosili Państwo o narrację, którą miasto wykorzysta. Proszę: dla każdej grupy osobno, z liczbami, które da się sprawdzić, bo każda liczba ma źródło w danych.” | przycisk (tekst z cache) |
| **4:20–4:40** | Pasek „uczciwie”: 3 punkty plus koszt. | „Trzy rzeczy wprost. Notatki SOR są syntetyczne, więc pokazujemy metodę, a nie prawdę o Poznaniu. Syntetyczni mieszkańcy to nie sondaż, tylko szybki i tani pierwszy szacunek. Do skalibrowania jedno pytanie z Państwa badania jakości życia. W danych SOR nie ma miejsca zdarzenia, dlatego gdzie pokazujemy z danych policji, a kto i jak z danych SOR. Koszt: pytanie do całego miasta to mniej niż milion tokenów na infrastrukturze PCSS.” | — |
| **4:40–5:00** | Zamknięcie (pkt 5) | Zamknięcie | — |

### Moment „wow” i dlaczego go zapamiętają
**Co:** „przesypanie” w 2:50. Tysiące kropek, które przed chwilą były mapą strachu, odrywają się od osiedli i układają w pasy według tego, kto naprawdę trafia na SOR. Potem obok siebie stają dwie karty: Halina (boi się) i Kuba (ma uraz).

**Dlaczego ta publiczność to zapamięta:**
- To ich własne zdanie z otwarcia sesji, zamienione w obraz. Urzędnik zobaczy, że jego intuicję („boją się, choć ryzyko małe”) potraktowano poważnie i zmierzono z obu stron. Jurorzy z miasta będą to opowiadać dalej.
- Jest konkretny człowiek, nie wykres. Dwie twarze zostają w pamięci, wykres nie.
- Ruch od mapy do grup sam niesie puentę: „pytanie nie brzmi gdzie, tylko kto”. Dokładnie tego chciał urząd: „grupy społeczne, miejsca”.
- WCMC zobaczy, że notatki zrozumiano medycznie (przeczenia, brak dokumentacji kasku). PCSS zobaczy dwa różne modele we właściwych rolach.
- Animacja trwa 3 s i jest pre-renderowana (te same kropki, nowe pozycje), więc nie może się „nie udać”.

Zasada reżyserska: **przez 3 sekundy animacji mówca milczy.** Cisza jest częścią efektu.

---

## 4. Trzy liczby (tylko z briefu) i jak je pokazać

| # | Liczba | Co znaczy | Wizualizacja |
|---|---|---|---|
| **1** | **~160 vs 1 350–1 760 rocznie** (policja SEWIK, ranni na rowerze/hulajnodze, Poznań, vs przypadki SOR w danych WCMC) | „Nieznana skala”, o której mówiła radna: rejestr policji widzi mały wycinek, głównie zderzenia z autem (~85%) | **10 ikon ludzi w rzędzie, świeci jedna.** Pod spodem drobnym drukiem: „SOR: dane syntetyczne WCMC, proporcja do weryfikacji na danych rzeczywistych”. Bez osi i bez wykresu słupkowego. |
| **2** | **2,9%**: piesi potrąceni przez rower lub hulajnogę wśród 8 100 przypadków SOR (236 przypadków) | Strach seniorów przed potrąceniem jest realny, ale dotyczy małej części szkody | **Siatka 10×10 kwadratów, 3 ciemne.** Pojawia się już w otwarciu (słownie) i wraca w „przesypaniu” jako krótki pas „piesi”. |
| **3** | **37,5%** rannych hulajnogistów ma mniej niż 16 lat (**25%** mniej niż 13). Udział poniżej 13 lat **25% przed i 25% po** wejściu zakazu z 3.03.2026 (tylko 4 miesiące danych „po”). | Największa grupa szkody to dzieci, których policja prawie nie widzi (10 z 273 hulajnogistów w SEWIK ma <16 lat). Prawo samo tego nie zmieniło. | **Dwa identyczne słupki „przed” i „po” z linią daty ustawy.** Puenta wizualna: nic się nie ruszyło. W pitchu zdanie „prawie co czwarty ma mniej niż 13 lat” pada w momencie wow, a wykres przed/po zostaje w zapasie na pytanie o prawo. |

Liczby pomocnicze (padają w biegu, bez osobnego slajdu): regex 34% vs model 0,9% alkoholu (jakość analizy), rowerzyści 60+: 20,5% złamań i 6,4% przyjęć (najwyżej ze wszystkich grup), kask nieodnotowany w 72% notatek, Kraków 59% vs 61% (walidacja metody), <1 mln tokenów na pytanie do całego miasta i ~640 tokenów na osobę (koszt dla PCSS).

**[DO POLICZENIA przed pitchem, z `odczyt_pelny.jsonl`]:** rozkład ról wśród pacjentów 60+ (czy rzeczywiście „najczęściej z własnego roweru”; jeśli nie, zmienić zdanie w wow), udział przypadków hulajnogowych w porze nocnej (do wskaźnika „sięga do”), wiek pieszych potrąconych.

---

## 5. Zamknięcie, 20 sekund (słowo w słowo)

Na ekranie: dwie karty, Halina i Kuba, obok siebie. Pod nimi trzy linijki prośby.

> „Pani Halina i Kuba mieszkają w tym samym mieście, a dziś każde z nich potrzebuje od Poznania czegoś innego. Prosimy o trzy rzeczy. Jedno pytanie z Państwa badania jakości życia, żeby skalibrować strach. Trzy pola w notatce SOR: kask, miejsce zdarzenia i czy hulajnoga była z wypożyczalni. I jedno prawdziwe pytanie przed najbliższą Komisją Bezpieczeństwa: odpowiemy na nie z obu stron. Dwa Poznanie: jedno miasto.”

(Około 60 słów. Prośba jest mała, konkretna i adresowana do obecnych: Wydział Rozwoju Miasta ma badania jakości życia, WCMC ma notatki, a komisja wróci do tematu.)

---

## 6. Sześć najtrudniejszych pytań i odpowiedzi (po dwa zdania)

1. **„Dane SOR są syntetyczne. Co z tego jest prawdą o Poznaniu?”**
   Wnioski o proporcjach opisują generator danych i mówimy to wprost. Prawdziwa i gotowa jest metoda, która czyta notatki z przeczeniami tak, że regex daje 34% alkoholu, a model 0,9%. Po podłączeniu rzeczywistych notatek WCMC liczby podmieniają się bez zmiany narzędzia.

2. **„Syntetyczni mieszkańcy to nie ankieta. Skąd wiecie, że Poznań tak się boi?”**
   Nie wiemy, i nie udajemy, że to sondaż. To szybki, tani pierwszy szacunek, który w Krakowie trafił w prawdziwy sondaż (59% wobec 61%). Dlatego prosimy o jedno pytanie z Państwa badania jakości życia, żeby skalibrować poziom i uczciwie pokazać błąd.

3. **„W notatkach SOR nie ma lokalizacji. Jak robicie mapę?”**
   Nie wymyślamy miejsc dla przypadków SOR. „Gdzie” pokazujemy z policyjnego SEWIK z GPS, a SOR mówi „kto” i „jak”. Właśnie dlatego jedno z trzech pól, o które prosimy WCMC, to miejsce zdarzenia.

4. **„Ile to kosztuje w eksploatacji i po co dwa modele?”**
   Bielik (lub inny model językowy z PCSS, porównany na tych samych notatkach) czyta tekst, a `basal-omni` podejmuje decyzje za mieszkańców: około 640 tokenów na osobę, mniej niż milion tokenów na pytanie do całego miasta dzięki około 1 400 archetypom. Notatki czyta się raz i potem tylko dopisuje nowe, więc koszt stały jest mały. **[Dopisać zmierzony koszt odczytu 8 100 notatek w tokenach z PCSS, jeśli zespół go ma.]**

5. **„Miasto nie może wszystkiego. Co z tego da się zrobić w granicach prawa?”**
   Przy każdym działaniu narzędzie pokazuje, czy leży w kompetencji miasta (Tempo 30, organizacja ruchu, punkty Hop&Go, kampanie, rozmowy z operatorami), czy w prawie krajowym (wiek 13 lat, kask do 16). Najmocniejszą dźwignią miasta okazuje się komunikacja skierowana do konkretnej grupy, a tę narzędzie od razu pisze.

6. **„Czy nie mówicie seniorom, że boją się bez powodu?”**
   Nie. Strach jest kosztem samym w sobie, bo senior, który nie wychodzi na spacer, traci zdrowie inaczej. Dlatego mierzymy go osobno, a nie „korygujemy”. Pokazujemy tylko, że na strach i na urazy trzeba odpowiedzieć różnymi działaniami.

Pytanie zapasowe, jeśli padnie „co dalej, potencjał”: uwzględnimy dojeżdżających (ponad 700 tys. osób w ciągu dnia, o których mówiło miasto), podłączymy prawdziwe notatki WCMC, a jako czujnik przyszłości: pomiar prędkości pojazdów światłowodem wzdłuż ul. Jana Pawła II, który mamy z wcześniejszego projektu uczelnianego (dziś tylko samochody, jeden dzień nagrań).

---

## 7. Bezpieczeństwo demo: co przygotować, co może być makietą, co musi działać

### Zasady
- **Jedna aplikacja, jedna karta przeglądarki, tryb offline-first.** Wszystkie odpowiedzi pokazywane w scenariuszu leżą w cache z porannego przebiegu na PCSS. Nic krytycznego nie zależy od sieci na sali.
- **Mówimy prawdę o cache:** „ta odpowiedź została policzona dziś rano na PCSS; zaraz zapytamy na żywo jeszcze raz”, ale tylko jeśli zostanie czas (opcja na pytania).
- **Wideo zapasowe:** pełne nagranie demo 1:1 z tym samym tempem (0:40–4:20), otwarte w drugiej karcie. Umówione hasło przełączenia, np. M mówi „pokażę to z nagrania”, K przełącza, M mówi dalej ten sam tekst. Przećwiczyć to przełączenie co najmniej raz.
- **Zrzuty ekranu** kluczowych 5 kadrów w slajdach na wypadek awarii projektora lub laptopa (drugi laptop z tym samym).
- **Próby:** minimum 3 pełne przebiegi ze stoperem, w tym jeden przed osobą spoza zespołu, która nie zna projektu. Docelowo 4:45, nie 5:00.

### Musi naprawdę działać (i można to pokazać na żądanie)
| Element | Dlaczego musi być prawdziwy |
|---|---|
| Odczyt pojedynczej notatki przez model z PCSS z przeczeniami | Sedno oceny „jakość analizy” (25 pkt) i wymóg WCMC. Na pytanie jurora wkleić nowe zdanie, np. „Pacjent trzeźwy, bez kasku, nie tracił przytomności”, i pokazać pola na żywo (kilka sekund). |
| Pytanie syntetycznych mieszkańców przez `basal-omni` (przynajmniej kilka kart osób na żywo) | Główna innowacja. Jeśli ktoś zapyta „czy to naprawdę działa”, kliknąć w nową osobę i pokazać świeżą odpowiedź modelu. |
| Liczby w pasach „szkoda” | Policzone z `odczyt_pelny.jsonl` i SEWIK, bez ręcznego wpisywania. |
| Etykiety „kompetencja miasta / prawo krajowe” | Lista z `pytania_urzedu.md` (statyczna, ale prawdziwa). |

### Może być pre-computed (prawdziwy wynik, pokazany z cache)
- Odpowiedź całego syntetycznego Poznania na pytanie o strach i na 3–4 działania z listy testu decyzji (przeliczone rano).
- Animacja „przesypania” (pozycje kropek liczone wcześniej).
- Dwa komunikaty z Bielika (do seniorów i do rodziców), sprawdzone ręcznie pod kątem każdej liczby.

### Może być uczciwą makietą (i trzeba to powiedzieć albo podpisać „wkrótce”)
- Dowolne pytanie mieszkańców wpisywane przez jury i liczone dla całego miasta na żywo (w demo jest tylko lista gotowych pytań).
- Kalibracja z badaniem jakości życia (pokazana jako pusty slot „tu wchodzą Państwa dane”).
- Warstwa dojeżdżających, czujnik światłowodowy, eksport raportu PDF dla komisji: tylko jako slajd „dalej” albo w odpowiedziach.

### Czego nie robić
- Nie pokazywać terminala, kodu ani architektury w głównym czasie (najwyżej jeden mały schemat „Bielik czyta → basal-omni decyduje → kod liczy” w rogu ekranu przy koszcie).
- Nie twierdzić, że syntetyczne liczby SOR opisują Poznań. Każdy wykres z SOR ma w stopce „dane syntetyczne WCMC”.
- Nie przekraczać 5:00, nawet jeśli demo ruszy wolniej. Wtedy wypada blok „narracja” (3:55–4:20), a jego treść przechodzi do pytań.

---

## Źródła (research o pitchach)
- https://blogs.reskilll.com/hackathon-demo-presentation-tips-pitch-3-minutes-win-2026/ (struktura czasu, demo ~50%, kopia wideo)
- https://angelhack.com/blog/10-tips-to-help-you-rock-your-next-hackathon-demo/
- https://medium.com/next-media-accelerator/pitch-your-hackathon-product-in-3-minutes-and-conquer-the-jury-9f86bfbdba6f
- https://blog.jetbrains.com/ai/2026/06/how-to-win-a-hackathon-notes-from-the-judging-table/
- https://www.route-fifty.com/emerging-tech/2022/03/mayors-judge-civic-tech-pitches-sxsw/363139/ (panel burmistrzów: bezpośrednia korzyść dla mieszkańców)
- https://www.bellevuecollege.edu/wp-content/uploads/sites/135/2026/01/ThinkCity2026_JudgingRubric.docx (storytelling jako osobne kryterium)
- Wzorce z `research/hackathony.md`: Hack Heroes 2018, MotoAI 2025, DrivenData „Unsupervised Wisdom”, Hack2React, Warsaw Open Data Hackathon 2026.
