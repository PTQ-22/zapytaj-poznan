# 3. Red team: jak przegrywamy i co z tego zostaje

Stan: 19.12.2026 wieczorem. Rola: szukam, jak zespół przegrywa. Nie wołałem żadnego modelu PCSS. Do wyszukiwarki szły tylko ogólne zapytania, bez danych zespołu ani projektu.

**Oznaczenia źródeł**
- **[V]**: liczbę odczytałem na stronie źródłowej (przez narzędzie pobierające stronę).
- **[S]**: widziałem ją tylko w streszczeniu wyszukiwarki.
- **[X]**: nie udało się zweryfikować.
- **[D]**: policzyłem sam z plików zespołu (SEWIK). Kody pojazdów są wywnioskowane, a nie sprawdzone w słowniku.

---

## 0. Najważniejsze w 10 zdaniach

1. **Największe ryzyko nie dotyczy pomysłu, tylko regulaminu.** §3 ust. 4 regulaminu mówi: „Uczestnicy mogą wykorzystywać w ramach hackathonu **jedynie** lokalne modele AI lub narzędzia udostępnione w środowisku PCSS”. §4 ust. 2 „bezwzględnie zabrania” wysyłania Danych Udostępnionych (także „fragmentów, rekordów, próbek, promptów lub wyników”) do komercyjnych API, jeśli nie oznaczono ich wyraźnie jako publiczne. Wzorcowe odczyty notatek, na których uczono klasyfikator, zrobił **Claude Haiku** (`pelny_odczyt.py`: „klasyfikator uczony na 1500 odczytach Haiku”). Silnik z Krakowa używa Jev (TypeSafe) i gpt-5.4. Jeśli ktoś z PCSS albo WCMC zapyta „jakim modelem czytaliście notatki?”, a odpowiedź padnie zgodnie z prawdą, grozi to wykluczeniem (§8 ust. 2), a nie tylko utratą punktów. Regulamin: `/Users/ptq-22/Downloads/hack-put-pcss/Regulamin_Hackathon_PIAST_AI.pdf - Chmura Pracownicza PP.pdf` [V].
2. **„Ask Poznań: fear vs harm” w obecnej formie przegrywa u statystyka.** Mapa „strachu” z populacji syntetycznej to w praktyce mapa udziału seniorów w dzielnicy. W `CONTEXT.md` AskTheLemurs stoi to czarno na białym: różnice między dzielnicami wynikają tylko ze składu mieszkańców. Przy tym jedyna walidacja dotyczyła innego modelu (Jev, nie `basal-omni`), innego miasta, innego tematu (SCT) i czterech faktów, z których jeden się nie zgadzał.
3. **„Harm” z danych SOR nie może być porównywany z policją w liczbach bezwzględnych.** Dane są syntetyczne. WCMC mówiło o „90 tysiącach rekordów” i rozkładach „jak prawdziwe”, a nie o wolumenie Poznania, więc „1 350–1 760 przypadków rocznie vs 160 w policji” to porównanie generatora z rzeczywistością.
4. **Jest prawdziwa kotwica dla „strachu i poparcia”: IBRiS dla PAP, 22–26.10.2026, N = 1000, CATI** [V]. Za obniżeniem dopuszczalnej prędkości hulajnóg w miastach jest 78,2% (70+: 99%, 60–69: 86%, 18–29: 54%). Za strefami zakazu jest 76,5%. Za całkowitym zakazem w dużych miastach jest 43,2%, a 48,5% przeciw (18–29: 30% za, 60–69: 68%, 70+: 62%). https://biznes.interia.pl/gospodarka/news-hulajnogi-elektryczne-pod-lupa-polacy-wskazali-co-nalezy-zmi,nId,23565673
5. **Do tego prawdziwa liczba „krzywdy” pieszych z SEWIK w Poznaniu, 2018–2024** [D]. Policja zarejestrowała 1 208 rannych lub zabitych pieszych. W zdarzeniach z pojazdem silnikowym było ich ok. 1 132, w tym 44 zgony. Rower bez innych pojazdów: 56. Hulajnoga bez innych pojazdów (kod IS240, tylko 2022–2024): **12, z czego 6 w wieku 60+ i 5 ciężko rannych.** Zatem obawy seniorów nie są wyssane z palca, ale skala jest ok. 1:100 wobec aut. To jedyna liczba „harm”, której jury nie podważy jako syntetycznej.
6. **Obroniony rdzeń pitchu:** pomiar zamiast symulacji. Brzmi on tak: „Strach jest realny i zmierzony (IBRiS, Rankomat), szkoda dla pieszych jest mała i zmierzona (SEWIK), ale nikt nie mierzy szkody, której policja nie widzi (SOR). Pokazujemy, jak SOR mógłby to mierzyć (WCMC + standard zapisu), a model decyzyjny PCSS przenosi prawdziwy sondaż na dzielnice Poznania i testuje konkretne poznańskie warianty.”
7. **Najlepsza walidacja do 14:00 bez nowego oprogramowania:** zadać populacji syntetycznej **dosłownie te trzy pytania IBRiS** i pokazać na slajdzie słupki model vs IBRiS według wieku, z kryterium zaliczenia ustalonym przed uruchomieniem. Obok tani wzorzec: sam podział wiekowy IBRiS przeniesiony na strukturę wieku Poznania. Jeśli model nie jest lepszy od tego wzorca, mówimy to wprost.
8. **Nie twierdzić:** że prawo z 2026 r. „nie działa”, że kask „nie chroni głowy”, że 37,5% poszkodowanych to dzieci w Poznaniu, że SOR widzi „10× więcej” niż policja, ani że „mieszkańcy uważają X” bez kotwicy.
9. **Populacja syntetyczna:** zostawić **jako jedną z części**, zakotwiczoną w IBRiS, z wyraźnym podpisem „szacunek, nie sondaż”. Nie jako centrum, bo wtedy całą prezentację ocenia się przez jej najsłabsze ogniwo.
10. Regulamin dopuszcza prezentację do 10 minut (§3 ust. 2), a wcześniejsze narzędzia trzeba **wyraźnie wskazać w prezentacji** (§3 ust. 1) [V]. AskTheLemurs musi więc mieć slajd lub zdanie „to nasz silnik z HackYeah, tu zrobione dziś: …”.

---

## 1. Juror (a): statystyk miejski, prowadzi prawdziwe badania mieszkańców

### Wobec „Ask Poznań: fear vs harm”

| # | Zarzut (jego słowami) | Fatalny? | Czy da się odpowiedzieć |
|---|---|---|---|
| a1 | „Nie zapytaliście żadnego mieszkańca Poznania. To jest model, który zgaduje opinię z wieku i płci.” | **Fatalny, jeśli populacja jest pokazana jako „głos mieszkańców”.** | Tak, ale tylko przez kotwicę: „To przeniesienie prawdziwego sondażu IBRiS (N = 1000) na strukturę Poznania. Model dodaje tylko to, czego sondaż nie pytał.” |
| a2 | „Wasza mapa dzielnic to mapa udziału seniorów.” | Fatalny, jeśli sam to zauważy pierwszy. | Powiedzieć to pierwszemu. W `CONTEXT.md` dzielnica nie jest cechą archetypu, a różnice dzielnic „wynikają tylko ze składu mieszkańców”; w Krakowie dzielnice różniły się o 2–6 pkt. Pokazać to jako cechę metody („gdzie mieszka najwięcej osób, które się boją”), a nie jako odkrycie. |
| a3 | „Literatura mówi, że silicon samples wprowadzają w błąd w podgrupach.” | Poważny. | Bisbee i in., *Political Analysis* 2024: na poziomie ogólnym próbki syntetyczne przypominają ludzkie, ale regresje na cechach demograficznych często prowadzą do **innych wniosków** niż dane ludzkie, a wyniki są słabo powtarzalne (https://www.cambridge.org/core/product/B92267DC26195C7F36E63EA04A47D2FE) [S]. Wang, Morgenstern, Dickerson: LLM „spłaszczają” i źle oddają grupy tożsamościowe, test na 3 200 osobach w 16 grupach (https://arxiv.org/abs/2402.01908v1) [S]; wersji z Nature Machine Intelligence nie potwierdziłem [X]. Nasz model ma ten sam problem: w `CONTEXT.md` „Jev ściska skrajności”, a różnice między grupami wychodzą „prawdopodobnie za płaskie”. |
| a4 | „Logistyczna regresja na wieku zrobiłaby to samo, taniej.” | Poważny, a juror (c) też to podniesie. | Panda, arXiv 2612.12946 (8.12.2026): ponowna analiza danych Argyle i in. „Out of One, Many” pokazuje, że wielomianowa regresja logistyczna przechodzi ich test zgodności wzorców ok. 3,3× lepiej niż GPT-3 (średnia różnica V Craméra 0,017 vs 0,055), a GPT-3 był wart ok. 85 prawdziwych respondentów (https://arxiv.org/abs/2612.12946) [V, preprint bez recenzji]. U nas to samo: `CONTEXT.md` pokazuje, że dwóch członków tego samego archetypu ma korelację 0,93, „Jev odpowiada prawie wyłącznie z tych cech”. **Odpowiedź:** pokazać tę regresję jako wzorzec i powiedzieć, kiedy model decyzyjny jest potrzebny (pytania, których żaden sondaż nie zadał: poznańskie warianty, np. „zakaz nocny tylko dla wypożyczanych w strefie Starego Rynku”). |
| a5 | „Strach to nie poparcie zakazu.” | Średni. | Persony były pytane o **poparcie** (nocny zakaz i limit prędkości), a nie o lęk. Trzeba to rozdzielić: „lęk” zakotwiczyć w Rankomat (30% mieszkańców miast czuje się zagrożonych przez hulajnogi, wobec 19% przez samochody i 14% przez rowerzystów), a „poparcie” w IBRiS. |
| a6 | „Wasza walidacja 59% vs 61% to jeden sondaż w innym mieście.” | Średni. | W `CONTEXT.md` jest uczciwszy obraz. Wyniki SCT wahają się od 54 do 66% zależnie od wariantu (średnie P 57%, 66% z P > 0,5, tryb decyzji 54–55%, z głosem 58,7%). Fakt „kierowcy częściej za niż przeciw” **nie zgadzał się** (42/50) w jednym wariancie. Walidacja na Budżecie Obywatelskim **wyszła negatywnie** (Spearman 0,16, 6/30 zwycięzców przy losowych ok. 8). Backtest frekwencji był gorszy od naiwnej pojemności. Mówić „zgodne co do poziomu i kierunku w jednym sondażu, nieudane w BO”, a nie „zwalidowane”. |
| a7 | „Dojeżdżający: w dzień jest 700 tys. osób, a wasza populacja to mieszkańcy.” | Średni (miasto samo o tym mówiło). | Odpowiedź: populacja to rezydenci NSP. Dojeżdżający nie mają opinii w modelu, ale są w SEWIK (wiek, miejsce). Przyznać ograniczenie. |
| a8 | „Ankietę jakości życia robimy sami (I kwartał 2025).” | Szansa, nie zarzut. | Wydział zlecił badanie ankietowe do indeksu jakości życia w I kw. 2025 r. (Załącznik nr 1 do raportu o stanie miasta, https://badam.poznan.pl/wp-content/uploads/2026/05/Zalacznik-nr-1-_Raport-z-monitoringu-Strategii-Rozwoju-Miasta-Poznania-2020-za-2025-rok.pdf, [S]; PDF > 10 MB, nie otworzyłem treści [X]). Proponujemy, by w następnej edycji dodali 2–3 pytania (lęk, poparcie, ulica), które posłużą do kalibracji modelu. To mocna „możliwość rozwoju” (10 pkt). |

### Wobec innych koncepcji (krótko)
- **„SOR jako czujnik miasta”:** brak jakiejkolwiek lokalizacji w notatkach, więc mapa „czujnika” byłaby zmyślona. Fatalne, jeśli pokażemy punkty na mapie z danych SOR.
- **„Czego nie widzi policja”:** statystyk to kupi, bo literatura to potwierdza (San Francisco: tylko 34% szpitalnych rekordów rowerzystów połączonych z raportem policji; Toronto: większość przyjęć bez udziału pojazdu silnikowego; prior_art.md [S]). Słabość: proporcje SOR są syntetyczne.
- **„Poligon decyzji”:** pyta, skąd efekty. Jeśli z literatury (Helsinki OR 0,5; Tampere: brak efektu), to jest uczciwe; jeśli z modelu, to nie.

## 2. Juror (b): klinicysta i analityk danych z WCMC

| # | Zarzut | Fatalny? | Odpowiedź |
|---|---|---|---|
| b1 | „Jakim modelem czytaliście notatki?” | **Fatalny** przy szczerej odpowiedzi „Haiku” (regulamin §3 ust. 4, §4 ust. 2). | Przed 14:00 przeczytać ponownie próbkę wzorcową (np. 300–500 notatek) Bielikiem lub `basal-omni` na PCSS, porównać zgodność z obecnymi etykietami pole po polu i **w prezentacji pokazać tylko ścieżkę PCSS**. To zarazem porównanie modeli, o które prosiło PCSS. Wcześniej zapytać organizatora, czy dane syntetyczne są „Danymi Udostępnionymi” w rozumieniu §4 ust. 1. Nie są wyraźnie oznaczone jako publiczne, więc domyślnie **są**. |
| b2 | „To dane syntetyczne. Wasze 37,5% dzieci na hulajnogach to cecha generatora.” | Fatalny, jeśli podane jako fakt o Poznaniu. | Mówić „w danych WCMC (syntetycznych, o rozkładach jak w realnych)”. WCMC samo powiedziało, że rozkłady są „jak prawdziwe” (transkrypcja 00:36:25), więc **proporcje** można pokazywać z tym zastrzeżeniem, a **liczby bezwzględne** nie. |
| b3 | „Kask nie zmienia urazów głowy? To przeczy całej literaturze.” | Fatalny, jeśli padnie jako wniosek. | Cochrane: kask rowerowy wiąże się z 63–88% niższym ryzykiem urazów głowy i mózgu (case-control, https://www.cochrane.org/CD001855; prior_art.md [V]). U nas brak zapisu o kasku w 72% notatek plus generator. Właściwy wniosek: „dokumentacja nie pozwala ocenić kasku”, a to argument za standardem zapisu. |
| b4 | „Prawo z marca i czerwca 2026 nie działa, bo udział dzieci < 13 się nie zmienił?” | Fatalny. | 4 miesiące danych, a generator najpewniej nie modeluje zmiany prawa. Nie twierdzić niczego o skuteczności ustawy. |
| b5 | „Porównanie 1 350–1 760 przypadków SOR rocznie z 160 rannymi u policji jest bez sensu: nie wiecie, jaki obszar i jaką próbkę wydaliśmy.” | Poważny. | WCMC mówiło o 90 tys. rekordów, z których powstały dane syntetyczne. Nie wiemy, czy 8 100 przypadków to wolumen jednego szpitala, całego Poznania czy województwa. **Porównywać tylko proporcje** (upadki solo vs zderzenia z autem; dzieci vs dorośli), z literaturą jako dowodem, że kierunek jest prawdziwy. **Zapytać WCMC rano**, czy wolumen i rozkład wieku są skalibrowane do realnego SOR. Jedna odpowiedź mentora warta jest więcej niż slajd. |
| b6 | „Piesi potrąceni: 2,9%, ale wiele notatek tego nie rozróżnia.” | Średni. | Pokazać tę liczbę jako „co najmniej”, z przedziałem (236 plus kilkadziesiąt niepewnych). |
| b7 | „Alkohol 0,9%? Brak wpisu nie znaczy ‘trzeźwy’.” | Średni. | Helsinki traktowało brak zapisu jako „nietrzeźwy = nie” i krytykowano to (prior_art.md). Pokazać brak dokumentacji (81%) jako wynik, a nie 0,9% jako częstość. |
| b8 | „Pogoda prawie nie przebija średniej miesięcznej, to nie jest prognoza.” | Średni. | Nie sprzedawać prognozy. Najwyżej jedno zdanie: „sezonowość tłumaczy prawie wszystko, pogoda dodaje niewiele”. |

**Co klinicystę kupi:** szacunek dla danych. Negacje (regex dał „alkohol 34%”), braki dokumentacji, propozycja minimalnego zestawu pól dla SOR (pojazd, napęd, rola, pieszy potrącony przez kogo, kask, alkohol, miejsce na poziomie ulicy lub osiedla). To jest „Cardiff Model” dla jednośladów, z publikowanym efektem w przemocy (IRR 0,58, prior_art.md [S]).

## 3. Juror (c): inżynier PCSS (model, koszt tokenów, czy model decyzyjny coś robi)

| # | Zarzut | Fatalny? | Odpowiedź |
|---|---|---|---|
| c1 | „Gdzie jest Bielik i porównanie modeli?” | Poważny (wprost o to prosili). | Tabela: Bielik vs inny model PCSS na tej samej próbce wzorcowej (zgodność pól, tokeny na notatkę, czas). Przy okazji usuwa ryzyko b1. |
| c2 | „`basal-omni` jest u was ozdobą: trzy persony w teście, a walidacja była na Jev.” | Poważny. | Walidacja SCT dotyczyła **Jev (TypeSafe)**, a nie `basal-omni`. „Ten sam kształt wywołania” nie znaczy „ta sama kalibracja”, więc kalibracji `basal-omni` nie znamy [X]. Rozwiązanie: test IBRiS (sekcja 6) **na `basal-omni`**. Wtedy model decyzyjny ma realną funkcję (przenosi sondaż na Poznań i odpowiada na pytania spoza sondażu) i własną, dzisiejszą walidację. |
| c3 | „Ile to kosztuje?” | Szansa. | Ok. 640 tokenów na personę, ok. 1 400 archetypów, czyli < 1 mln tokenów na pytanie do całego miasta, ok. 50 ms na osobę. To bardzo tanio wobec 150 mln budżetu. Podać też koszt odczytu notatek Bielikiem (tokeny × 9 039). |
| c4 | „Po co model decyzyjny, skoro tabela IBRiS × GUS daje to samo?” | Poważny. | Patrz a4. Uczciwa odpowiedź: do pytań z sondażu wystarczy tabela; model służy do wariantów, o które nikt nie pytał, i do argumentów „za / przeciw”. Pokazać jeden taki wariant. |
| c5 | „Jev / model decyzyjny ignoruje fakty, z których musi coś wywnioskować.” | Średni. | `CONTEXT.md`: Jev ignorował czas dojazdu (−0,004 logit na +10 min) i dzień tygodnia. Fakty miejsca (odległość do punktów Hop&Go, liczba zdarzeń SEWIK w okolicy domu) mogą być zignorowane tak samo. Nie twierdzić, że model „uwzględnia okolicę”, dopóki test wewnątrz osoby tego nie pokaże. |

## 4. Rywal: czysty, skromny, w pełni działający dashboard

Jak nas pokonuje:
- Ma **mapę SEWIK z GPS, filtry wiek / pora / pieszy / hulajnoga, warstwę Tempo 30 i dróg rowerowych** oraz jedną stronę „co z tego wynika”. Wszystko prawdziwe, nic syntetycznego. Statystyk i urzędnik ufają mu od razu (użyteczność 30, wykonalność 20).
- Mówi „korzystamy tylko z Bielika” i pokazuje licznik tokenów. PCSS daje mu punkty, a my tłumaczymy się z Haiku i Jev.
- Nasz „wow” (mapa kropek-mieszkańców) jest efektowny, ale jeśli juror zapyta „skąd ten kolor?”, a odpowiedź brzmi „z wieku”, wow zamienia się w podejrzenie.

Jak go pokonać: zrobić wszystko, co on (SEWIK, mapa, proporcje SOR), **plus** to, czego dashboard nie zrobi:
- liczba „lęk vs szkoda” z prawdziwych źródeł,
- zalecenie dla SOR,
- przeniesienie sondażu na dzielnice z jawnym testem.

Nie zaczynać od symulacji. Zaczynać od prawdziwej liczby.

## 5. Co w briefie wygląda na błąd albo przesadę

1. **Kod hulajnogi w SEWIK.** Słownik pojazdów zmienił się w 2022 r. (kody IS1xx zniknęły, IS2xx się pojawiły) [D]. W wyciągu zespołu hulajnogi są tylko w latach 2022–2024 (84 / 78 / 102 zdarzeń), a w latach 2018–2021 jest **zero** [D]. Każdy „trend hulajnóg 2018–2024” jest więc artefaktem kodowania. Kod IS240 (najpewniej „hulajnoga elektryczna”) i IS120 / IS220 (może UTO, może coś innego) są **niezweryfikowane** [X]. W grupie IS120 / IS220 są **2 zgony pieszych** [D], co trzeba sprawdzić przed pokazaniem czegokolwiek o śmiertelności przez jednoślady. Licencja zrzutu SEWIK też niesprawdzona.
2. **„SOR widzi 10× więcej niż policja”.** Porównanie syntetycznego wolumenu z realnym. Patrz b5.
3. **„Zwalidowane 59% vs 61%”.** Wybrana jedna liczba z przedziału 54–66%. Pominięta nieudana walidacja BO. Inny model (Jev). Patrz a6 i c2.
4. **Trzy persony (95% / 25% / 13%)** to anegdota, nie wynik. Kierunek zgadza się z IBRiS (70+: 99% za obniżeniem prędkości; 18–29: 54%), ale 15-latek jest poza próbą IBRiS (18+), a 34-letni użytkownik to jedna osoba.
5. **„Kask nie ma znaczenia”, „prawo nie działa”** to wnioski z generatora przy 72% braków. Nie pokazywać.
6. **„Dane syntetyczne wolno czytać swobodnie”.** Regulamin tego nie mówi. §4 ust. 1–3 obejmuje wszystkie dane od Partnerów nieoznaczone jako publiczne, a §3 ust. 4 ogranicza modele **przez cały hackathon**, nie tylko w „finalnym rozwiązaniu”. Brief jest tu łagodniejszy niż regulamin. Do wyjaśnienia z organizatorem.
7. **Ponowne użycie AskTheLemurs** jest dozwolone, ale trzeba je **wskazać w prezentacji** (§3 ust. 1) [V]. Bez tego rywal albo juror może podnieść „to nie zrobione tutaj”. Nic jeszcze nie jest przeniesione do Poznania, a Jev i gpt-5.4 trzeba zastąpić modelami PCSS.
8. **„Wiek per dzielnica niedostępny”, a jednocześnie mapa poparcia wg dzielnic.** Siatka NSP 2021 (1 km) ma trzy szerokie grupy wieku (0–14, 15–64, 65+) (`CONTEXT.md` 2b), więc da się to zrobić, ale z taką rozdzielczością wieku. Nie udawać dokładniejszej.
9. **Czas prezentacji:** brief mówi ok. 5 min, regulamin do 10 min (§3 ust. 2) [V]. Sprawdzić w agendzie.
10. **Próg 50 punktów:** organizator może nie przyznać nagrody, jeśli nikt nie przekroczy 50 pkt (§5 ust. 3) [V]. Bez znaczenia dla strategii, ale dobrze wiedzieć.

## 6. Najmocniejsza OBRONIONA wersja

### Teza (do powiedzenia)
„W Poznaniu lęk przed hulajnogami jest powszechny i zmierzony, szkoda dla pieszych jest mała i zmierzona, a szkoda, którą ponoszą sami jeżdżący (dzieci, upadki solo), jest niemal niewidoczna dla miasta, bo trafia do SOR, a nie do policji. Dajemy miastu trzy rzeczy: (1) liczbę lęk vs szkoda z prawdziwych danych, (2) sposób, by SOR to mierzył, (3) tani model PCSS, który przenosi prawdziwy sondaż na dzielnice i testuje warianty decyzji w granicach prawa.”

### Co twierdzić (każde z prawdziwym źródłem)
- **Lęk:** 30% mieszkańców miast deklaruje poczucie zagrożenia przez hulajnogi, 19% przez samochody, 14% przez rowerzystów. Badanie Rankomat.pl z sierpnia 2026, metoda tego badania nieopisana, https://rankomat.pl/o-nas/biuro-prasowe/3-na-4-polakow-chcialoby-obowiazkowego-oc-dla-hulajnog-i-rowerow-elektrycznych [V co do liczb; [X] co do N i metody badania sierpniowego; wrześniowe badanie z tej strony: CAWI, N = 823, 18–64 lata]. Starsze: Porówneo 2021, „ponad 60%” uważa jeżdżących za zagrożenie dla pieszych, bez metodologii (https://bank.pl/polacy-obawiaja-sie-wypadkow-powodowanych-przez-elektryczne-hulajnogi/) [V, słabe źródło].
- **Poparcie ograniczeń według wieku:** IBRiS dla PAP, 22–26.10.2026, N = 1000, CATI (liczby w punkcie 0.4) [V]; to samo w https://spidersweb.pl/2026/10/hulajnogi-sondaz-zakaz-opinia.html [V]. Seniorzy są za niemal jednogłośnie, młodzi dzielą się mniej więcej po połowie, a z hulajnóg w ostatnim półroczu korzystało 8,4% ogółu i 25% osób w wieku 18–29 [V].
- **Szkoda dla pieszych w Poznaniu (policja):** liczby z punktu 0.5 [D], z zastrzeżeniem kodów i niedoszacowania drobnych zdarzeń na chodnikach. To wiek ofiar (połowa 60+) pokazuje, że **lęk seniorów ma realny, choć rzadki, odpowiednik**. Nie mówić, że lęk jest „irracjonalny”. Miasto samo tak tego nie nazwało („prawdopodobieństwo nie jest aż tak duże”).
- **Szkoda dla jeżdżących:** proporcje z danych WCMC (upadki solo ok. 80%, dzieci, braki dokumentacji) z podpisem „dane syntetyczne o realnych rozkładach (WCMC)” plus literatura, że policja nie widzi większości takich urazów (prior_art.md, sekcja 3).
- **Co miasto może zrobić zgodnie z prawem:**
  - Uchwała Rady Warszawy o ograniczeniu hulajnóg (15 października) to „polityczny apel”, bo nie ma podstawy prawnej do jednej uchwały tworzącej strefę bez hulajnóg w całym mieście. Chojnice wprowadzają ograniczenia przez organizację ruchu na 22 ulicach (https://motoryzacja.interia.pl/jednoslady/rowery-hulajnogi/news-warszawa-chce-zakazac-hulajnog-elektrycznych-radni-podjeli-d,nId,23559246) [V; rok artykułu z kontekstu, [X]].
  - Wojewoda mazowiecki unieważnił w 2021 r. uchwałę porządkową Warszawy o zakazie „niektórych rodzajów pojazdów”: przepisy porządkowe nie mogą regulować tego, co już reguluje ustawa (https://www.gov.pl/web/uw-mazowiecki/zakaz-poruszania-sie-niektorymi-rodzajami-pojazdow--wojewoda-wydal-rozstrzygniecie-nadzorcze-w-sprawie-uchwaly-rady-mst-warszawy) [V; czy chodziło o hulajnogi, strona nie mówi, [X]].
  - Ministerstwo Infrastruktury zaproponowało lokalne strefy zakazu ruchu hulajnóg (https://wartowiedziec.pl/komunikacja-i-transport/82430-lokalne-strefy-zakazu-ruchu-hulajnog-nowa-propozycja-ministerstwa-infrastruktury) [S, strona zwróciła 403; status projektu [X]].
  - Dźwignie dostępne dziś: organizacja ruchu ulica po ulicy, Tempo 30, punkty Hop&Go i warunki dla operatorów, edukacja, standard danych SOR (pytania_urzedu.md, sekcja 3).
  - **Model ma więc testować tylko warianty z tej listy**, z etykietą „wymaga zmiany prawa” przy pozostałych. Miasto samo powiedziało: „nie wszystko, co wydawałoby się racjonalne, jest możliwe”.

### Czego NIE twierdzić
- „Mieszkańcy Poznania uważają…” bez dopisku „szacunek z modelu zakotwiczonego w sondażu ogólnopolskim”.
- Żadnych liczb bezwzględnych z danych SOR jako liczb Poznania; żadnego „10× więcej niż policja”.
- Nic o skuteczności kasku ani ustawy z 2026 r. z tych danych.
- Żadnych punktów na mapie z danych SOR (brak lokalizacji).
- Trendów hulajnóg w SEWIK sprzed 2022 r.
- Prognozy z pogody.
- Że model „uwzględnia okolicę i dojazd”, dopóki tego nie przetestowano.

### Jedna walidacja, która najbardziej podnosi wiarygodność do 14:00

**Test „IBRiS-replika” na `basal-omni`.** Bez nowej aplikacji, tylko skrypt na istniejącym wywołaniu.
1. Wziąć dorosłe persony (18+) i zadać im **dosłownie** trzy pytania IBRiS: obniżenie dopuszczalnej prędkości hulajnóg w miastach, strefy zakazu, całkowity zakaz w dużych miastach.
2. **Przed uruchomieniem zapisać kryterium zaliczenia**, np.: kolejność grup wieku zgodna z IBRiS; poziom ogółem w ±10 pkt; całkowity zakaz poniżej 50%, a ograniczenia prędkości powyżej 70%.
3. Policzyć wzorzec bez modelu: odsetki IBRiS według wieku × struktura wieku Poznania z GUS.
4. Na slajdzie pokazać trzy słupki na grupę wieku: IBRiS, model, wzorzec. Uwaga: IBRiS podaje wiek tylko dla części grup (np. brak 18–39 przy strefach), więc porównujemy tam, gdzie są liczby.

Wynik pozytywny daje zdanie: „Model PCSS odtwarza prawdziwy sondaż z 2026 r., zanim zapytamy go o Poznań”. Wynik negatywny daje zdanie: „Model nie odtwarza sondażu, więc pokazujemy przeniesiony sondaż, a modelem tylko porządkujemy argumenty”. **Oba wyniki są uczciwe i oba są lepsze od braku testu.**

Ograniczenia testu: sondaż jest ogólnopolski, a nie poznański; IBRiS pyta o „te pojazdy” w miastach ogólnie; CATI ma swoje skrzywienia.

**Druga, tania rzecz:** jedno pytanie do WCMC rano: „czy wolumen i rozkład wieku w danych są skalibrowane do realnego SOR, i dla jakiego obszaru?”. Odpowiedź (albo cytat mentora) zamyka zarzut b5.

**Trzecia (ryzyko regulaminowe, nie wiarygodność):** ponowny odczyt próbki notatek modelem PCSS i porównanie z obecnymi etykietami (b1, c1).

## 7. Werdykt: populacja syntetyczna

**Zostawić jako jedną część, nie jako centrum.**

Dlaczego nie centrum:
- Każdy z trzech jurorów ma przeciw niej zarzut z literatury albo z naszej własnej dokumentacji (Bisbee, Wang, Panda; nieudany BO; walidacja na innym modelu).
- Jej mapa to głównie struktura wieku.
- W konkursie na „przydatność” (30) i „jakość analizy” (25) prawdziwe liczby wygrywają z symulacją.

Dlaczego nie wyrzucać:
- Daje „wow” i odróżnia nas od 7 dashboardów.
- Miasto wprost prosiło o „szacunek z solidnymi podstawami” dla preferencji mieszkańców, których nie ma online.
- PCSS wskazało `basal-omni`, a my mamy jedyny w sali realny sposób użycia go z sensem.
- Koszt poniżej 1 mln tokenów to argument dla PCSS.

Warunki:
- Zakotwiczenie w IBRiS i test pokazany na slajdzie.
- Wzorzec regresyjny obok.
- Podpis „szacunek”.
- Pytania tylko o warianty zgodne z prawem.
- Mapa podpisana „różnice wynikają ze składu mieszkańców”.

Bez testu IBRiS zalecałbym ograniczyć ją do jednego slajdu „co dalej”.

---

## Źródła zewnętrzne (zbiorczo)
- Regulamin hackathonu (lokalny PDF, §3 ust. 1–4, §4 ust. 1–3, §5 ust. 3) [V]
- IBRiS dla PAP, 10.2026: https://biznes.interia.pl/gospodarka/news-hulajnogi-elektryczne-pod-lupa-polacy-wskazali-co-nalezy-zmi,nId,23565673 [V]; https://spidersweb.pl/2026/10/hulajnogi-sondaz-zakaz-opinia.html [V]
- Rankomat.pl, 2026: https://rankomat.pl/o-nas/biuro-prasowe/3-na-4-polakow-chcialoby-obowiazkowego-oc-dla-hulajnog-i-rowerow-elektrycznych [V]; https://www.telepolis.pl/tech/sprzet/hualjnogi-elektryczne-raport-policji [V, bez metodologii]
- Porówneo 2021: https://bank.pl/polacy-obawiaja-sie-wypadkow-powodowanych-przez-elektryczne-hulajnogi/ [V]
- Bisbee i in. 2024: https://www.cambridge.org/core/product/B92267DC26195C7F36E63EA04A47D2FE [S]
- Argyle i in. 2023: https://arxiv.org/abs/2209.06899 [S]
- Panda 2026 (krytyka Argyle): https://arxiv.org/abs/2612.12946 [V, preprint]
- Wang, Morgenstern, Dickerson: https://arxiv.org/abs/2402.01908v1 [S]
- Warszawa, stanowisko rady: https://motoryzacja.interia.pl/jednoslady/rowery-hulajnogi/news-warszawa-chce-zakazac-hulajnog-elektrycznych-radni-podjeli-d,nId,23559246 [V]
- Wojewoda mazowiecki 2021: https://www.gov.pl/web/uw-mazowiecki/zakaz-poruszania-sie-niektorymi-rodzajami-pojazdow--wojewoda-wydal-rozstrzygniecie-nadzorcze-w-sprawie-uchwaly-rady-mst-warszawy [V]
- MI, strefy zakazu: https://wartowiedziec.pl/komunikacja-i-transport/82430-lokalne-strefy-zakazu-ruchu-hulajnog-nowa-propozycja-ministerstwa-infrastruktury [S, 403]
- Poznań, badanie jakości życia I kw. 2025: https://badam.poznan.pl/wp-content/uploads/2026/05/Zalacznik-nr-1-_Raport-z-monitoringu-Strategii-Rozwoju-Miasta-Poznania-2020-za-2025-rok.pdf [S, treści nie otwarłem]
- Cochrane, kask: https://www.cochrane.org/CD001855 (za prior_art.md) [V tam]

## Nie zweryfikowane / otwarte
- Znaczenie kodów SEWIK IS240, IS220, IS120 (słownika nie znalazłem) oraz 2 zgonów pieszych w grupie IS120/IS220.
- N i metoda badania Rankomat z sierpnia 2026.
- Czy Poznań w badaniu jakości życia 2025 pytał o hulajnogi lub bezpieczeństwo ruchu (PDF za duży do pobrania).
- Czy dane WCMC są „Danymi Udostępnionymi” w rozumieniu §4 regulaminu: zapytać organizatora.
- Kalibracja `basal-omni` względem Jev: brak jakichkolwiek publicznych danych.
- Czy projekt MI o lokalnych strefach zakazu wszedł w życie.
- Liczby SEWIK [D] policzyłem z pliku zespołu: pieszy = rola „I” z obrażeniami RL / RC / ZM / ZC, a „hulajnoga” = zdarzenie, w którym jedynym pojazdem jest IS240 / IS241. Liczby dla „pojazdu silnikowego” obejmują wszystkie pozostałe zdarzenia (także mieszane). Zespół powinien to przeliczyć własnym skryptem, zanim trafi na slajd.
