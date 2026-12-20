export const sources = {
  police: ['map', 'Policja i mapa miasta', 'Rzeczywiste'],
  fibre: ['wave', 'Światłowód', 'Rzeczywiste'],
  health: ['health', 'SOR · WCMC', 'Syntetyczne'],
  people: ['people', 'Profile mieszkańców', 'Symulacja']
}

export const cases = [
  {
    question: 'Czy warto spowolnić auta przed przejazdem rowerowym przy rondzie Śródka?',
    icon: 'bike',
    title: 'Najpierw zmierz prędkość na dojeździe.',
    why: 'Jeśli auta jadą za szybko, rozważ próbę spowolnienia. Jeśli nie, sprawdź widoczność i pierwszeństwo.',
    basis: 'Policja · dane rzeczywiste, 2018–2024',
    tabs: {
      police: ['Dlaczego ten przejazd?', '7 zdarzeń z rowerem, w tym 3 ciężkie.'],
      fibre: ['Jak sprawdzić, czy auta zwolnią?', 'Porównaj prędkość przed zmianą i po niej.'],
      health: ['Co jeszcze sprawdzić na miejscu?', ''],
      people: ['Kogo zapytać o zmianę?', 'Przykładowe obawy o czas dojazdu.']
    },
    tasks: [
      ['police', 'Zlecić ZDM oględziny przejazdu przy Jana Pawła II / Wyszyńskiego. Sprawdzić widoczność, ustępowanie pierwszeństwa i obecną organizację ruchu.'],
      ['fibre', 'Ustalić przebieg kabla i sprawdzić odczyt radarem. Poza zasięgiem użyć radaru. Przed próbą i po niej porównać prędkości o tych samych porach. Osobno obserwować, jak często kierowcy nie ustępują rowerzystom.'],
      ['health', 'Podczas oględzin sprawdzić też uskoki i śliskie miejsca na torze jazdy rowerzystów. To hipoteza do weryfikacji, nie opis ronda.'],
      ['people', 'Zapytać rowerzystów o wymuszenia pierwszeństwa, a dojeżdżających spoza miasta o opóźnienia. Nie zastępować konsultacji symulacją.']
    ],
    evidence: [
      'Policja i mapa miasta (rzeczywiste, 2018–2024): 7 zdarzeń z rowerem do 20 m od przejazdu 13503, wszystkie z pojazdem silnikowym. To nie dowód nadmiernej prędkości.',
      'Światłowód (rzeczywiste, Jana Pawła II, 7.05.2024): 48 śladów w 6 min. Dokładny odcinek i prędkości niepotwierdzone. Mniej szybkich przejazdów nie dowodzi poprawy bezpieczeństwa.',
      'SOR WCMC (syntetyczne): notatki nie podają miejsca, więc położenie przypadków jest założone (przybliżone, na wzór zdarzeń policyjnych). W całym zbiorze upadki bez udziału innego pojazdu to 76,3% przypadków rowerowych.',
      'Mieszkańcy: symulacja na 2 500 profilach z danych GUS, odpowiada model decyzyjny PCSS. Poparcie 60%. To nie sondaż.'
    ]
  },
  {
    question: 'Czy wprowadzić limit 12 km/h dla hulajnóg w centrum i zakaz wypożyczeń w weekendowe noce?',
    icon: 'scooter',
    title: 'Rozpatrz limit i nocny zakaz osobno.',
    why: 'W weekendowe noce policja odnotowała 9 z 237 zdarzeń z hulajnogą, a na SOR zgłosiło się wtedy 110 z 2 084 poszkodowanych. Większość zgłoszeń przypada na inne pory. Dane nie mówią, czy hulajnoga była wypożyczona.',
    basis: 'Policja (rzeczywiste, 2022–2024) i notatki SOR (syntetyczne)',
    tabs: {
      police: ['Czy problem dotyczy weekendowych nocy?', '9 z 237 zdarzeń. Szczyt jest po południu.'],
      people: ['O co zapytać w konsultacjach?', 'Model ocenił obie zmiany łącznie.'],
      health: ['Ile urazów przypada na weekendowe noce?', ''],
      fibre: ['Czy zmierzymy limit 12 km/h?', 'Kabel nie wykrywa hulajnóg.']
    },
    tasks: [
      ['people', 'Przeprowadzić osobne konsultacje limitu i nocnej blokady. Zapytać pieszych i użytkowników hulajnóg, także osoby wracające z pracy nocą.'],
      ['police', 'Ustalić granice strefy na podstawie mapy zdarzeń: samo Stare Miasto to 29 z 237. Poprosić operatorów o liczbę wypożyczeń według godzin, żeby porównać noce i popołudnia z uwzględnieniem liczby przejazdów.'],
      ['health', 'Zapytać szpital o możliwość rozróżniania hulajnóg prywatnych i wynajmowanych, miejsca i czasu urazu. Nie przypisywać przypadków z próby do centrum.'],
      ['fibre', 'Poprosić operatorów o anonimowe zestawienie prędkości w strefie przed próbą i po niej oraz liczbę nocnych wypożyczeń. Oddzielnie monitorować urazy.']
    ],
    evidence: [
      'Mieszkańcy: symulacja na 2 500 profilach z danych GUS, odpowiada model decyzyjny PCSS. Poparcie pakietu 56%, wśród seniorów 65+ 73%. To nie sondaż.',
      'Policja (rzeczywiste, 2022–2024): 237 zdarzeń z hulajnogą bez roweru. W noce z piątku na sobotę i z soboty na niedzielę (22–6): 9. W nocy w dowolny dzień: 27. Stare Miasto: 29, razem z Wildą, Jeżycami i Św. Łazarzem: 115. Brak informacji, czy hulajnoga była wypożyczona.',
      'SOR WCMC (syntetyczne): 110 z 2 084 poszkodowanych na hulajnodze zgłosiło się w weekendowe noce (godzina zgłoszenia, nie urazu). Wszystkie typy hulajnóg, bez lokalizacji i informacji o najmie.',
      'Światłowód (rzeczywiste, Jana Pawła II): nie wykrywa hulajnóg, nie zweryfikuje limitu.'
    ]
  }
]

export const presets = [
  ...cases.map(c => [c.icon, c.question]),
  ['health', 'Czy rozdawać dzieciom kaski w szkołach?']
]

export const profiles = [
  [
    ['Rowerzystka', 'Chce, by auta zwalniały jeszcze przed przejazdem.', 'W którym miejscu kierowcy zauważają Cię za późno?'],
    ['Kierowca spoza miasta', 'Obawia się dłuższej kolejki w porannym szczycie.', 'O której godzinie przejazd przez rondo trwa najdłużej?'],
    ['Pasażerka autobusu', 'Popiera próbę, ale martwi się o przesiadkę.', 'Które połączenie możesz stracić przez opóźnienie?']
  ],
  [
    ['Emerytka, 74 lata', 95, 'Czy sam limit dałby Ci większe poczucie bezpieczeństwa?'],
    ['Uczeń, 15 lat', 25, 'Czy limit wpłynąłby na Twój dojazd do szkoły?'],
    ['Użytkownik hulajnogi, 34 lata', 13, 'Jak wrócisz, jeśli w nocy nie będzie można wypożyczyć hulajnogi?']
  ]
]

export const exampleNotes = [
  {
    parts: ['Pacjentka po ', 'upadku', ' z ', 'roweru', '. ', 'Bez kontaktu z autem', '. Ból nadgarstka, po badaniu ', 'skierowana do szpitala', '.'],
    fields: ['Mechanizm', 'Pojazd', 'Udział auta', 'Dalsza opieka'],
    values: ['Upadek', 'Rower', 'Nie', 'Skierowanie']
  },
  {
    parts: ['Pacjent, ', '14 lat', ', przewrócił się podczas jazdy ', 'hulajnogą', '. ', 'Nie uderzył głową', '. Po zaopatrzeniu rany ', 'wrócił do domu', '.'],
    fields: ['Wiek', 'Pojazd', 'Uderzenie głową', 'Dalsza opieka'],
    values: ['14 lat', 'Hulajnoga', 'Nie', 'Do domu']
  }
]
