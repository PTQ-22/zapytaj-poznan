const xy = ([lon, lat]) => [310 + (lon - 16.9025) * 1582, 295 - (lat - 52.4006) * 2590]
const coords = p => p.map(v => v.toFixed(2)).join(',')
const line = (points, project) => 'M' + points.map(p => coords(project(p))).join('L')

function contains([x, y], ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[j]
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside
  }
  return inside
}

export function prepare(data) {
  const areas = data.osiedla.map(({n, r}, i) => ({
    name: n, id: i, path: r.map(ring => line(ring, xy) + 'Z').join(''),
    events: data.zdarzenia.filter(p => r.some(ring => contains(p, ring)))
  }))
  areas.sort((a, b) => a.name.localeCompare(b.name, 'pl'))
  const crossing = data.przejazdy.find(p => p.id === 13503)
  return { ...data, areas, crossing }
}

export function points(data, area, mode) {
  const all = data.areas.find(a => a.id === area)?.events ?? data.zdarzenia
  return mode === 'scooter' ? all.filter(p => p[3]) : all
}

export function districtSelect(data, area) {
  return `<select id="area" aria-label="Wybierz osiedle"><option value="-1">Cały Poznań</option>
    ${data.areas.map(a => `<option value="${a.id}" ${a.id === area ? 'selected' : ''}>${a.name}</option>`).join('')}</select>`
}

function dot(point, size, cls = '') {
  const [x, y] = xy(point)
  return `<circle class="${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size}"/>`
}

export function cityMap(data, mode, area = -1) {
  const population = mode === 'people'
  const test = mode === 'early' || mode === 'late'
  const events = population ? data.mieszkancy : points(data, area, mode)
  const interactive = !population && !test
  return `<div class="cartography ${mode}">
    <svg viewBox="0 0 620 590" class="city" role="img" aria-label="Poznań, podział na osiedla. ${population ? 'Fikcyjne profile' : test ? 'Wybrane przejazdy rowerowe' : 'Policyjne zdarzenia drogowe'}">
      <g class="districts">${data.areas.map(a => `<path ${interactive ? `data-area="${a.id}"` : ''}
        class="${a.id === area ? 'selected' : ''}" d="${a.path}"><title>${a.name}</title></path>`).join('')}</g>
      <g class="dots">${test ? data.przejazdy.map(p => dot(p.c, 9, mode === 'late' ? p.b ? 'again' : 'quiet' : '')).join('')
        : events.map(p => dot(p, population ? 2.6 : mode === 'scooter' ? 4 : 2.65)).join('')}</g>
      ${test ? `<g class="locator" transform="translate(${coords(xy(data.crossing.c))})"><circle r="18"/><path d="M16 -9L54 -49H80"/><text x="86" y="-42">Śródka</text></g>` : ''}
    </svg>
    <span class="north">N<svg width="16" height="21" viewBox="0 0 16 21"><path fill="currentColor" d="M0 21L8 0L16 21L8 16Z"/></svg></span>
  </div>`
}

// Profile mieszkańców: każdy punkt to jeden profil. Kolor losujemy (zawsze tak samo) zgodnie z prawdopodobieństwem poparcia,
// które model podał dla profilu, żeby udział zielonych punktów odpowiadał wynikowi w procentach.
// share: przeciętne poparcie 0–1; rozkład po mieście jest poglądowy.
export function peopleMap(data, share, seed = 1, votes = null) {
  const names = ['Morasko', 'Piątkowo', 'Jeżyce', 'Grunwald', 'Wilda', 'Rataje', 'Naramowice', 'Głuszyna', 'Antoninek', 'Strzeszyn', 'Ławica', 'Szczepankowo']
  const labels = names.map(n => {
    const a = data.areas.find(a => a.name.startsWith(n))
    if (!a) return ''
    const ring = data.osiedla[a.id].r[0], c = xy([ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length])
    return `<text x="${c[0].toFixed(1)}" y="${c[1].toFixed(1)}">${n}</text>`
  }).join('')
  const rand = i => { const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v) }
  return `<div class="cartography voices">
    <svg viewBox="0 0 620 590" class="city" role="img" aria-label="Poznań. Profile mieszkańców, zielone za zmianą, pomarańczowe przeciw">
      <g class="districts">${data.areas.map(a => `<path d="${a.path}"><title>${a.name}</title></path>`).join('')}</g>
      <g class="dots">${data.mieszkancy.map((p, i) => votes ? (votes.has(i) ? dot(p, votes.size < 1000 ? 3.4 : 2.7, rand(i) > votes.get(i) ? 'no' : '') : '') : dot(p, 2.7, rand(i) > share + .22 * Math.sin(p[0] * 45 + seed) * Math.cos(p[1] * 60) ? 'no' : '')).join('')}</g>
      <g class="names">${labels}</g>
    </svg>
    <span class="north">N<svg width="16" height="21" viewBox="0 0 16 21"><path fill="currentColor" d="M0 21L8 0L16 21L8 16Z"/></svg></span>
  </div>`
}

// Mapa miasta ze zdarzeniami pasującymi do pytania. focus: punkty [lon, lat], do których mapa się przybliża.
export function eventMap(data, matched, {area = -1, focus = null, marker = null, people = null, cable = null, counters = null, sor = null, route = null} = {}) {
  let view = [0, 0, 620, 590]
  if (focus?.length) {
    const pts = focus.map(xy), xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2
    const w = Math.max(70, (Math.max(...xs) - Math.min(...xs)) * 1.5, (Math.max(...ys) - Math.min(...ys)) * 1.5 * 620 / 590)
    view = [cx - w / 2, cy - w * 590 / 1240, w, w * 590 / 620]
  }
  const k = view[2] / 620, chosen = new Set(matched)
  const at = marker && xy(marker.c)
  const s = Math.min(1, k * 1.5)
  const rand = i => { const v = Math.sin(i * 12.9898 + (people?.seed ?? 1) * 78.233) * 43758.5453; return v - Math.floor(v) }
  const layers = (people ? `<g class="dots layer-people">${data.mieszkancy.map((p, i) => people.votes ? (people.votes.has(i) ? dot(p, (1.9 * s).toFixed(2), rand(i) > people.votes.get(i) ? 'no' : '') : '') : dot(p, (1.7 * s).toFixed(2), rand(i) > people.share + .22 * Math.sin(p[0] * 45 + people.seed) * Math.cos(p[1] * 60) ? 'no' : '')).join('')}</g>` : '')
  const sorLayer = sor ? `<g class="dots layer-sor">${sor.map(c => dot(c, (4 * s).toFixed(2))).join('')}</g>` : ''  // pod zdarzeniami policji
  const extra = (cable ? `<g class="layer-cable"><path d="${line(cable, xy)}"/><text x="${(xy(cable[0])[0] + 8 * s).toFixed(1)}" y="${(xy(cable[0])[1] + 14 * s).toFixed(1)}" style="font-size:${(13 * s).toFixed(1)}px">światłowód</text></g>` : '') +
    (counters ? `<g class="layer-counters">${counters.map(c => { const [x, y] = xy(c.c), r = 5 * s
      return `<rect x="${(x - r).toFixed(1)}" y="${(y - r).toFixed(1)}" width="${(2 * r).toFixed(1)}" height="${(2 * r).toFixed(1)}"/>${focus ? '' : '<!--'}<text x="${(x + r * 1.6).toFixed(1)}" y="${(y + r * .8).toFixed(1)}" style="font-size:${(12 * s).toFixed(1)}px">${c.n}</text>${focus ? '' : '-->'}` }).join('')}</g>` : '')
  return `<div class="cartography">
    <svg viewBox="0 0 620 590" data-view="${view.map(v => v.toFixed(1)).join(' ')}" class="city" role="img" aria-label="Poznań. Zdarzenia policyjne pasujące do pytania">
      <g class="districts">${data.areas.map(a => `<path class="${a.id === area ? 'selected' : ''}" d="${a.path}"><title>${a.name}</title></path>`).join('')}</g>
      ${layers}${sorLayer}<g class="layer-police"><g class="dots rest">${data.zdarzenia.filter(p => !chosen.has(p)).map(p => dot(p, (2.1 * Math.min(1, k * 1.5)).toFixed(2))).join('')}</g>
      <g class="dots">${matched.map(p => dot(p, ((matched.length > 500 ? 2.7 : 4.6) * Math.min(1, k * 1.5)).toFixed(2))).join('')}</g></g>${extra}${route ? `<g class="layer-route">${route.map(seg => `<path d="${line(seg, xy)}"/>`).join('')}</g>` : ''}
      ${at ? `<g class="locator" transform="translate(${coords(at)}) scale(${k.toFixed(3)})">${marker.plain ? '' : '<circle r="34"/>'}<text x="${marker.plain ? 14 : 48}" y="9">${marker.label}</text></g>` : ''}
    </svg>
    <span class="north">N<svg width="16" height="21" viewBox="0 0 16 21"><path fill="currentColor" d="M0 21L8 0L16 21L8 16Z"/></svg></span>
  </div>`
}

export function crossingMap(crossing) {
  const project = ([x, y]) => [260 + (x - crossing.c[0]) * 67900 * 7, 189 - (y - crossing.c[1]) * 111200 * 7]
  const route = line(crossing.ctx.find(([type]) => type === 1)[1], project)
  return `<div class="closemap">
    <svg viewBox="0 0 520 320" role="img" aria-label="Przejazd rowerowy i punkty siedmiu zdarzeń, trzy ciężkie">
      ${crossing.ctx.filter(([type]) => type !== 1).map(([, pts]) => `<path d="${line(pts, project)}" class="cycle"/>`).join('')}
      <path d="${route}" class="buffer"/><path d="${route}" class="crossing"/><path d="${route}" class="dash"/>
      ${crossing.zd.map((p, i) => `<g class="pin ${p[3] >= 2 ? 'severe' : ''}" style="--i:${i}" transform="translate(${coords(project(p))})">
        <circle r="10"/><title>${p[2]}${p[3] >= 2 ? ' · ciężkie' : ''}</title></g>`).join('')}
      <path class="leader" d="M267 200L311 262H360"/>
      <text x="366" y="268">Przejazd</text><path class="leader" d="M26 287v6h70v-6"/><text x="38" y="278">10 m</text>
    </svg>
    <span class="north">N ↑</span>
  </div>`
}
