const checks = [
  ['Widoczność sygnalizacji','Czy sygnał widać dość wcześnie, by uniknąć gwałtownego hamowania przed przejazdem?'],
  ['Przyczepność po deszczu','Sprawdź tor jazdy na mokrej kostce i przy przecięciu szyn.'],
  ['Uskoki i krawężniki','Czy małe koło może zablokować się na krawędzi lub szczelinie?'],
  ['Skręcające samochody','Czy kierowca i rowerzysta widzą się, zanim ich tory jazdy się przetną?']
]
const selectedChecks = new Set()
const checklist = () => checks.map(([title,text],i)=>`<label class="check">
  <input type="checkbox" data-check="${i}" ${selectedChecks.has(i)?'checked':''}>
  <span>${title}<small>${text}</small></span></label>`).join('')
function hospitalView() {
  return `<section class="sheet">
    <div class="eyebrow">${icon('hospital')}Szpital · SOR · Cały Poznań</div>
    <div class="heading"><h1>Co dzieje się z poszkodowanymi?</h1><span class="tag">≈ 9 tys. notatek syntetycznych</span></div>
    <p>Policja zapisuje zdarzenia, do których ją wezwano, głównie z udziałem auta. Szpital widzi każdego, kto trafił na SOR, także po samotnym upadku. Lekarz zapisuje to jednak wolnym tekstem, więc najpierw trzeba go odczytać.</p>
    ${src('synt','Szpital WCMC · 9 039 notatek SOR · 8 100 przypadków · bez lokalizacji')}
    <h3 class="sub num"><b>1</b>Zamieniamy tekst notatek na dane</h3>
    ${noteCard()}
    <div id="findings" class="${notesRead?'':'wait'}">
    <h3 class="sub num"><b>2</b>Co wychodzi z 9 039 notatek z całego miasta</h3>
    <div class="columns">
      <article class="box">
        <h2>Ryzyko skierowania</h2>
        <p>Odsetek przypadków ze skierowaniem do szpitala</p>
        <div class="hospital-bars">
          <div class="between">Zderzenie lub potrącenie<b>7,0%</b></div>${bar(87.5,'red')}
          <div class="between">Upadek<b>2,7%</b></div>${bar(33.75)}
        </div>
        <div class="ring-row"><div class="ring">64%</div><div><h3>wszystkich skierowań wynika z upadków</h3>
          <p>Rzadziej prowadzą do skierowania, ale jest ich znacznie więcej.</p></div></div>
      </article>
      ${mechCard()}
    </div>
    <h3 class="sub num"><b>3</b>Co z tego wynika dla miejsca: ${place.n}</h3>
    <p>Notatki nie mają adresu, więc nie wiemy, które urazy są z tego przejazdu. Dlatego bierzemy to, co najczęściej szkodzi ludziom w całym mieście, i zamieniamy na listę rzeczy do sprawdzenia na miejscu.</p>
    <div class="columns">
      <article class="box" style="grid-column:1/-1">
        <div class="between"><h2>Co sprawdzić na miejscu?</h2><span id="counter" class="tag">${selectedChecks.size} / 4</span></div>
        <p>Lista do wizji lokalnej</p>
        ${checklist()}
      </article>
    </div>
    </div>
    ${bridge('Notatki nie mają miejsca zdarzenia. Na efekt zmiany w statystyce urazów trzeba czekać latami.','fiber','Krok 4: zmierz ulicę światłowodem','Zderzenia są groźniejsze, ale większość skierowań do szpitala to upadki. Stąd lista do sprawdzenia na miejscu.')}
  </section>`
}
document.addEventListener('change',e=>{
  const i=e.target.dataset.check
  if (i===undefined) return
  if (e.target.checked) selectedChecks.add(+i)
  else selectedChecks.delete(+i)
  $('#counter').textContent=selectedChecks.size+' / 4'
})

const stamps=['09:19:22','09:29:22','09:11:22']
const medians=[56,60,56]
let segment=1, seconds=16, speed=4, playing=false, lastTick=0
const time = n => `${String(Math.floor(n/60)).padStart(2,'0')}:${String(Math.floor(n%60)).padStart(2,'0')}`
function fiberView() {
  return `<section class="sheet das">
    <div class="eyebrow">${icon('fiber')}Pomiar DAS · 7 maja 2024 · Poznań</div>
    <div class="heading"><h1>Światłowód na ul. Jana Pawła II</h1><span class="tag">${icon('lock',16)}Bez kamer i danych osobowych</span></div>
    <p>Drgania wzdłuż 260 m kabla tworzą ślady przejazdów. Nachylenie śladu pokazuje prędkość.</p>
    ${src('real','Czujnik światłowodowy DAS · nagranie z 7 maja 2024 r. · 6 minut przeliczonych detektorem zespołu')}
    <div class="das-grid">
      <article class="monitor">
        <div class="between"><b>${icon('pulse')} Sygnał z czujnika</b><span id="clock"></span></div>
        <div class="segments">${stamps.map((s,i)=>`<button data-segment="${i}">${s}<small>Mediana ${medians[i]} km/h</small></button>`).join('')}</div>
        <div class="plot-area">
          <div class="axis-y"><span>260 m</span><span>195</span><span>130</span><span>65</span><span>0 m</span></div>
          <div id="plot">
            <div id="signal"></div>
            <svg id="lines" viewBox="0 0 1200 520" preserveAspectRatio="none" aria-hidden="true"></svg>
            <div id="shade"></div><div id="needle"></div>
            <div id="reading"></div>
          </div>
          <div class="axis-x">${[0,20,40,60,80,100,120].map(t=>`<span>${t} s</span>`).join('')}</div>
        </div>
        <div class="controls">
          ${action('play',icon('play'),'round')}
          <input type="range" id="seek" min="0" max="120" step=".1" value="${seconds}" aria-label="Przewiń nagranie">
          ${[1,4,8].map(n=>`<button data-speed="${n}">${n}×</button>`).join('')}
        </div>
      </article>
      <article class="box readout">
        <div class="eyebrow">Wynik detektora</div>
        <div class="big">48 <span>śladów / 6 min</span></div>
        <div class="between"><h3>Ostatnie ślady</h3><small id="trackCount"></small></div>
        <div id="detections" aria-live="off"></div>
        ${action('sample',`${icon('pulse')} Pokaż ślad 56 km/h ${icon('right',17)}`,'secondary')}
        <p id="sampleText">Ok. 250 m w 16 sekund. To pozwala oszacować prędkość bez obrazu z kamery.</p>
      </article>
    </div>
    ${note('Odtwarzanie na podstawie nagrania i wyników detektora. Linie przybliżone. Położenie kabla na ulicy niepotwierdzone. Detektor nie rozróżnia typów pojazdów i nie widzi rowerów.')}
    <h3 class="sub">Po co to miastu: dwa zegary</h3>${clockCards()}
    ${bridge('Czujnik nie widzi rowerów ani pieszych i nie rozróżnia typów pojazdów. Sam pomiar nie mówi, co zmienić.','decision','Krok 5: złóż kartę decyzji','Prędkość pojazdów da się porównać przed zmianą i po niej w kilka tygodni, bez kamer.')}
  </section>`
}
function setupPlayer() {
  playing=false
  $('[data-action=play]').setAttribute('aria-label','Odtwórz nagranie')
  changeSpeed(speed)
  chooseSegment(segment,seconds)
}
function changeSpeed(n) {
  speed=n
  document.querySelectorAll('[data-speed]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.speed===n))
}
function chooseSegment(n,t=0) {
  segment=n
  document.querySelectorAll('[data-segment]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.segment===n))
  $('#signal').style.backgroundPosition=`center ${50*n}%`
  // Start heights were read from the plot. Times, speeds and directions come from the detector.
  $('#lines').innerHTML=tracks[n].map(([a,b,v,sign,h],i)=>{
    const y=520-h*2
    return `<line x1="${a*10}" x2="${b*10}" y1="${y}" y2="${y-sign*(b-a)*v/1.8}" stroke="${n===1&&i===4?'#fff27c':'#70ffeb'}" stroke-width="3" vector-effect="non-scaling-stroke"/>`
  }).join('')
  seek(t)
}
function seek(t) {
  if ($('#sampleText').classList.contains('focused')) {
    $('#sampleText').classList.remove('focused')
    $('#sampleText').textContent='Ok. 250 m w 16 sekund. To pozwala oszacować prędkość bez obrazu z kamery.'
    $('#plot').classList.remove('sample')
    $('#reading').style.top=''
  }
  seconds=t
  const x=t/1.2, started=tracks[segment].filter(r=>r[0]<=t)
  $('#clock').textContent=time(t)+' / 02:00'
  $('#seek').value=t
  $('#shade').style.left=$('#needle').style.left=x+'%'
  $('#lines').style.clipPath=`inset(0 ${100-x}% 0 0)`
  $('#trackCount').textContent=started.length+' / '+tracks[segment].length
  const readout=$('#reading')
  const active=started.findLast(r=>r[1]>=t)
  readout.hidden=!active
  if (active) {
    readout.style.left=`clamp(48px, ${x}%, 100% - 48px)`
    readout.textContent=active[2]+' km/h'
  }
  const list=$('#detections'), key=segment+':'+started.length
  if (list.dataset.key!==key) {
    list.dataset.key=key
    list.innerHTML=started.slice(-4).reverse().map(([start,,v,sign])=>
      `<div><span>${time(start)}</span><span>${sign>0?'↗':'↘'}</span><b>${v} km/h</b></div>`).join('')||'<p>Uruchom nagranie, aby wykryć pierwszy ślad.</p>'
  }
}
function togglePlayback() {
  playing=!playing
  if (playing&&seconds>=120) seek(0)
  const button=$('[data-action=play]')
  button.innerHTML=icon(playing?'pause':'play')
  button.setAttribute('aria-label',playing?'Pauza':'Odtwórz nagranie')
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
  if (playing) togglePlayback()
  chooseSegment(1,35)
  $('#plot').classList.add('sample')
  $('#reading').textContent='56 km/h'
  $('#reading').style.left='22.5%'
  $('#reading').style.top='34%'
  $('#sampleText').classList.add('focused')
  $('#sampleText').innerHTML='<b>Żółty ślad · 00:19–00:35</b><br>250 m ÷ 16 s × 3,6 ≈ 56 km/h'
}
function showClocks() {
  if (playing) togglePlayback()
  modal('Dwa zegary',`<div class="result"><strong>78%</strong><span>szans na kwartał<br>bez wypadku</span></div>
    <p>Przy średnio jednym wypadku rocznie to prawdopodobne nawet bez żadnej zmiany. Zakładamy stałą częstość zdarzeń w modelu Poissona.</p>
    <h3>Lata · zdarzenia</h3><p>Obserwuj wypadki i ciężkość obrażeń. Jeden spokojny kwartał to za mało, by potwierdzić efekt przebudowy.</p>
    <h3>Tygodnie · prędkość</h3><p>Potwierdź odcinek pomiaru. Przed i po zmianie porównaj medianę i 85. percentyl prędkości w tych samych dniach tygodnia i godzinach.</p>
    ${action('close','Wróć do pomiaru','primary')}`)
}
function decisionView() {
  const isMain=place.id===13503
  return `<section class="sheet decision">
    <div class="eyebrow">${icon('card')}Karta decyzji · Bezpieczeństwo ruchu</div>
    <div class="heading"><h1>${place.n}</h1><span class="tag">${locationTitle()}</span></div>
    <p>${isMain?'Miasto przygotowuje dwa warianty przebudowy ronda. Karta określa wspólne wymagania, nie wybiera wariantu.':'Wstępne wymagania dla wybranego przejazdu. Przed decyzją potrzebna jest wizja lokalna.'}</p>
    <div class="cards">
      <article class="box"><small class="step">Z kroku 2 · Miejsca</small><button data-go="detail">${icon('pin')}Dlaczego tutaj? ${icon('right')}</button>
        <div class="stats"><div><b>${place.a}</b>2018–2021</div><div><b>${place.b}</b>2022–2024</div></div>
        <p>${isMain?'7 zdarzeń rowerowych z pojazdami silnikowymi, w tym 3 z ciężko rannymi.':'Liczba zdarzeń przy przejeździe w dwóch okresach. Zweryfikuj przebieg i ciężkość w historii miejsca.'}</p>${src('real','Policja · mapa dróg rowerowych')}</article>
      <article class="box"><small class="step">Z kroku 3 · Szpital</small><button data-go="hospital">${icon('hospital')}${isMain?'Wymagania dla obu wariantów':'Wymagania dla przejazdu'} ${icon('right')}</button>
        <ul><li>Sygnalizacja widoczna przed hamowaniem.</li><li>Przyczepna nawierzchnia także na mokro.</li><li>Brak uskoków blokujących małe koła.</li><li>Bezpieczny przejazd przy skręcie aut.</li></ul>
        ${src('synt','Notatki SOR · cały Poznań, bez lokalizacji')}</article>
      <article class="box"><small class="step">Z kroku 1 · Zapytaj miasto</small><button data-action="near">${icon('users')}Kogo zapytać? ${icon('right')}</button>
        <p>Mieszkańców w promieniu 2 km, pieszych, rowerzystów i kierowców. Osobno zapytaj o koszt wydzielenia zielonego światła: ok. 15 s dłuższego postoju aut.</p>
        ${src('sim','Model decyzyjny PCSS · nie zastępuje konsultacji')}</article>
      <article class="box"><small class="step">Z kroku 4 · Światłowód</small><button data-go="fiber">${icon('fiber')}Jak zmierzyć efekt? ${icon('right')}</button>
        <p><b>Tygodnie:</b> po potwierdzeniu lokalizacji czujnika porównaj medianę i 85. percentyl prędkości przed i po zmianie o tych samych porach.</p>
        <p><b>Lata:</b> śledź zdarzenia i obrażenia. Pusty kwartał nie dowodzi poprawy.</p>${src('real','Światłowód DAS · położenie kabla do potwierdzenia')}</article>
    </div>
    ${owners()}
    <div class="footer">${action('backSite',icon('back')+' Wróć do miejsca')}${action('finish',`Mapa miasta · 25 kolejnych miejsc ${icon('arrow')}`,'primary')}</div>
  </section>`
}
