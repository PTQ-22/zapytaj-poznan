const $ = sel => document.querySelector(sel)
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const tools = (name,title,body) => `<button class="icon" data-action="${name}" title="${title}" aria-label="${title}">${body}</button>`
const tool = (name,title) => tools(name,title,icon(name))
const go = (to,text,cls='primary') => `<button class="${cls}" data-go="${to}">${text}${icon('arrow')}</button>`
const action = (id,text,cls='text') => `<button data-action="${id}" class="${cls}">${text}</button>`
const note = text => `<div class="note">${icon('info',16)}<span>${text}</span></div>`
const bar = (n,cls='') => `<div class="bar ${cls}"><i style="width:${n}%"></i></div>`
const tabs = [['ask','Zapytaj miasto','ask'],['places','Miejsca','map'],['hospital','Szpital','hospital'],['fiber','Światłowód','fiber']]
const questions = [
  'Czy popierasz limit 12 km/h dla hulajnóg w centrum i zakaz wypożyczeń w noce z piątku na sobotę i z soboty na niedzielę?',
  'Czy popierasz osobne zielone dla rowerzystów i pieszych na dużych rondach, jeśli samochody poczekają ok. 15 sekund dłużej?'
]
const scenarios = ['Hulajnogi w centrum','Zielone na rondach']
const srodka = 13503
const stages = [
  ['ask','Zapytaj miasto','Jak mieszkańcy przyjmą zmianę?','sim','Profile syntetyczne + model PCSS'],
  ['places','Miejsca','Gdzie dochodzi do zdarzeń?','real','Policja + mapa dróg rowerowych'],
  ['hospital','Szpital','Co dzieje się z człowiekiem?','synt','Notatki SOR · szpital WCMC'],
  ['fiber','Światłowód','Jak szybko jeżdżą pojazdy?','real','Czujnik w kablu · Jana Pawła II'],
  ['decision','Karta decyzji','Co miasto ma zrobić?','all','Wszystkie cztery źródła']
]
const kindName = {real:'Dane rzeczywiste',synt:'Dane hackathonu · syntetyczne',sim:'Symulacja',all:'Razem'}
const stageOf = p => ({ask:0,places:1,detail:1,hospital:2,fiber:3,decision:4})[p] ?? -1
const seen = new Set()
let asked=false, chosen=false, askedResult=''
// Przejście między etapami: czego bieżące źródło nie powie i kto odpowie dalej.
const bridge = (text,to,label) => `<div class="bridge"><p>${text}</p>
  <button class="primary" data-go="${to}">${label}${icon('arrow')}</button></div>`
let data, tracks, place, page='ask', phase='edit', local=false, question=questions[0]
let year=2021, timer, progress=0, eventIndex=-1, showLabels=true, ticker, finished=false
const prefers = matchMedia('(prefers-color-scheme: dark)')
const dark = () => (document.documentElement.dataset.theme || (prefers.matches?'dark':'light'))==='dark'
const ordered = () => [place,...data.przejazdy.filter(p=>p!==place)]
const count = () => local?data.mieszkancy.filter(nearby).length:2500
const profiles = n => `${fmt(n)} ${n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'profile':'profili'}`
const scenario = () => questions.indexOf(question)
const support = () => (scenario()===0?68:scenario()===1?73:61)+(local?4:0)
const severity = s => ['Bez obrażeń','Lekko ranny','Ciężko ranny','Ofiara śmiertelna'][s]
const locationTitle = () => place.id===srodka?'Jana Pawła II / Wyszyńskiego':`Przejazd nr ${place.id} · Poznań`

function header() {
  $('nav').innerHTML=''
  $('#actions').innerHTML=`<button class="text srcbtn" data-go="data" ${page==='data'?'aria-current="page"':''}>${icon('data',18)}Wszystkie źródła</button>`+tools('theme','Zmień motyw',icon(dark()?'sun':'moon'))
  const now=stageOf(page)
  if (now>=0) seen.add(now)
  const done=[asked&&askedResult,chosen&&`${place.n} · ${place.zd.length} zdarzeń`,notesRead&&'Upadki dają 64% skierowań','Mediana 56–60 km/h','Karta dla urzędu']
  $('#rail').innerHTML=stages.map(([id,title,ask,kind,source],i)=>{
    const ok=i!==now&&seen.has(i)&&done[i]
    return `<button class="stage ${i===now?'now':''} ${ok?'ok':''}" data-go="${id}" ${i===now?'aria-current="step"':''}>
      <b>${ok?icon('check',15):i+1}</b>
      <span class="what"><strong>${title}</strong><em>${ok?done[i]:ask}</em></span>
      <span class="from"><i class="${kind}"></i><span><small>${kindName[kind]}</small>${source}</span></span>
    </button>`}).join(`<span class="link">${icon('right',18)}</span>`)
}
function navigate(to) {
  clearInterval(timer);timer=null
  cancelAnimationFrame(ticker)
  if (phase==='running') phase='edit'
  if (to==='ask'&&page==='ask') phase='edit'
  if (to==='detail') eventIndex=-1
  if (to!=='places') finished=false
  page=to
  render()
}
function render() {
  observer.disconnect()
  header()
  const view = {ask:consult,places:placesPanel,detail:sitePanel,hospital:hospitalView,fiber:fiberView,decision:decisionView,data:sourcesView}
  const mapPage=['ask','places','detail'].includes(page)
  $('#app').className=mapPage?'workspace':'document'
  $('#app').innerHTML=mapPage?`<aside class="panel ${page==='ask'?phase:page}">${view[page]()}</aside>${mapHTML()}`:view[page]()
  $('#app').scrollTop=0
  if (innerWidth<=740) window.scrollTo(0,0)
  if (mapPage) initMap()
  if (page==='ask'&&phase==='edit') $('[data-action=run]').disabled=!question.trim()
  if (page==='places') updateYear()
  if (page==='fiber') setupPlayer()
}
function consult() {
  if (phase==='results') return results()
  if (phase==='running') return `<div class="running">
    <div class="scan">${icon('users',42)}</div><div class="eyebrow">Model decyzyjny PCSS</div>
    <h1>Pytam mieszkańców…</h1>
    <p>${esc(question)}</p>
    <div class="between"><strong id="progress">0 / ${fmt(count())}</strong><b id="pct">0%</b></div>
    ${bar(0)}<p>Symulacja odpowiedzi profili syntetycznych</p>
    ${action('edit','Anuluj symulację','secondary')}</div>`
  return `<div class="intro">
    <div class="eyebrow"><i></i>Bezpieczeństwo ruchu</div>
    <h1>Jak zareaguje <br>Poznań<span>?</span></h1>
    <p>Sprawdź, jak różne grupy mieszkańców mogą przyjąć planowaną zmianę.</p>
    </div>
    <div class="block"><h3>Wybierz scenariusz</h3>
    <div class="scenarios">${scenarios.map((s,i)=>`<button data-q="${i}" aria-pressed="${scenario()===i}">
      ${scene(i)}<b>${s}</b><i>${icon('check',14)}</i></button>`).join('')}</div></div>
    <div class="block"><div class="between"><label for="question">Twoje pytanie</label>${action('clear','Wyczyść')}</div>
    <textarea id="question" maxlength="420" placeholder="Wpisz pytanie o planowaną zmianę…" rows="4">${esc(question)}</textarea></div>
    <div class="block"><label for="scope">Kogo zapytać?</label>${scope()}</div>
    <div class="submit">${action('run',`Uruchom symulację ${icon('arrow')}`,'primary')}
      ${src('sim','Profile syntetyczne rozmieszczone według ludności osiedli · odpowiada model decyzyjny PCSS · to nie sondaż')}</div>`
}
function scope() {
  return `<div class="select">${icon('pin',19)}
    <select id="scope" aria-label="Zasięg symulacji">
      <option value="0" ${local?'':'selected'}>Cały Poznań · 2 500 profili</option>
      <optgroup label="Okolica przejazdu · 2 km">
      ${ordered().map(p=>`<option value="${p.id}" ${local&&p===place?'selected':''}>${p.n} · 2 km${p.id===srodka?'':' · #'+p.id}</option>`).join('')}
      </optgroup>
    </select>${icon('down',18)}</div>`
}
function run() {
  if (!question.trim()) return $('#question').focus()
  question=question.trim();phase='running';progress=0;render()
  const start=performance.now()
  function frame(t) {
    progress=Math.max(0,Math.min(1,(t-start)/3500))
    $('#progress').textContent=fmt(Math.floor(count()*progress))+' / '+fmt(count())
    $('#pct').textContent=Math.floor(progress*100)+'%'
    $('.bar i').style.width=progress*100+'%'
    drawMap()
    if (progress<1) ticker=requestAnimationFrame(frame)
    else {phase='results';asked=true;askedResult=support()+'% poparcia w symulacji';render()}
  }
  ticker=requestAnimationFrame(frame)
}
function results() {
  const first=scenario()===0
  const values=first?[86,73,49,22]:scenario()===1?[89,82,71,39]:[77,68,60,43]
  const names=first?['Seniorzy','Piesi','Uczniowie','Korzystający z hulajnóg']:['Rowerzyści','Piesi','Seniorzy','Kierowcy']
  const persons=first?[95,25,13]:scenario()===1?[84,91,46]:[79,58,38]
  return `<div class="between">${action('edit',icon('back',17)+' Zmień pytanie')}<small class="tag">Symulacja, nie sondaż</small></div>
    <h2>${scenarios[scenario()]||'Własne pytanie'}</h2>
    <p class="quote">${esc(question)}</p>${scope()}
    <div class="result"><strong>${support()}%</strong><span>poparcia<br><small>Wynik przykładowy</small></span></div>
    <div class="between"><h3>Poparcie według grup</h3><small>Przykład</small></div>
    <div class="groups">${names.map((n,i)=>`<div>${n}${bar(values[i]+(local?4:0),'green')}<b>${values[i]+(local?4:0)}%</b></div>`).join('')}</div>
    <div class="between"><h3>Profile syntetyczne</h3><small>${first?'Odpowiedzi PCSS':'Przykład'}</small></div>
    <div class="people">${['Emerytka, 74 lata','Uczeń, 15 lat','Użytkownik hulajnogi, 34 lata'].map((n,i)=>`<div>${avatar(i)}<span>${n}</span><b>${persons[i]}%</b></div>`).join('')}</div>
    <p class="cost">${first?'Trzy profile to odpowiedzi modelu PCSS, poparcie grup jest przykładowe.':'Wartości przykładowe dla tego pytania.'} ${fmt(count())} zapytań, ok. ${(count()*640/1e6).toFixed(1).replace('.',',')} mln tokenów.</p>
    <div class="submit">${local?go('detail','Wróć do przejazdu'):bridge('Symulacja podpowiada, między którymi grupami może być spór. O miejscu zmiany nie decyduje poparcie: gdzie zdarzenia faktycznie się powtarzają?','places','Krok 2: sprawdź dane policji')}</div>`
}
function placesPanel() {
  return `<div class="eyebrow"><i></i>Zdarzenia z rowerem · Policja</div>
    <h1>${finished?'25 kolejnych miejsc':'Gdzie zdarzenia się powtarzają?'}</h1>
    <ol class="how">
      <li>Cofamy się do końca 2021 r. Zdarzenia z udziałem roweru z bazy policji przypisujemy do najbliższego przejazdu rowerowego (do 20 m).</li>
      <li>Zaznaczamy <b>26 przejazdów</b>, przy których w latach 2018–2021 były co najmniej 3 zdarzenia.</li>
      <li>Sprawdzamy, czy mielibyśmy rację: co stało się tam w latach 2022–2024?</li>
    </ol>
    <div class="box timeline">
      <div class="between"><h3>Test na kolejnych latach</h3><b id="years"></b></div>
      <input type="range" min="2021" max="2024" value="${year}" id="year" aria-label="Pokaż zdarzenia do roku">
      <div class="ticks">${[2021,2022,2023,2024].map(y=>`<button data-year="${y}">${y}</button>`).join('')}</div>
      ${action('years','', 'primary')}
    </div>
    <div id="recurrence"></div>
    <div class="between"><h3>Wybierz przejazd do analizy</h3>${action('all',`Wszystkie (26) ${icon('list',17)}`)}</div>
    <div id="sites"></div>`
}
function siteRow(p) {
  const n=p.zd.filter(z=>z[2]<=year).length
  return `<button class="site ${p.id===srodka?'featured':''}" data-site="${p.id}">
    ${icon('pin',19)}<span>${p.n}<small>${p.id===srodka?'Jana Pawła II / Wyszyńskiego':'Przejazd nr '+p.id}</small></span>
    <b>${n}</b>${icon('right',18)}</button>`
}
function updateYear() {
  $('#year').value=year
  $('#years').textContent='2018–'+year
  const n=data.przejazdy.filter(p=>p.zd.some(z=>z[2]>2021&&z[2]<=year)).length
  $('[data-action=years]').innerHTML=timer?icon('pause')+' Pauza':year===2024?icon('replay')+' Odtwórz ponownie':icon('play',17)+' Sprawdź lata 2022–2024'
  $('#recurrence').innerHTML=`<div class="result"><strong>${year===2021?26:n+'<em> / 26</em>'}</strong><span>${year===2021?'przejazdów z co najmniej<br>3 zdarzeniami do 2021 r.':'z nich miało kolejne<br>zdarzenie od 2022 r.'}</span></div>`+
    (year===2024?`<h3>Średnia na przejazd · 2022–2024</h3>
      <div class="groups"><div>Wcześniej ≥ 3${bar(92,'red')}<b>2,3</b></div><div>Wcześniej 1–2${bar(24)}<b>0,6</b></div></div>
      <p class="verdict"><b>Wybór z 2021 r. się potwierdził:</b> na tych przejazdach było potem prawie cztery razy więcej zdarzeń niż na przejazdach z krótszą historią.</p>`:
      '')
  $('#sites').innerHTML=ordered().slice(finished?1:0,finished?3:2).map(siteRow).join('')
  drawMap()
}
function setYear(n,stop=true) {
  if (stop||n===2024) {clearInterval(timer);timer=null}
  year=n;updateYear()
}
function playYears() {
  if (timer) return setYear(year)
  if (year===2024) setYear(2021)
  timer=setInterval(()=>setYear(year+1,false),1250)
  updateYear()
}
function sitePanel() {
  const all=place.zd.length, heavy=place.zd.filter(z=>z[3]>=2).length
  return `<div class="between">${action('city',icon('back',17)+' Wszystkie miejsca')}<small class="tag">2018–2024</small></div>
    <h1>${place.n}</h1><p>${locationTitle()}</p>
    <div class="stats"><div><b>${all}</b>zdarzeń</div><div><b>${heavy}</b>z ciężko rannymi lub zabitymi</div></div>
    ${place.id===srodka?'<p>We wszystkich 7 zdarzeniach z rowerem uczestniczył pojazd silnikowy.</p>':''}
    <h3>Historia przy przejeździe</h3>
    <div class="events">${place.zd.map(([, ,y,s,v],i)=>`<button data-event="${i}"><b>${y}</b><i class="dot ${s>=2?'no':''}"></i>${severity(s)}<small>${v} poj.</small></button>`).join('')}</div>
    <div class="submit">${bridge((place.id===srodka?'Wszystkie zgłoszenia stąd to zdarzenia z pojazdem silnikowym. ':'Policja zna zgłoszone zdarzenia, samotne upadki zwykle do niej nie trafiają. ')+'Czy wystarczy więc zapobiegać zderzeniom?','hospital','Krok 3: sprawdź dane z SOR')}
    ${action('near',icon('ask')+' Wróć do kroku 1: zapytaj okolicę','text')}</div>`
}
function modal(title,body) {
  $('#modal').innerHTML=`<div class="between"><h2 id="modalTitle">${title}</h2>${tool('close','Zamknij')}</div>${body}`
  $('#modal').showModal()
}
function pickSite(id) {
  place=data.przejazdy.find(p=>p.id===id);chosen=true
  $('#modal').close()
  navigate('detail')
}
const handlers = {
  readNotes(){readNotes()},
  theme() {
    document.documentElement.dataset.theme=dark()?'light':'dark'
    header();drawMap()
  },
  clear() {$('#question').value='';$('#question').dispatchEvent(new Event('input',{bubbles:true}));$('#question').focus()},
  edit(){navigate('ask')},
  run,years:playYears,
  all(){setYear(year);modal('26 przejazdów',`<p>Liczba zdarzeń w latach 2018–${year}</p>${ordered().map(siteRow).join('')}`)},
  close(){$('#modal').close()},
  plus(){changeZoom(1.35)},minus(){changeZoom(1/1.35)},fit:resetView,
  layers(){showLabels=!showLabels;drawMap()},
  near(){local=true;question=questions[1];phase='edit';navigate('ask')},
  city(){year=2024;navigate('places')},
  backSite(){navigate('detail')},
  finish(){finished=true;handlers.city()},
  play:togglePlayback,
  sample:showSample,
  clocks:showClocks
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if (!b||!data) return
  const {go,action,q,site,year,event,segment,speed}=b.dataset
  if (go) navigate(go)
  if (action) handlers[action]()
  if (q!==undefined) {question=questions[q];render()}
  if (site) pickSite(+site)
  if (year) setYear(+year)
  if (event!==undefined) {
    eventIndex=+event
    $('.events .active')?.classList.remove('active')
    b.classList.add('active');drawMap()
  }
  if (segment!==undefined) chooseSegment(+segment)
  if (speed) changeSpeed(+speed)
})
document.addEventListener('input',e=>{
  if (e.target.id==='question') {
    question=e.target.value
    document.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.q)===scenario()))
    $('[data-action=run]').disabled=!question.trim()
  }
  if (e.target.id==='year') setYear(+e.target.value)
  if (e.target.id==='seek') seek(+e.target.value)
})
document.addEventListener('change',e=>{
  if (e.target.id==='scope') {
    local=!!+e.target.value
    if (local) place=data.przejazdy.find(p=>p.id===+e.target.value)
    render()
  }
})
prefers.onchange=()=>{header();drawMap()}
Promise.all(['data','slady'].map(file=>fetch(`./${file}.json`).then(r=>r.json()))).then(([city,rows])=>{
  data=city; tracks=rows
  place=data.przejazdy.find(p=>p.id===srodka)
  render()
}).catch(err=>{
  $('#app').textContent='Nie udało się otworzyć danych. Uruchom stronę przez lokalny serwer HTTP.'
  console.error(err)
})
