# Skrypty

Do wglądu. Wymagają danych źródłowych, których w repo nie ma, i mają wpisane lokalne ścieżki.

- `buduj_dane_demo.py` – buduje `demo/data.json`: poprawna konwersja GPS z SEWIK, przypisanie zdarzeń do przejazdów.
- `profil.py` – profil pliku z notatkami SOR bez wypisywania treści.
- `pelny_odczyt.py`, `scal.py` – odczyt wszystkich notatek klasyfikatorem uczonym na odczytach LLM i zliczenie całości.
- `ekstrakcja.py`, `test_basal.py` – wywołania modelu decyzyjnego PCSS. **Zużywają limit tokenów zespołu.**
