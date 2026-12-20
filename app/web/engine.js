// Zamiana pytania na filtry i liczenie na danych w przeglądarce.
// W produkcie pytanie rozpoznaje model językowy PCSS; tutaj robią to reguły słów kluczowych.
export const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('ł', 'l')
export const AGES = ['do 15', '16–24', '25–44', '45–64', '65+', 'brak']
export const BANDS = ['22–6', '6–10', '10–14', '14–18', '18–22']
// Pora z pytania: 'wn' weekendowe noce, 'n' noc 22–6, 'w' wieczór i noc 18–6 (przybliżenie „po zmroku”).
export const sorWhen = (t, r) => t == null || (t === 'wn' ? r[3] === 1 : t === 'w' ? r[2] === 0 || r[2] === 4 : r[2] === 0)
export const hourWhen = (t, h) => t === 'w' ? h >= 18 || h < 6 : h >= 22 || h < 6
const weekendNight = (dow, h) => (dow === 4 && h >= 22) || (dow === 5 && (h < 6 || h >= 22)) || (dow === 6 && h < 6)

export function understand(question, data) {
  const q = ' ' + norm(question).replace(/[?.!,;:„”"()]/g, ' ').replace(/\s+/g, ' ') + ' '
  const has = re => re.test(q)
  const scooter = has(/hulajn/), bike = has(/rower|cyklist|kolarz/)
  const u = {
    vehicle: scooter && !bike ? 1 : bike && !scooter ? 0 : null,
    age: has(/senior|emeryt|starsz/) ? 4 : has(/dziec|uczni|uczen | w szkol|szkoln|nastolat|niepelnolet/) ? 0 : null,
    time: has(/ noc/) ? (has(/weekend|sobot|piatk/) ? 'wn' : 'n') : has(/zmrok|wieczor|po ciemku/) ? 'w' : null,
    topic: has(/kask/) ? 'kask' : has(/alkohol|pijan|trzezw/) ? 'alk' : has(/glow/) ? 'glowa' : null,
    cars: has(/ aut|samochod|kierowc|spowoln|zwoln|tempo 30|uspokoj/),
    area: null, street: null
  }
  const district = data.areas.find(a => {
    const n = norm(a.name)
    return n.length > 4 && q.includes(' ' + n.slice(0, n.length <= 6 ? -1 : -2))
  }) ?? (has(/centrum|srodmiesc/) ? data.areas.find(a => a.name === 'Stare Miasto') : null)
  if (district) u.area = district.id
  const here = has(/srodk[ae]\b|srodce|jana pawla/)
  if (here) u.street = data.ulice.findIndex(n => norm(n).startsWith('jana pawla'))
  else if (has(/ marcin/)) u.street = data.ulice.findIndex(n => norm(n).endsWith('marcin'))
  else data.ulice.forEach((name, i) => {
    if (u.street != null || name.includes(' ')) return
    const stem = norm(name).split('.').pop().slice(0, -1)
    if (stem.length >= 6 && new RegExp(`(?: na| ulic[a-z]*| ul| przy| wzdluz| al[a-z]*) ${stem}`).test(q)) u.street = i
  })
  if (u.street === -1) u.street = null
  u.road = u.cars || u.street != null || district != null || has(/ kara| mandat|policj|kontrol|ulic|rond|przejazd|skrzyzow|predkos|limit|stref| drog|sciezk|zielon|sygnaliz|chodnik|zakaz|wypozycz|przejsc/)
  u.fibre = here ? 'here' : u.road && u.cars ? 'else' : null
  u.place = u.street != null ? 'ul. ' + data.ulice[u.street].replace(' Ii', ' II').replace(/\.(?=\S)/, '. ') : district ? district.name : null
  u.chips = chips(u)
  return u
}

export const chips = u => [
    ['Pojazd', u.vehicle === 1 ? 'hulajnoga' : u.vehicle === 0 ? 'rower' : 'rower i hulajnoga'],
    ['Kto', u.age === 0 ? 'dzieci do 15 lat' : u.age === 4 ? 'osoby 65+' : u.age != null ? 'wiek ' + AGES[u.age] : 'wszyscy'],
    ['Kiedy', u.time === 'wn' ? 'weekendowe noce' : u.time === 'n' ? 'noc 22–6' : u.time === 'w' ? 'po zmroku (18–6)' : 'cała doba'],
    ['Gdzie', u.place ?? 'cały Poznań'],
    ...(u.topic ? [['Temat', {kask: 'kask', alk: 'alkohol', glowa: 'urazy głowy'}[u.topic]]] : []),
    ['Dotyczy ulicy', u.road ? 'tak' : 'nie']
]

function sum(rows) {
  const o = {n: 0, hosp: 0, head: 0, fall: 0, hit: 0, alk: 0, helmY: 0, helmN: 0, headY: 0, headN: 0, age: Array(6).fill(0), band: Array(5).fill(0)}
  for (const r of rows) {
    const n = r[9]
    o.n += n; o.age[r[1]] += n; o.band[r[2]] += n
    if (r[8]) o.hosp += n
    if (r[7]) o.head += n
    if (r[4] === 0) o.fall += n
    if (r[4] === 1 || r[4] === 2) o.hit += n
    if (r[6] === 0) o.alk += n
    if (r[5] === 0) { o.helmY += n; if (r[7]) o.headY += n }
    if (r[5] === 1) { o.helmN += n; if (r[7]) o.headN += n }
  }
  return o
}

// Notatki SOR: tabela liczników [pojazd, wiek, pora, noc weekendowa, mechanizm, kask, alkohol, głowa, skierowanie, liczba].
// Oryginalne notatki nie podają miejsca. Dane są syntetyczne, więc każdemu przypadkowi przypisujemy ZAŁOŻONE, przybliżone
// położenie: losujemy (zawsze tak samo) zdarzenie policyjne z tym samym pojazdem i, gdy się da, z tej samej pory doby,
// i przesuwamy punkt o kilkadziesiąt metrów. Rozkład w mieście jest więc wzorowany na policji, nie zmierzony.
export function placeSor(data) {
  let seed = 20261220
  const rand = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const band = h => h >= 22 || h < 6 ? 0 : h < 10 ? 1 : h < 14 ? 2 : h < 18 ? 3 : 4
  const areaOf = new Map()
  data.areas.forEach(a => a.events.forEach(p => areaOf.set(p, a.id)))
  const pools = {}
  for (const p of data.zdarzenia) { (pools[p[3] + ':' + band(p[5])] ??= []).push(p); (pools[p[3]] ??= []).push(p) }
  const out = []
  for (const r of data.sor) {
    const pool = pools[r[0] + ':' + r[2]]?.length >= 5 ? pools[r[0] + ':' + r[2]] : pools[r[0]] ?? data.zdarzenia
    for (let i = 0; i < r[9]; i++) {
      const p = pool[Math.floor(rand() * pool.length)], a = rand() * 6.2832, d = 20 + rand() * 90
      out.push({row: [...r.slice(0, 9), 1], c: [p[0] + Math.cos(a) * d / 67900, p[1] + Math.sin(a) * d / 111320], street: p[7], area: areaOf.get(p) ?? null})
    }
  }
  return out
}

// cases: przypadki z założonym położeniem (placeSor). Gdy pytanie wskazuje miejsce, liczymy tylko przypadki z tego miejsca.
// Czy punkt leży do 300 m od wskazanego miejsca: od punktu albo, gdy miejsce jest trasą (np. Wartostrada), od najbliższego jej odcinka.
const M = p => [p[0] * 67900, p[1] * 111320]
function toSegment(p, a, b) {
  const [px, py] = M(p), [ax, ay] = M(a), [bx, by] = M(b), dx = bx - ax, dy = by - ay
  const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0
  return Math.hypot(px - ax - t * dx, py - ay - t * dy)
}
export const nearPlace = (p, u) => u.route
  ? u.route.some(seg => seg.some((a, i) => i && toSegment(p, seg[i - 1], a) < 300))
  : Math.hypot((p[0] - u.point[0]) * 67900, (p[1] - u.point[1]) * 111320) < 300

export function sorQuery(u, cube, cases = null) {
  const here = cases && (u.point || u.street != null || u.area != null) ? cases.filter(k => u.point
    ? nearPlace(k.c, u) : u.street != null ? k.street === u.street : k.area === u.area) : null
  if (here) {
    const local = sorQuery(u, here.map(k => k.row))
    const points = here.filter(k => (u.vehicle == null || k.row[0] === u.vehicle) && (u.age == null || k.row[1] === u.age) && sorWhen(u.time, k.row)).map(k => k.c)
    return {...local, all: sum(cube), narrowed: true, located: true, points}
  }
  const match = r => (u.vehicle == null || r[0] === u.vehicle) && (u.age == null || r[1] === u.age) &&
    sorWhen(u.time, r)
  const vehicle = r => u.vehicle == null || r[0] === u.vehicle
  return {m: sum(cube.filter(match)), all: sum(cube), base: sum(cube.filter(vehicle)),
    anyTime: sum(cube.filter(r => vehicle(r) && (u.age == null || r[1] === u.age))),
    anyAge: sum(cube.filter(r => vehicle(r) && sorWhen(u.time, r))),
    narrowed: u.vehicle != null || u.age != null || u.time != null}
}

// Policja: [lon, lat, rok, hulajnoga bez roweru, ciężkość, godzina, dzień tygodnia, ulica].
export function policeQuery(u, data) {
  const inArea = u.area == null ? null : new Set(data.areas.find(a => a.id === u.area).events)
  const vehicle = p => u.vehicle == null || p[3] === u.vehicle
  const near = p => nearPlace(p, u)
  const where = p => u.point ? near(p) : u.street != null ? p[7] === u.street : !inArea || inArea.has(p)
  const when = p => u.time == null || (u.time === 'wn' ? weekendNight(p[6], p[5]) : hourWhen(u.time, p[5]))
  const scope = data.zdarzenia.filter(p => vehicle(p) && where(p))
  const list = scope.filter(when)
  const hours = Array(24).fill(0)
  scope.forEach(p => hours[p[5]]++)
  return {list, scopeList: scope, n: list.length, scope: scope.length, severe: list.filter(p => p[4] >= 2).length, hours}
}
