# Burza 5: analityk danych. Co w danych każe radnym się pochylić

Soczewka: 25 ze 100 punktów to „wykorzystanie danych i jakość analizy”. Szukałem liczb, które (a) da się powiedzieć jednym zdaniem, (b) przeżywają prostą kontrolę i (c) pochodzą z danych **realnych**, czyli z policyjnego SEWIK. Dane SOR są syntetyczne, więc opisują generator, a nie Poznań. Używam ich tylko tam, gdzie zgadzają się z danymi policji albo gdzie pokazują coś, czego policja z definicji nie widzi.

Skrypty i surowe wyniki są w `skrypty/`:
- `a_szpital.py` → `a_szpital.out`: SOR, odtworzenie liczb z briefu i przekroje.
- `b_wyciag_sewik.py` → `sewik_xml_poznan.json`: nowy wyciąg z surowych XML SEWIK (POWIAT POZNAŃ, 56 871 zdarzeń, tyle samo co w `sewik_poznan.json`). Dodaje pola, których wcześniej nie było: czas zgłoszenia i przyjazdu, obywatelstwo, przyczyny (kto zawinił), charakter miejsca, rodzaj zdarzenia.
- `c_policja.py` → `c_policja.out`: roczne liczby, piesi, wina, prędkość, ulice, wiek, obywatelstwo, czas przyjazdu.
- `d_przestrzen.py` → `d_przestrzen.out`: infrastruktura rowerowa, Hop&Go, osiedla, hotspoty i ich stabilność.
- `e_kontrole.py` → `e_kontrole.out`: znaczenie kodu B1, warianty liczb 60+, pierwszy ciepły weekend, pogoda a policja, profil godzinowy policja kontra SOR.
- `f_cudzoziemcy_piesi.py` → `f_cudzoziemcy_piesi.out`: kompletność pól, cudzoziemcy, piesi, kompletność czasów przyjazdu.

Uruchamianie: `python3 -I <skrypt> <ścieżka>` (argumenty są w nagłówkach plików).

Kody SEWIK, które **wywnioskowałem z danych**, bez słownika (przed pokazaniem jury trzeba je potwierdzić w słowniku sewik-pl):
- Pojazdy: rower to IS101 do 2021 i IS201 od 2022. Hulajnoga elektryczna to IS240, a UTO to IS241; **oba kody istnieją dopiero od 2022**. Samochód osobowy to IS121 i IS221.
- Stan uczestnika (STUC): RL = lekko ranny, RC = ciężko ranny, ZM = zabity na miejscu, ZC = zmarł w ciągu 30 dni.
- Rola (SSRU): K = kierujący, I = pieszy, P = pasażer.
- Charakter miejsca (CHMZ): B1 to prawie na pewno przejazd dla rowerzystów (626 z 650 zdarzeń z tym kodem dotyczy roweru lub hulajnogi). „10” to prawdopodobnie chodnik lub pobocze (56% potrąceń pieszego przez rower lub hulajnogę).
- Wina: osoba z niepustym SPSZ (przyczyny kierującego) to sprawca. Przy przejazdach dominuje kod A2_2015, prawdopodobnie „nieustąpienie pierwszeństwa rowerzyście”.

---

## 1. Odtworzenie liczb z briefu

| Liczba z briefu | Mój wynik | Werdykt |
|---|---|---|
| 9 039 notatek = 8 100 przypadków | 9 039 / 8 100 | ✔ |
| rower 74%, napęd elektryczny 9% | 74,3% / 9,1% | ✔ |
| upadek 79,5%, potrącenie 9,5%, zderzenie 3,2%, nieustalony 7,7% | identycznie | ✔ |
| piesi potrąceni 2,9% (236) | 236 | ✔ |
| głowa 33,6%, hospitalizacja 3,5%, złamanie 16,5%, alkohol 0,9% | identycznie | ✔ |
| alkohol w nocy 2,5% | 2,5% przy nocy 22–6 (27/1 099); przy 20–6 tylko 1,9% | ✔, ale trzeba podawać definicję nocy |
| brak danych: kask 72%, alkohol 81%, przytomność 47% | 72,5 / 81,6 / 47,6% w notatkach; 71,9 / 80,9 / 46,8% w przypadkach | ✔ |
| kask a głowa 43,1% vs 44,7%; hospitalizacja 3,4% vs 6,0% | identycznie (n = 1 247 vs 1 030) | ✔ |
| hulajnoga <16: 37,5%, <13: 25%; rower <16: 24% | 37,6 / 25,0% przy wszystkich rolach; 37,9 / 24,9% przy samych kierujących; rower 23,9% | ✔ |
| prawo: <13 25% przed i 25% po; kask <16 z 14% na 15% | 24,9 → 24,8%; 13,9 → 15,6% | ✔, ale zobacz kontrolę niżej |
| rowerzyści 60+: hospitalizacja 6,4%, złamanie 20,5% | 6,4 / 20,5% przy **wszystkich rolach**; przy samych kierujących 5,9 / 20,3% | ✔ (różnica z definicji) |
| hulajnoga 60+ 1,7% | 1,7% przy wszystkich rolach, 1,4% przy kierujących | ✔ |
| SOR 1 350–1 760 przypadków rocznie | 1 346–1 764 (rok 2026 kończy się 12.10) | ✔ |
| **SEWIK: 2 641 zdarzeń, „ok. 420–470 rocznie”** | 2 641 ✔, ale 420–470 to tylko lata **2022–2024**. W 2018–2021 było 314–347 rocznie, bo **hulajnogi mają w SEWIK kod dopiero od 2022** | ✘ do poprawy |
| **„ok. 160 rannych kierujących rocznie”** | średnio **144 rocznie** (1 011 w 7 lat); rozpiętość 83 (2021) do 169 (2022, z hulajnogami). Rowerzystów 123–161 rocznie | ≈, lepiej mówić „140–160” |
| 85% z pojazdem silnikowym | 85,7%; maleje z 89% (2018) do 83% (2023–24) | ✔ |
| **„10 z 273 hulajnogistów <16”** | 262 kierujących hulajnogą, 245 ze znanym wiekiem, **13** poniżej 16 lat | ≈ (inna definicja) |
| trend hulajnóg 2018–2024 | **niemożliwy**: przed 2022 hulajnoga nie miała w SEWIK własnego kodu | ✘ nie mówić „od 2018” |

Kontrola przy ustawie: udział dzieci poniżej 13 lat wśród hulajnogistów w tym samym oknie (3 marca – 12 października) w kolejnych latach wynosił 25,4%, 33,8%, 24,3%, 21,2% i 24,8%. Naturalny rozrzut z roku na rok to około ±5 pp, więc 4 miesiące po ustawie **nie pozwalają nic stwierdzić, ani w jedną, ani w drugą stronę**. Nie mówić „ustawa nie działa”.

---

## 2. Kandydaci na znaleziska

Format: **liczba · n · zastrzeżenie · kontrola → werdykt**. „R” oznacza dane realne (SEWIK), „S” dane syntetyczne (SOR).

### 2.1 Strach a szkoda: kto naprawdę rani pieszych (R)
- **Liczba.** W Poznaniu w latach 2018–2024 rower albo hulajnoga (bez udziału auta) zranił **68 pieszych**, czyli około 10 rocznie. Zginęło **0** osób, ciężko rannych było 25. Pojazdy silnikowe zraniły w tym czasie **1 140 pieszych** (163 rocznie), z czego 476 ciężko i **46 śmiertelnie**. Stosunek wynosi **1 : 17**.
- **Seniorzy.** Pieszych w wieku 60+ rower lub hulajnoga zranił 24 razy, a pojazdy silnikowe **291 razy** (154 ciężko lub śmiertelnie). Stosunek wynosi **1 : 12**.
- **Hulajnoga osobno (2022–24).** 12 rannych pieszych w 3 lata, około 4 rocznie.
- **n.** 165 zdarzeń pieszy–rower/hulajnoga i 1 875 zdarzeń pieszy–pojazd silnikowy.
- **Zastrzeżenie.** Policja nie widzi drobnych potrąceń na chodniku. W syntetycznym SOR pieszych potrąconych przez rower lub hulajnogę jest około 49 rocznie, czyli mniej więcej 5 razy więcej niż w SEWIK. Nawet przy takim mnożniku to wciąż **mniej niż jedna trzecia** pieszych rannych przez auta, a i ta liczba z SEWIK jest zaniżona.
- **Kontrola.** Proporcja utrzymuje się w każdym roku: lekkie pojazdy raniły od 5 do 15 pieszych rocznie, silnikowe od 118 do 258.
- **Uwaga na trend.** Udział lekkich pojazdów rośnie: w latach 2018–20 raniły 27 pieszych, a w 2022–24 już 32. W tym samym czasie liczba pieszych rannych przez auta spadła z 642 do 378, czyli o 41%. Dlatego udział rośnie z 4% do 8%. To jest legitymizacja odczuć seniorów („coraz większa część problemu”), ale przy rzędzie wielkości 1 : 17.
- **Gdzie i kto zawinił.** W 56% przypadków kod miejsca to „10” (prawdopodobnie chodnik). Policja uznała winę rowerzysty lub hulajnogisty w 121 ze 165 zdarzeń (73%).
- **Hipoteza, która NIE przeżywa kontroli.** Wśród pieszych rannych przez rower lub hulajnogę 35% ma 60+ lat, a wśród rannych przez auta 26% (z ≈ 1,8, n = 68). To za mało, żeby powiedzieć, że „biją głównie seniorów”. Mediana wieku wynosi 40 lat, a 29% rannych to dzieci poniżej 16 lat.
- **→ Werdykt: PRZEŻYWA. Najmocniejsza liczba w pakiecie,** bo bezpośrednio odpowiada na cytat urzędu o „gorącym odbiorze”.

### 2.2 Cudzoziemcy na rowerach: z 5% do 23% (R)
- **Liczba.** Udział kierujących rowerem z obywatelstwem innym niż polskie wśród uczestników zdarzeń rowerowych w SEWIK rośnie tak:

  | Rok | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 |
  |---|---|---|---|---|---|---|---|
  | Udział | 4,8% | 5,9% | 4,6% | 5,2% | 11,9% | 18,3% | **22,7%** |
  | n | 17 | 19 | 15 | 16 | 41 | 67 | 84 |

  W 2024 roku 53 z tych 84 osób to obywatele Ukrainy (kod UK), kolejni to Białoruś, Gruzja i Nigeria.
- **Porównanie z kierowcami aut.** Udział cudzoziemców wśród kierowców skoczył w 2022 roku do około 12% i **od tego czasu stoi** (12,4%, 13,0%, 12,2%). U rowerzystów rośnie dalej: 12%, 18%, 23%. Sam napływ ludności z 2022 roku tego więc nie tłumaczy.
- **Profil (2022–24, 192 cudzoziemców i 889 Polaków).**

  | Cecha | Cudzoziemcy | Polacy |
  |---|---|---|
  | mediana wieku | 26 | 36 |
  | mężczyźni | 85% | 71% |
  | zdarzenia o godz. 17–22 | 37% | 26% |
  | poranny szczyt 7–9 | 6% | 15% |
  | weekend | 21% | 16% |

  Najczęstsze ulice to Grunwaldzka i Głogowska. Taki wzór pasuje do **kurierów dostarczających jedzenie**, ale to hipoteza, bo SEWIK nie ma pola zawodu.
- **Wina.** Młodzi mężczyźni (18–35 lat) w zderzeniu z autem zostali uznani za sprawców w **54%** przypadków, gdy byli cudzoziemcami (52 z 97), i w **21%**, gdy byli Polakami (41 z 198).
- **Zastrzeżenie.** Ocena winy należy do policji i może zawierać stronniczość, np. barierę językową przy spisywaniu. Kompletność pola obywatelstwa jest stała (braki 1–7% rocznie), więc wzrost nie jest artefaktem pustych pól.
- **Kontrola.** Wzrost jest monotoniczny w trzech kolejnych latach, a różnica 23% wobec 5% przy n = 370 i 1 308 jest bardzo daleko od szumu.
- **→ Werdykt: PRZEŻYWA i jest nowe.** Nikt w zespole ani urzędzie o tym nie mówił. Uwaga na ton: mówić o **grupie do edukacji i współpracy z platformami dostaw** (szkolenia, materiały po ukraińsku), a nie o „winnych obcokrajowcach”.

### 2.3 Dwa obrazy: policja widzi dojazdy do pracy, SOR widzi wieczory, weekendy i dzieci
Porównanie odnosi realne dane policji do syntetycznych danych SOR.

| Cecha | Policja (rower i hulajnoga, n = 2 641) | SOR (n = 8 100) |
|---|---|---|
| szczyty godzinowe | 7–8 (13,5%) i 14–17 (36,7%) | 16–21 (42,8%) |
| udział godzin 22–01 | 2,5% | 10,3% |
| dzień roboczy wobec weekendu (dni ≥ 15°C) | 2,03 wobec 1,08 zdarzenia dziennie | 6,00 wobec 6,55 przypadku dziennie |
| udział pojazdu silnikowego | 85,7% | potrącenie lub zderzenie 12,8% |
| dzieci poniżej 16 lat wśród kierujących | rower 5,5%, hulajnoga 5,3% | rower 24%, hulajnoga 38% |

- **Stosunek SOR do policji a temperatura.** Wynosi **2,0 w mróz i 4,5 przy upale** (2022–24, dni według maksymalnej temperatury). Ciepłe dni dokładają głównie upadki, których policja nie rejestruje.
- **Zastrzeżenie.** Rozkłady SOR pochodzą z generatora, choć WCMC zapewnia, że są realistyczne. Kierunek zgadza się z literaturą, w której dzieci i upadki dominują na SOR-ach. Pacjenci SOR nie muszą też być z Poznania.
- **Kontrola.** Profil policyjny jest stabilny w każdym roku. Profil SOR jest płaski w dniach tygodnia (13–15% na dzień), co może być artefaktem generatora.
- **→ Werdykt: PRZEŻYWA jako kontrast,** jeśli uczciwie powiemy, że jedna strona jest syntetyczna. W tej postaci to coś więcej niż „SOR widzi 10 razy więcej”: **inne godziny, inne dni, inni ludzie, inny mechanizm**.

### 2.4 Senior jest zagrożony na rowerze, nie na chodniku (R + S)
- **Policja (R).** Wśród rannych kierujących rowerem lub hulajnogą odsetek ciężko rannych i zabitych rośnie z wiekiem:

  | Wiek | 19–29 | 30–44 | 45–59 | **60+** |
  |---|---|---|---|---|
  | ciężko ranni lub zabici | 27% | 37% | 38% | **45,5%** |
  | n (ranni) | 285 | 371 | 162 | 112 |

  Przy 60+ to 51 ciężko rannych lub zabitych na 112 rannych. Test wobec reszty: 45,5% wobec 33,4%, z ≈ 2,5.
- **SOR (S).** Hospitalizacja w grupie 60+ wynosi 5,8%, a w grupach 13–59 od 2,4% do 3,5%. Złamania: 20,2% wobec 13,7–17,5%.
- **Porównanie.** Seniorów rannych jako rowerzyści jest w SEWIK **112**, a seniorów-pieszych rannych przez rower lub hulajnogę **24**, czyli 4,7 razy mniej.
- **Zastrzeżenie.** „Ciężko ranny” w SEWIK to kwalifikacja policyjna, a seniorzy częściej mają złamania przy tym samym zdarzeniu.
- **Kontrola.** Dwa niezależne źródła wskazują ten sam kierunek.
- **→ Werdykt: PRZEŻYWA.** Dobrze łączy się z 2.1: lęk dotyczy chodnika, a realne ryzyko dla seniora to siodełko i przejście przez jezdnię.

### 2.5 Te same miejsca rok po roku (R)
- **Siatka 150 m.** 20 najgorszych komórek z lat 2018–21 skupiało 14,3% zdarzeń rowerowych i hulajnogowych (181 z 1 265). W latach 2022–24 te same komórki miały **11,6%** (155 z 1 333). Komórka z tej dwudziestki miała w latach 2022–24 średnio **7,75 zdarzenia**, a dowolna komórka, w której w latach 2018–21 coś się stało, tylko 1,45. Hotspot jest więc **5 razy bardziej przewidywalny niż przypadek**.
- **Trwałe skrzyżowania (2018–21 → 2022–24).**

  | Skrzyżowanie | 2018–21 | 2022–24 |
  |---|---|---|
  | Krakowska / Półwiejska | 25 | 17 |
  | Grunwaldzka / Bukowska | 23 | 21 |
  | Dolna Wilda / Hetmańska | 19 | 22 |
  | Roosevelta / Zwierzyniecka (rośnie) | 7 | **21** |
  | Bukowska / Bułgarska | 6 | 12 |

- **Ulice (2018–24).** Grunwaldzka 183 zdarzenia (7% wszystkich), Bukowska 113, Dolna Wilda 83, Dąbrowskiego 75. Top 10 ulic to 28% zdarzeń.
- **Osiedla.** Liczba zdarzeń w osiedlach w obu okresach jest skorelowana: rho Spearmana = 0,88. Na 10 tys. mieszkańców najwięcej jest w centrum (Stary Grunwald, Ławica, Wilda, Św. Łazarz, Stare Miasto). Miara na mieszkańca jest jednak myląca, bo w dzień w mieście jest ponad 700 tys. osób.
- **Zastrzeżenie.** Nie ma danych o ekspozycji (liczniki rowerów), więc Grunwaldzka może być po prostu najbardziej ruchliwa.
- **→ Werdykt: PRZEŻYWA.** Jest gotowa „mapa miejsc”, którą urząd może sprawdzić na własnym ruchu rowerowym.

### 2.6 Kierowca winny w 64% zderzeń z rowerem; co czwarte na przejeździe dla rowerów (R)
- **Wina.** W 2 066 zderzeniach rower–auto policja wskazała jako sprawcę kierowcę auta w **64,2%**, a rowerzystę w 31,8%. W kolejnych latach udział winy kierowcy wynosił od 62,2% do 68,5%.
- **Hulajnoga** (198 zdarzeń z autem): kierowca winny w 53,5%, hulajnogista w 42,4%.
- **Miejsce.** **26,4%** zderzeń roweru lub hulajnogi z autem dzieje się na przejeździe dla rowerzystów (kod B1, wywnioskowany). W kolejnych latach od 23% do 30%. Typowa przyczyna po stronie kierowcy to A2_2015 lub 02, prawdopodobnie nieustąpienie pierwszeństwa.
- **Zastrzeżenie.** Kody trzeba potwierdzić w słowniku.
- **→ Werdykt: PRZEŻYWA.** To dobry kontrargument wobec narracji „rowerzyści i hulajnogiści są winni”.

### 2.7 Czas przyjazdu policji (R): urząd pytał o „czas reakcji”
Przy zdarzeniach z rannymi:

| Okres | mediana przyjazdu | P90 | powyżej 30 min |
|---|---|---|---|
| 2019–20 | 15 min | 30 min | 6–10% |
| 2021–24 | 20–22 min | 59–70 min | 30–35% |

- **Rower i hulajnoga z rannymi.** Mediana 18 min, 25% przypadków powyżej 30 min.
- **Pieszy potrącony przez rower lub hulajnogę.** Powyżej 30 min w 34% przypadków (n = 149), przy pieszym potrąconym przez auto w 21%.
- **Zastrzeżenie.** Skok w 2021 roku jest schodkowy, co wygląda na zmianę procedury albo sposobu zapisu albo na COVID, a nie na stopniowe pogorszenie. Dla 2018 roku tylko 28% zdarzeń ma czasy. To czas przyjazdu **policji**, nie karetki.
- **→ Werdykt: CIEKAWE, ale ryzykowne.** Na slajd tylko z gwiazdką. Lepiej jako pytanie do urzędu („czy zmieniła się procedura w 2021?”) niż jako teza.

### 2.8 Pozostałe sprawdzone i ODRZUCONE albo słabe

| Hipoteza | Wynik | Werdykt |
|---|---|---|
| Szkolne dojazdy dzieci 7–8 (S) | dzieci poniżej 16 lat w dni robocze o 7–8: 4,4%, dorośli 5,8% | brak sygnału, odrzucam |
| Dzieci wieczorem (S) | 0–15 lat o 18–21: około 35%, dorośli 23–26% | jest, ale syntetyczne i bez potwierdzenia w SEWIK (n = 143 dzieci); tylko jako tło |
| Piątkowa lub sobotnia noc (S) | noc 22–4 po każdym dniu tygodnia: 11,8–15,3%, bez wzoru | odrzucam |
| Wakacje (S) | dzieci poniżej 16 lat w okresie 24.06–31.08: 33,6% ich przypadków, dorośli 29,7% | słabe; sezon tłumaczy więcej niż szkoła |
| Pierwszy ciepły weekend wiosny (S i R) | w 5 latach SOR i 3 latach SEWIK pierwszy weekend z maksimum ≥ 18°C **nie** ma nadwyżki wobec weekendów o podobnej temperaturze (zwykle jest nawet niżej) | odrzucam |
| Ciężkość w nocy (R) | ciężko ranni i zabici nocą 22,6% (12 z 53), w dzień 35,4% | za małe n, odrzucam |
| Ciężkość według godziny (S) | 18–23% bez wzoru | odrzucam |
| Powtórne wizyty (S) | 11,6% przypadków ma notatkę kontrolną po 2–24 dniach; profil jak całość | artefakt generatora, odrzucam |
| Narodowość w SOR (S) | „nieustalona” u 33% przypadków, w tym 38,7% to dzieci; Ukraińcy płasko 55–80 rocznie | artefakt generatora (dzieciom nie wpisuje się narodowości); **niezgodne** z rosnącym trendem w SEWIK |
| Napęd elektryczny rośnie (S) | 6,9% (2023) → 12,7% (2026) | możliwe, ale to raczej trend dokumentowania w syntetycznych danych; tylko wzmianka |
| Bliskość infrastruktury rowerowej (R) | ≤ 20 m od infrastruktury: zderzenia rower–auto 19,7%, zdarzenia samych aut 16,8% | brak różnicy |
| Odległość od przejazdów rowerowych (R) | nawet zdarzenia z kodem B1 mają medianę **157 m** do najbliższego przejazdu z GeoPoz | **dokładność GPS SEWIK (rzędu 100 m) nie pozwala na analizę z dokładnością do 20 m**; wnioski o „bliskości infrastruktury” są niemożliwe |
| Hop&Go (R) | ≤ 100 m od punktu: hulajnogi 17,8%, rowery 17,6%, wszystkie zdarzenia 12,7% | brak efektu specyficznego dla hulajnóg (to po prostu centrum); odrzucam |
| Tempo 30 (R) | brak warstwy Tempo 30 na dysku; jako zastępstwo limit 30 km/h: 9,5% zdarzeń rowerowych wobec 7,2% wszystkich; limit 50 km/h: 80,4% wobec 71,3% | bez danych o ekspozycji nic nie wynika; odrzucam |
| Trend rowerów 2018–24 (R) | zdarzenia 347 → 382; ranni rowerzyści 154 → 123 | płasko; „lepiej/gorzej” nie da się powiedzieć |
| Deszcz (R) | w dni ≥ 15°C: przy opadzie ≥ 2 mm 1,38 zdarzenia dziennie, na sucho 1,84 | zgodne z SOR, ale to oczywistość |

---

## 3. Pięć znalezisk na slajd (ranking)

**1. „Przez siedem lat rowery i hulajnogi zraniły w Poznaniu 68 pieszych i nikogo nie zabiły; samochody w tym samym czasie zraniły 1 140 pieszych i zabiły 46.”**
- n: 165 i 1 875 zdarzeń, SEWIK 2018–2024 (dane realne).
- Zastrzeżenie: policja nie widzi drobnych potrąceń na chodniku, ale nawet pięciokrotny mnożnik z danych SOR daje mniej niż 1/3 skali samochodów.
- Wykres: dwa słupki „ranni piesi rocznie” według sprawcy (rower i hulajnoga ≈ 10, auta ≈ 163), obok mały wykres liniowy udziału lekkich pojazdów (4% → 8%). Uczciwie: rośnie, ale z bardzo niskiego poziomu.

**2. „Co czwarty rowerzysta w policyjnych statystykach wypadków w 2024 roku to cudzoziemiec, a jeszcze w 2021 był to co dwudziesty; to młodzi mężczyźni jeżdżący wieczorami, czyli najpewniej kurierzy.”**
- n: 84 z 370 (2024) wobec 16 z 305 (2021). Kierowcy aut w tym czasie stoją na około 12%.
- Zastrzeżenie: brak pola zawodu („kurier” to hipoteza), a ocena winy (54% wobec 21%) może zawierać stronniczość.
- Wykres: dwie linie 2018–2024: udział cudzoziemców wśród rowerzystów (5 → 23%) i wśród kierowców aut (4 → 12%, płasko od 2022).

**3. „Policja widzi wypadki rowerzystów w drodze do pracy, w dni robocze, z udziałem auta; szpital widzi wieczory, weekendy, samotne upadki i dzieci, których w policyjnych danych prawie nie ma.”**
- n: 2 641 zdarzeń SEWIK, 8 100 przypadków SOR.
- Zastrzeżenie: dane SOR są syntetyczne, więc to kontrast „jak wygląda to w danych, które dostaliśmy”.
- Wykres: dwa nałożone profile godzinowe (policja szczyty 7–8 i 16; SOR szczyt 16–21, z długim wieczornym ogonem), pod nimi pasek udziału dzieci poniżej 16 lat (policja 5%, SOR 24–38%).

**4. „Senior na rowerze to najbardziej narażony uczestnik ruchu z tych grup: prawie połowa rannych rowerzystów po 60. roku życia to ciężko ranni lub zabici, a seniorów potrąconych przez rower lub hulajnogę jest pięć razy mniej niż seniorów rannych na rowerze.”**
- n: 51 ze 112 rannych kierujących 60+, wobec 27% w wieku 19–29 lat; 112 wobec 24.
- Zastrzeżenie: „ciężko ranny” to kwalifikacja policyjna. Kierunek potwierdza SOR: hospitalizacja 5,8% wobec 2,4–3,5%.
- Wykres: słupki „odsetek ciężko rannych lub zabitych wśród rannych rowerzystów” według grupy wieku, rosnące od 27% do 45%.

**5. „Wypadki rowerowe wracają w te same miejsca: dwadzieścia stumetrowych punktów, m.in. Grunwaldzka/Bukowska, Dolna Wilda/Hetmańska i Krakowska/Półwiejska, odpowiada za co ósme zdarzenie rok po roku, a w 64% zderzeń z autem winę ponosi kierowca, często na przejeździe dla rowerów.”**
- n: 181 zdarzeń (2018–21) i 155 (2022–24) w tych samych komórkach; 2 066 zderzeń rower–auto.
- Zastrzeżenie: bez liczników ruchu nie wiemy, czy te miejsca są groźne, czy tylko ruchliwe. Dokładność GPS SEWIK to około 100 m.
- Wykres: mapa z 20 punktami, gdzie rozmiar to liczba zdarzeń 2018–21, a kolor to 2022–24. Przy Roosevelta/Zwierzyniecka wzrost z 7 do 21 jako „nowy” punkt.

**Odłożone na później:** czas przyjazdu policji (mediana 15 → 21 min od 2021, ponad 30 min w 30–35% przypadków), ale tylko jako pytanie do urzędu, bo skok jest schodkowy i wygląda na zmianę zapisu.

### Co to oznacza dla koncepcji „Ask Poznań: lęk a szkoda”
Znaleziska 1, 2 i 4 to gotowy szkielet narracji „lęk a szkoda”:
- seniorzy boją się hulajnogi na chodniku (1 : 17 wobec aut);
- realnie ryzykują na rowerze (45% ciężkich obrażeń);
- najszybciej rosnąca grupa poszkodowanych rowerzystów to cudzoziemcy, o których nikt nie mówi.

Wszystkie trzy opierają się na **realnych** danych policji z pól, których nie było w poprzednim wyciągu (obywatelstwo, przyczyny), więc to jest „świeżość”, o którą prosił urząd. Dane syntetyczne SOR służą jako drugi obraz (znalezisko 3) i jako potwierdzenie (znalezisko 4), a nie jako podstawa tez.
