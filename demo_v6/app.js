import { cases, profiles, exampleNotes, presets } from './content.js'
import { prepare, cityMap, crossingMap, eventMap } from './map.js'
import { mountPlayer, recording } from './recording.js'
import { $, icon, esc, number } from './ui.js'
import { understand, sorQuery, policeQuery, norm, AGES, BANDS } from './engine.js'

const SOURCES = {
  people: ['Mieszkańcy', 'symulacja'],
  health: ['Notatki SOR', 'dane syntetyczne'],
  police: ['Policja', 'dane rzeczywiste'],
  fibre: ['Światłowód', 'dane rzeczywiste']
}
const scroll = $('.scroll'), file = $('.file'), dialog = $('dialog'), input = $('.composer textarea'), send = $('.send')
const thread = []
let data, tracks, current, stopPlayer, runId = 0, shown = 0

const plural = (n, [one, few, many]) => n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? few : many
const cases_ = n => `${number(n)} ${plural(n, ['przypadek', 'przypadki', 'przypadków'])}`
const events_ = n => `${number(n)} ${plural(n, ['zdarzenie', 'zdarzenia', 'zdarzeń'])}`
const rate = (a, b) => b ? (a / b * 100).toFixed(1).replace('.', ',').replace(',0', '') + '%' : 'brak danych'
const kind = k => `<span class="kind ${k}">${SOURCES[k][1]}</span>`
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

/* ---------- pytanie → plan → liczby ---------- */

function ask(question) {
  const id = cases.findIndex(c => norm(c.question) === norm(question))
  const u = understand(question, data)
  const e = {question, id, u, sor: sorQuery(u, data.sor), pol: policeQuery(u, data),
    order: id < 0 ? ['people', 'health', 'police', 'fibre'] : Object.keys(cases[id].tabs),
    apply: {people: true, health: true, police: id >= 0 || u.road, fibre: id >= 0 || !!u.fibre},
    state: {}, ran: false, view: 'detail', profile: 0, memo: '', read: false}
  e.found = id === 1 ? policeQuery({...u, area: null}, data).n : id === 0 ? 7 : e.pol.n
  e.tasks = tasks(e).map(() => true)
  thread.push(e)
  run(e)
}

function info(e, k) {
  const c = cases[e.id], {m, base, narrowed} = e.sor
  if (k === 'health') return [c?.tabs.health[0] ?? 'Co mówią notatki z SOR?',
    narrowed && m.n < base.n ? `Pasuje ${number(m.n)} z ${number(base.n)} przypadków.` : `${cases_(m.n)} w zbiorze.`]
  if (c) return c.tabs[k]
  if (k === 'people') return ['Jak zareagują mieszkańcy?', 'Pięć grup, wartości przykładowe.']
  if (k === 'police') return ['Co zgłoszono policji?', `${events_(e.pol.n)} na mapie.`]
  return ['Jak zmierzyć efekt zmiany?', e.u.fibre === 'here' ? 'Jest nagranie z tej ulicy.' : 'Pomiar tam, gdzie biegnie miejski kabel.']
}

const skipped = k => k === 'police' ? 'pominięta, pytanie nie dotyczy ulicy' : 'pominięty, pytanie nie dotyczy ruchu aut'

function progress(e, k, f) {
  const n = v => number(Math.round(v * f))
  if (k === 'people') return `Model decyzyjny odpowiada za profile: ${n(2500)} z 2 500`
  if (k === 'health') return `Czytam notatki: ${n(e.sor.all.n)} z ${number(e.sor.all.n)}, pasuje ${n(e.sor.m.n)}`
  if (k === 'police') return `Filtruję zdarzenia: ${n(2589)} z 2 589, pasuje ${n(e.found)}`
  return 'Sprawdzam, czy mamy pomiar z tej ulicy…'
}

const PACE = {intro: 2600, people: 4200, health: 4600, police: 4200, fibre: 2600, gap: 700}

function run(e) {
  const id = ++runId
  current = e
  e.order.forEach(k => e.state[k] = e.apply[k] ? 'wait' : 'off')
  e.tab = null; e.live = null
  chat(); sheet()
  send.disabled = true
  let i = 0
  const next = () => {
    if (id !== runId) return
    while (i < e.order.length && e.state[e.order[i]] === 'off') i++
    if (i === e.order.length) {
      e.ran = true; e.live = null; e.tab = 'summary'
      send.disabled = false
      chat(); sheet()
      return
    }
    const k = e.order[i], start = performance.now(), length = PACE[k]
    e.state[k] = 'run'; e.tab = k; e.live = k
    chat(); sheet()
    const tick = () => {
      if (id !== runId) return
      const f = Math.max(0, Math.min(1, (performance.now() - start) / (length * .75))), live = $('[data-live]')
      if (live) live.textContent = progress(e, k, f)
      if (performance.now() - start < length) return requestAnimationFrame(tick)
      e.state[k] = 'done'; i++
      chat(); setTimeout(next, PACE.gap)
    }
    requestAnimationFrame(tick)
  }
  setTimeout(next, PACE.intro)
}

function answer(e) {
  const c = cases[e.id]
  if (c) return c
  const {m, all, narrowed} = e.sor, u = e.u
  const why = [narrowed ? `Notatki SOR: ${cases_(m.n)}, skierowanie do szpitala ${rate(m.hosp, m.n)} (cały zbiór: ${rate(all.hosp, all.n)}).` : `Notatki SOR: ${cases_(m.n)}, pytanie ich nie zawęża.`]
  if (u.topic === 'kask') why.push(`Uraz głowy: ${rate(m.headY, m.helmY)} w kasku, ${rate(m.headN, m.helmN)} bez kasku.`)
  if (u.topic === 'alk') why.push(`Alkohol potwierdzono w ${rate(m.alk, m.n)} notatek.`)
  if (e.apply.police) why.push(`Policja: ${events_(e.pol.n)}, w tym ${e.pol.severe} z ciężkim urazem.`)
  return {title: e.apply.police && u.place ? `Policja: ${events_(e.pol.n)}, ${u.place}. Ciężkich: ${e.pol.severe}.` : narrowed ? `Pytanie dotyczy ${rate(m.n, all.n)} urazów z notatek SOR.` : 'Pytanie obejmuje wszystkie urazy z notatek SOR.',
    why: why.join(' '), basis: 'Liczby policzone teraz na danych. Reakcje mieszkańców są przykładowe. W produkcie wniosek układa z tych liczb model językowy PCSS.'}
}

function tasks(e) {
  const c = cases[e.id]
  if (c) return c.tasks
  return [
    ['people', 'Uruchomić symulację na modelu decyzyjnym PCSS i przygotować pytania do konsultacji dla grup z najniższym poparciem.'],
    ['health', `Przekazać WCMC zestawienie (${cases_(e.sor.m.n)}). Poprosić o dopisywanie miejsca zdarzenia w notatkach.`],
    ...(e.apply.police ? [['police', `Przejrzeć ${events_(e.pol.n)} z mapy i wskazać miejsca do oględzin.`]] : []),
    ...(e.apply.fibre ? [['fibre', 'Ustalić, czy wzdłuż ulicy biegnie miejski światłowód, i zmierzyć prędkości przed zmianą i po niej.']] : [])
  ]
}

/* ---------- rozmowa ---------- */

function chat() {
  if (!thread.length) {
    scroll.innerHTML = `<div class="welcome"><h1>Co chcesz sprawdzić w Poznaniu?</h1>
      <p>Każde pytanie trafia do profili mieszkańców i do notatek z SOR. Pytania o ulice sprawdzamy też w bazie policji i na światłowodzie.</p>
      <div class="suggest"><small>Zacznij od</small>${presets.map(([, q], i) => `<button data-preset="${i}"><span>${q}</span>${icon('right', 14)}</button>`).join('')}</div></div>`
    return
  }
  scroll.innerHTML = thread.map((e, i) => {
    const a = e.ran && answer(e)
    return `<div class="bubble">${esc(e.question)}</div>
      <div class="step">${icon('check', 14)}<span><b>Rozumiem pytanie</b>
        <span class="tags">${e.u.chips.map(([l, v]) => `<span><i>${l}:</i> ${v}</span>`).join('')}</span></span></div>
      ${e.order.map(k => {
        const s = e.state[k], name = SOURCES[k][0]
        if (s === 'wait') return ''
        if (s === 'off') return `<div class="step off">${icon('close', 14)}<span>${name}: ${skipped(k)}</span></div>`
        if (s === 'run') return `<div class="step"><i class="spin"></i><span><b>${name}</b><br><span data-live></span></span></div>`
        return `<button class="step ${e === current && e.tab === k ? 'on' : ''}" data-open="${i}:${k}">${icon('check', 14)}<span><b>${name}</b> · ${info(e, k)[1] || info(e, k)[0]}</span></button>`
      }).join('')}
      ${a ? `<div class="bot"><h2>${a.title}</h2>${a.why}<small>${a.basis.startsWith('Liczby') ? a.basis : 'Podstawa: ' + a.basis}</small>
        <button class="pill" data-note="${i}">Przygotuj notatkę</button></div>` : ''}`
  }).join('')
  ;[...scroll.children].forEach((el, i) => { if (i < shown) el.style.animation = 'none' })
  shown = scroll.children.length
  scroll.scrollTop = scroll.scrollHeight
}

/* ---------- teczka ---------- */

const fig = (map, caption) => `<figure class="side">${map}<figcaption>${caption}</figcaption></figure>`
const sourceRows = (e, live) => e.order.map((k, n) => {
  const on = e.apply[k]
  return `<${live ? 'div' : `button data-tab="${k}"`} class="${on ? '' : 'skip'}" style="animation-delay:${live ? 500 + n * 380 : 0}ms" ${on || live ? '' : 'disabled'}>
    <b>${SOURCES[k][0]}</b><p>${on ? (live ? WHY[k] : `${info(e, k)[0]} ${info(e, k)[1]}`) : SOURCES[k][0] + ' ' + skipped(k) + '.'}</p>${on ? kind(k) : ''}</${live ? 'div' : 'button'}>`
}).join('')
const WHY = {
  people: 'Pytamy 2 500 profili mieszkańców.',
  health: 'Szukamy pasujących urazów w notatkach z SOR.',
  police: 'Pytanie dotyczy ulicy, więc sprawdzamy zdarzenia zgłoszone policji.',
  fibre: 'Pytanie dotyczy ruchu aut, więc sprawdzamy pomiar prędkości.'
}

function policeMap(e) {
  const u = e.u
  if (e.id === 0) {
    const c = data.crossing.c
    return {list: data.zdarzenia.filter(p => p[3] === 0 && Math.abs(p[0] - c[0]) < .0006 && Math.abs(p[1] - c[1]) < .0004),
      opts: {focus: [[c[0] - .03, c[1] - .017], [c[0] + .03, c[1] + .017]], marker: {c, label: 'Rondo Śródka'}},
      caption: '<span class="key"></span>7 zdarzeń z rowerem przy przejeździe. Szare punkty to pozostałe zdarzenia w okolicy.'}
  }
  if (e.id === 1) return {list: policeQuery({...u, area: null}, data).list, opts: {area: u.area},
    caption: '<span class="key"></span>Zdarzenia z hulajnogą w weekendowe noce. Szare punkty to pozostałe zdarzenia. Obrys: Stare Miasto.'}
  const focus = u.street != null ? e.pol.scopeList : u.area != null ? data.osiedla[u.area].r.flat() : null
  return {list: e.pol.list, opts: {area: u.street == null ? u.area ?? -1 : -1, focus: focus?.length ? focus : null},
    caption: `<span class="key"></span>Zdarzenia pasujące do pytania${u.place ? ', ' + u.place : ''}. Szare punkty to pozostałe zdarzenia.`}
}

function side(e, k) {
  if (k === 'fibre') return ''
  if (k === 'health') {
    const note = exampleNotes[e.u.vehicle === 1 ? 1 : 0]
    return `<figure class="side reader"><div class="panel note ${e.read ? 'read' : ''}">
      <span class="eyebrow">Skąd te liczby</span>
      <h3>Program czyta notatkę lekarza i wypełnia pola. Z pól liczymy wynik.</h3>
      <p>${note.parts.map((part, i) => i % 2 ? `<mark style="--i:${(i - 1) / 2}">${part}</mark>` : part).join('')}</p>
      <div class="fields">${note.fields.map((name, i) => `<div style="--i:${i}"><small>${name}</small>${note.values[i]}</div>`).join('')}</div>
      <button class="soft" data-action="read">${e.read ? 'Odczytaj jeszcze raz' : 'Odczytaj notatkę'}</button></div>
      <figcaption>Przykład napisany przez nas. Prawdziwe notatki nie opuszczają szpitala i nie podają miejsca zdarzenia, dlatego tu nie ma mapy.</figcaption></figure>`
  }
  if (k === 'people' || (k === 'summary' && !e.apply.police))
    return fig(cityMap(data, 'people'), '<span class="key green"></span>2 500 profili rozłożonych według ludności osiedli. To nie są głosy mieszkańców.')
  if (k === 'police' && e.id === 0 && e.view !== 'detail') return fig(cityMap(data, e.view), e.view === 'late'
    ? '<span class="key"></span>22 przejazdy z kolejnym zdarzeniem <span class="key quiet" style="margin-left:12px"></span>4 bez kolejnych'
    : '<span class="key green"></span>26 przejazdów z co najmniej 3 zdarzeniami w latach 2018–2021')
  const m = policeMap(e)
  return fig(eventMap(data, m.list, m.opts), m.caption)
}

function sheet() {
  stopPlayer?.(); stopPlayer = null
  const e = current
  if (!e) {
    file.innerHTML = `<div class="hero"><div><span class="eyebrow">Poznań · bezpieczniejsze miasto</span>
      <h1>Jedno pytanie, cztery źródła.</h1>
      <p>Zadaj pytanie po lewej. Program sam dobiera źródła i liczy odpowiedź na danych.</p>
      <div class="rows">
        <div><b>Mieszkańcy</b><p>2 500 profili, odpowiada model decyzyjny PCSS. Każde pytanie.</p>${kind('people')}</div>
        <div><b>Notatki SOR</b><p>${number(sorQuery({}, data.sor).all.n)} przypadków z WCMC odczytanych z tekstu. Każde pytanie.</p>${kind('health')}</div>
        <div><b>Policja</b><p>2 589 zdarzeń z rowerem lub hulajnogą. Pytania o ulice.</p>${kind('police')}</div>
        <div><b>Światłowód</b><p>Prędkość aut bez kamer. Pytania o ruch aut.</p>${kind('fibre')}</div>
      </div></div>
      ${fig(cityMap(data, 'all'), '<span class="key"></span>Zdarzenia z rowerem lub hulajnogą zgłoszone policji, 2018–2024')}</div>`
    return
  }
  const k = e.tab, live = !!k && e.live === k
  const tab = (key, label) => {
    const s = key === 'summary' ? (e.ran ? 'done' : 'wait') : e.state[key]
    return `<button class="tab" data-tab="${key}" aria-pressed="${key === k}" ${s === 'done' || s === 'run' ? '' : 'disabled'}>${s === 'run' ? '<i class="spin"></i>' : ''}${label}</button>`
  }
  let body
  if (!k) body = `<div class="body live"><section class="section"><span class="eyebrow">Krok 1 · rozumiem pytanie</span>
      <h2>Tak rozumiem to pytanie.</h2>
      <dl class="stats understood">${e.u.chips.map(([l, v], n) => `<div style="animation-delay:${n * 220}ms"><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <span class="eyebrow" style="margin-top:16px">Krok 2 · dobieram źródła</span>
      <div class="rows plan">${sourceRows(e, true)}</div></section>
      ${fig(cityMap(data, 'all'), '<span class="key"></span>Zdarzenia z rowerem lub hulajnogą zgłoszone policji, 2018–2024')}</div>`
  else if (k === 'summary') {
    const a = answer(e)
    body = `<div class="body"><section class="section"><span class="eyebrow">Wniosek</span>
      <h2 class="verdict">${a.title}</h2><p class="lead">${a.why}</p>
      <span class="eyebrow" style="margin-top:16px">Na czym to opieramy · kliknij, żeby zobaczyć</span>
      <div class="rows plan">${sourceRows(e, false)}</div>
      <div class="under"><p class="fine">${a.basis.startsWith('Liczby') ? a.basis : 'Podstawa: ' + a.basis}</p><button class="pill" data-note="${thread.indexOf(e)}">Przygotuj notatkę</button></div>
      </section>${side(e, k)}</div>`
  } else body = `<div class="body ${live ? 'live' : ''} ${k === 'fibre' ? 'wide' : ''}"><section class="section">
      <div class="under"><span class="eyebrow">${info(e, k)[0]}</span>${kind(k)}</div>${{people, health, police, fibre}[k](e)}</section>${side(e, k)}</div>`
  file.innerHTML = `<div><span class="eyebrow">Pytanie</span><h1>${esc(e.question)}</h1></div>
    <div class="tabs">${tab('summary', 'Wniosek')}${e.order.map(key => tab(key, SOURCES[key][0])).join('')}</div>${body}`
  if (k === 'fibre') stopPlayer = mountPlayer(tracks)
  animate(live)
  file.scrollTop = 0
}

// Przybliżenie mapy, punkty zapalane po kolei i liczniki. W trybie „na żywo” wolniej.
function animate(live) {
  const svg = file.querySelector('svg[data-view]')
  if (svg) {
    const to = svg.dataset.view.split(' ').map(Number), from = [0, 0, 620, 590], start = performance.now()
    const wait = live ? 900 : 150, length = live ? 1800 : 700
    const step = () => {
      if (!svg.isConnected) return
      const f = Math.max(0, Math.min(1, (performance.now() - start - wait) / length)), g = 1 - (1 - f) ** 3
      svg.setAttribute('viewBox', from.map((v, i) => (v + (to[i] - v) * g).toFixed(1)).join(' '))
      if (f < 1) requestAnimationFrame(step)
    }
    if (to[2] < 619) step()
  }
  if (!live) return
  const dots = file.querySelectorAll('.side .dots:not(.rest) circle')
  dots.forEach((c, i) => c.style.setProperty('--d', Math.round(600 + i * 2400 / dots.length)))
  file.querySelectorAll('[data-count]').forEach(el => {
    const n = +el.dataset.count, start = performance.now()
    const step = () => {
      if (!el.isConnected) return
      const f = Math.min(1, (performance.now() - start) / 2600)
      el.textContent = number(Math.round(n * f))
      if (f < 1) requestAnimationFrame(step)
    }
    step()
  })
  const reader = file.querySelector('.reader .note')
  if (reader && !current.read) setTimeout(() => { if (reader.isConnected) { current.read = true; reader.classList.add('read') } }, 700)
}

const bars = (values, labels, hit) => {
  const max = Math.max(...values, 1)
  return `<div class="bars">${values.map((v, i) => `<i class="${hit(i) ? 'hit' : ''}" style="height:${v / max * 100}%;animation-delay:${i * 90}ms" title="${labels[i]}: ${v}"></i>`).join('')}</div>
    <div class="barkey">${labels.map(l => `<span>${l}</span>`).join('')}</div>`
}

function health(e) {
  const {m, all, base, anyTime, anyAge, narrowed} = e.sor, u = e.u
  const lead = e.id === 0 ? ['Sprawdź też nawierzchnię, nie tylko prędkość.',
      `W notatkach <b>${rate(m.fall, m.n)}</b> urazów rowerzystów to upadki bez udziału innego pojazdu. Potrącenia i zderzenia to ${rate(m.hit, m.n)}. Notatki nie podają miejsca, więc dla Śródki to hipoteza do sprawdzenia.`]
    : e.id === 1 ? [`W weekendowe noce na SOR trafiło ${number(m.n)} z ${number(base.n)} poszkodowanych na hulajnodze.`,
      `To <b>${rate(m.n, base.n)}</b>. Szpital pokazuje to samo co policja: nocny zakaz dotyczy małej części urazów. Notatki nie mówią, czy hulajnoga była wypożyczona.`]
    : [narrowed ? `W notatkach do pytania ${plural(m.n, ['pasuje', 'pasują', 'pasuje'])} ${cases_(m.n)}.` : 'Pytanie nie zawęża notatek. Pokazuję cały zbiór.',
      narrowed ? `To <b>${rate(m.n, all.n)}</b> z ${number(all.n)} przypadków rowerowych i hulajnogowych.${u.topic === 'kask' ? ` Kask odnotowano w ${rate(m.helmY + m.helmN, m.n)} notatek.` : ''}` : 'Dodaj do pytania pojazd, wiek albo porę, żeby zawęzić wynik.']
  const row = (label, a, b, c, d) => `<div><dt>${label}</dt><dd>${rate(a, b)}${c == null ? '' : `<small>wszyscy: ${rate(c, d)}</small>`}</dd></div>`
  return `<h2>${lead[0]}</h2><p class="lead">${lead[1]}</p>
    <dl class="stats">
      <div class="big"><dt>Przypadki pasujące do pytania</dt><dd data-count="${m.n}">${number(m.n)}</dd></div>
      ${row('Skierowani dalej do szpitala', m.hosp, m.n, all.hosp, all.n)}
      ${row('Uraz głowy', m.head, m.n, all.head, all.n)}
      ${row('Upadek bez udziału innego pojazdu', m.fall, m.n, all.fall, all.n)}
      ${u.topic === 'kask' ? row('Uraz głowy w kasku', m.headY, m.helmY) + row('Uraz głowy bez kasku', m.headN, m.helmN)
        : row('Potrącenie lub zderzenie', m.hit, m.n, all.hit, all.n) + row('Alkohol potwierdzony', m.alk, m.n, all.alk, all.n)}
    </dl>
    <div class="charts">
      <div><h3>O której trafiają na SOR</h3>${bars(anyTime.band, BANDS, i => u.time ? i === 0 : true)}</div>
      <div><h3>Wiek poszkodowanych</h3>${bars(anyAge.age, AGES, i => u.age == null || i === u.age)}</div>
    </div>
    <p class="fine">Zielone słupki pasują do pytania. WCMC, 2022–10.2026, dane syntetyczne. 2 606 notatek odczytał model językowy, resztę program uczony na tych odczytach.</p>`
}

function hoursChart(hours, time) {
  const max = Math.max(...hours, 1)
  return `<div class="bars">${hours.map((n, h) => `<i class="${!time || h >= 22 || h < 6 ? 'hit' : ''}" style="height:${n / max * 100}%;animation-delay:${h * 45}ms" title="${h}:00 · ${n}"></i>`).join('')}</div>
    <div class="barkey ends"><span>0:00</span><span>6:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div>`
}

function police(e) {
  const p = data.crossing, r = e.pol
  if (e.id === 1) {
    const city = policeQuery({...e.u, area: null}, data)
    return `<h2>Weekendowe noce to ${city.n} z ${city.scope} zdarzeń z hulajnogą.</h2>
      <p class="lead">Zakaz wypożyczeń w noce z piątku na sobotę i z soboty na niedzielę objąłby <b>${rate(city.n, city.scope)}</b> zgłoszonych zdarzeń. Najwięcej jest ich między 14 a 18.</p>
      <div><h3>O której dochodzi do zdarzeń z hulajnogą, cały Poznań</h3>${hoursChart(city.hours, true)}</div>
      <dl class="stats">
        <div class="big"><dt>Weekendowe noce</dt><dd data-count="${city.n}">${city.n}</dd></div>
        <div><dt>Noc 22–6, wszystkie dni</dt><dd>${policeQuery({vehicle: 1, time: 'n'}, data).n} z ${city.scope}</dd></div>
        <div><dt>Stare Miasto, cała doba</dt><dd>${r.scope} z ${city.scope}</dd></div>
        <div><dt>Stare Miasto, weekendowe noce</dt><dd>${r.n}</dd></div>
      </dl>
      <p class="fine">Zielone słupki to noc. Policja, 2022–2024, hulajnoga bez roweru. Policja nie zapisuje, czy hulajnoga była wypożyczona. Bez liczby przejazdów nie porównujemy ryzyka.</p>`
  }
  if (e.id === 0 && e.view !== 'detail') {
    const late = e.view === 'late'
    return `<h2>${late ? 'Na 22 z 26 przejazdów zdarzenia się powtórzyły.' : 'Czy zdarzenia z rowerem wracają w te same miejsca?'}</h2>
      ${late ? `<p class="lead"><b>Śródka: 4 kolejne zdarzenia w latach 2022–2024.</b> To powód do oględzin, nie dowód winy kierowców.</p>`
        : `<p class="lead">Wybraliśmy 26 przejazdów rowerowych, przy których w latach 2018–2021 były co najmniej 3 zdarzenia. Jednym z nich jest Śródka. Sprawdzamy, co działo się tam później.</p>`}
      <div class="under">${late ? '<span></span>' : '<button class="pill" data-action="late">Pokaż lata 2022–2024</button>'}<button class="soft" data-action="detail">Wróć do Śródki</button></div>
      <p class="fine">Zdarzenie przypisujemy do najbliższego przejazdu w odległości do 20 m. Bez liczby przejeżdżających rowerów nie porównujemy ryzyka.</p>`
  }
  if (e.id === 0) return `<h2>7 zdarzeń z rowerem. Wszystkie z udziałem auta.</h2>
    <p class="lead">Dlatego warto sprawdzić dojazd aut do przejazdu. Policja nie potwierdza, że przyczyną była prędkość.</p>
    <div><h3>Rondo Śródka · Jana Pawła II / Wyszyńskiego · zdarzenia rok po roku</h3>
      <div class="years">${Array.from({length: 7}, (_, i) => `<div>${p.zd.filter(z => z[2] === i + 2018).map(z => `<i class="${z[3] >= 2 ? 'red' : ''}"></i>`).join('')}<span>${2018 + i}</span></div>`).join('')}</div>
      <p class="fine"><span class="key"></span>3 z ciężkim urazem <span class="key blue"></span>4 pozostałe</p></div>
    <div class="under"><p class="fine">Policja, 2018–2024. Zdarzenia do 20 m od przejazdu na mapie miasta.</p><button class="soft" data-action="early">Porównaj z innymi przejazdami</button></div>`
  const u = e.u
  return `<h2>${events_(r.n)} ${plural(r.n, ['pasuje', 'pasują', 'pasuje'])} do pytania.</h2>
    <p class="lead">${u.time ? `To <b>${rate(r.n, r.scope)}</b> z ${number(r.scope)} zdarzeń w tym miejscu o dowolnej porze. ` : ''}W tym <b>${r.severe}</b> z ciężkim urazem lub ofiarą śmiertelną.${u.age != null ? ' Wieku uczestników nie ma w naszym wyciągu, więc go pomijam.' : ''}</p>
    <div><h3>O której dochodzi do zdarzeń${u.place ? ', ' + u.place : ''}</h3>${hoursChart(r.hours, u.time)}</div>
    <dl class="stats">
      <div class="big"><dt>Zdarzenia pasujące do pytania</dt><dd data-count="${r.n}">${number(r.n)}</dd></div>
      <div><dt>Z ciężkim urazem</dt><dd>${r.severe}</dd></div>
      <div><dt>Miejsce</dt><dd>${u.place ?? 'cały Poznań'}</dd></div>
      <div><dt>Pora</dt><dd>${u.chips[2][1]}</dd></div>
    </dl>
    <p class="fine">Policja, 2018–2024, zdarzenia z rowerem lub hulajnogą z poprawnym GPS. Bez liczby przejazdów nie porównujemy ryzyka.</p>`
}

function people(e) {
  const i = e.id, j = e.profile
  if (i < 0) {
    const groups = ['Piesi 65+', 'Rodzice uczniów', 'Kierowcy dojeżdżający do pracy', e.u.vehicle === 1 ? 'Użytkownicy hulajnóg' : 'Rowerzyści', 'Młodzież 15–19 lat']
    return `<h2>Jak zareagują mieszkańcy?</h2>
      <p class="lead">2 500 profili dostaje to samo pytanie, a model decyzyjny zwraca szansę poparcia. <b>W makiecie model nie jest uruchomiony, liczby poniżej są przykładowe.</b></p>
      <div class="ask"><small>Pytanie do profili</small>Czy popierasz taką zmianę: „${esc(e.question.replace(/^czy\s+/i, '').replace(/\?$/, ''))}”?</div>
      <div><h3>Szansa poparcia według grupy</h3><div class="groups">${groups.map((g, k) => { const v = 18 + hash(e.question + g) % 68
        return `<div><b>${g}</b><em>${v}%</em><i style="width:${v}%;animation-delay:${600 + k * 350}ms"></i></div>` }).join('')}</div></div>
      <p class="fine">W produkcie profile powstają z danych GUS o wieku, płci i dojazdach, a odpowiada model decyzyjny PCSS basal-omni. To symulacja, nie sondaż.</p>`
  }
  return `<h2>${i ? 'Zapytaj oddzielnie o limit i nocny zakaz.' : 'Sprawdź, komu wolniejszy dojazd może utrudnić podróż.'}</h2>
    <p class="lead">${i ? 'Model decyzyjny PCSS oszacował szansę poparcia całego pakietu dla trzech profili. To nie odsetek mieszkańców.' : 'Reakcje są przykładowe. To nie wyniki modelu ani sondaż. Wybierz osobę, żeby zobaczyć pytanie do konsultacji.'}</p>
    <div><h3>${i ? 'Szansa poparcia · wybierz osobę' : 'Trzy przykładowe osoby · wybierz jedną'}</h3><div class="groups">${profiles[i].map(([who, response], k) =>
      `<button data-profile="${k}" aria-pressed="${j === k}"><b>${who}</b>${i ? `<em>${response}%</em><i style="width:${response}%;animation-delay:${600 + k * 350}ms"></i>` : `<em></em><span>${response}</span>`}</button>`).join('')}</div></div>
    <div class="ask"><small>Pytanie do konsultacji</small>${profiles[i][j][2]}</div>
    <p class="fine">${i ? 'Model decyzyjny PCSS: basal-omni, trzy profile. To symulacja, nie sondaż.' : 'Dojeżdżających spoza miasta nie ma na mapie.'}</p>`
}

const fibre = e => recording(e.id === 1 ? true : e.id === 0 || e.u.fibre === 'here' ? false : 'else')

/* ---------- notatka ---------- */

function taskText(e, key, text) {
  if (key !== 'people' || e.id < 0) return text
  const [name, , question] = profiles[e.id][e.profile]
  return `${text} Pytanie do konsultacji (${name}): „${question}”`
}

function note(e) {
  const a = answer(e)
  dialog.innerHTML = `<div class="dhead"><h2 id="dialog-title">Notatka robocza</h2><button class="quiet" style="margin:0" data-action="close">Zamknij</button></div>
    <p>${esc(e.question)}</p><p style="color:var(--ink)"><b>${a.title}</b></p>
    ${tasks(e).map(([k, task], i) => `<label class="task"><input type="checkbox" data-task="${i}" ${e.tasks[i] ? 'checked' : ''}><div><small>${SOURCES[k][0]} ${kind(k)}</small>${taskText(e, k, task)}</div></label>`).join('')}
    <textarea id="memo" aria-label="Własne ustalenia" placeholder="Dodaj ustalenia, termin lub osobę odpowiedzialną…">${esc(e.memo)}</textarea>
    <div class="export"><span>Uzasadnienie i ograniczenia źródeł dołączamy do pliku.</span><button class="pill" data-action="download">Pobierz TXT</button></div>`
  dialog.entry = e
  dialog.showModal()
  $('#memo').oninput = ev => e.memo = ev.target.value
}

function download(e) {
  const a = answer(e), c = cases[e.id]
  const list = tasks(e).filter((_, i) => e.tasks[i]).map(([k, t]) => `- ${SOURCES[k][0]}: ${taskText(e, k, t)}`)
  const text = ['ZAPYTAJ POZNAŃ | NOTATKA ROBOCZA', e.question, 'Jak rozumiemy pytanie: ' + e.u.chips.map(([l, v]) => `${l}: ${v}`).join('; '),
    a.title, a.why, ...(list.length ? ['Do wykonania:', ...list] : []), e.memo, 'Podstawy i ograniczenia:', ...(c ? c.evidence : [a.basis])].filter(Boolean).join('\n\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF', text], {type: 'text/plain;charset=utf-8'}))
  link.download = 'zapytaj-poznan-notatka.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

/* ---------- zdarzenia ---------- */

function submit() {
  const q = input.value.trim()
  if (!q || send.disabled) return
  input.value = ''
  ask(q)
}
$('.composer').onsubmit = e => { e.preventDefault(); submit() }
input.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit() } }
send.innerHTML = icon('arrow', 16)

document.addEventListener('change', e => {
  if (e.target.matches('[data-task]')) dialog.entry.tasks[+e.target.dataset.task] = e.target.checked
})
document.addEventListener('click', ev => {
  const target = ev.target.closest('button')
  if (!target || !data) return
  const d = target.dataset
  if (d.preset) { if (!send.disabled) ask(presets[+d.preset][1]); return }
  if (d.open) {
    const [i, k] = d.open.split(':')
    if (!thread[+i].ran) return
    current = thread[+i]; current.tab = k
    chat(); sheet(); return
  }
  if (d.tab) { if (current.ran) { current.tab = d.tab; current.view = 'detail'; chat(); sheet() } return }
  if (d.profile) { current.profile = +d.profile; sheet(); return }
  if (d.note) return note(thread[+d.note])
  switch (d.action) {
    case 'reset': runId++; shown = 0; thread.length = 0; current = null; send.disabled = false; chat(); sheet(); break
    case 'close': dialog.close(); break
    case 'download': download(dialog.entry); break
    case 'detail': case 'early': case 'late': current.view = d.action; sheet(); break
    case 'read': current.read = false; sheet(); setTimeout(() => { current.read = true; file.querySelector('.note')?.classList.add('read') }, 60); break
  }
})

try {
  const [raw, segments] = await Promise.all(['data', 'slady'].map(name => fetch(`./${name}.json`).then(r => r.json())))
  data = prepare(raw)
  tracks = segments
  chat(); sheet()
} catch (error) {
  file.innerHTML = '<p class="loading">Nie udało się wczytać danych. Sprawdź, czy strona działa przez serwer HTTP, i odśwież.</p>'
  console.error(error)
}
