# Skąd są dane o 2 500 mieszkańcach

Plik `app/data/profiles.json` to 2 500 wymyślonych mieszkańców Poznania w wieku 15+ lat. Nie są to prawdziwe osoby. Razem mają przypominać miasto według danych GUS. Plik odtwarza `python3 app/population/build.py` (losowanie ze stałym ziarnem, za każdym razem ten sam wynik).

## Dane z GUS
Źródło: Bank Danych Lokalnych GUS (bdl.stat.gov.pl). Jednostka: gmina Poznań `023016264011` albo powiat m. Poznań `023016264000` (to ten sam obszar). Surowe odpowiedzi API leżą w `raw/` (`<tabela>.json`, opisy zmiennych w `meta_<temat>.json`). Skrypt `gus.py` pobiera je tylko wtedy, gdy pliku brakuje.

| Cecha w profilu | Tabela GUS (temat BDL) | Rok | Jak użyta |
|---|---|---|---|
| wiek, płeć | Ludność wg grup wieku i płci (P2137), gmina | 2025 | liczba osób w każdej z 36 grup (wiek 5-letni × płeć) dokładnie jak w GUS |
| wykształcenie | Ludność 13+ wg wykształcenia i wieku (P4320), powiat; wg wykształcenia i płci (P4318), gmina | NSP 2021 | losowane wg wieku, z poprawką na płeć |
| status „pracuje” | Pracujący wg wieku i płci (P4409); wskaźnik zatrudnienia (P4305), gmina | NSP 2021 | odsetek pracujących w każdej grupie wiek × płeć |
| status „bezrobotny” | Bezrobotni zarejestrowani wg wieku i płci (P1946), powiat | 2025 | tylu, ilu zarejestrowanych w urzędzie pracy |
| status „emeryt” | Ludność wg głównego źródła utrzymania (P4488): emerytury + renty, powiat | NSP 2021 | przeniesione na 2025 w proporcji do liczby osób w wieku emerytalnym |
| gospodarstwo, dzieci | Gospodarstwa domowe wg liczby osób (P4287); rodziny wg liczby dzieci (P4227); rodziny wg typu (P4226), gmina | NSP 2021 | odsetki osób: samotnie, w parze bez dzieci, z dziećmi, z rodzicami, inaczej |
| tylko do porównania | Samochody osobowe na 1000 ludności (P2420), powiat | 2025 | 748,9; nie używamy wprost (opis niżej) |
| tylko do porównania | Stopa bezrobocia rejestrowanego (P2392); studenci uczelni z siedzibą w Poznaniu (P3226) | 2025; 2024/25 | 1,4%; 100 433 studentów (wartość za 2025 to w BDL na razie 0) |

## Co jest założeniem
Tego GUS nie podaje dla Poznania, więc przyjęliśmy (wszystko jest w `build.py`, oznaczone słowem ZAŁOŻENIE):

- **Osiedla.** Położenia 2 500 punktów i ich kolejność są wzięte z `demo_v6/data.json`. Osiedle to wielokąt, w którym leży punkt (15 punktów leży na styku dwóch wielokątów: bierzemy ten, w który punkt wchodzi głębiej; 1 punkt leży poza wszystkimi: bierzemy najbliższy). **GUS nie dzieli Poznania na osiedla, więc cechy osób nie zależą od osiedla.** Wiek, wykształcenie, praca itd. są przypisane losowo, tak samo w każdym osiedlu.
- **Wiek w grupie 85+:** 85–99 lat, każdy kolejny rocznik o 20% mniej liczny.
- **Wykształcenie:** płeć zmienia tylko szansę wykształcenia wyższego (tak samo w każdym wieku). Uczniowie 15–18 lat mają ukończoną podstawówkę. 19-latkowie jak grupa 20–24 bez wyższego. Rozkład z 2021 r. stosujemy do dzisiejszego wieku.
- **Praca:** osoby o nieustalonym statusie w spisie pracują tak często jak reszta. Wśród osób w tym samym wieku częściej pracują lepiej wykształceni (wagi 1,3 / 1,0 / 0,9 / 0,6). Wśród 65+ pracują głównie 65–69-latkowie.
- **Uczniowie i studenci:** wszyscy w wieku 15–18 lat to uczniowie. Studiuje 90% niepracujących i 50% pracujących w wieku 19–24 lat (oraz 20% / 10% w wieku 25–26), jeśli mają co najmniej średnie wykształcenie. Pracujący student ma status „student”.
- **Emeryci:** wszyscy niepracujący od wieku emerytalnego (kobiety 60, mężczyźni 65). Brakujących do liczby z GUS dobieramy spośród niepracujących 40+, częściej starszych (wcześniejsze emerytury, renty).
- **„Inne”:** niepracujący, którzy nie są uczniami, studentami, bezrobotnymi zarejestrowanymi ani emerytami (np. zajmują się domem).
- **Gospodarstwo:** uczniowie mieszkają z rodzicami. Pozostali losują rodzaj gospodarstwa z wagami zależnymi od wieku (nasze wagi, np. nikt od 60 lat nie mieszka z rodzicami), a łączne liczby osób w każdym rodzaju są dopasowane do spisu co do osoby. Rozkład wieku wewnątrz rodzaju (np. ile osób mieszkających samotnie ma 30 lat, a ile 80) nie jest sprawdzony z GUS. „Inne” to współlokatorzy (do 34 lat) albo dalsza rodzina (od 35 lat). Samotny rodzic, małżeństwo czy związek i liczba dzieci (1, 2, 3+) w opisie są losowane z odsetków w tabelach rodzin NSP 2021. `dzieci` = mieszka z własnym dzieckiem (w dowolnym wieku, jak w definicji GUS).
- **Samochód:** 55% dorosłych (18+) ma na co dzień do dyspozycji samochód; częściej osoby 30–64 lata, rodzice, osoby z wyższym wykształceniem i mężczyźni; rzadziej studenci, bezrobotni, najstarsi. Osoby poniżej 18 lat nie mają auta. Liczby 748,9 aut na 1000 mieszkańców z GUS nie używamy wprost: obejmuje auta firmowe i leasingowe zarejestrowane w Poznaniu, więc mówi o rejestracjach, a nie o tym, kto ma auto. Wartość 55% to nasze przybliżenie bez źródła dla Poznania.
- **Sposób poruszania się** (główny, jeden na osobę), wagi wg wieku i posiadania auta:

| | auto | komunikacja | rower | hulajnoga | pieszo |
|---|---|---|---|---|---|
| ma auto | 78 | 12 | 7 | 1 (do 29 lat), potem 0 | 3 (65+: 5) |
| bez auta, 15–18 | – | 62 | 14 | 5 | 19 |
| bez auta, 19–29 | – | 63 | 16 | 5 | 16 |
| bez auta, 30–44 | – | 63 | 17 | 2 | 18 |
| bez auta, 45–64 | – | 68 | 12 | 0,5 | 19,5 |
| bez auta, 65–74 | – | 70 | 6 | 0 | 24 |
| bez auta, 75+ | – | 65 | 2 | 0 | 33 |

Nie znaleźliśmy opublikowanego, aktualnego podziału podróży dla Poznania (badanie ruchu Metropolii Poznań jest w przygotowaniu na 2026 r.), więc te liczby nie są dopasowane do żadnego pomiaru.

## Porównanie z GUS
Odsetki wśród osób 15+. „—” = GUS nie podaje odpowiednika. Tabela jest wpisywana automatycznie przez `build.py`.

<!-- TABELA:START -->
| cecha | profile % | GUS % | różnica pkt proc. | źródło GUS |
|---|---|---|---|---|
| płeć: kobiety | 54,0 | 54,1 | −0,1 | P2137, 2025, 15+ |
| płeć: mężczyźni | 46,0 | 45,9 | 0,1 | P2137, 2025, 15+ |
| wiek 15-19 | 4,9 | 4,9 | −0,0 | P2137, 2025 |
| wiek 20-29 | 11,9 | 11,9 | 0,0 | P2137, 2025 |
| wiek 30-39 | 20,9 | 20,9 | −0,0 | P2137, 2025 |
| wiek 40-49 | 19,2 | 19,2 | 0,0 | P2137, 2025 |
| wiek 50-59 | 12,8 | 12,7 | 0,0 | P2137, 2025 |
| wiek 60-69 | 11,8 | 11,9 | −0,0 | P2137, 2025 |
| wiek 70-79 | 12,8 | 12,8 | 0,0 | P2137, 2025 |
| wiek 80+ | 5,7 | 5,7 | 0,0 | P2137, 2025 |
| *największa różnica w 36 komórkach wiek 5-letni × płeć* | | | 0,0 | P2137, 2025 |
| wykształcenie: wyższe | 41,0 | 40,4 | 0,7 | P4318, NSP 2021, 13+ (bez nieustalonych) |
| wykształcenie: średnie | 33,4 | 34,1 | −0,7 | P4318, NSP 2021, 13+ (bez nieustalonych) |
| wykształcenie: zawodowe | 15,1 | 14,7 | 0,4 | P4318, NSP 2021, 13+ (bez nieustalonych) |
| wykształcenie: podstawowe | 10,5 | 10,9 | −0,4 | P4318, NSP 2021, 13+ (bez nieustalonych) |
| pracujący 15+ (status „pracuje” + pracujący studenci) | 62,5 | 62,7 | −0,2 | P4305, NSP 2021 (bez nieustalonych) |
| status: pracuje | 60,4 | — | — | bez pracujących studentów |
| bezrobotny | 1,1 | 1,0 | 0,1 | P1946, 2025, zarejestrowani / ludność 15+ |
| emeryt lub rencista | 28,4 | 28,4 | 0,0 | P4488, NSP 2021, przeniesione na 2025 wg liczby osób w wieku emerytalnym |
| status: uczeń | 3,9 | — | — | brak bezpośredniego odpowiednika |
| status: student | 2,8 | — | — | brak bezpośredniego odpowiednika |
| status: inne | 3,4 | — | — | brak bezpośredniego odpowiednika |
| gospodarstwo: sam | 15,3 | 15,3 | −0,0 | P4287, P4227, P4226, NSP 2021 (osoby 15+) |
| gospodarstwo: para | 20,6 | 20,6 | −0,0 | P4287, P4227, P4226, NSP 2021 (osoby 15+) |
| gospodarstwo: z dziećmi | 33,7 | 33,7 | 0,0 | P4287, P4227, P4226, NSP 2021 (osoby 15+) |
| gospodarstwo: z rodzicami | 14,6 | 14,6 | −0,0 | P4287, P4227, P4226, NSP 2021 (osoby 15+) |
| gospodarstwo: inne | 15,7 | 15,7 | −0,0 | P4287, P4227, P4226, NSP 2021 (osoby 15+) |
| ma samochód (18+) | 54,1 | — | — | założenie 55%; GUS P2420 2025: 748,9 aut/1000 mieszk. (z firmowymi) |
| transport: auto | 40,7 | — | — | założenie |
| transport: komunikacja | 37,4 | — | — | założenie |
| transport: rower | 8,8 | — | — | założenie |
| transport: hulajnoga | 0,6 | — | — | założenie |
| transport: pieszo | 12,4 | — | — | założenie |
<!-- TABELA:KONIEC -->

Uwagi do tabeli:
- Wiek i płeć są zgodne niemal dokładnie, bo liczby osób w grupach są rozdzielone kwotami, a nie losowane.
- Wykształcenie porównujemy z całą ludnością 13+ ze spisu 2021, a profile mają 15+ i dzisiejszy wiek, więc drobne różnice są spodziewane.
- Pracujących liczymy tak jak spis: razem ze studentami, którzy pracują.
- 2 500 osób to mała próba: w osiedlu z 10–20 profilami różnice między osiedlami są głównie przypadkowe.
