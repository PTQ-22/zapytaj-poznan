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
// Cztery źródła odpowiadają na to samo pytanie. Kolejność jest stała.
const sources = [
  ['ask','Mieszkańcy','Kto to poprze, a kto nie?','users','sim','Symulacja · model PCSS','Symulacja'],
  ['places','Policja','Gdzie w mieście to ma znaczenie?','pin','real','Dane rzeczywiste · 2018–2024','Dane rzeczywiste'],
  ['hospital','Szpital','Co dzieje się z poszkodowanymi?','hospital','synt','Dane syntetyczne · notatki SOR','Dane syntetyczne'],
  ['fiber','Światłowód','Jak sprawdzimy, czy zmiana działa?','fiber','real','Rzeczywiste nagranie ulicy','Dane rzeczywiste']
]
const stages = [['overview','Odpowiedź miasta','Cztery źródła','data'],
  ...sources.map(([id,name,,shape,,,kind])=>[id,name,kind,shape]),
  ['decision','Karta decyzji','Dla urzędu','card']]
const questions = {
  hulajnogi:{short:'Hulajnogi w centrum',
    text:'Czy wprowadzić w centrum limit 12 km/h dla hulajnóg i zakaz wypożyczeń w noce z piątku na sobotę i z soboty na niedzielę?',
    sum:'Zmiana ma poparcie poza użytkownikami hulajnóg, ale nie obejmie dzieci, które są dużą częścią poszkodowanych.',
    answers:{
      ask:['22%','korzystających z hulajnóg jest za, seniorów 86%. Spór przebiega między pokoleniami.','Poparcie grup przykładowe · 3 profile policzone naprawdę'],
      places:['237','zdarzeń z hulajnogą w latach 2022–2024, w tym 32 z ciężko rannymi. Najwięcej w 2024 r.: 91.'],
      hospital:['38%','poszkodowanych na hulajnogach ma mniej niż 16 lat. Limit dla wypożyczalni ich nie obejmie.'],
      fiber:['Nie widzi hulajnóg','Czujnik mierzy prędkość aut. Efekt tej zmiany trzeba mierzyć danymi operatorów.']}},
  zielone:{short:'Osobne zielone na rondach',
    text:'Czy dać rowerzystom i pieszym osobne zielone na dużych rondach, jeśli auta poczekają ok. 15 sekund dłużej?',
    sum:'Testować tam, gdzie zdarzenia się powtarzają. Zacząć od audytu, rozmawiać z kierowcami i mierzyć prędkość.',
    answers:{
      ask:['39%','kierowców jest za, pozostałe grupy 71–89%. O dłuższym postoju trzeba rozmawiać z kierowcami.','Wynik przykładowy'],
      places:['22 z 26','przejazdów z historią zdarzeń miało kolejne w latach 2022–2024. Przykład: rondo Śródka.'],
      hospital:['64%','skierowań do szpitala to upadki, nie zderzenia. Samo rozdzielenie rowerów i aut nie wystarczy.'],
      fiber:['56–60 km/h','tyle typowo jadą auta na Jana Pawła II. Zmianę prędkości widać po tygodniach, nie po latach.']}}
}
let q='hulajnogi', custom='', revealed=0, running=false
const seen = new Set()
const set = () => q==='custom'?'zielone':q
const Q = () => questions[set()]
const asked = () => q==='custom'?custom:Q().text
const scooters = () => page==='places' && set()==='hulajnogi'
const address = 'Jana Pawła II / Wyszyńskiego'
const siteId = 13503
let data, tracks, place, page = 'home', year = 2021, phase = 'edit'
let local = false, progress = 0, notesRead = false, sampleSeen = false
let showLabels = true, showEvents = false, eventIndex = -1, ticker
const ordered = () => [place, ...data.przejazdy.filter(p => p !== place)]
const severity = s => ['Bez obrażeń','Lekko ranny','Ciężko ranny','Ofiara śmiertelna'][s]
const count = () => local ? data.mieszkancy.filter(nearby).length : data.mieszkancy.length
const support = () => set()==='hulajnogi' ? 68 : local ? 77 : 73
const stageIndex = () => stages.findIndex(([id]) => id === (page === 'detail' ? 'places' : page))
const completed = () => [revealed===4, ...sources.map(([id])=>seen.has(id)), false]

function header() {
  $('.case').innerHTML = page==='home' ? '<span>Zapytaj miasto o planowaną zmianę</span>' :
    `<span>Pytanie</span><b>${q==='custom'?esc(custom.length>58?custom.slice(0,56)+'…':custom):Q().short}</b>${button('home','Zmień')}`
  $('.actions').innerHTML = button('sources',icon('data',17)+'Metoda i dane') +
    tool('theme',dark()?'Włącz jasny motyw':'Włącz ciemny motyw',dark()?'sun':'moon')
  $('nav').hidden = page==='home'
  document.body.classList.toggle('start',page==='home')
  $('nav').innerHTML = stages.map(([id,title,subtitle,shape],i) => {
    const done = completed()[i]
    return `<button data-go="${id}" ${i===stageIndex()?'aria-current="step"':''} class="${done?'done':''}">
      <span>${icon(done?'check':shape,21)}</span><div>${title}<small>${subtitle}</small></div></button>`
  }).join(icon('right',17))
}
const esc = t => t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const take = id => {const [big,text]=Q().answers[id]; return `<b>${big}</b> ${text}`}

function footer(text, action, label, replay = '', shape = 'play') {
  const inner = !['home','overview'].includes(page)
  $('footer').innerHTML = `<div class="takeaway">${icon('card',26)}<div>
    <small>${{home:'Jak to działa',overview:'Odpowiedź miasta',decision:'Projekt rekomendacji'}[page]||'Odpowiedź tego źródła'}</small>${text}</div></div>
    <div class="buttons">${inner ? button('overview',icon('back',17)+'Wszystkie odpowiedzi','ghost') : ''}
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
  running = false
  $('main').innerHTML = {home:homeView, overview:overviewView, places:()=>scooters()?scooterView():placesView(), detail:siteView, hospital:hospitalView,
    ask:askView, fiber:fiberView, decision:decisionView}[page]()
  if ($('canvas')) initMap()
  if (page==='fiber') setupPlayer()
  if (page==='places') scooters()?updateScooters():updateTest()
  window.scrollTo(0,0)
}

function go(to) {
  $('dialog').close()
  page = to
  eventIndex = -1
  if (set()==='hulajnogi') local=false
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

function homeView() {
  footer('Na to samo pytanie odpowiadają po kolei cztery źródła. Z ich odpowiedzi powstaje karta decyzji.','askCity','Zapytaj Poznań')
  return `<section class="home-box">
    <h1>O jaką zmianę chcesz <em>zapytać Poznań?</em></h1>
    <textarea id="question" rows="3" maxlength="300" aria-label="Pytanie do miasta">${esc(asked())}</textarea>
    <div class="presets">${Object.entries(questions).map(([id,x])=>`<button data-q="${id}" aria-pressed="${q===id}">${x.short}</button>`).join('')}
      <small>albo wpisz własne pytanie</small></div>
    <div class="who">${sources.map(([,name,ask,shape,kind,label])=>`<div>${icon(shape,24)}<b>${name}</b><p>${ask}</p>
      <small class="k-${kind}">${label}</small></div>`).join('')}</div>
  </section>`
}

const work = ['Symuluję odpowiedzi 2 500 profili…','Przeszukuję 56 871 zdarzeń…','Czytam 9 039 notatek…','Analizuję nagranie ze światłowodu…']
function overviewView() {
  overviewFooter()
  return `<section class="answer">
    <p class="asked">${icon('ask',22)}${esc(asked())}</p>
    ${q==='custom'?'<p class="fine">Makieta ma przygotowane odpowiedzi na dwa pytania. Dla własnego pytania pokazujemy odpowiedź przykładową.</p>':''}
    <div class="cards">${sources.map(([id,name,ask,shape,kind,label],i)=>{
      const [big,text,note]=Q().answers[id]
      return `<button class="card ${i<revealed?'done':''}" data-go="${id}" id="card${i}">
        <h3>${icon(shape,22)}${name}</h3>
        <p class="sub">${ask}</p><small class="k-${kind}">${label}</small>
        <div class="reply"><strong class="${big.length>9?'long':''}">${big}</strong><p>${text}</p>${note?`<small>${note}</small>`:''}</div>
        <div class="wait"><span>${work[i]}</span>${bar(0)}</div>
        <span class="more">Zobacz, skąd to wiemy ${icon('right',16)}</span></button>`}).join('')}</div>
  </section>`
}
function overviewFooter() {
  if (revealed===4) footer(Q().sum,'card','Złóż kartę decyzji','ask4','arrow')
  else footer('Każde źródło odpowiada na inną część pytania. Żadne samo nie wystarcza do decyzji.','ask4',running?'Źródła odpowiadają…':'Zapytaj cztery źródła')
  $('.primary').disabled=running
}
function askSources() {
  revealed=0; render(); running=true; overviewFooter()
  const each=1500
  animate(each*4,k=>{
    const t=k*4, i=Math.min(3,Math.floor(t))
    document.querySelectorAll('.card').forEach((c,j)=>{
      c.classList.toggle('run',j===i&&k<1); c.classList.toggle('done',j<i||k===1)
      if (j===i) c.querySelector('.bar i').style.width=(t-i)*100+'%'
    })
  },()=>{revealed=4; running=false; header(); overviewFooter()})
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
    `<h1>Gdzie w mieście <em>zdarzenia się powtarzają?</em></h1>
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
  if (done) {seen.add('places'); footer(take('places'),'next','Następne źródło: szpital','test','arrow')}
  else {
    footer('Policja wie, gdzie doszło do zdarzeń. Sprawdzamy, czy te same miejsca wracają.',
      'test',running?'Sprawdzam kolejne lata…':'Sprawdź lata 2022–2024')
    $('.primary').disabled=running
  }
  drawMap()
}

function runTest() {
  year=2021
  header()
  scooters()?updateScooters(true):updateTest(true)
  animate(4200,k=>{
    const y=2021+Math.floor(k*3)
    if (y!==year) {year=y; scooters()?updateScooters(true):updateTest(true)}
  },header)
}

const byYear = y => data.zdarzenia.filter(z=>z[3]&&z[2]<=y)
function scooterView() {
  return mapHTML()+`<section class="panel">
    ${source('real','Policja · SEWIK · zdarzenia z hulajnogą')}
    <div id="intro"></div>
    <div class="test"><h3>Zdarzenia z hulajnogą rok po roku</h3>
      <div class="years">${[2022,2023,2024].map(y=>`<div id="y${y}"><small>${y}</small><b>?</b></div>`).join('')}
        <div id="ysum"><small>Razem</small><b>?</b></div></div>
      <div id="score" aria-live="polite"></div></div>
    <p class="hint">${icon('info',21)}Baza policji nie mówi, czy hulajnoga była wypożyczona.</p>
  </section>`
}
function updateScooters(running=false) {
  const done=year===2024, n=byYear(year).length
  $('#intro').innerHTML = done ? `<h1><em>237 zdarzeń</em> z hulajnogą w trzy lata.</h1>
    <p>W 32 z nich ktoś został ciężko ranny. Punkty skupiają się w śródmieściu.</p>` :
    `<h1>Gdzie dochodzi do <em>zdarzeń z hulajnogą?</em></h1>
    <p>Policja wyróżnia hulajnogi elektryczne od 2022 r. Pokazujemy każde zgłoszone zdarzenie z poprawną lokalizacją.</p>`
  for (let y=2022;y<=2024;y++) {
    const el=$('#y'+y)
    el.classList.toggle('revealed',year>=y)
    el.querySelector('b').textContent = year>=y ? byYear(y).length-byYear(y-1).length : '?'
  }
  $('#ysum').classList.toggle('revealed',done)
  $('#ysum b').textContent = done ? n : '?'
  $('#score').innerHTML = done ? 'Strefę i godziny zakazu warto ustalić na podstawie tej mapy, nie granic administracyjnych.' :
    year===2021 ? 'Odtwórz trzy lata zgłoszeń na mapie miasta.' : `<strong>${n}</strong> zdarzeń do końca ${year} r.`
  if (done) {seen.add('places'); footer(take('places'),'next','Następne źródło: szpital','test','arrow')}
  else {
    footer('Policja wie, gdzie doszło do zdarzeń. Sprawdzamy, czy problem jest tam, gdzie planujemy zmianę.',
      'test',running?'Odtwarzam zgłoszenia…':'Odtwórz lata 2022–2024')
    $('.primary').disabled=running
  }
  drawMap()
}

function siteView() {
  const main = place.id===siteId
  footer(main?'Rondo Śródka: 7 zdarzeń z rowerem, każde z udziałem pojazdu silnikowego.':
    'To inny przejazd z tej samej listy. Pełną analizę pokazujemy na przykładzie Śródki.',
    main?'next':'srodka',main?'Następne źródło: szpital':'Otwórz rondo Śródka','','arrow')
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
const notes = {
  zielone:{text:['Pacjentka jechała na ','. Na dojeździe do przejazdu ',' ','. Zgłasza ','. ',' w ortezie.'],
    fields:[['rowerze','Pojazd','Rower'],['upadła','Rodzaj zdarzenia','Upadek'],['podczas hamowania','Okoliczności','Hamowanie'],
      ['ból nadgarstka','Objaw','Ból nadgarstka'],['Wypisana do domu','Skierowanie do szpitala','Nie']]},
  hulajnogi:{text:['Chłopiec, ',', jechał na ','. ',' po najechaniu na krawężnik, ','. Stłuczenie głowy. ','.'],
    fields:[['14 lat','Wiek','14 lat'],['hulajnodze elektrycznej','Pojazd','Hulajnoga elektryczna'],['Upadł','Rodzaj zdarzenia','Upadek'],
      ['bez kasku','Kask','Brak'],['Wypisany do domu','Skierowanie do szpitala','Nie']]}
}
function hospitalView() {
  const {text,fields}=notes[set()]
  return `<section class="visual paper">
    <article class="note ${notesRead?'read':''}">
      <div class="between"><h3>${icon('hospital')}Notatka SOR</h3><small>Przykład napisany do demo</small></div>
      <blockquote>${text.map((t,i)=>t+(fields[i]?`<mark>${fields[i][0]}</mark>`:'')).join('')}</blockquote>
      <div class="fields">${fields.map(([,name,value])=>`<div>${name}<b>${value}</b></div>`).join('')}</div>
      <div class="between"><strong id="total">${notesRead?'9 039':'0'} / 9 039 notatek</strong>${bar(notesRead?100:0)}</div>
    </article>
    <p>Model językowy odczytał 2 606 notatek, pozostałe – program, który nauczył się na tych odczytach.</p>
    </section><section class="panel">${source('synt','Szpital WCMC · SOR · bez lokalizacji')}
      <div id="audit">${audit()}</div>
      ${button('sor',icon('data',17)+'Jak policzyliśmy urazy?')}
    </section>`
}
const auditText = {
  zielone:{ask:'Czy wystarczy rozdzielić rowery i auta?',done:'Sprawdźmy też <em>ryzyko upadku.</em>',
    police:['Policja · Śródka · dane rzeczywiste','Sprawdź skręt samochodów','We wszystkich 7 zdarzeniach uczestniczył pojazd silnikowy. W 3 ktoś został ciężko ranny.'],
    sor:['Dodaj hamowanie i nawierzchnię','Po upadku rzadziej kierowano do szpitala niż po zderzeniu lub potrąceniu (2,7% wobec 7,0%). Ale upadków było tyle, że dały <b>64% skierowań.</b>'],
    fine:'Widoczność świateł, przyczepność i uskoki to hipotezy do wizji lokalnej. Nie wiemy, czy którykolwiek uraz był na Śródce.'},
  hulajnogi:{ask:'Kto trafia na SOR po wypadku na hulajnodze?',done:'Duża część poszkodowanych to <em>dzieci.</em>',
    police:['Policja · cały Poznań · dane rzeczywiste','237 zgłoszonych zdarzeń','Policja widzi tylko zgłoszone zdarzenia. Samotne upadki zwykle do niej nie trafiają.'],
    sor:['Co czwarty uraz to hulajnoga','26% przypadków to hulajnogi. <b>38% poszkodowanych na hulajnogach ma mniej niż 16 lat</b> (wszystkie hulajnogi, także dziecięce).'],
    fine:'Alkohol potwierdzono w 0,9% przypadków (2,5% nocą), ale 81% notatek nic o nim nie mówi. Notatki nie mają adresu, więc nie wiemy, ile urazów było w centrum.'}
}
function audit() {
  const a=auditText[set()]
  if (notesRead) seen.add('hospital')
  footer(notesRead?take('hospital'):'Szpital widzi każdego, kto trafił na SOR, także po samotnym upadku. Lekarz zapisuje to wolnym tekstem.',
    notesRead?'next':'read',notesRead?'Następne źródło: światłowód':'Odczytaj notatki',notesRead?'read':'',notesRead?'arrow':'play')
  return `<h1>${notesRead?a.done:a.ask}</h1>
    <div class="audit-row">${icon('pin',23)}<div><small>${a.police[0]}</small><h3>${a.police[1]}</h3><p>${a.police[2]}</p></div></div>
    ${notesRead?`<div class="audit-row addition">${icon('plus',23)}<div><small>SOR · 8 100 przypadków bez adresu</small>
      <h3>${a.sor[0]}</h3><p>${a.sor[1]}</p></div></div><p class="fine">${a.fine}</p>`:
      `<div class="audit-row"><span>${icon('hospital',23)}</span><div><small>Do sprawdzenia · szpital</small>
        <h3>Co z urazami, których policja nie widzi?</h3><p>W notatkach z oddziału ratunkowego szukamy przyczyn urazów na rowerach i hulajnogach.</p></div></div>`}`
}
function readNotes() {
  notesRead=false
  render()
  $('.primary').disabled=true
  $('.primary').textContent='Odczytuję notatki…'
  const marks=document.querySelectorAll('mark'), rows=document.querySelectorAll('.fields div'), fields=notes[set()].fields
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

const people = {
  zielone:{ask:'Kto może nie poprzeć osobnego zielonego?',done:'O dłuższym postoju zapytajmy <em>kierowców.</em>',
    groups:[['Rowerzyści',89],['Piesi',82],['Seniorzy',71],['Kierowcy',39]],
    fine:'Wszystkie odpowiedzi są przykładowe. 15 sekund to założenie pytania, nie wyliczenie dla konkretnego ronda.'},
  hulajnogi:{ask:'Kto poprze ograniczenia dla hulajnóg?',done:'Spór przebiega <em>między pokoleniami.</em>',
    groups:[['Seniorzy',86],['Piesi',73],['Uczniowie',49],['Korzystający z hulajnóg',22]],
    fine:'Poparcie grup jest przykładowe. Trzy profile to rzeczywiste odpowiedzi modelu PCSS na to pytanie.'}
}
function askView() {
  const done=phase==='results', p=people[set()], area=set()==='zielone'
  if (done) seen.add('ask')
  footer(done?take('ask'):'Symulacja nie zastępuje konsultacji. Podpowiada, z kim trzeba rozmawiać, zanim zmiana zostanie ogłoszona.',
    done?'next':'simulate',done?'Następne źródło: policja':'Uruchom symulację',done?'simulate':'',done?'arrow':'play')
  return mapHTML()+`<section class="panel">${source('sim','Model decyzyjny PCSS · makieta, nie sondaż')}
    <h1>${done?p.done:p.ask}</h1>
    <div class="between">${area?`<div class="switch">${['Cały Poznań','Śródka · 2 km'].map((t,i)=>`<button data-local="${i}" aria-pressed="${i===+local}">${t}</button>`).join('')}</div>`:'<span>Cały Poznań</span>'}
      <b>${fmt(count())} profili</b></div>
    <div id="responses">${done?`<div class="between"><h3>Przykładowe poparcie</h3><strong>${support()}% ogółem</strong></div>
      ${p.groups.map(([g,n])=>{const v=n+(local?4:0);return `<div class="group ${v<50?'low':''}">${g}${bar(v)}<b>${v}%</b></div>`}).join('')}
      ${area?'':`<div class="pcss">${source('real','Odpowiedzi modelu PCSS · policzone naprawdę')}
        <p>Emerytka, 74 lata <b>95%</b> · Uczeń, 15 lat <b>25%</b> · Użytkownik hulajnogi, 34 lata <b>13%</b></p></div>`}`:
      `<p>Każda kropka to fikcyjny profil mieszkańca. Rozmieszczenie odpowiada liczbie mieszkańców osiedli.</p>`}</div>
    <p class="fine">${p.fine}</p>
    ${button('profiles',icon('users',17)+'Jak powstają profile?')}</section>`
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

const cards = {
  zielone:{title:'Rondo Śródka',sub:address+' · Poznań',head:'Najpierw audyt, potem decyzja o osobnym zielonym.',
    text:'Zleć wizję lokalną i konsultacje. Jeśli potwierdzi się konflikt przy skręcie, przetestuj osobne zielone dla rowerzystów i pieszych.',
    fine:'W sprawie przebudowy ronda złożono interpelację nr 381.2026.',
    tasks:['Zapytaj pieszych, rowerzystów i kierowców o osobne zielone kosztem dłuższego postoju aut. Przeprowadź rzeczywiste konsultacje.',
      'Sprawdź na miejscu, czy skręcający kierowca i rowerzysta widzą się dość wcześnie. Wszystkie 7 zdarzeń dotyczyło pojazdów silnikowych.',
      'Sprawdź widoczność świateł, mokrą nawierzchnię i uskoki. To hipotezy z analizy upadków, nie diagnoza ronda.',
      'Potwierdź odcinek kabla i sprawdź prędkość drugim urządzeniem. Przez tygodnie porównuj prędkość przed zmianą i po niej, przez lata zdarzenia i obrażenia.']},
  hulajnogi:{title:'Hulajnogi w centrum',sub:'Limit 12 km/h i zakaz wypożyczeń w noce weekendowe',head:'Konsultować, ale osobno zająć się dziećmi.',
    text:'Zmiana dotyczy wypożyczanych hulajnóg. Przed uchwałą porozmawiaj z ich użytkownikami i ustal z operatorami, jak mierzyć efekt.',
    fine:'Karta jest projektem. Symulacja nie zastępuje konsultacji, a dane szpitalne są syntetyczne.',
    tasks:['Zaproś do konsultacji użytkowników hulajnóg i uczniów. To grupy z najniższym poparciem w symulacji.',
      'Sprawdź na mapie 237 zdarzeń, ile było w planowanej strefie i w noce weekendowe, zanim ustalisz jej granice.',
      'Zaplanuj osobne działania dla dzieci: to 38% poszkodowanych na hulajnogach, a limit dla wypożyczalni ich nie obejmie.',
      'Światłowód nie widzi hulajnóg. Do pomiaru efektu potrzebne są dane operatorów o prędkości i przejazdach.']}
}
function decisionView() {
  const c=cards[set()]
  footer('Kartę składają cztery odpowiedzi na jedno pytanie. Decyzję podejmuje urząd.','download','Pobierz kartę decyzji','','arrow')
  return `<section class="conclusion">
    ${source('draft','Karta decyzji · bezpieczeństwo ruchu')}
    <h1>${c.title}</h1><p>${c.sub}</p>
    <h2>${c.head}</h2>
    <p>${c.text}</p>
    <p class="fine">${c.fine}</p>
    ${button('pilot',icon('list')+'Podział zadań w pilotażu')}
  </section>
  <section class="plan">
    <div class="between"><h2>Co wynika z każdego źródła</h2>${button('home',icon('replay',17)+'Nowe pytanie')}</div>
    ${sources.map(([id,name,,shape,kind,label],i)=>`<button data-go="${id}">
      ${icon(shape,24)}<div><h3>${name}<small class="k-${kind}">${label}</small></h3><p>${c.tasks[i]}</p></div>${icon('right',17)}</button>`).join('')}
  </section>`
}

function download() {
  const link=document.createElement('a')
  const text=['Zapytaj Poznań · Karta decyzji dla urzędu · projekt',
    ...Array.from(document.querySelectorAll('.conclusion h1,.conclusion h2,.conclusion p'),el=>el.innerText),
    ...sources.map(([,name,,,,label],i)=>`${name} (${label})\n${cards[set()].tasks[i]}`),
    'Prędkość to wskaźnik pośredni, nie dowód poprawy bezpieczeństwa. Przy jednym zdarzeniu rocznie szansa na kwartał bez zdarzenia wynosi 78% nawet bez zmian.',
    ...pilot].join('\n\n')
  link.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}))
  link.download='Karta-decyzji.txt'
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
  profiles:['Jak powstają profile?',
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
    'Model decyzyjny PCSS · pokaz symulacji. Rozmieszczenie 2 500 punktów odpowiada ludności 42 osiedli. Poparcie grup jest przykładowe. Rzeczywiste odpowiedzi modelu mamy dla trzech profili i pytania o hulajnogi. Strona nie łączy się z modelem.',
    'Światłowód · prawdziwe nagranie z Jana Pawła II. Nie znamy dokładnego odcinka kabla ani błędu pomiaru. Brak podstaw, żeby przypisać ślady do konkretnego przejazdu.']
}
const actions = {
  home(){go('home')},
  askCity(){
    const t=$('#question').value.trim()
    if (!t) return $('#question').focus()
    if (t!==asked()) {q='custom'; custom=t}
    year=2021; notesRead=sampleSeen=local=showEvents=false; showLabels=true; phase='edit'; segment=1; seconds=16; speed=4
    seen.clear(); revealed=0
    go('overview'); askSources()
  },
  ask4:askSources, overview(){go('overview')}, card(){go('decision')},
  theme(){document.documentElement.dataset.theme=dark()?'light':'dark';header();drawMap()},
  next(){seen.add(page==='detail'?'places':page); go(stages[stageIndex()+1][0])},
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
  const {action,go:to,site,event,local:area,segment,speed,q:preset}=b.dataset
  if (preset) {q=preset; render()}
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
  go('home')
}).catch(err=>{
  $('main').textContent='Nie udało się wczytać danych. Otwórz stronę przez serwer HTTP.'
  console.error(err)
})
