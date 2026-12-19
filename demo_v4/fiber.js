const stamps=['09:19:22','09:29:22','09:11:22']
const medians=[56,60,56]
let segment=1, seconds=16, speed=4, playing=false, lastTick=0
const time = n => `${String(Math.floor(n/60)).padStart(2,'0')}:${String(Math.floor(n%60)).padStart(2,'0')}`

const fiberText = {
  zielone:['Nie czekajmy lat. <em>Zmierzmy prędkość.</em>',
    ['clock','Lata','Przy jednym zdarzeniu rocznie jest <b>78% szans na kwartał bez zdarzenia</b>, nawet bez zmiany świateł.'],
    ['fiber','Tygodnie','Sprawdź wcześniej, jak szybko jadą pojazdy. Porównaj te same pory przed zmianą i po niej.'],
    'Odcinek kabla niepotwierdzony. Brak pomiaru kontrolnego. Nie wiemy, czy to przejazd przy Śródce.'],
  hulajnogi:['Światłowód <em>nie widzi hulajnóg.</em>',
    ['fiber','Co mierzy','Prędkość aut na 260 m ulicy, bez kamer. Na Jana Pawła II typowo <b>56–60 km/h</b>.'],
    ['info','Czego brakuje','Hulajnóg czujnik nie wykrywa. Efekt limitu 12 km/h trzeba mierzyć danymi operatorów.'],
    'Uczciwie: przy tym pytaniu światłowód pokaże tylko, czy zwolniły auta. Odcinek kabla jest niepotwierdzony.']
}
function fiberFooter() {
  if (sampleSeen) seen.add('fiber')
  footer(sampleSeen?take('fiber'):'Drgania kabla pod ulicą pokazują przejazdy pojazdów. Prędkość to wskaźnik pośredni, nie dowód poprawy bezpieczeństwa.',
    sampleSeen?'card':'sample',sampleSeen?'Złóż kartę decyzji':'Prześledź jeden pojazd',
    sampleSeen?'sample':'',sampleSeen?'arrow':'play')
}
function fiberView() {
  fiberFooter()
  return `<section class="monitor">
    <div class="between"><h3>${icon('fiber',24)}Jana Pawła II · 7 maja 2024</h3><b>48 śladów / 6 min</b></div>
    <div class="segments">${stamps.map((s,i)=>`<button data-segment="${i}">${s}<small>Mediana ${medians[i]} km/h</small></button>`).join('')}</div>
    <div class="plot-area">
      <div class="axis-y"><span>260 m</span><span>195</span><span>130</span><span>65</span><span>0 m</span></div>
      <div id="plot">
        <div id="signal"></div>
        <svg id="lines" viewBox="0 0 1200 520" preserveAspectRatio="none" aria-hidden="true"></svg>
        <div id="shade"></div><div id="needle"></div><b id="reading"></b>
      </div>
      <div class="axis-x">${[0,20,40,60,80,100,120].map(t=>`<span>${t} s</span>`).join('')}</div>
    </div>
    <div class="controls">
      ${button('play',icon('play'),'round')}<b id="clock"></b>
      <input type="range" id="seek" min="0" max="120" step=".1" aria-label="Przewiń nagranie">
      ${[1,4,8].map(n=>`<button data-speed="${n}">${n}×</button>`).join('')}
    </div>
    <div class="readout"><div id="detections"></div>
      ${button('sample',icon('pulse')+'Ślad 56 km/h','sample-button')}</div>
    <p>Drgania wzdłuż kabla pokazują ruch bez kamer. Linie są przybliżone. Pomiar nie obejmuje pieszych ani rowerów.</p>
  </section>
  <section class="panel">${source('real','Światłowód · nagranie ulicy')}
    <h1>${fiberText[set()][0]}</h1>
    ${fiberText[set()].slice(1,3).map(([shape,name,text])=>`<div class="clock"><span>${icon(shape,23)}${name}</span><p>${text}</p></div>`).join('')}
    <p class="fine">${fiberText[set()][3]}</p>
    ${button('clocks',icon('info',17)+'Dwa zegary · jak porównać wyniki?')}
  </section>`
}

function setupPlayer() {
  changeSpeed(speed)
  chooseSegment(segment,seconds)
  playbackButton()
}
function changeSpeed(n) {
  speed=n
  document.querySelectorAll('[data-speed]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.speed===n))
}
function chooseSegment(n,t=0) {
  if (playing) togglePlayback()
  segment=n
  document.querySelectorAll('[data-segment]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.segment===n))
  $('#signal').style.backgroundPosition=`center ${50*n}%`
  // Time and speed come from the recorded tracks. Start heights are approximate.
  $('#lines').innerHTML=tracks[n].map(([a,b,v,sign,h],i)=>{
    const y=520-h*2
    return `<line x1="${a*10}" x2="${b*10}" y1="${y}" y2="${y-sign*(b-a)*v/1.8}" stroke="${n===1&&i===4?'#ffec72':'#70ffeb'}" stroke-width="3" vector-effect="non-scaling-stroke"/>`
  }).join('')
  seek(t)
}
function seek(t,sample=false) {
  seconds=t
  const x=t/1.2, started=tracks[segment].filter(r=>r[0]<=t)
  $('#clock').textContent=time(t)
  $('#seek').value=t
  $('#shade').style.left=$('#needle').style.left=x+'%'
  $('#lines').style.clipPath=`inset(0 ${100-x}% 0 0)`
  $('#plot').classList.toggle('sample',sample)
  const reading=$('#reading')
  const active=sample?tracks[1][4]:started.findLast(r=>r[1]>=t)
  reading.hidden=!active
  if (active) {
    reading.style.left=`clamp(55px, ${sample?22.5:x}%, 100% - 55px)`
    reading.textContent=active[2]+' km/h'
  }
  const list=$('#detections'), key=sample?'sample':segment+':'+started.length
  if (list.dataset.key!==key) {
    list.dataset.key=key
    list.innerHTML=sample?'<b>Żółty ślad · ok. 249 m w 15,9 s ≈ 56 km/h</b>':
      started.slice(-3).reverse().map(([start,,v,sign])=>
        `<span>${time(start)} ${sign>0?'↗':'↘'}<b>${v} km/h</b></span>`).join('')||'Odtwórz nagranie, aby zobaczyć ślady.'
  }
}
function playbackButton() {
  const b=$('[data-action=play]')
  b.innerHTML=icon(playing?'pause':'play')
  b.setAttribute('aria-label',playing?'Pauza':'Odtwórz nagranie')
}
function togglePlayback() {
  playing=!playing
  if (playing&&seconds>=120) seek(0)
  playbackButton()
  if (!playing) return cancelAnimationFrame(ticker)
  lastTick=performance.now()
  function tick(now) {
    seek(Math.min(120,seconds+speed*(now-lastTick)/1000))
    lastTick=now
    if (seconds>=120) togglePlayback()
    else ticker=requestAnimationFrame(tick)
  }
  ticker=requestAnimationFrame(tick)
}
function showSample() {
  chooseSegment(1,19.1)
  playing=true
  playbackButton()
  animate(2900,k=>seek(19.1+15.9*k,true),()=>{
    playing=false
    sampleSeen=true
    playbackButton()
    header()
    fiberFooter()
  })
}
