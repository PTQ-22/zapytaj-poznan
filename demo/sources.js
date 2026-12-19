// Oznaczenia źródeł danych, ekran „Skąd dane?” i dodatkowe sekcje widoków.
const kinds = {
  real:['Dane rzeczywiste','real'],
  synt:['Dane hackathonu · syntetyczne','synt'],
  sim:['Symulacja','sim'],
  mock:['Przykład','mock']
}
const badge = kind => `<span class="badge ${kinds[kind][1]}">${kinds[kind][0]}</span>`
const src = (kind,text) => `<div class="source">${badge(kind)}<span>${text}</span></div>`

const sources = [
  ['map','Policja · baza zdarzeń drogowych','real',
   '56 871 zdarzeń w Poznaniu z lat 2018–2024, w tym 2 589 z rowerem lub hulajnogą i dokładnym GPS.',
   'Gdzie dochodzi do zdarzeń i czy wracają w te same miejsca?','places','Miejsca'],
  ['pin','Miasto · mapa dróg rowerowych i osiedla','real',
   '1 572 przejazdy rowerowe z miejskiej mapy infrastruktury oraz 42 osiedla z liczbą mieszkańców.',
   'Do którego elementu ulicy przypisać zdarzenie?','places','Miejsca'],
  ['hospital','Szpital WCMC · notatki SOR','synt',
   '9 039 notatek, 8 100 przypadków urazów na rowerach i hulajnogach. Bez lokalizacji zdarzenia.',
   'Co dzieje się z człowiekiem i w jakim mechanizmie?','hospital','Szpital'],
  ['fiber','Światłowód · czujnik DAS','real',
   'Nagranie z 7 maja 2024 r., 260 m kabla wzdłuż Jana Pawła II, 6 minut przeliczonych detektorem.',
   'Jak szybko naprawdę jeżdżą pojazdy, bez kamer?','fiber','Światłowód'],
  ['users','Mieszkańcy · populacja syntetyczna i model decyzyjny PCSS','sim',
   '2 500 fikcyjnych mieszkańców rozmieszczonych według ludności 42 osiedli. To nie są dane o prawdziwych osobach. Dopasowanie do statystyk GUS (wiek, płeć, wykształcenie) jest w planie. Odpowiada za nich model decyzyjny uruchomiony w PCSS.',
   'Jak różne grupy mogą przyjąć zmianę, zanim ją ogłosimy?','ask','Zapytaj miasto']
]
function sourcesView() {
  return `<section class="sheet">
    <div class="eyebrow">${icon('data')}Źródła danych</div>
    <div class="heading"><h1>Skąd dane i gdzie ich używamy?</h1><span class="tag">5 źródeł · 1 decyzja</span></div>
    <p>Każde źródło odpowiada na inne pytanie. Żadne z nich osobno nie wystarcza do decyzji.</p>
    <div class="flow">${['Pytanie do miasta','Miejsce','Mechanizm urazu','Pomiar ulicy','Karta decyzji'].map((s,i)=>`<span><b>${i+1}</b>${s}</span>`).join(icon('right',16))}</div>
    <div class="srclist">${sources.map(([ic,name,kind,what,q,to,label])=>`<article class="box srcrow">
      <div class="srcname">${icon(ic,22)}<div><h3>${name}</h3>${badge(kind)}</div></div>
      <p>${what}</p>
      <p class="srcq">${q}</p>
      <button class="text" data-go="${to}">${label}${icon('right',16)}</button>
    </article>`).join('')}</div>
    <div class="columns">
      <article class="box"><h2>Co jest zainscenizowane w tym demo</h2>
        <ul class="plain"><li>Odpowiedzi mieszkańców według grup. Prawdziwe są trzy profile przy pytaniu o hulajnogi.</li>
        <li>Tempo odtwarzania nagrania i przybliżony przebieg linii śladów.</li>
        <li>Schemat ulic przy rondzie Śródka.</li></ul></article>
      <article class="box"><h2>Czego jeszcze brakuje</h2>
        <ul class="plain"><li><b>Miejsce zdarzenia w notatce SOR.</b> Jedno pole w szpitalu i urazy trafiają na mapę.</li>
        <li><b>Położenie kabla i pomiar referencyjny.</b> Do ustalenia z PCSS i ZDM.</li>
        <li><b>Sprawdzenie symulacji.</b> Porównanie z ankietą Rowerowego Poznania z listopada 2026.</li></ul></article>
    </div>
  </section>`
}

// Przykład własny, napisany na potrzeby demo. To nie jest rekord z danych organizatora.
const sampleNote = [
  ['Pacjent l. 34, '],['upadek','Mechanizm','Upadek'],[' z '],['hulajnogi elektrycznej','Pojazd','Hulajnoga elektryczna'],[' przy '],
  ['hamowaniu przed przejazdem, mokra kostka','Okoliczności','Hamowanie przed przejazdem, mokra kostka'],['. '],['Bez kasku','Kask','Brak'],
  [', nie stracił przytomności. RTG: '],['złamanie kości promieniowej','Uraz','Złamanie kości promieniowej'],['. '],['Wypisany do domu','Skierowanie do szpitala','Nie'],['.']
]
let notesRead=false, reading=false
const noteCard = () => { let m=0; return `<article class="box reader ${notesRead?'done':''}">
  <div class="between"><h2>Odczyt notatek</h2>${badge('mock')}</div>
  <p>Tak opis urazu staje się danymi. 2 606 notatek odczytał model językowy, pozostałe klasyfikator nauczony na tych odczytach. Notatka poniżej jest napisana na potrzeby demo.</p>
  <div class="readgrid">
    <blockquote class="notetext">${sampleNote.map(([t,f])=>f?`<mark data-m="${m++}" title="${f}">${t}</mark>`:t).join('')}</blockquote>
    <div class="fields">${sampleNote.filter(([,f])=>f).map(([,f,v],i)=>`<div data-f="${i}"><small>${f}</small><b>${v}</b></div>`).join('')}</div>
  </div>
  <div class="readbar">
    <button class="primary" data-action="readNotes">${notesRead?icon('replay')+' Odczytaj ponownie':icon('play',17)+' Odczytaj notatki'}</button>
    <div class="bar"><i id="readfill" style="width:${notesRead?100:0}%"></i></div>
    <b id="readcount">${notesRead?'9 039':'0'} / 9 039 notatek</b>
  </div>
</article>`}
// Inscenizacja odczytu: najpierw pola z jednej notatki, potem licznik wszystkich notatek, na końcu wyniki.
function readNotes() {
  if (reading) return
  reading=true; notesRead=false
  const card=$('.reader'), out=$('#findings'), btn=$('[data-action=readNotes]')
  card.classList.remove('done'); card.querySelectorAll('.on').forEach(e=>e.classList.remove('on'))
  out.classList.add('wait'); btn.disabled=true
  $('#readfill').style.width='0%'; $('#readcount').textContent='0 / 9 039 notatek'
  const n=card.querySelectorAll('mark').length
  let i=0
  const count=()=>{
    const t0=performance.now()
    const tick=t=>{
      if (page!=='hospital'||!card.isConnected) {reading=false;return}
      const k=Math.min(1,(t-t0)/2400)
      $('#readcount').textContent=fmt(Math.round(9039*k))+' / 9 039 notatek'
      $('#readfill').style.width=k*100+'%'
      if (k<1) return requestAnimationFrame(tick)
      reading=false; notesRead=true
      card.classList.add('done'); out.classList.remove('wait')
      btn.disabled=false; btn.innerHTML=icon('replay')+' Odczytaj ponownie'
      header(); out.scrollIntoView({behavior:'smooth',block:'start'})
    }
    requestAnimationFrame(tick)
  }
  const step=()=>{
    if (page!=='hospital'||!card.isConnected) {reading=false;return}
    if (i===n) return count()
    card.querySelector(`[data-m="${i}"]`).classList.add('on'); card.querySelector(`[data-f="${i}"]`).classList.add('on')
    i++; setTimeout(step,430)
  }
  step()
}
const mechCard = () => `<article class="box">
  <h2>Jak dochodzi do urazu?</h2>
  <p>8 100 przypadków · rower 74%, hulajnoga 26%</p>
  <div class="groups wide mech">
    <div>Upadek${bar(79.5)}<b>79,5%</b></div>
    <div>Potrącenie${bar(9.5,'red')}<b>9,5%</b></div>
    <div>Zderzenie${bar(3.2,'red')}<b>3,2%</b></div>
    <div>Nieustalony${bar(7.7)}<b>7,7%</b></div>
  </div>
  <p class="verdict"><b>Tego policja nie widzi:</b> cztery na pięć urazów to upadki, zwykle bez udziału auta i bez wezwania policji.</p>
</article>`
const clockCards = () => `<div class="mini">
  <article class="box"><small>Zegar wypadków · lata</small><b>78%</b><p>szans na kwartał bez zdarzenia przy Śródce, nawet bez żadnej zmiany</p></article>
  <article class="box"><small>Zegar prędkości · tygodnie</small><b>2 tyg.</b><p>pomiaru przed zmianą i po niej, tak planujemy pilotaż</p></article>
  <article class="box"><small>Następny krok</small><b>Pomiar referencyjny</b><p>jednoczesny pomiar ZDM, żeby znać błąd detektora</p></article>
</div>`
const owners = () => `<h3 class="sub">Kto co robi w pilotażu</h3><div class="mini">
  <article class="box"><small>Szpital WCMC</small><b>Miejsce zdarzenia</b><p>dopisuje do notatki skrzyżowanie lub odcinek i przybliżoną godzinę urazu</p></article>
  <article class="box"><small>PCSS</small><b>Modele i pomiar</b><p>udostępnia model decyzyjny, Bielika i dostęp do czujnika światłowodowego</p></article>
  <article class="box"><small>Miasto · ZDM · MIR</small><b>Decyzja i wizja lokalna</b><p>wybiera pierwsze miejsce, sprawdza listę na miejscu, zleca pomiar referencyjny</p></article>
</div>`
