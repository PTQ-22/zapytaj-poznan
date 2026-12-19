# Zapytaj Poznań

Projekt na hackathon **Fabryka PIAST AI** (Politechnika Poznańska, 19–20.12.2026), temat „AI for safer city”. Koniec prac: 20.12 o 14:00. Ocenia jury z Urzędu Miasta Poznania, szpitala WCMC i PCSS na podstawie ok. 5-minutowego pitchu i demo. Kodu nie zbierają.

Zespół świadomie nie buduje działającej aplikacji. Dopracowuje pomysł, pitch i **zmockowane demo wizualne**.

## Od czego zacząć

1. [KONCEPCJA.md](KONCEPCJA.md) – aktualny pomysł, sprawdzone liczby, ograniczenia, otwarte sprawy. Czytaj najpierw.
2. [demo_v5/](demo_v5/) – aktualna makieta: pytanie → odpowiedź na górze → cztery źródła, każde odpowiada na własne podpytanie → notatka robocza z zadaniami. Dwa gotowe pytania: spowolnienie aut przy rondzie Śródka i hulajnogi w centrum. Starsze wersje do porównania: [demo_v4/](demo_v4/), [demo_v3/](demo_v3/) i [demo/](demo/).
3. [research/](research/) – materiały, z których pomysł powstał. Część jest starsza niż obecna koncepcja, patrz uwagi w `research/README.md`.
4. [tools/](tools/) – skrypty, którymi liczono dane. Bez danych źródłowych się nie uruchomią.

## Uruchomienie demo

```sh
cd demo_v5 && python3 -m http.server 8000
```

Otwórz http://localhost:8000. Serwer jest potrzebny, bo strona wczytuje `data.json`.

## Czego tu nie ma

- Notatek SOR od organizatora (`hackathon_dane.csv`) ani pełnego odczytu notatek. W repo są tylko liczby zbiorcze.
- Surowej bazy policyjnej, mapy dróg rowerowych i nagrań ze światłowodu.
- Kluczy do PCSS. Skrypty czytają klucz z lokalnej konfiguracji.
