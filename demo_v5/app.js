import { cases, sources, profiles, exampleNotes } from './content.js'
import { prepare, cityMap, crossingMap, points, districtSelect } from './map.js'
import { mountPlayer, recording } from './recording.js'
import { $, icon, esc, number } from './ui.js'

const main = $('main'), dialog = $('dialog')
const history = []
let data, tracks, current, stopPlayer, draft = '', area = -1, layer = 'all'
const norm = s => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l').replace(/[?.!]+$/, '').replace(/\s+/g,' ')
const badge = k => `<span class="badge ${k}">${sources[k][2]}</span>`
const action = (key, label, cls = '') => `<button data-action="${key}" class="${cls}">${label}</button>`
const sourceLine = k => `<div class="source">${icon(sources[k][0],17)}${sources[k][1]} ${badge(k)}</div>`

function navigation() {
  const dark = document.body.classList.contains('dark')
  $('nav').innerHTML = `${current ? action('home', `${icon('plus',18)} Nowe pytanie`, 'new') : ''}
    ${action('history', `${icon('history')}Historia`, 'history')}
    <button class="square" data-action="theme" aria-label="Włącz ${dark ? 'jasny' : 'ciemny'} motyw" title="Zmień motyw">${icon(dark ? 'sun' : 'moon')}</button>`
}

function examples() {
  return `<div class="examples"><h3>Gotowe pytania</h3>${cases.map((c,i) =>
    `<button data-case="${i}"><span class="symbol">${icon(c.icon,24)}</span><span>${c.question}</span>${icon('arrow')}</button>`).join('')}</div>`
}

function overview() {
  const n = points(data, area, layer).length
  const noun = n === 1 ? 'zdarzenie' : n%10 >= 2 && n%10 <= 4 && !(n%100 >= 12 && n%100 <= 14) ? 'zdarzenia' : 'zdarzeń'
  return `<div class="maptop">${districtSelect(data,area)}
    <div class="switch"><button data-layer="all" aria-pressed="${layer === 'all'}">Wszystkie</button><button data-layer="scooter" aria-pressed="${layer === 'scooter'}">Hulajnogi</button></div></div>
    ${cityMap(data, layer, area)}
    <div class="mapfoot"><div><span class="key"></span><strong>${number(n)}</strong> ${noun} ${layer === 'all' ? 'z rowerem lub hulajnogą' : 'z hulajnogą bez roweru'}</div>
      <p>Policja · dane rzeczywiste z GPS · 2018–2024</p>
      <p>${area < 0 ? 'Wybierz osiedle na mapie, aby zawęzić widok.' : 'Uproszczone granice osiedli. Wynik orientacyjny, nie miara ryzyka.'}</p>
    </div>`
}

function home(text = '') {
  stopPlayer?.()
  current = null
  draft = text
  navigation()
  main.innerHTML = `<div class="landing">
    <section class="ask">
      <div class="eyebrow">${icon('pin',17)} Poznań · analiza ruchu</div>
      <h1>Co chcesz sprawdzić<br><em>w Poznaniu?</em></h1>
      <p>Zapytaj o bezpieczeństwo na ulicy lub planowaną zmianę w ruchu.</p>
      <form><textarea aria-label="Twoje pytanie" maxlength="300" placeholder="Wpisz pytanie o ulicę, osiedle lub całe miasto…" required>${esc(draft)}</textarea>
        <div class="row"><small>Enter, aby zapytać</small><button class="primary" type="submit">Zapytaj ${icon('arrow')}</button></div>
      </form>
      ${examples()}
    </section>
    <section class="overview" aria-label="Mapa zdarzeń">${overview()}</section>
  </div>`
  const input = $('textarea')
  input.oninput = () => { draft = input.value; input.setCustomValidity('') }
  input.onkeydown = e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('form').requestSubmit() }
  }
  $('form').onsubmit = e => {
    e.preventDefault()
    if (draft.trim()) return ask(draft.trim())
    input.setCustomValidity('Wpisz pytanie.')
    input.reportValidity()
  }
  if (text) input.focus()
  window.scrollTo(0,0)
}

function ask(question) {
  const id = cases.findIndex(c => norm(c.question) === norm(question))
  const words = ` ${norm(question).replace(/[,;:]/g,' ')} `
  const match = data.areas.filter(a => words.includes(` ${norm(a.name)} `))
  const entry = {question, id, area: match.length === 1 ? match[0].id : area,
    tab: id < 0 ? null : Object.keys(cases[id].tabs)[0], view: 'detail', profile: 0,
    tasks: cases[id]?.tasks.map(() => true), memo: '', read: false}
  history.unshift(entry)
  open(entry)
}

function open(entry) {
  current = entry
  stopPlayer?.()
  navigation()
  const c = cases[current.id]
  main.innerHTML = `<div class="workspace">
    <div class="question"><span>${esc(entry.question)}</span>${action('edit',`${icon('edit',17)} Edytuj`)}</div>
    ${c ? `<div class="answer"><div><h1>${c.title}</h1><p>${c.why}</p><small>Podstawa: ${c.basis}</small></div>
      ${action('note',`${icon('note')}Przygotuj notatkę`,'primary')}</div>
      <div class="analysis"><aside></aside><section class="detail" aria-live="polite"></section></div>` :
    `<div class="manual"><section><h1>Nie mam gotowej odpowiedzi na to pytanie.</h1>
      <p>Mapa pokazuje tylko tło. Wybierz osiedle albo otwórz jedną z dwóch pełnych analiz. Nie uruchomiono modelu.</p>
      <div class="limits">${[
        ['police','Mapa pokazuje zdarzenia z rowerem lub hulajnogą, nie ich przyczyny.'],
        ['fibre','Jest tylko nagranie z Jana Pawła II. Nie znamy dokładnego odcinka.'],
        ['health','W notatkach nie ma miejsca zdarzenia.'],
        ['people','Brak symulacji dla tego pytania.']
      ].map(([k,info]) => `<div>${sourceLine(k)}<p>${info}</p></div>`).join('')}</div>
      ${examples()}</section><section class="overview"></section></div>`}
  </div>`
  if (c) detail()
  else { area = current.area; layer = current.layer ?? 'all'; $('.overview').innerHTML = overview() }
  window.scrollTo(0,0)
}

function police() {
  const p = data.crossing
  if (current.id === 1) {
    // Godziny zgłoszeń policyjnych: 237 zdarzeń z hulajnogą bez roweru, 2022–2024.
    const hours = [4,4,3,5,0,0,6,14,10,11,9,15,8,13,23,22,23,18,12,11,11,4,5,6]
    return `<h2>Weekendowe noce to 9 z 237 zdarzeń.</h2>
    <p>Zakaz wypożyczeń w noce z piątku na sobotę i z soboty na niedzielę objąłby 4% zgłoszonych zdarzeń z hulajnogą. Najwięcej jest ich między 14 a 18.</p>
    <div class="split"><div class="mini">${cityMap(data,'scooter')}</div>
      <div><h3>Zdarzenia według godziny</h3>
        <div class="hours">${hours.map((n,h) => `<i class="${h >= 22 || h < 6 ? 'night' : ''}" style="height:${n/23*100}%" title="${h}:00 · ${n}"></i>`).join('')}</div>
        <div class="hourkey"><span>0</span><span>6</span><span>12</span><span>18</span><span>23</span></div>
        <p><span class="key red"></span>Noc 22–6, wszystkie dni: 27 z 237<br>Stare Miasto: 29 z 237 · z Wildą, Jeżycami i Św. Łazarzem: 115</p></div></div>
    <p class="fine">Policja, 2022–2024, zdarzenia z hulajnogą bez roweru. Policja nie zapisuje, czy hulajnoga była wypożyczona. Bez liczby przejazdów nie porównujemy ryzyka.</p>`
  }
  if (current.view !== 'detail') {
    const late = current.view === 'late'
    return `<h2>${late ? 'Na 22 z 26 przejazdów zdarzenia się powtórzyły.' : 'Czy zdarzenia z rowerem wracały w te same miejsca?'}</h2>
      <div class="split"><div class="mini">${cityMap(data,current.view)}</div>
        <div><h3>${late ? '2022–2024' : '2018–2021'}</h3>
          ${late ? `<p><span class="key"></span>22 z kolejnym zdarzeniem<br><span class="key quiet"></span>4 bez kolejnych zdarzeń</p>
            <p><b>Śródka: 4 kolejne zdarzenia.</b> To powód do oględzin, nie dowód winy kierowców.</p>` :
            `<p>Wybraliśmy 26 przejazdów z co najmniej 3 zdarzeniami. Jednym z nich jest Śródka.</p>
            ${action('late','Sprawdź lata 2022–2024 '+icon('arrow'), 'primary')}`}</div></div>
      <p class="fine">Najbliższy przejazd w odległości do 20 m. Bez liczby przejeżdżających rowerów nie porównujemy ryzyka.</p>
      ${action('detail','Wróć do Śródki','soft')}`
  }
  return `<h2>7 zdarzeń z rowerem. Wszystkie z pojazdem silnikowym.</h2>
    <p>Dlatego warto sprawdzić dojazd aut. Policja nie potwierdza, że przyczyną była prędkość.</p>
    <div class="split"><div>${crossingMap(p)}</div>
      <div class="local"><h3>Rondo Śródka</h3><p>Jana Pawła II / Wyszyńskiego</p>
        <div class="years">${Array.from({length:7},(_,i) => `<div>${p.zd.filter(z => z[2] === i+2018).map(z => `<i class="${z[3] >= 2 ? 'red' : ''}"></i>`).join('')}<span>${2018+i}</span></div>`).join('')}</div>
        <div class="legend"><span class="key"></span>3 ciężkie <span class="key blue"></span>4 pozostałe</div>
      </div></div>
    <div class="row under"><p class="fine">Policja, 2018–2024 · najbliższy przejazd na mapie miasta, do 20 m od zdarzenia.</p>
      ${action('early',icon('map',18)+'Porównaj z miastem','soft')}</div>`
}

function health() {
  const scooter = current.id === 1
  const note = exampleNotes[current.id]
  return `<h2>${scooter ? 'Nie wiemy, ile urazów wiąże się z wynajmem.' : 'Sprawdź też nawierzchnię, nie tylko prędkość.'}</h2>
    <p>${scooter ? 'Zakaz nie obejmie prywatnych hulajnóg. Poproś szpital, by odnotowywał, czy hulajnoga była wypożyczona.' : 'Wolniejsze auta nie usuną uskoku na drodze rowerowej. To hipoteza do sprawdzenia: nie wiemy, czy na Śródce dochodzi do upadków.'}</p>
    <div class="stat"><strong>${scooter ? '38%' : '64%'}</strong>
      <span>${scooter ? 'poszkodowanych na hulajnogach ma mniej niż 16 lat. Zbiór obejmuje także hulajnogi dziecięce.' : 'skierowań do szpitala w syntetycznym zbiorze wynika z upadków. Oględziny warto rozszerzyć poza zderzenia z autami.'}</span></div>
    <div class="paper ${current.read ? 'read' : ''}">
      <div class="row"><b>Przykład autorski · bez lokalizacji</b>${action('read',current.read ? 'Powtórz odczyt' : 'Odczytaj notatkę', 'soft')}</div>
      <p>${note.parts.map((part,i) => i%2 ? `<mark style="--i:${(i-1)/2}">${part}</mark>` : part).join('')}</p>
      <div class="fields">${note.fields.map((name,i) => `<div style="--i:${i}"><small>${name}</small><b>${note.values[i]}</b></div>`).join('')}</div>
    </div>
    <p class="fine">WCMC · 2022–10.2026 · 9 039 notatek, 8 100 przypadków, bez lokalizacji. Model językowy odczytał 2 606 notatek, resztę program uczony na tych odczytach. Może mylić zaprzeczenia.</p>`
}

function people() {
  const i = current.id, j = current.profile
  return `<h2>${i ? 'Zapytaj oddzielnie o limit i nocny zakaz.' : 'Sprawdź, komu wolniejszy dojazd może utrudnić podróż.'}</h2>
    <p>${i ? 'Model PCSS oszacował szansę poparcia pakietu dla każdej fikcyjnej osoby. To nie odsetek mieszkańców.' : 'Reakcje są przykładowe. To nie wyniki modelu PCSS ani sondaż. Wybierz osobę.'}</p>
    <div class="split profiles">
      <div class="mini">${cityMap(data,'people')}</div>
      <div class="personlist">${profiles[i].map(([who,response], k) =>
        `<button data-profile="${k}" aria-pressed="${j === k}"><b>${who}</b>${i ? `<strong>${response}%</strong><i style="width:${response}%"></i>` : `<span>${response}</span>`}</button>`).join('')}</div>
    </div>
    <div class="prompt"><small>Proponowane pytanie do notatki</small><b>${profiles[i][j][2]}</b></div>
    <p class="fine">2 500 fikcyjnych punktów według ludności osiedli, nie głosy. ${i ? 'Model decyzyjny PCSS: basal-omni.' : 'Dojeżdżających spoza miasta nie ma na mapie.'}</p>`
}

function detail() {
  stopPlayer?.()
  const k = current.tab
  $('aside').innerHTML = Object.entries(cases[current.id].tabs).map(([key,[q,insight]]) =>
    `<button class="tab" data-tab="${key}" aria-pressed="${key === k}">${sourceLine(key)}
    <b>${q}</b><span class="insight">${insight}</span>${icon('right',17)}</button>`).join('')
  const body = {police, health, people, fibre: () => recording(current.id === 1)}
  $('.detail').innerHTML = sourceLine(k) + body[k]()
  stopPlayer = k === 'fibre' ? mountPlayer(tracks) : null
}

function modal(title, content) {
  dialog.innerHTML = `<div class="row"><h2 id="dialog-title">${title}</h2><button data-action="close" class="square" aria-label="Zamknij">${icon('close')}</button></div>${content}`
  dialog.showModal()
}

function taskText(key, text) {
  if (key !== 'people') return text
  const [name,,question] = profiles[current.id][current.profile]
  return `${text} Pytanie do konsultacji (${name}): „${question}”`
}

function note() {
  const c = cases[current.id]
  modal('Notatka robocza', `<p>${esc(current.question)}</p><h3>${c.title}</h3>
    <p class="fine">Zaznacz zadania do przekazania. Uzasadnienie i ograniczenia źródeł dołączymy do pliku.</p>
    ${c.tasks.map(([k, task],i) => `<label class="task"><input type="checkbox" data-task="${i}" ${current.tasks[i] ? 'checked' : ''}><div>${sourceLine(k)}${taskText(k, task)}</div></label>`).join('')}
    <textarea id="memo" aria-label="Własne ustalenia" placeholder="Dodaj ustalenia, termin lub osobę odpowiedzialną…">${esc(current.memo)}</textarea>
    <div class="row export"><small>Zmiany tylko w tej sesji</small>${action('download',`${icon('download')}Pobierz TXT`, 'primary')}</div>`)
  $('#memo').oninput = e => current.memo = e.target.value
}

function download() {
  const c = cases[current.id]
  const tasks = c.tasks.filter((_,i) => current.tasks[i]).map(([key,t]) => `- ${sources[key][1]}: ${taskText(key,t)}`)
  const text = ['ZAPYTAJ POZNAŃ | NOTATKA ROBOCZA', current.question, c.title, c.why,
    ...(tasks.length ? ['\nDo wykonania:', ...tasks] : []), current.memo, 'Podstawy i ograniczenia:', ...c.evidence].join('\n\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\uFEFF',text], {type:'text/plain;charset=utf-8'}))
  a.download = `poznan-${current.id ? 'hulajnogi' : 'srodka'}.txt`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

function updateArea(id) {
  area = id
  if (current) { current.area = id; current.layer = layer }
  $('.overview').innerHTML = overview()
}

document.addEventListener('change', e => {
  if (e.target.id === 'area') updateArea(+e.target.value)
  if (e.target.matches('[data-task]')) current.tasks[+e.target.dataset.task] = e.target.checked
})
document.addEventListener('click', e => {
  const target = e.target.closest('button,[data-area]')
  if (!target || !data) return
  const d = target.dataset
  if (d.area) return updateArea(+d.area === area ? -1 : +d.area)
  if (d.layer) { layer = d.layer; return updateArea(area) }
  if (d.case) return ask(cases[+d.case].question)
  if (d.entry) { dialog.close(); return open(history[+d.entry]) }
  if (d.tab || d.profile) {
    if (d.tab) current.tab = d.tab
    else current.profile = +d.profile
    detail()
    if (matchMedia('(max-width: 850px)').matches) $('.detail').scrollIntoView()
    return
  }
  switch (d.action) {
    case 'home':
      if (current) { area = -1; layer = 'all' }
      home(current ? '' : draft)
      break
    case 'edit': home(current.question); break
    case 'theme': document.body.classList.toggle('dark'); navigation(); break
    case 'history':
      modal('Historia pytań', `<p>${history.length ? 'Tylko w tej karcie, do odświeżenia strony.' : 'Tu pojawią się zadane pytania.'}</p>` +
        history.map((h,i) => `<button class="entry" data-entry="${i}">${esc(h.question)}${icon('right')}</button>`).join(''))
      break
    case 'close': dialog.close(); break
    case 'note': note(); break
    case 'download': download(); break
    case 'detail': case 'early': case 'late': current.view = d.action; detail(); break
    case 'read': current.read = true; detail(); break
  }
})

try {
  const [raw, segments] = await Promise.all(['data','slady'].map(name => fetch(`./${name}.json`).then(r => r.json())))
  data = prepare(raw)
  tracks = segments
  home()
} catch (error) {
  main.innerHTML = '<p class="loading">Nie udało się wczytać danych. Sprawdź, czy strona działa przez serwer HTTP, i odśwież.</p>'
  console.error(error)
}
