import { $, icon } from './ui.js'

const starts = ['09:19:22', '09:29:22', '09:11:22']
const stamp = t => [Math.floor(t / 60), Math.floor(t % 60)].map(v => String(v).padStart(2, '0')).join(':')

export function recording(scooter, crossing = false) {
  const other = scooter === 'else'
  if (other) scooter = false
  return `<h2>${other ? 'Z tej ulicy nie mamy nagrania. Tak wygląda pomiar na Jana Pawła II.' : scooter ? 'Tym kablem nie sprawdzisz limitu.' : 'Czy po zmianie auta zwolnią? Sprawdź bez kamer.'}</h2>
    <p>${other ? 'Miejski światłowód mierzy prędkość aut bez kamer. Ustal, czy kabel biegnie wzdłuż ulicy z pytania, i porównaj te same pory przed zmianą i po niej.' : scooter ? 'Poproś operatorów o prędkości w strefie. Kabel nie wykrywa hulajnóg, rowerów ani pieszych.' : (crossing ? 'Przy 7 zdarzeniach w 7 lat trudno szybko ocenić efekt. ' : 'Samych zdarzeń jest za mało, żeby szybko ocenić efekt zmiany. ') + 'Ustal, czy kabel obejmuje dojazd, sprawdź odczyt radarem i porównaj te same pory przed zmianą i po niej.'}</p>
    <div class="player">
      <div class="row"><strong>Jana Pawła II · 7.05.2024</strong><span>48 śladów w 6 min</span></div>
      <div id="signal">
        <svg viewBox="0 0 1200 520" preserveAspectRatio="none"></svg>
        <span class="axis">260 m</span><span class="axis bottom">0 m</span>
        <div class="curtain"></div><output></output>
      </div>
      <div class="controls">
        <button id="play" aria-label="Odtwórz nagranie">${icon('play',17)}</button>
        <span id="time"></span><input type="range" min="0" max="120" step="0.1" aria-label="Czas nagrania">
        <select id="rate" aria-label="Tempo odtwarzania"><option value="1">1×</option><option value="4" selected>4×</option><option value="8">8×</option></select>
        <select id="segment" aria-label="Fragment nagrania">${starts.map((t, i) => `<option value="${i}">${t} · mediana ${[56,60,56][i]} km/h</option>`).join('')}</select>
      </div>
    </div>
    <div class="row track"><button class="soft" id="trace">${icon('wave')}Pokaż jeden ślad</button><strong id="distance">Ukośna linia to ruch wzdłuż kabla.</strong></div>
    <p class="fine">Nie znamy dokładnego odcinka. Brak pomiaru kontrolnego, linie przybliżone. Czujnik nie rozróżnia pojazdów. ${scooter ? '' : 'Nie widzi rowerów, hulajnóg ani pieszych. Spadek prędkości nie dowodzi poprawy bezpieczeństwa.'}</p>`
}

export function mountPlayer(tracks) {
  const plot = $('#signal'), lines = $('#signal svg'), readout = $('output')
  const play = $('#play'), seek = $('input[type=range]'), select = $('#segment')
  let frame, index, t, focused, last
  function show(time) {
    t = time
    seek.value = t
    $('#time').textContent = stamp(t)
    plot.style.setProperty('--position', `${t / 1.2}%`)
    const current = focused ? tracks[1][4] : tracks[index].findLast(([a,b]) => a <= t && b >= t)
    readout.hidden = !current
    if (current) readout.textContent = `≈ ${current[2]} km/h`
    $('#distance').textContent = focused ? 'Ok. 249 m w 15,9 s ≈ 56 km/h' : 'Ukośna linia to ruch wzdłuż kabla.'
  }
  function pause() {
    cancelAnimationFrame(frame)
    frame = null
    play.innerHTML = icon('play',17)
    play.setAttribute('aria-label','Odtwórz nagranie')
  }
  function load(n, time, sample = false) {
    pause()
    index = n
    select.value = n
    focused = sample
    plot.style.backgroundPosition = `center ${50 * n}%`
    // The start heights are approximate; durations and speeds come from the track file.
    lines.innerHTML = tracks[n].map(([a,b,v,sign,h], i) =>
      `<line x1="${a*10}" x2="${b*10}" y1="${520-h*2}" y2="${520-h*2-sign*(b-a)*v/1.8}"
       stroke="${sample && i === 4 ? '#ffed66' : '#73fff0'}" opacity="${sample && i !== 4 ? .15 : 1}" stroke-width="${sample && i === 4 ? 5 : 2}" vector-effect="non-scaling-stroke"/>`).join('')
    show(time)
  }
  function tick(now) {
    const end = focused ? 35 : 120
    show(Math.min(end, t + (now-last)*Number($('#rate').value)/1000))
    last = now
    if (t >= end) pause()
    else frame = requestAnimationFrame(tick)
  }
  function start() {
    if (focused && t >= 35) load(index, t)
    if (t >= 120) show(0)
    play.innerHTML = icon('pause',17)
    play.setAttribute('aria-label','Pauza')
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
  play.onclick = () => frame ? pause() : start()
  select.onchange = () => load(+select.value, 0)
  seek.oninput = () => load(index, +seek.value)
  $('#trace').onclick = () => { load(1, 19.1, true); start() }
  load(1, 17)
  return pause
}
