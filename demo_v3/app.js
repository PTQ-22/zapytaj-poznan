const $ = selector => document.querySelector(selector)
const fmt = n => n.toLocaleString('pl-PL', {useGrouping: 'always'})
const dark = () => document.documentElement.dataset.theme === 'dark'
const button = (action, text, cls = 'link') =>
  `<button class="${cls}" data-action="${action}">${text}</button>`
const tool = (name, title, shape = name) =>
  `<button class="icon" data-action="${name}" aria-label="${title}" title="${title}">${icon(shape)}</button>`
const source = (type, text) => `<div class="source ${type}"><strong>${{
  real:'Dane rzeczywiste', synt:'Dane syntetyczne', sim:'Symulacja · przykład', draft:'Projekt dla urzędu'
}[type]}</strong>${text}</div>`
const bar = n => `<div class="bar"><i style="width:${n}%"></i></div>`
const stages = [
  ['places','Wybór miejsca','Policja i mapa','pin'],
  ['hospital','Zakres audytu','Notatki SOR','hospital'],
  ['ask','Konsultacje','Model PCSS','users'],
  ['fiber','Pomiar efektu','Światłowód','fiber'],
  ['decision','Karta decyzji','Dla urzędu','card']
]
const address = 'Jana Pawła II / Wyszyńskiego'
const siteId = 13503
let data, tracks, place, page = 'places', year = 2021, phase = 'edit'
let local = false, progress = 0, notesRead = false, sampleSeen = false
let showLabels = true, showEvents = false, eventIndex = -1, ticker
const ordered = () => [place, ...data.przejazdy.filter(p => p !== place)]
const severity = s => ['Bez obrażeń','Lekko ranny','Ciężko ranny','Ofiara śmiertelna'][s]
const count = () => local ? data.mieszkancy.filter(nearby).length : data.mieszkancy.length
const support = () => local ? 77 : 73
const stageIndex = () => stages.findIndex(([id]) => id === (page === 'detail' ? 'places' : page))
const completed = () => [year === 2024, notesRead, phase === 'results', sampleSeen, false]

function header() {
  $('.actions').innerHTML = button('sources',icon('data',17)+'Metoda i dane') +
    tool('theme',dark()?'Włącz jasny motyw':'Włącz ciemny motyw',dark()?'sun':'moon')
  $('nav').innerHTML = stages.map(([id,title,subtitle,shape],i) => {
    const done = completed()[i]
    return `<button data-go="${id}" ${i===stageIndex()?'aria-current="step"':''} class="${done?'done':''}">
      <span>${icon(done?'check':shape,21)}</span><div>${title}<small>${subtitle}</small></div></button>`
  }).join(icon('right',17))
}

function footer(text, action, label, replay = '', shape = 'play') {
  const i = stageIndex()
  $('footer').innerHTML = `<div class="takeaway">${icon('card',26)}<div>
    <small>${page==='decision'?'Projekt rekomendacji':'Do karty decyzji'}</small>${text}</div></div>
    <div class="buttons">${i || page==='detail' ? tool('prev','Wstecz','back') : ''}
    ${replay ? tool(replay,'Odtwórz ponownie','replay') : ''}
    ${button(action,`${shape==='play'?icon(shape,17):''}${label}${shape==='arrow'?icon(shape):''}`,'primary')}</div>`
}

function render() {
  cancelAnimationFrame(ticker)
  observer.disconnect()
  playing = false
  if (phase==='running') phase='edit'
  if (year<2024) year=2021
  header()
  $('main').className = page
  $('main').innerHTML = {places:placesView, detail:siteView, hospital:hospitalView,
    ask:askView, fiber:fiberView, decision:decisionView}[page]()
  if ($('canvas')) initMap()
  if (page==='fiber') setupPlayer()
  if (page==='places') updateTest()
  window.scrollTo(0,0)
}

function go(to) {
  $('dialog').close()
  page = to
  eventIndex = -1
  if (page==='places' || page==='ask' || page==='decision') {
    place = data.przejazdy.find(p => p.id===siteId)
  }
  render()
}

// One clock per screen; navigation cancels it before replacing any elements.
function animate(duration, draw, finish) {
  cancelAnimationFrame(ticker)
  const start = performance.now()
  function frame(now) {
    const k = Math.max(0,Math.min((now-start)/duration,1))
    draw(k)
    if (k<1) ticker=requestAnimationFrame(frame)
    else finish()
  }
  ticker=requestAnimationFrame(frame)
}

function placesView() {
  return mapHTML()+`<section class="panel">
    ${source('real','Policja · SEWIK + miejska mapa przejazdów')}
    <div id="intro"></div>
    <div class="test">
      <div class="between"><h3>Test na późniejszych danych</h3>${button('method',icon('info',17)+'Zasada testu')}</div>
      <div class="years"><div><small>Do 2021</small><b>${icon('lock',18)} 26</b></div>
        ${[2022,2023,2024].map(y=>`<div id="y${y}"><small>${y}</small><b>?</b></div>`).join('')}</div>
      <div id="score" aria-live="polite"></div>
    </div>
    <div id="case-link"></div>
  </section>`
}

const recurring = y => data.przejazdy.filter(p => p.zd.some(z => z[2]>2021 && z[2]<=y)).length
function updateTest(running=false) {
  const done = year===2024
  $('#intro').innerHTML = done ? `<h1>Na <em>${recurring(year)} z 26</em> przejazdów zdarzenia się powtórzyły.</h1>
    <p>Nie zmienialiśmy listy miejsc po 2021 roku. Sprawdziliśmy ją na kolejnych trzech latach.</p>` :
    `<h1>Gdzie przetestować <em>osobne zielone</em> dla rowerzystów i pieszych?</h1>
    <p>Wybieramy <b>26 przejazdów</b> w Poznaniu. Na każdym policja odnotowała co najmniej 3 zdarzenia z rowerem w latach 2018–2021.</p>`
  for (let y=2022;y<=2024;y++) {
    const el = $('#y'+y)
    el.classList.toggle('revealed',year>=y)
    el.querySelector('b').textContent = year>=y ? recurring(y) : '?'
  }
  $('#score').innerHTML = done ? `W latach 2022–2024 średnia to <b>2,31 zdarzenia na przejazd</b>. Tam, gdzie wcześniej były 1–2 zdarzenia, tylko <b>0,59</b>.` :
    year===2021 ? 'Zamykamy listę. Na ilu z tych samych przejazdów dojdzie do kolejnego zdarzenia?' :
    `<strong>${recurring(year)} z 26</strong> przejazdów z kolejnym zdarzeniem od 2022 r.`
  $('#case-link').innerHTML = done ? button('srodka',`${icon('pin',24)}<span><b>Rondo Śródka · ${address}</b>
    3 zdarzenia do 2021 r. i 4 kolejne · interpelacja nr 381.2026</span>${icon('right')}`,'site') :
    `<p class="hint">${icon('bike',21)}Test obejmuje zdarzenia z rowerem, nie z samą hulajnogą.</p>`
  if (done) footer('Śródka: wszystkie 7 zdarzeń z rowerem dotyczyło też pojazdu silnikowego. Czy wystarczy rozdzielić ruch?',
    'next','Sprawdź, co wnosi SOR','test','arrow')
  else {
    footer('Wybieramy przejazd do audytu przed zmianą świateł. Potem ustalimy, kogo zapytać i jak zmierzyć efekt.',
      'test',running?'Sprawdzam kolejne lata…':'Sprawdź lata 2022–2024')
    $('.primary').disabled=running
  }
  drawMap()
}

function runTest() {
  year=2021
  header()
  updateTest(true)
  animate(4200,k=>{
    const y=2021+Math.floor(k*3)
    if (y!==year) {year=y; updateTest(true)}
  },header)
}

function siteView() {
  const main = place.id===siteId
  footer(main?'Sprawdźmy, czy oprócz konfliktu z autami audyt powinien objąć także upadki.':
    'To inny przejazd z tej samej listy. Pełną analizę pokazujemy na przykładzie Śródki.',
    main?'next':'srodka',main?'Sprawdź, co wnosi SOR':'Otwórz rondo Śródka','','arrow')
  return mapHTML()+`<section class="panel">${source('real','Policja · SEWIK + mapa miasta · 2018–2024')}
    <h1>${place.n}</h1><p>${main?address:'Przejazd nr '+place.id}</p>
    <div class="stat"><strong>${place.zd.length}</strong><span>zdarzeń z rowerem<br>w tym ${place.zd.filter(z=>z[3]>=2).length} z ciężkimi lub śmiertelnymi obrażeniami</span></div>
    ${main?'<p>W każdym brał udział pojazd silnikowy. W sprawie przebudowy ronda złożono interpelację nr 381.2026.</p>':''}
    <h3>Wskaż zdarzenie na mapie</h3><div class="events">
    ${place.zd.map(([,,y,s,v],i)=>`<button data-event="${i}" title="${severity(s)}, pojazdy: ${v}">
      <i class="${s>=2?'no':''}"></i>${y}</button>`).join('')}</div>
    ${button('list',icon('list')+'Wszystkie przejazdy')}</section>`
}

// Original illustrative text, not a record from the hospital.
const fields = [
  ['rowerze','Pojazd','Rower'], ['upadła','Rodzaj zdarzenia','Upadek'],
  ['podczas hamowania','Okoliczności','Hamowanie'], ['ból nadgarstka','Objaw','Ból nadgarstka'],
  ['Wypisana do domu','Skierowanie do szpitala','Nie']
]
function hospitalView() {
  const mark = i => `<mark>${fields[i][0]}</mark>`
  return `<section class="visual paper">
    <article class="note ${notesRead?'read':''}">
      <div class="between"><h3>${icon('hospital')}Notatka SOR</h3><small>Przykład napisany do demo</small></div>
      <blockquote>Pacjentka jechała na ${mark(0)}. Na dojeździe do przejazdu ${mark(1)} ${mark(2)}.
        Zgłasza ${mark(3)}. ${mark(4)} w ortezie.</blockquote>
      <div class="fields">${fields.map(([,name,value])=>`<div>${name}<b>${value}</b></div>`).join('')}</div>
      <div class="between"><strong id="total">${notesRead?'9 039':'0'} / 9 039 notatek</strong>${bar(notesRead?100:0)}</div>
    </article>
    <p>Model językowy odczytał 2 606 notatek, pozostałe – program, który nauczył się na tych odczytach.</p>
    </section><section class="panel">${source('synt','Szpital WCMC · SOR · bez lokalizacji')}
      <div id="audit">${audit()}</div>
      ${button('sor',icon('data',17)+'Jak policzyliśmy urazy?')}
    </section>`
}
function audit() {
  footer(notesRead?'Śródka: sprawdźmy też warunki hamowania. Kto dłużej poczeka na zielone?':
    'Na Śródce sprawdzimy skręt aut. Notatki mogą ujawnić urazy, których nie widać w historii tego przejazdu.',
    notesRead?'next':'read',notesRead?'Zaplanuj konsultacje':'Odczytaj notatki',notesRead?'read':'',notesRead?'arrow':'play')
  return `<h1>${notesRead?'Sprawdźmy też <em>ryzyko upadku.</em>':'Czy wystarczy rozdzielić rowery i auta?'}</h1>
    <div class="audit-row">${icon('pin',23)}<div><small>Policja · Śródka · dane rzeczywiste</small>
      <h3>Sprawdź skręt samochodów</h3><p>We wszystkich 7 zdarzeniach uczestniczył pojazd silnikowy. W 3 ktoś został ciężko ranny.</p></div></div>
    ${notesRead?`<div class="audit-row addition">${icon('plus',23)}<div><small>SOR · 8 100 przypadków bez adresu</small>
      <h3>Dodaj hamowanie i nawierzchnię</h3><p>Po upadku rzadziej kierowano do szpitala niż po zderzeniu lub potrąceniu (2,7% wobec 7,0%). Ale upadków było tyle, że dały <b>64% skierowań.</b></p></div></div>
      <p class="fine">Widoczność świateł, przyczepność i uskoki to hipotezy do wizji lokalnej. Nie wiemy, czy którykolwiek uraz był na Śródce.</p>`:
      `<div class="audit-row"><span>${icon('hospital',23)}</span><div><small>Do sprawdzenia · szpital</small>
        <h3>Co z urazami bez udziału auta?</h3><p>W notatkach z oddziału ratunkowego szukamy przyczyn urazów na rowerach i hulajnogach.</p></div></div>`}`
}
function readNotes() {
  notesRead=false
  render()
  $('.primary').disabled=true
  $('.primary').textContent='Odczytuję notatki…'
  const marks=document.querySelectorAll('mark'), rows=document.querySelectorAll('.fields div')
  animate(4800,k=>{
    const i=Math.floor(k*9)
    if (marks[i]) {
      marks[i].classList.add('on')
      rows[i].classList.add('on')
    }
    const fraction=Math.max(0,(k*9-5)/4)
    $('#total').textContent=fmt(Math.round(fraction*9039))+' / 9 039 notatek'
    $('.bar i').style.width=fraction*100+'%'
  },()=>{
    notesRead=true
    $('#audit').innerHTML=audit()
    header()
  })
}

function askView() {
  const done=phase==='results'
  footer(done?'Z kierowcami omówmy czas oczekiwania. Jak zmierzyć, czy zmienią prędkość?':
    'Śródka: audyt obejmie skręt aut i hamowanie. Przed pilotażem ustalmy, z kim rozmawiać o czasie oczekiwania.',
    done?'next':'simulate',done?'Zaplanuj pomiar':'Uruchom symulację',done?'simulate':'',done?'arrow':'play')
  const groups=['Rowerzyści','Piesi','Seniorzy','Kierowcy']
  return mapHTML()+`<section class="panel">${source('sim','Model decyzyjny PCSS · makieta, nie sondaż')}
    <h1>${done?'O dłuższym postoju zapytajmy <em>kierowców.</em>':'Kto może nie poprzeć osobnego zielonego?'}</h1>
    <p class="question">Czy popierasz osobne zielone dla rowerzystów i pieszych na dużych rondach, jeśli auta poczekają ok. 15 sekund dłużej?</p>
    <div class="between"><div class="switch">${['Cały Poznań','Śródka · 2 km'].map((t,i)=>`<button data-local="${i}" aria-pressed="${i===+local}">${t}</button>`).join('')}</div>
      <b>${fmt(count())} profili</b></div>
    <div id="responses">${done?`<div class="between"><h3>Przykładowe poparcie</h3><strong>${support()}% ogółem</strong></div>
      ${groups.map((g,i)=>{const v=[89,82,71,39][i]+(local?4:0);return `<div class="group">${g}${bar(v)}<b>${v}%</b></div>`}).join('')}`:
      `<p>Każda kropka to fikcyjny profil. Rozmieszczenie odpowiada liczbie mieszkańców osiedli.</p>`}</div>
    <p class="fine">Wszystkie odpowiedzi są przykładowe. 15 sekund to założenie pytania, nie wyliczenie dla Śródki.</p>
    ${button('profiles',icon('users',17)+'Profile i rzeczywiste odpowiedzi PCSS')}</section>`
}
function simulate() {
  phase='edit'
  render()
  phase='running'
  $('.primary').disabled=true
  $('.primary').textContent='Symuluję odpowiedzi…'
  $('#responses').innerHTML=`<h3></h3>${bar(0)}`
  const n=count()
  animate(3600,k=>{
    progress=k
    $('#responses h3').textContent=`${fmt(Math.round(k*n))} / ${fmt(n)} odpowiedzi · przykład`
    $('.bar i').style.width=k*100+'%'
    drawMap()
  },()=>{phase='results';render()})
}

const tasks = [
  ['pin','Policja i mapa','Rzeczywiste','Sprawdź na miejscu, czy skręcający kierowca i rowerzysta widzą się dość wcześnie. Wszystkie 7 zdarzeń dotyczyło pojazdów silnikowych.'],
  ['hospital','Szpital WCMC','Syntetyczne','Sprawdź widoczność świateł, mokrą nawierzchnię i uskoki. To hipotezy z analizy upadków, nie diagnoza ronda.'],
  ['users','Model PCSS','Przykład symulacji','Zapytaj pieszych, rowerzystów i kierowców o osobne zielone kosztem dłuższego postoju aut. Przeprowadź rzeczywiste konsultacje.'],
  ['fiber','Światłowód','Rzeczywiste nagranie','Potwierdź odcinek i sprawdź prędkość drugim urządzeniem. Przez tygodnie porównuj prędkość przed i po zmianie, przez lata – zdarzenia i obrażenia.']
]
function decisionView() {
  footer('Miasto i zarząd dróg: wizja lokalna i decyzja o pilotażu. PCSS i szpital: wsparcie pomiaru i oceny.',
    'download','Pobierz kartę decyzji','','arrow')
  return `<section class="conclusion">
    ${source('draft','Karta decyzji · bezpieczeństwo ruchu')}
    <h1>Rondo Śródka</h1><p>${address} · Poznań</p>
    <h2>Najpierw audyt, potem decyzja o osobnym zielonym.</h2>
    <p>Zleć wizję lokalną i konsultacje. Jeśli potwierdzi się konflikt przy skręcie, przetestuj osobne zielone dla rowerzystów i pieszych.</p>
    <p class="fine">W sprawie przebudowy ronda złożono interpelację nr 381.2026.</p>
    ${button('pilot',icon('list')+'Podział zadań w pilotażu')}
  </section>
  <section class="plan">
    <div class="between"><h2>Zakres zlecenia</h2>${button('home',icon('replay',17)+'Od początku')}</div>
    ${tasks.map(([shape,name,type,text],i)=>`<button data-go="${stages[i][0]}">
      ${icon(shape,24)}<div><h3>${name}<small>${type}</small></h3><p>${text}</p></div>${icon('right',17)}</button>`).join('')}
  </section>`
}

function download() {
  const link=document.createElement('a')
  const text=['Zapytaj Poznań · Karta decyzji dla urzędu · projekt',
    ...Array.from(document.querySelectorAll('.conclusion h1,.conclusion h2,.conclusion p'),el=>el.innerText),
    ...tasks.map(([,name,type,task])=>`${name} (${type})\n${task}`),
    'Prędkość to wskaźnik pośredni, nie dowód poprawy bezpieczeństwa. Przy jednym zdarzeniu rocznie szansa na kwartał bez zdarzenia wynosi 78% nawet bez zmian.',
    ...pilot].join('\n\n')
  link.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}))
  link.download='Karta-decyzji-Srodka.txt'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}

function modal(title,body) {
  $('dialog').innerHTML=`<div class="between"><h2 id="dialog-title">${title}</h2>${tool('close','Zamknij')}</div>${body}`
  $('dialog').showModal()
}
const pilot=[
  'Miasto, zarząd dróg i inżynier ruchu: wizja lokalna, konsultacje, pomiar kontrolny i wybór wariantu.',
  'PCSS: wsparcie modeli, ustalenie położenia kabla i dostępu do czujnika. Propozycja: po dwa tygodnie pomiaru przed zmianą i po niej.',
  'Szpital WCMC: propozycja dodania do notatki skrzyżowania lub odcinka ulicy oraz przybliżonej godziny urazu.'
]
const info = {
  pilot:['Proponowany podział zadań',...pilot],
  method:['Wybór bez podglądania przyszłości',
    'Policja (SEWIK) i miejska mapa 1 572 przejazdów. Każde zdarzenie z udziałem roweru przypisujemy do najbliższego przejazdu w promieniu 20 m.',
    'Wybieramy wyłącznie na podstawie lat 2018–2021: co najmniej 3 zdarzenia na przejeździe. Miejsca pozostają te same przez cały test.',
    'Dla każdego kolejnego roku liczymy, na ilu miejscach od 2022 r. ponownie odnotowano zdarzenie. To nie jest pomiar ryzyka pojedynczej podróży ani skuteczności zmiany świateł.',
    'Śródka jest przykładem z listy, nie zwycięzcą rankingu. Przebudowy ronda dotyczy interpelacja nr 381.2026.'],
  sor:['Jak czytamy dane szpitala?',
    'WCMC · syntetyczne notatki z okresu 2022 – październik 2026. 9 039 notatek opisuje 8 100 przypadków: 74% to rowery, 26% hulajnogi.',
    'Upadki: 79,5% przypadków. Potrącenia: 9,5%. Zderzenia: 3,2%. Nieustalone: 7,7%.',
    'Do szpitala skierowano 2,7% osób po upadkach i 7,0% po zderzeniach lub potrąceniach. Upadków było jednak tak dużo, że odpowiadały za 64% skierowań.',
    'Automatyczny odczyt może mylić zaprzeczenia. W 72% notatek nie ma informacji o kasku. Brak adresów uniemożliwia wskazanie przejazdu.'],
  profiles:['Co naprawdę odpowiedział model PCSS?',
    'Dla osobnego zielonego wszystkie wyniki są przykładowe. Fikcyjne profile nie powstały na podstawie danych GUS. Kolory punktów ilustrują poparcie, nie służą do wyliczania wyników grup.',
    'Tylko dla innego pytania mamy trzy zapisane odpowiedzi modelu decyzyjnego PCSS. Nie są to wypowiedzi mieszkańców.',
    '„Czy popierasz limit 12 km/h dla hulajnóg w centrum i zakaz wypożyczeń w noce z piątku na sobotę i z soboty na niedzielę?”',
    'Emerytka, 74 lata: 95% · Uczeń, 15 lat: 25% · Użytkownik hulajnogi, 34 lata: 13%.'],
  clocks:['Dwa zegary oceny',
    'Przy stałej częstości jednego zdarzenia rocznie szansa na kwartał bez zdarzenia to około 78% (model Poissona). Pusty kwartał nie dowodzi, że zmiana zadziałała.',
    'Po ustaleniu odcinka porównaj pomiar z drugim urządzeniem. Przed i po zmianie sprawdź typową prędkość i próg, którego nie przekracza 85% pojazdów. Porównuj te same dni tygodnia i godziny.',
    'Nagranie z 7 maja 2024 r.: 52 punkty pomiaru na 260 m kabla. Odtwarzamy wykryte ślady, linie są przybliżone. Czujnik nie rozróżnia rodzajów pojazdów i nie wykrywa pieszych ani rowerów.'],
  sources:['Metoda i dane · makieta',
    'Policja i miejska mapa · dane rzeczywiste. W Poznaniu w latach 2018–2024 zarejestrowano 56 871 zdarzeń, w tym 2 589 z rowerem lub hulajnogą i poprawnym GPS. Do testu wchodzą wyłącznie zdarzenia z rowerem. Schemat ronda jest poglądowy.',
    'Szpital WCMC · syntetyczne notatki bez adresu. Lista kontroli na miejscu to propozycja, nie wynik oględzin.',
    'Model decyzyjny PCSS · pokaz symulacji. Rozmieszczenie 2 500 punktów odpowiada ludności 42 osiedli. Wyniki dla zielonego są przykładowe. Strona nie łączy się z modelem.',
    'Światłowód · prawdziwe nagranie z Jana Pawła II. Nie znamy dokładnego odcinka kabla ani błędu pomiaru. Brak podstaw, żeby przypisać ślady do konkretnego przejazdu.']
}
const actions = {
  home(){year=2021; notesRead=sampleSeen=local=showEvents=false;showLabels=true;phase='edit';segment=1;seconds=16;speed=4;go('places')},
  theme(){document.documentElement.dataset.theme=dark()?'light':'dark';header();drawMap()},
  next(){go(stages[stageIndex()+1][0])},
  prev(){go(page==='detail'?'places':stages[stageIndex()-1][0])},
  city(){go('places')},
  srodka(){place=data.przejazdy.find(p=>p.id===siteId);go('detail')},
  close(){$('dialog').close()},
  plus(){changeZoom(1.35)},minus(){changeZoom(1/1.35)},fit:resetView,
  layers(){modal('Warstwy mapy',`<label><input type="checkbox" id="labels" ${showLabels?'checked':''}> Nazwy osiedli</label>
    ${page==='places'?`<label><input type="checkbox" id="events" ${showEvents?'checked':''}> Tło: rowery i hulajnogi · 2018–${year}</label>
    <p>Szare punkty to szerszy zbiór zgłoszeń. Test nadal dotyczy wyłącznie zdarzeń z rowerem.</p>`:''}`)},
  list(){modal('26 przejazdów w Poznaniu',`<p>Liczba zdarzeń rowerowych · 2018–2021. Wybierz miejsce, by poznać całą historię.</p>
    ${ordered().map(p=>`<button class="row" data-site="${p.id}">${p.n} · nr ${p.id}<b>${p.a} ${icon('right',16)}</b></button>`).join('')}`)},
  test:runTest, read:readNotes, simulate, download, play:togglePlayback, sample:showSample
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if (!b || !data) return
  const {action,go:to,site,event,local:area,segment,speed}=b.dataset
  if (to) go(to)
  if (action) {
    if (info[action]) {
      const [title,...lines]=info[action]
      modal(title,lines.map(t=>`<p>${t}</p>`).join(''))
    } else actions[action]()
  }
  if (site) {place=data.przejazdy.find(p=>p.id===+site);go('detail')}
  if (event!==undefined) {
    eventIndex=+event
    $('.events .selected')?.classList.remove('selected')
    b.classList.add('selected')
    drawMap()
  }
  if (area!==undefined) {local=!!+area;phase='edit';render()}
  if (segment!==undefined) chooseSegment(+segment)
  if (speed) changeSpeed(+speed)
})
document.addEventListener('input',e=>{
  const el=e.target
  if (el.id==='labels') {showLabels=el.checked;drawMap()}
  if (el.id==='events') {showEvents=el.checked;drawMap()}
  if (el.id==='seek') {
    if (playing && $('#plot').classList.contains('sample')) togglePlayback()
    seek(+el.value)
  }
})
Promise.all(['data','slady'].map(name=>fetch(`./${name}.json`).then(r=>r.json()))).then(([city,rows])=>{
  data=city
  tracks=rows
  go('places')
}).catch(err=>{
  $('main').textContent='Nie udało się wczytać danych. Otwórz stronę przez serwer HTTP.'
  console.error(err)
})
