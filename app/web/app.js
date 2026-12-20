import { cases, profiles, exampleNotes, presets } from './content.js'
import { prepare, cityMap, eventMap, peopleMap } from './map.js'
import { mountPlayer, recording } from './recording.js'
import { $, icon, esc, number } from './ui.js'
import { understand, chips, sorQuery, placeSor, policeQuery, hourWhen, norm, AGES, BANDS } from './engine.js'

const SOURCES = {
  people: ['Mieszkańcy', 'symulacja'],
  health: ['Notatki SOR', 'dane syntetyczne'],
  police: ['Policja', 'dane rzeczywiste'],
  fibre: ['Światłowód', 'dane rzeczywiste'],
  context: ['Ruch i pogoda', 'planowane · dane przykładowe']
}
// Miejsca liczników i liczby są przykładowe: pokazują układ ekranu po podłączeniu danych miasta.
const COUNTERS = [[16.944, 52.4025, 5400], [16.938, 52.412, 3100], [16.89, 52.402, 2900], [16.885, 52.409, 1800], [16.942, 52.395, 4200],
  [16.93, 52.39, 2300], [16.92, 52.383, 1500], [16.926, 52.413, 2600], [16.956, 52.404, 2100], [16.942, 52.435, 1200]].map(([x, y, n]) => ({c: [x, y], n: number(n)}))
const RIDES = [1, 1, 1, 1, 2, 6, 22, 58, 74, 49, 38, 40, 44, 46, 55, 72, 88, 80, 56, 38, 24, 14, 7, 3]
const MONTHS = [[2, -1], [3, 0], [6, 4], [10, 9], [14, 14], [16, 18], [17, 20], [16, 19], [13, 14], [9, 9], [4, 4], [2, 0]]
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

const api = (name, body, ms) => fetch('/api/' + name, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body), signal: AbortSignal.timeout(ms)})
  .then(r => r.ok ? r.json() : null).catch(() => null)

// Wynik modelu językowego PCSS zastępuje reguły z przeglądarki (dla pytań wpisanych ręcznie).
// Notatki dla pytania: pytania wpisane i Śródka liczą przypadki z miejsca (położenie założone, przy Śródce 300 m od przejazdu);
// pytanie o hulajnogi zostaje przy całym mieście, tak jak dane policji w tym scenariuszu.
const sorFor = (id, u) => sorQuery(id === 0 ? {...u, point: data.crossing.c} : u, data.sor, id === 1 ? null : data.sorCases)

function applyUnderstanding(e, r) {
  const s = r.u, u = e.u
  const street = s.street == null ? -1 : data.ulice.findIndex(n => norm(n) === norm(s.street))
  Object.assign(u, {vehicle: s.vehicle, age: s.age, time: s.time, topic: s.topic, cars: s.cars, road: s.road, fibre: s.fibre, place: s.place,
    area: s.area == null ? null : data.areas.find(a => a.name === s.area)?.id ?? null, street: street < 0 ? null : street,
    point: r.location?.point ?? null, route: r.location?.route ?? null, spot: r.location?.label ?? null})
  u.chips = chips(u)
  e.sor = sorFor(e.id, u); e.pol = policeQuery(u, data); e.found = e.pol.n
  plan(e)
  e.tasks = tasks(e).map(() => true)
}

// Odpowiedzi modelu decyzyjnego PCSS napływają strumieniem; ekran pokazuje prawdziwy postęp.
async function simulate(e) {
  const s = e.sim = {done: 0, total: 0}
  const stop = new AbortController(), limit = setTimeout(() => stop.abort(), e.id >= 0 ? 180000 : 60000)  // symulacja nie może wisieć bez końca
  try {
    const res = await fetch('/api/people', {method: 'POST', signal: stop.signal, body: JSON.stringify({statement: e.survey.statement, touched: e.survey.touched, full: e.id >= 0})})
    const reader = res.body.getReader(), decoder = new TextDecoder()
    let buffer = ''
    for (;;) {
      const {value, done} = await reader.read()
      if (done) break
      buffer += decoder.decode(value, {stream: true})
      for (let i; (i = buffer.indexOf('\n')) >= 0; buffer = buffer.slice(i + 1)) {
        const m = JSON.parse(buffer.slice(0, i))
        if (m.p) [s.done, s.total] = m.p
        else if (m.result) real(e, m.result)
        else throw new Error(m.error)
      }
    }
    if (!s.result) throw new Error('brak wyniku')
  } catch { s.failed = true; if (current === e && e.tab === 'people' && !e.ran) sheet() }
  finally { clearTimeout(limit) }
}

function real(e, r) {
  const w = r.wording, round = Math.round
  e.sim.result = r; e.sim.at = performance.now()
  e.support = {real: true, overall: round(r.overall), n: r.n, cached: r.cached, persons: r.persons,
    groups: r.groups.map(g => [g.label, round(g.pct), g.n]),
    touched: r.touched?.n >= 15 && r.touched.n < r.n * .8 ? [r.touched.label, round(r.touched.pct), r.touched.n] : null, rest: r.rest && round(r.rest.pct),
    range: w?.mode === 'obie wersje' ? [round(Math.min(w.affirmative, w.negated)), round(Math.max(w.affirmative, w.negated))] : null,
    wording: w, votes: new Map(r.ids.map((id, i) => [id, r.votes[i]]))}
  e.profile = 0
  prepareSummary(e)
  if (e === current) { chat(); if (e.tab === 'people' || e.ran) sheet() }
}

// Wniosek zamawiamy od razu po symulacji, żeby był gotowy, zanim użytkownik dojdzie do ostatniego etapu.
function prepareSummary(e) {
  if (e.id >= 0 || !e.survey || e.summary) return
  try {
    const {vehicle, age, time, topic, place} = e.u
    e.summary = api('summary', {question: e.question, u: {vehicle, age, time, topic, place}, facts: facts(e)}, 30000)
  } catch { e.summary = Promise.resolve(null) }
}

const share = (a, b) => b ? Math.round(a / b * 1000) / 10 : null
function facts(e) {
  const {m, all} = e.sor, u = e.u, s = e.support
  // Każde źródło dostaje opis filtrów, które naprawdę zastosowano, żeby model nie przypisał liczbie innego znaczenia.
  const veh = u.vehicle === 1 ? 'tylko hulajnoga' : u.vehicle === 0 ? 'tylko rower' : 'rower lub hulajnoga'
  const pora = u.time === 'wn' ? 'tylko weekendowe noce' : u.time === 'n' ? 'tylko noc 22–6' : u.time === 'w' ? 'tylko wieczór i noc 18–6' : 'cała doba'
  const f = {rodzaj_pytania: e.survey?.proposal ? 'propozycja zmiany' : 'pytanie o stan lub fakty: odpowiedz na nie wprost liczbami',
    zakres_danych: 'policja i notatki SOR obejmują wyłącznie zdarzenia z rowerem lub hulajnogą'}
  if (!e.apply.health) f.notatki_sor = {uwaga: 'pominięte: pytanie niczego w notatkach nie zawęża'}
  else {
    f.notatki_sor = {dane: e.sor.located ? 'syntetyczne, WCMC; położenie przypadków jest ZAŁOŻONE (przybliżone, wzorowane na zdarzeniach policyjnych), bo oryginalne notatki nie podają miejsca' : 'syntetyczne, WCMC, bez miejsca zdarzenia',
      ...(e.sor.located ? {miejsce: u.point ? `do 300 m od ${u.route ? 'trasy' : 'miejsca'}: ${u.spot}` : u.place} : {}),
      zastosowane_filtry: {pojazd: veh, pora: pora + ' (godzina zgłoszenia na SOR, nie urazu)', wiek: u.age == null ? 'wszyscy' : AGES[u.age]},
      przypadki_pasujace_do_pytania: {liczba: m.n, opis: 'wszystkie przypadki po filtrach, bez względu na mechanizm urazu'}, wszystkie_przypadki: all.n,
      skierowani_do_szpitala: {liczba: m.hosp, proc: share(m.hosp, m.n), proc_w_calym_zbiorze: share(all.hosp, all.n)},
      uraz_glowy: {liczba: m.head, proc: share(m.head, m.n)}, upadek_bez_innego_pojazdu: {liczba: m.fall, proc: share(m.fall, m.n)},
      potracenie_lub_zderzenie: {liczba: m.hit, proc: share(m.hit, m.n)}}
    if (u.vehicle == null) [['rower', 0], ['hulajnoga', 1]].forEach(([name, v]) => { const x = sorQuery({...u, vehicle: v}, data.sor, e.sor.located ? data.sorCases : null).m
      f.notatki_sor['w_tym_' + name] = {przypadki: x.n, uraz_glowy_proc: share(x.head, x.n), skierowani_do_szpitala_proc: share(x.hosp, x.n)} })
    if (u.topic === 'kask') f.notatki_sor.kask = {w_kasku: {przypadki: m.helmY, uraz_glowy_proc: share(m.headY, m.helmY)}, bez_kasku: {przypadki: m.helmN, uraz_glowy_proc: share(m.headN, m.helmN)}, kask_odnotowano_w_proc_notatek: share(m.helmY + m.helmN, m.n)}
    if (u.topic === 'alk') f.notatki_sor.alkohol_potwierdzony = {liczba: m.alk, proc: share(m.alk, m.n)}
  }
  if (!e.apply.police) f.policja = {uwaga: 'pominięta: pytanie nie wskazuje miejsca ani pojazdu albo nie dotyczy ulicy'}
  else {
    f.policja = {dane: 'rzeczywiste, zdarzenia zgłoszone policji', miejsce: u.point ? `do 300 m od ${u.route ? 'trasy' : 'miejsca'}: ${u.spot}` : u.place ?? 'cały Poznań',
      zastosowane_filtry: {pojazd: veh, pora, ...(u.age != null ? {wiek: 'pominięty: w danych policji nie ma wieku uczestników'} : {})},
      zdarzenia_pasujace: e.pol.n, w_tym_z_ciezkim_urazem: e.pol.severe}
    if (u.cars) f.policja.uwaga_o_zakresie = 'pytanie dotyczy samochodów, a te dane obejmują tylko zdarzenia z rowerem lub hulajnogą; to tło, nie odpowiedź na pytanie'
    if (u.time) f.policja.wszystkie_zdarzenia_o_kazdej_porze = e.pol.scope
    else f.policja.w_tym_w_weekendowe_noce = policeQuery({...u, time: 'wn'}, data).n
    if (!placed(u)) f.policja.osiedla_z_najwieksza_liczba_zdarzen = data.areas.map(a => { const set = new Set(a.events); return {osiedle: a.name, zdarzenia: e.pol.list.filter(p => set.has(p)).length} })
      .sort((a, b) => b.zdarzenia - a.zdarzenia).slice(0, 3)
  }
  if (e.apply.fibre) f.swiatlowod = u.fibre === 'here'
    ? {dane: 'rzeczywiste nagranie ze światłowodu, ul. Jana Pawła II, 7.05.2024, trzy fragmenty po około 2 minuty', slady_pojazdow: tracks.flat().length,
      mediana_predkosci_kmh_w_kolejnych_fragmentach: tracks.map(t => { const v = t.map(x => x[2]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)] }),
      slady_z_odczytem_powyzej_50_kmh: tracks.flat().filter(x => x[2] > 50).length,
      uwaga_o_zakresie: 'odczyt prędkości jest przybliżony, bez pomiaru kontrolnego radarem; to nie są potwierdzone wykroczenia; kabel nie widzi rowerów, hulajnóg ani pieszych'}
    : {uwaga: 'z tej ulicy nie ma nagrania; światłowód to propozycja pomiaru przed zmianą i po niej'}
  if (s.real) {
    const sorted = [...s.groups].sort((a, b) => b[1] - a[1]), top = sorted[0] ?? ['wszyscy', s.overall], low = sorted.at(-1) ?? top
    f.mieszkancy = {dane: 'symulacja, nie sondaż', ...(e.survey?.proposal ? {} : {uwaga: 'symulacja mierzy poparcie dla działań w tej sprawie, nie odpowiada na pytanie o fakty'}),
      zdanie_oceniane: e.survey?.statement, liczba_profili: s.n, poparcie_proc: s.overall,
      ...(s.range && s.range[0] !== s.range[1] ? {poparcie_zaleznie_od_sformulowania_proc: s.range} : {}),
      najwyzsze_poparcie: {grupa: top[0], proc: top[1]}, najnizsze_poparcie: {grupa: low[0], proc: low[1]},
      ...(s.touched ? {osoby_ktorych_zmiana_dotyczy: {kto: s.touched[0], poparcie_proc: s.touched[1], liczba_profili: s.touched[2]}} : {})}
  }
  return f
}

async function ask(question) {
  const tidy = t => norm(t).replace(/\s+/g, ' ').replace(/[ ?!.]+$/, '')
  const id = cases.findIndex(c => tidy(c.question) === tidy(question))
  const u = understand(question, data)
  const e = {question, id, u, sor: sorFor(id, u), pol: policeQuery(u, data),
    order: [...(id < 0 ? ['people', 'health', 'police', 'fibre'] : Object.keys(cases[id].tabs)), 'context'],
    apply: {people: true, health: true, police: id >= 0 || u.road, fibre: id >= 0 || !!u.fibre, context: id >= 0 || u.road},
    state: {}, ran: false, view: 'detail', profile: 0, memo: '', read: false}
  e.found = id === 1 ? policeQuery({...u, area: null}, data).n : id === 0 ? 7 : e.pol.n
  const names = id === 1 ? ['Seniorzy', 'Piesi', 'Uczniowie', 'Korzystający z hulajnóg']
    : ['Piesi 65+', 'Rodzice uczniów', 'Kierowcy dojeżdżający do pracy', u.vehicle === 1 ? 'Użytkownicy hulajnóg' : 'Rowerzyści', 'Młodzież 15–19 lat']
  const groups = id === 1 ? [86, 73, 49, 22].map((v, i) => [names[i], v]) : names.map(g => [g, 18 + hash(question + g) % 68])
  const touched = id === 1 ? ['Korzystający z hulajnóg w centrum', 22] : id === 0 ? ['Kierowcy i rowerzyści jeżdżący przez rondo', 41] : [u.age === 0 ? 'Rodzice i uczniowie' : u.vehicle === 1 ? 'Korzystający z hulajnóg' : u.place ? `Mieszkający lub jeżdżący: ${u.place}` : 'Jeżdżący rowerem lub hulajnogą', 18 + hash(question + 'x') % 60]
  e.support = {touched, groups, overall: id === 1 ? 68 : Math.round(groups.reduce((s, g) => s + g[1], 0) / groups.length)}
  if (id < 0) plan(e)
  e.tasks = tasks(e).map(() => true)
  thread.push(e)
  e.thinking = true; send.disabled = true
  chat()
  const r = await api('understand', {question}, 40000)
  if (!thread.includes(e)) return  // w międzyczasie zaczęto nową rozmowę
  e.offline = !r
  if (r && id < 0 && (r.off_topic || !r.statement)) {
    Object.assign(e, {thinking: false, reject: true, ran: true}); send.disabled = false
    current = null
    chat(); return sheet()
  }
  if (r && id < 0) applyUnderstanding(e, r)
  e.survey = r && {statement: r.statement, touched: r.touched, proposal: r.is_proposal}
  e.thinking = false
  if (r) simulate(e)
  run(e)
}

function info(e, k) {
  const c = cases[e.id], {m, base, narrowed} = e.sor
  if (k === 'health') return [c?.tabs.health[0] ?? 'Co mówią notatki z SOR?',
    e.sor.located ? `${cases_(m.n)} w tym miejscu, położenie założone.` : narrowed && m.n < base.n ? `Pasuje ${number(m.n)} z ${number(base.n)} przypadków.` : `${cases_(m.n)} w zbiorze.`]
  if (k === 'context') return ['Czy to dużo, biorąc pod uwagę ruch i pogodę?', 'Układ ekranu, dane przykładowe.']
  if (k === 'people' && e.support.real) return [c?.tabs.people[0] ?? 'Jak zareagują mieszkańcy?', `Poparcie ${e.support.overall}% w symulacji, ${number(e.support.n)} profili.`]
  if (c) return c.tabs[k]
  if (k === 'people') return ['Jak zareagują mieszkańcy?', 'Pięć grup, wartości przykładowe.']
  if (k === 'police') return ['Co zgłoszono policji?', `${events_(e.pol.n)} na mapie.`]
  return ['Jak zmierzyć efekt zmiany?', e.u.fibre === 'here' ? 'Jest nagranie z tej ulicy.' : 'Pomiar tam, gdzie biegnie miejski kabel.']
}

// Źródło uruchamiamy tylko wtedy, gdy pytanie coś w nim zawęża; inaczej pokazałoby cały zbiór jako „pasujący”.
const placed = u => u.street != null || u.area != null || !!u.point
function plan(e) {
  const u = e.u
  e.apply.health = e.sor.narrowed || !!u.topic
  e.apply.police = !!u.road && (placed(u) || u.vehicle != null || u.time != null)
  e.apply.fibre = !!u.fibre && e.apply.police
  e.apply.context = e.apply.police
}
const skipped = (k, e) => k === 'health' ? 'pominięte, pytanie ich nie zawęża (pojazd, wiek, pora, miejsce)'
  : k === 'police' ? (e?.u.road ? 'pominięta, pytanie nie wskazuje miejsca ani pojazdu' : 'pominięta, pytanie nie dotyczy ulicy') : k === 'context' ? 'pominięte, pytanie nie dotyczy ulicy' : 'pominięty, pytanie nie dotyczy ruchu aut'

function progress(e, k, f) {
  const n = v => number(Math.round(v * f))
  if (k === 'people' && e.sim && !e.sim.failed) return e.sim.total ? `Model decyzyjny PCSS odpowiada za profile: ${number(e.sim.done)} z ${number(e.sim.total)}` : 'Wysyłam profile do modelu decyzyjnego PCSS…'
  if (k === 'people') return 'Modele PCSS nie odpowiedziały. Pokazuję wynik przykładowy, nie symulację.'
  if (k === 'health') return `Czytam notatki: ${n(e.sor.all.n)} z ${number(e.sor.all.n)}, pasuje ${n(e.sor.m.n)}`
  if (k === 'police') return `Filtruję zdarzenia: ${n(2589)} z 2 589, pasuje ${n(e.found)}`
  if (k === 'context') return 'Łączę liczniki rowerowe, pogodę i wezwania ratownictwa…'
  return 'Sprawdzam, czy mamy pomiar z tej ulicy…'
}

const FAST = location.search.includes('fast')
if (FAST) setTimeout(() => { for (const k in PACE) PACE[k] *= .04 })  // tryb testowy: bez czekania na animacje
window.__zp = thread
const PACE = {intro: 2600, people: 4200, health: 4600, police: 4200, fibre: 2600, context: 3400, gap: 700, hold: 3200}

function run(e) {
  const id = ++runId
  current = e
  e.order.forEach(k => e.state[k] = e.apply[k] ? 'wait' : 'off')
  e.tab = null; e.live = null; e.pause = null
  chat(); sheet()
  send.disabled = true
  let i = 0
  // Po każdym etapie program czeka na „Dalej”, żeby dało się obejrzeć wynik. W trybie testowym (?fast) idzie sam.
  const pause = go => {
    if (FAST) return setTimeout(go, PACE.gap)
    let j = i
    while (j < e.order.length && e.state[e.order[j]] === 'off') j++
    e.pause = {label: j === e.order.length ? 'Pokaż wniosek' : 'Dalej: ' + SOURCES[e.order[j]][0], go: () => { e.pause = null; $('[data-next]')?.remove(); go() }}
    $('.tabs .spin')?.remove()  // ekran etapu zostaje bez przerysowania, dochodzi tylko przycisk
    $('.tabs')?.insertAdjacentHTML('beforeend', `<button class="pill next" data-next>${e.pause.label}</button>`)
  }
  const next = () => {
    if (id !== runId) return
    while (i < e.order.length && e.state[e.order[i]] === 'off') i++
    if (i === e.order.length) {
      const finish = () => { e.writing = false; e.ran = true; e.live = null; e.tab = 'summary'; send.disabled = false; chat(); sheet() }
      if (e.id >= 0 || !e.survey) return finish()
      e.writing = true; chat()
      prepareSummary(e)
      e.summary.then(r => { if (id !== runId) return; e.llm = r; finish() })
      return
    }
    const k = e.order[i], start = performance.now(), length = PACE[k]
    e.state[k] = 'run'; e.tab = k; e.live = k
    chat(); sheet()
    const tick = () => {
      if (id !== runId) return
      const f = Math.max(0, Math.min(1, (performance.now() - start) / (length * .75))), live = $('[data-live]')
      if (live) live.textContent = progress(e, k, f)
      const counter = k === 'people' && $('[data-simcount]')
      if (counter) counter.textContent = number(e.sim.done)
      const sim = k === 'people' && e.sim && !e.sim.failed ? e.sim : null
      if (performance.now() - start < length || (sim && (!sim.result || performance.now() - sim.at < PACE.hold))) return requestAnimationFrame(tick)
      e.state[k] = 'done'; i++
      chat(); pause(next)
    }
    requestAnimationFrame(tick)
  }
  setTimeout(() => id === runId && pause(next), PACE.intro)
}

function answer(e) {
  const c = cases[e.id]
  if (c) return c
  if (e.llm) return {title: esc(e.llm.title), why: esc(e.llm.text), basis: esc(e.llm.basis)}
  const {m, all, narrowed} = e.sor, u = e.u
  const why = e.apply.health ? [narrowed ? `Notatki SOR (syntetyczne${e.sor.located ? ', położenie założone' : ''}): ${cases_(m.n)}, skierowanie do szpitala ${rate(m.hosp, m.n)} (cały zbiór: ${rate(all.hosp, all.n)}).` : `Notatki SOR: ${cases_(m.n)}, pytanie ich nie zawęża.`] : []
  if (u.topic === 'kask') why.push(`Uraz głowy: ${rate(m.headY, m.helmY)} w kasku, ${rate(m.headN, m.helmN)} bez kasku.`)
  if (u.topic === 'alk') why.push(`Alkohol potwierdzono w ${rate(m.alk, m.n)} notatek.`)
  if (e.apply.police) why.push(`Policja: ${events_(e.pol.n)}, w tym ${e.pol.severe} z ciężkim urazem.`)
  return {title: e.apply.police && u.place ? `Policja: ${events_(e.pol.n)}, ${u.place}. Ciężkich: ${e.pol.severe}.` : !e.apply.health ? (e.support?.real ? `Symulacja mieszkańców: poparcie ${e.support.overall}%.` : 'Brak danych pasujących do pytania.') : narrowed ? `Pytanie dotyczy ${rate(m.n, all.n)} przypadków z notatek SOR.` : 'Pytanie obejmuje wszystkie przypadki z notatek SOR.',
    why: why.join(' '), basis: e.support?.real ? `Liczby policzone teraz na danych. Symulacja mieszkańców: poparcie ${e.support.overall}%. Model językowy PCSS nie ułożył wniosku, więc pokazuję same liczby.` : 'Liczby policzone teraz na danych. Reakcje mieszkańców są przykładowe.'}
}

function tasks(e) {
  const c = cases[e.id]
  if (c) return c.tasks
  return [
    ['people', 'Sprawdzić wynik symulacji w konsultacjach z grupami o najniższym poparciu.'],
    e.apply.health ? ['health', `Przekazać WCMC zestawienie (${cases_(e.sor.m.n)}). Poprosić o dopisywanie miejsca zdarzenia w notatkach.`] : ['health', 'Poprosić WCMC o dopisywanie miejsca zdarzenia w notatkach, żeby dało się je łączyć z ulicami.'],
    ...(e.apply.police ? [['police', `Przejrzeć ${events_(e.pol.n)} z mapy i wskazać miejsca do oględzin.`]] : []),
    ...(e.apply.fibre ? [['fibre', 'Ustalić, czy wzdłuż ulicy biegnie miejski światłowód, i zmierzyć prędkości przed zmianą i po niej.']] : [])
  ]
}

/* ---------- rozmowa ---------- */

function chat() {
  if (!thread.length) {
    scroll.innerHTML = `<div class="welcome"><h1>Co chcesz sprawdzić w Poznaniu?</h1>
      <p>Każde pytanie trafia do profili mieszkańców. Notatki z SOR, bazę policji i światłowód program dobiera do pytania.</p>
      <div class="suggest"><small>Zacznij od</small>${presets.map(([, q], i) => `<button data-preset="${i}"><span>${q}</span>${icon('right', 14)}</button>`).join('')}</div></div>`
    return
  }
  scroll.innerHTML = thread.map((e, i) => {
    if (e.reject) return `<div class="bubble">${esc(e.question)}</div><div class="bot"><h2>Na to pytanie nie mam danych.</h2>Program odpowiada na pytania o bezpieczeństwo w ruchu w Poznaniu: o konkretną zmianę, miejsce, pojazd albo grupę osób.<small>Spróbuj na przykład: „Czy wprowadzić strefę tempo 30 na Jeżycach?”</small></div>`
    const a = e.ran && answer(e)
    return `<div class="bubble">${esc(e.question)}</div>
      ${e.thinking ? `<div class="step"><i class="spin"></i><span><b>Czytam pytanie</b><br><span>model językowy PCSS</span></span></div>` : `<div class="step">${icon('check', 14)}<span><b>Rozumiem pytanie</b>
        <span class="tags">${e.u.chips.map(([l, v]) => `<span><i>${l}:</i> ${v}</span>`).join('')}</span></span></div>`}
      ${e.offline ? `<div class="step off">${icon('close', 14)}<span>Modele PCSS nie odpowiedziały. Pytanie rozpoznane prostymi regułami, reakcje mieszkańców są przykładowe.</span></div>` : ''}
      ${e.order.map(k => {
        const s = e.state[k], name = SOURCES[k][0]
        if (s === 'wait') return ''
        if (s === 'off') return `<div class="step off">${icon('close', 14)}<span>${name}: ${skipped(k, e)}</span></div>`
        if (s === 'run') return `<div class="step"><i class="spin"></i><span><b>${name}</b><br><span data-live></span></span></div>`
        return `<button class="step ${e === current && e.tab === k ? 'on' : ''}" data-open="${i}:${k}">${icon('check', 14)}<span><b>${name}</b> · ${info(e, k)[1] || info(e, k)[0]}</span></button>`
      }).join('')}
      ${e.writing ? `<div class="step"><i class="spin"></i><span><b>Piszę wniosek</b><br><span>model językowy PCSS, tylko z policzonych liczb</span></span></div>` : ''}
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
    <b>${SOURCES[k][0]}</b><p>${on ? (live ? WHY[k] : `${info(e, k)[0]} ${info(e, k)[1]}`) : SOURCES[k][0] + ' ' + skipped(k, e) + '.'}</p>${on ? kind(k) : ''}</${live ? 'div' : 'button'}>`
}).join('')
const WHY = {
  people: 'Pytamy profile mieszkańców zbudowane z danych GUS.',
  health: 'Szukamy pasujących urazów w notatkach z SOR.',
  police: 'Pytanie dotyczy ulicy, więc sprawdzamy zdarzenia zgłoszone policji.',
  fibre: 'Pytanie dotyczy ruchu aut, więc sprawdzamy pomiar prędkości.',
  context: 'Planowane: liczniki rowerowe, pogoda i wezwania ratownictwa.'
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
  if (u.point) {
    const all = u.route ? u.route.flat() : [[u.point[0] - .02, u.point[1] - .011], [u.point[0] + .02, u.point[1] + .011]]
    const mid = u.route ? u.route.reduce((a, b) => b.length > a.length ? b : a) : null
    return {list: e.pol.list, opts: {focus: all, route: u.route, marker: {c: mid ? mid[mid.length >> 1] : u.point, label: u.spot, plain: !!u.route}},
      caption: `<span class="key"></span>Zdarzenia do 300 m od ${u.route ? 'trasy' : 'miejsca'}: ${esc(u.spot)}. Szare punkty to pozostałe zdarzenia w okolicy. Położenie z OpenStreetMap.`}
  }
  const focus = u.street != null ? e.pol.scopeList : u.area != null ? data.osiedla[u.area].r.flat() : null
  return {list: e.pol.list, opts: {area: u.street == null ? u.area ?? -1 : -1, focus: focus?.length ? focus : null},
    caption: `<span class="key"></span>Zdarzenia pasujące do pytania${u.place ? ', ' + u.place : ''}. Szare punkty to pozostałe zdarzenia.`}
}

function side(e, k) {
  if (k === 'fibre') return ''
  if (k === 'health') {
    const note = exampleNotes[e.u.vehicle === 1 ? 1 : 0], {m, all} = e.sor
    return `<figure class="side reader"><canvas data-matrix></canvas>
      <figcaption>Każdy kwadrat to jeden przypadek z notatek SOR (${number(all.n)}).<br>
        <span class="key sq green"></span>pasuje do pytania: ${number(m.n)} <span class="key sq" style="margin-left:12px"></span>z nich skierowani do szpitala: ${number(m.hosp)} <span class="key sq quiet" style="margin-left:12px"></span>pozostałe</figcaption>
      <div class="panel note ${e.read ? 'read' : ''}">
        <div class="under"><span class="eyebrow">Jedna notatka z bliska · przykład napisany przez nas</span><button class="soft" data-action="read">Odczytaj</button></div>
        <p>${note.parts.map((part, i) => i % 2 ? `<mark style="--i:${(i - 1) / 2}">${part}</mark>` : part).join('')}</p>
        <div class="fields">${note.fields.map((name, i) => `<div style="--i:${i}"><small>${name}</small>${note.values[i]}</div>`).join('')}</div></div></figure>`
  }
  if (k === 'people' || (k === 'summary' && !e.apply.police))
    return fig(peopleMap(data, e.support.overall / 100, hash(e.question) % 50, e.sim && !e.sim.failed ? e.support.votes ?? new Map() : null), e.support.real ? `<span class="key green"></span>za <span class="key warm" style="margin-left:12px"></span>przeciw · ${number(e.support.n)} profili. Każdy punkt to jeden profil, nie głos mieszkańca. Kolor losujemy zgodnie z prawdopodobieństwem poparcia, które podał model.` : e.sim && !e.sim.failed ? 'Punkty pojawią się, gdy model odpowie za wszystkie profile.' : `<span class="key green"></span>za <span class="key warm" style="margin-left:12px"></span>przeciw · 2 500 profili w 42 osiedlach. Każdy punkt to jeden profil, nie głos mieszkańca.${e.id === 1 ? ' Rozkład na mapie jest przykładowy.' : ' Wynik przykładowy.'}`)
  if (k === 'police' && e.id === 0 && e.view !== 'detail') return fig(cityMap(data, e.view), e.view === 'late'
    ? '<span class="key"></span>22 przejazdy z kolejnym zdarzeniem <span class="key quiet" style="margin-left:12px"></span>4 bez kolejnych'
    : '<span class="key green"></span>26 przejazdów z co najmniej 3 zdarzeniami w latach 2018–2021')
  const m = policeMap(e)
  if (k === 'context') return fig(eventMap(data, m.list, {...m.opts, counters: COUNTERS}), '<span class="key sq blue" style="margin-left:0"></span>Liczniki rowerowe z liczbą przejazdów na dobę. Miejsca i liczby są przykładowe.')
  if (k !== 'summary') return fig(eventMap(data, m.list, m.opts), m.caption)
  const street = data.zdarzenia.filter(p => data.ulice[p[7]]?.startsWith('Jana Pawła')).sort((a, b) => a[1] - b[1])
  const cable = e.apply.fibre && street.length > 1 ? [street[0], street[street.length - 1]].map(p => [p[0], p[1]]) : null
  const layer = (key, label, cls) => `<button class="layer" data-layer="${key}" aria-pressed="true"><span class="key ${cls}"></span>${label}</button>`
  return `<figure class="side layered"><div class="layers">${layer('police', 'Policja: zdarzenia', '')}${e.sor.located && e.apply.health ? layer('sor', 'Notatki SOR: położenie założone', 'ring') : ''}${layer('people', 'Mieszkańcy: za i przeciw', 'green')}${cable ? layer('cable', 'Światłowód', 'line') : ''}${layer('counters', 'Liczniki rowerowe', 'sq blue')}</div>
    ${eventMap(data, m.list, {...m.opts, people: {share: e.support.overall / 100, seed: hash(e.question) % 50, votes: e.support.votes}, cable, counters: COUNTERS, sor: e.sor.located && e.apply.health ? e.sor.points : null})}
    <figcaption>Wszystkie źródła z położeniem na jednej mapie. Kliknij warstwę, żeby ją ukryć. ${e.sor.located && e.apply.health ? 'Położenie przypadków z notatek SOR jest założone (przybliżone), bo notatki nie podają miejsca.' : 'Notatki SOR nie podają miejsca, więc ich tu nie ma.'} ${e.support.real ? 'Liczniki są przykładowe.' : 'Liczniki i rozkład mieszkańców są przykładowe.'}</figcaption></figure>`
}

function sheet() {
  stopPlayer?.(); stopPlayer = null
  const e = current
  if (!e) {
    file.innerHTML = `<div class="hero"><div><span class="eyebrow">Poznań · bezpieczniejsze miasto</span>
      <h1>Jedno pytanie, cztery źródła.</h1>
      <p>Zadaj pytanie po lewej. Program sam dobiera źródła i liczy odpowiedź na danych.</p>
      <div class="rows">
        <div><b>Mieszkańcy</b><p>2 500 profili z danych GUS, odpowiada model decyzyjny PCSS. Dwa przygotowane scenariusze liczymy na wszystkich profilach, pytania wpisane na próbie 600.</p>${kind('people')}</div>
        <div><b>Notatki SOR</b><p>${number(sorQuery({}, data.sor).all.n)} przypadków z WCMC odczytanych z tekstu. Notatki nie podają miejsca, więc położenie przypadków jest założone (przybliżone, na wzór zdarzeń policyjnych).</p>${kind('health')}</div>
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
      <div class="under"><span class="eyebrow">${info(e, k)[0]}</span>${kind(k)}</div>${{people, health, police, fibre, context}[k](e)}</section>${side(e, k)}</div>`
  file.innerHTML = `<div><span class="eyebrow">Pytanie</span><h1>${esc(e.question)}</h1></div>
    <div class="tabs">${tab('summary', 'Wniosek')}${e.order.map(key => tab(key, SOURCES[key][0])).join('')}${e.pause ? `<button class="pill next" data-next>${e.pause.label}</button>` : ''}</div>${body}`
  if (k === 'fibre') stopPlayer = mountPlayer(tracks)
  animate(live)
  file.scrollTop = 0
}

// Notatki jako siatka kwadratów: program przechodzi przez wszystkie przypadki i zaznacza pasujące.
function matrix(canvas, e, live) {
  const {m, all} = e.sor, cols = 120, rows = Math.ceil(all.n / cols)
  const cell = Math.max(3, Math.floor(canvas.parentElement.clientWidth / cols)), dpr = window.devicePixelRatio || 1
  canvas.style.width = cols * cell + 'px'; canvas.style.height = rows * cell + 'px'
  canvas.width = cols * cell * dpr; canvas.height = rows * cell * dpr
  const kinds = new Uint8Array(all.n).fill(1, 0, m.n).fill(2, 0, m.hosp)
  let seed = hash(e.question) || 1
  for (let i = all.n - 1; i > 0; i--) { seed = (seed * 1664525 + 1013904223) >>> 0; const j = seed % (i + 1); [kinds[i], kinds[j]] = [kinds[j], kinds[i]] }
  const ctx = canvas.getContext('2d'), colors = ['#dedbd4', '#005032', '#c4321f'], start = performance.now()
  ctx.scale(dpr, dpr)
  const draw = () => {
    if (!canvas.isConnected) return
    const f = live ? Math.min(1, (performance.now() - start - 500) / 3000) : 1, seen = Math.max(0, f) * all.n
    ctx.clearRect(0, 0, cols * cell, rows * cell)
    for (let i = 0; i < all.n; i++) {
      const hit = i < seen && kinds[i] > 0 && m.n < all.n
      ctx.fillStyle = i < seen ? colors[kinds[i]] : '#efede8'
      ctx.fillRect(i % cols * cell - (hit ? 1 : 0), Math.floor(i / cols) * cell - (hit ? 1 : 0), cell - 1 + (hit ? 2 : 0), cell - 1 + (hit ? 2 : 0))
    }
    if (f < 1) requestAnimationFrame(draw)
  }
  draw()
}

// Przybliżenie mapy, punkty zapalane po kolei i liczniki. W trybie „na żywo” wolniej.
function animate(live) {
  const grid = file.querySelector('canvas[data-matrix]')
  if (grid) matrix(grid, current, live)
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
      el.textContent = number(Math.round(n * f)) + (el.dataset.suffix ?? '')
      if (f < 1) requestAnimationFrame(step)
    }
    step()
  })
  const reader = file.querySelector('.reader .note')
  if (reader && !current.read) setTimeout(() => { if (reader.isConnected) { current.read = true; reader.classList.add('read') } }, 1800)
}

const bars = (values, labels, hit) => {
  const max = Math.max(...values, 1)
  return `<div class="bars">${values.map((v, i) => `<i class="${hit(i) ? 'hit' : ''}" style="height:${v / max * 100}%;animation-delay:${i * 90}ms" title="${labels[i]}: ${v}"></i>`).join('')}</div>
    <div class="barkey">${labels.map(l => `<span>${l}</span>`).join('')}</div>`
}

function health(e) {
  const {m, all, base, anyTime, anyAge, narrowed} = e.sor, u = e.u
  const lead = e.id === 0 ? ['Sprawdź też nawierzchnię, nie tylko prędkość.',
      `Do 300 m od przejazdu jest ${cases_(m.n)} rowerzystów, przy <b>założonym</b> położeniu (notatki nie podają miejsca). <b>${rate(m.fall, m.n)}</b> z nich to upadki bez udziału innego pojazdu, potrącenia i zderzenia to ${rate(m.hit, m.n)}. To hipoteza do sprawdzenia na miejscu.`]
    : e.id === 1 ? [`W weekendowe noce na SOR trafiło ${number(m.n)} z ${number(base.n)} poszkodowanych na hulajnodze.`,
      `To <b>${rate(m.n, base.n)}</b>. Szpital pokazuje to samo co policja: nocny zakaz dotyczy małej części urazów. Notatki nie mówią, czy hulajnoga była wypożyczona.`]
    : [narrowed ? `W notatkach do pytania ${plural(m.n, ['pasuje', 'pasują', 'pasuje'])} ${cases_(m.n)}.` : 'Pytanie nie zawęża notatek. Pokazuję cały zbiór.',
      narrowed ? `${e.sor.located ? `Położenie przypadków jest <b>założone</b>: notatki nie podają miejsca, więc przypisaliśmy im przybliżone punkty na wzór zdarzeń policyjnych (${esc(u.point ? 'do 300 m od miejsca: ' + u.spot : u.place)}). ` : ''}To <b>${rate(m.n, all.n)}</b> z ${number(all.n)} przypadków rowerowych i hulajnogowych.${u.topic === 'kask' ? ` Kask odnotowano w ${rate(m.helmY + m.helmN, m.n)} notatek.` : ''}` : 'Dodaj do pytania pojazd, wiek albo porę, żeby zawęzić wynik.']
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
      <div><h3>O której trafiają na SOR</h3>${bars(anyTime.band, BANDS, i => u.time ? i === 0 || (u.time === 'w' && i === 4) : true)}</div>
      <div><h3>Wiek poszkodowanych</h3>${bars(anyAge.age, AGES, i => u.age == null || i === u.age)}</div>
    </div>
    <p class="fine">${u.time === 'wn' ? `Zielony słupek to noc 22–6 we wszystkie dni; na weekendowe noce przypada z niego ${number(m.n)}.` : 'Zielone słupki pasują do pytania.'} Godzina to czas zgłoszenia na SOR, nie urazu. WCMC, 2022–10.2026, dane syntetyczne. Pola z tekstu odczytał model decyzyjny PCSS.</p>`
}

function hoursChart(hours, time) {
  const max = Math.max(...hours, 1)
  return `<div class="bars">${hours.map((n, h) => `<i class="${!time || hourWhen(time, h) ? 'hit' : ''}" style="height:${n / max * 100}%;animation-delay:${h * 45}ms" title="${h}:00 · ${n}"></i>`).join('')}</div>
    <div class="barkey ends"><span>0:00</span><span>6:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div>`
}

function police(e) {
  const p = data.crossing, r = e.pol
  if (e.id === 1) {
    const city = policeQuery({...e.u, area: null}, data)
    return `<h2>Weekendowe noce to ${city.n} z ${city.scope} zdarzeń z hulajnogą.</h2>
      <p class="lead">Zakaz wypożyczeń w noce z piątku na sobotę i z soboty na niedzielę dotyczy pory, na którą przypada <b>${rate(city.n, city.scope)}</b> zgłoszonych zdarzeń w całym Poznaniu. Najwięcej jest ich między 14 a 18.</p>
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
  const s = e.support
  if (e.sim && !e.sim.failed && !s.real) return `<h2>Model decyzyjny PCSS odpowiada za każdy profil.</h2>
    <div class="score"><strong data-simcount>${number(e.sim.done)}</strong><div><b>z ${e.id >= 0 ? '2 500' : '600'} profili</b><span>Każdy profil to opis jednej osoby zbudowany z danych GUS. Model ocenia, na ile ta osoba poparłaby zmianę.</span></div></div>
    <div class="ask"><small>Zdanie, które model ocenia dla każdego profilu</small>${esc(e.survey.statement)}</div>`
  const old = peopleExample(e)
  if (!s.real) return old
  const j = Math.min(e.profile, s.persons.length - 1), sorted = [...s.groups].sort((a, b) => b[1] - a[1])
  const rows = sorted.length > 8 ? [...sorted.slice(0, 4), ...sorted.slice(-4)] : sorted
  return `<h2>${e.id === 1 ? 'Zapytaj oddzielnie o limit i nocny zakaz.' : e.id === 0 ? 'Sprawdź, komu wolniejszy dojazd może utrudnić podróż.' : e.survey.proposal ? 'Jak zareagują mieszkańcy?' : 'Czy mieszkańcy poparliby działania w tej sprawie?'}</h2>
    <div class="score"><strong data-count="${s.overall}" data-suffix="%">${s.overall}%</strong><div><b>poparcia${s.range && s.range[0] !== s.range[1] ? ` <small>od ${s.range[0]}% do ${s.range[1]}% zależnie od sformułowania</small>` : ''}</b>
      <span>Odpowiedzi modelu decyzyjnego PCSS dla ${s.n < 2500 ? `próby ${number(s.n)} z 2 500` : '2 500'} profili zbudowanych z danych GUS.</span></div></div>
    ${s.touched ? `<dl class="stats"><div><dt>Osoby, których zmiana dotyczy · ${esc(s.touched[0])} (${s.touched[2]})</dt><dd>${s.touched[1]}% <small>poparcia</small></dd></div>
      <div><dt>Pozostali mieszkańcy</dt><dd>${s.rest}% <small>poparcia</small></dd></div></dl>` : ''}
    <div class="ask"><small>Zdanie, które model ocenia dla każdego profilu</small>${esc(e.survey.statement)}
      <small style="margin-top:8px">${s.wording && s.wording.mode !== 'obie wersje' ? 'Pytaliśmy też o wersję zaprzeczoną, ale odpowiedzi na nią były niespójne, więc pokazujemy wynik wersji twierdzącej.' : 'Pytamy też o wersję zaprzeczoną i uśredniamy obie odpowiedzi, bo samo sformułowanie przesuwa wynik.'}</small></div>
    <div><h3 class="under">Poparcie według grup<span>liczba profili w grupie</span></h3>
      <div class="gbars">${rows.map(([g, v, n], k) => `<div><span>${g} <small>${n}</small></span><i><b style="width:${v}%;animation-delay:${500 + k * 300}ms"></b></i><em>${v}%</em></div>`).join('')}</div></div>
    <div><h3 class="under">Trzy profile z bliska<span>odpowiedzi modelu PCSS</span></h3>
      <div class="persons">${s.persons.map((p, k) => `<button data-profile="${k}" aria-pressed="${j === k}"><i>${p.label[0]}</i><span><b>${p.label}</b></span><em>${Math.round(p.pct)}%</em></button>`).join('')}</div></div>
    <div class="ask"><small>Opis profilu, który dostał model</small>${esc(s.persons[j].opis)}</div>
    ${old.slice(old.indexOf('<details'), old.indexOf('</details>') + 10)}
    <p class="fine">Symulacja, nie sondaż. Profile powstały z danych GUS o wieku, płci, wykształceniu, pracy i gospodarstwach; środek transportu to nasze założenie. Poziom poparcia zależy od sformułowania, pewniejsze są różnice między grupami.</p>`
}

function peopleExample(e) {
  const i = e.id, j = e.profile, {groups, overall} = e.support
  const persons = i < 0 ? null : profiles[i]
  return `<h2>${i === 1 ? 'Zapytaj oddzielnie o limit i nocny zakaz.' : i === 0 ? 'Sprawdź, komu wolniejszy dojazd może utrudnić podróż.' : 'Jak zareagują mieszkańcy?'}</h2>
    <div class="score"><strong data-count="${overall}" data-suffix="%">${overall}%</strong><div><b>poparcia</b><span>Wynik przykładowy, nie symulacja: modele PCSS nie odpowiedziały.</span></div></div>
    <dl class="stats"><div><dt>Osoby, których zmiana dotyczy · ${e.support.touched?.[0]}</dt><dd>${(e.support.touched?.[1] ?? 0)}% <small>poparcia</small></dd></div>
      <div><dt>Pozostali mieszkańcy</dt><dd>${Math.min(96, Math.round((overall * 100 - (e.support.touched?.[1] ?? 0) * 15) / 85))}% <small>poparcia</small></dd></div></dl>
    <div class="ask"><small>Pytanie, które dostaje każdy profil</small>Czy popierasz taką zmianę: „${esc(e.question.replace(/^czy\s+/i, '').replace(/\?$/, ''))}”?
      <span class="answers"><i>Tak, popieram</i><i>Nie, nie popieram</i></span>
      <small>Każdy profil dostaje te same argumenty: za (mniej urazów i większe poczucie bezpieczeństwa) i przeciw (utrudnienie w codziennych dojazdach). Kolejność odpowiedzi jest losowa.</small></div>
    <div><h3 class="under">Poparcie według grup<span>przykład</span></h3>
      <div class="gbars">${groups.map(([g, v], k) => `<div><span>${g}</span><i><b style="width:${v}%;animation-delay:${500 + k * 300}ms"></b></i><em>${v}%</em></div>`).join('')}</div></div>
    ${persons ? `<div><h3 class="under">Trzy profile z bliska<span>${i ? 'odpowiedzi modelu PCSS' : 'przykład'}</span></h3>
      <div class="persons">${persons.map(([who, response], k) => `<button data-profile="${k}" aria-pressed="${j === k}"><i>${who[0]}</i><span><b>${who}</b>${i ? '' : `<small>${response}</small>`}</span>${i ? `<em>${response}%</em>` : ''}</button>`).join('')}</div></div>
      <div class="ask"><small>Pytanie do konsultacji dla tej osoby</small>${persons[j][2]}</div>`
    : ''}
    <details class="trust"><summary>Na ile można ufać takiej symulacji?</summary>
      <dl class="stats">
        <div><dt>Zgodność z deklaracjami prawdziwych respondentów · Argyle i in., Political Analysis 2023</dt><dd>korelacja 0,90–0,94</dd></div>
        <div><dt>Trafność przy samej demografii · Park i in., Stanford, 1 052 osoby</dt><dd>60% <small>ludzie sami ze sobą: 80%</small></dd></div>
        <div><dt>Typowy błąd przy samej demografii · Pew Research 2026</dt><dd>11–16 pkt proc.</dd></div>
        <div><dt>Znana słabość · Bisbee i in., Political Analysis 2024</dt><dd>grupy odpowiadają zbyt jednolicie</dd></div>
      </dl>
      <p class="fine">Dlatego traktujemy wynik jako pierwszą hipotezę do sprawdzenia w konsultacjach, nie jako sondaż. Badania dotyczą modeli językowych i głównie USA.</p></details>
    <p class="fine">Symulacja, nie sondaż. W produkcie profile powstają z danych GUS o wieku, płci i dojazdach, a szansę poparcia zwraca model decyzyjny PCSS basal-omni.</p>`
}

function context(e) {
  const hours = e.id === 1 ? policeQuery({...e.u, area: null}, data).hours : e.pol.hours
  const risk = hours.map((n, h) => n / RIDES[h])
  return `<h2>Po podłączeniu tych danych policzymy ryzyko na przejazd.</h2>
    <p class="lead">Dziś znamy liczbę zdarzeń, ale nie wiemy, ile osób przejeżdżało. <b>To podgląd planowanego ekranu: liczniki, pogoda i wezwania ratownictwa są tu przykładowe</b>, godziny zdarzeń pochodzą z policji.</p>
    <div class="charts">
      <div><h3 class="under">Przejazdy rowerów według godziny<span>liczniki · przykład</span></h3>${hoursChart(RIDES, false)}</div>
      <div><h3 class="under">Zdarzenia na tę samą liczbę przejazdów<span>policja ÷ liczniki</span></h3>${hoursChart(risk, true)}</div>
      <div><h3 class="under">Zdarzenia według miesiąca<span>pogoda · przykład</span></h3>${bars(MONTHS.map(m => m[0]), MONTHS.map(m => m[1] + '°'), i => MONTHS[i][1] >= 14)}</div>
      <div><h3 class="under">Ratownictwo medyczne<span>przykład</span></h3>
        <dl class="stats" style="grid-template-columns:1fr"><div><dt>Wezwania do wypadków z rowerem lub hulajnogą, rocznie</dt><dd>412</dd></div><div><dt>Mediana czasu dojazdu zespołu</dt><dd>8 min</dd></div></dl></div>
    </div>
    <p class="fine">Źródła do podłączenia: liczniki rowerowe miasta, dane pogodowe z portalu Otwarte Dane Poznań, wezwania zespołów ratownictwa z dane.gov.pl. Zielone słupki: noc 22–6 oraz miesiące ze średnią temperaturą od 14°C.</p>`
}

const fibre = e => recording(e.id === 1 ? true : e.id === 0 || e.u.fibre === 'here' ? false : 'else', e.id === 0)

/* ---------- notatka ---------- */

function taskText(e, key, text) {
  if (key !== 'people' || e.id < 0) return text
  const [, , question] = profiles[e.id][Math.min(e.profile, profiles[e.id].length - 1)]
  return `${text} Przykładowe pytanie do konsultacji: „${question}”`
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
    a.title, a.why, ...(list.length ? ['Do wykonania:', ...list] : []), e.memo, 'Podstawy i ograniczenia:', ...(c ? c.evidence.filter(t => e.support?.real || !t.startsWith('Mieszkańcy')) : [a.basis]),
    ...(e.support?.real ? [] : ['Mieszkańcy: modele PCSS nie odpowiedziały, symulacji nie wykonano.'])].filter(Boolean).join('\n\n')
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
  if ('next' in d) { current?.pause?.go(); return }
  if (d.layer) { const on = target.getAttribute('aria-pressed') !== 'true'; target.setAttribute('aria-pressed', on); target.closest('figure').classList.toggle('hide-' + d.layer, !on); return }
  if (d.preset) { if (!send.disabled) ask(presets[+d.preset][1]); return }
  if (d.open) {
    const [i, k] = d.open.split(':')
    if (!thread[+i].ran || (current && !current.ran)) return  // w trakcie analizy nie przełączamy na wcześniejsze pytania
    current = thread[+i]; current.tab = k
    chat(); sheet(); return
  }
  if (d.tab) { if (current.ran) { current.tab = d.tab; current.view = 'detail'; chat(); sheet() } return }
  if (d.profile) { const top = file.scrollTop; current.profile = +d.profile; sheet(); file.scrollTop = top; return }
  if (d.note) return note(thread[+d.note])
  switch (d.action) {
    case 'reset': runId++; shown = 0; thread.length = 0; current = null; send.disabled = false; chat(); sheet(); break
    case 'close': dialog.close(); break
    case 'sources':
      dialog.innerHTML = `<div class="dhead"><h2 id="dialog-title">Skąd są dane</h2><button class="quiet" style="margin:0" data-action="close">Zamknij</button></div>
        <p>Co w tej makiecie jest prawdziwe, a co przykładowe.</p>
        <div class="rows plan">${[
          ['Policja', 'Rzeczywiste. 2 589 zdarzeń z rowerem lub hulajnogą z bazy SEWIK, 2018–2024, liczone na żywo.'],
          ['Światłowód', 'Rzeczywiste. Nagranie z Jana Pawła II z 7.05.2024. Położenie kabla na mapie przybliżone.'],
          ['Notatki SOR', 'Syntetyczne dane z WCMC, 8 100 przypadków. Pola z tekstu odczytał model decyzyjny PCSS, zliczenia liczone na żywo.'],
          ['Mieszkańcy', 'Symulacja. 2 500 profili z danych GUS (wiek, płeć, wykształcenie, praca, gospodarstwa), środek transportu założony. Za każdy profil odpowiada model decyzyjny PCSS; pytania wpisane ręcznie liczymy na próbie 600.'],
          ['Ruch i pogoda', 'Planowane. Liczniki rowerowe, pogoda i ratownictwo pokazane na danych przykładowych.'],
          ['Wniosek', 'Dla gotowych pytań napisany przez nas. Dla pozostałych pisze go model językowy PCSS wyłącznie z policzonych liczb.']
        ].map(([a, b]) => `<div><b>${a}</b><p>${b}</p></div>`).join('')}</div>`
      dialog.showModal(); break
    case 'download': download(dialog.entry); break
    case 'detail': case 'early': case 'late': current.view = d.action; sheet(); break
    case 'read': current.read = false; sheet(); setTimeout(() => { current.read = true; file.querySelector('.note')?.classList.add('read') }, 60); break
  }
})

try {
  const [raw, segments] = await Promise.all(['data', 'slady'].map(name => fetch(`./${name}.json`).then(r => r.json())))
  data = prepare(raw)
  data.sorCases = placeSor(data)
  tracks = segments
  chat(); sheet()
} catch (error) {
  file.innerHTML = '<p class="loading">Nie udało się wczytać danych. Sprawdź, czy strona działa przez serwer HTTP, i odśwież.</p>'
  console.error(error)
}

// Enter albo strzałka w prawo przechodzi do następnego etapu, gdy program czeka na „Dalej”.
document.addEventListener('keydown', ev => { if (current?.pause && (ev.key === 'Enter' || ev.key === 'ArrowRight') && !ev.isComposing && !dialog.open && !ev.target.closest?.('textarea, input, select')) { ev.preventDefault(); current.pause.go() } })
