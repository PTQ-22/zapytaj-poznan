let canvas, ctx, W, H, scale, center, zoom, pan, drag, hovered
const observer = new ResizeObserver(drawMap)
const labels = [
  ['Morasko',16.92,52.489],['Piątkowo',16.91,52.46],['Naramowice',16.96,52.457],
  ['Strzeszyn',16.84,52.46],['Jeżyce',16.893,52.414],['Wilda',16.921,52.382],
  ['Rataje',16.969,52.39],['Grunwald',16.854,52.39],['Antoninek',17.034,52.416],
  ['Szczepankowo',17.017,52.366],['Głuszyna',16.969,52.319],['Ławica',16.811,52.418],
  ['Stare Miasto',16.93,52.411],['Junikowo',16.806,52.386],['Winogrady',16.937,52.437]
]
const river = [
  [16.972,52.52],[16.959,52.506],[16.965,52.498],[16.978,52.483],[16.973,52.47],
  [16.968,52.453],[16.965,52.442],[16.961,52.433],[16.945,52.425],[16.94,52.416],
  [16.946,52.405],[16.94,52.398],[16.945,52.39],[16.942,52.385],[16.945,52.374],
  [16.932,52.359],[16.925,52.352],[16.917,52.338],[16.906,52.329],[16.901,52.315]
]
const meters = (p,c) => [(p[0]-c[0])*67900, (c[1]-p[1])*111200]
const nearby = p => Math.hypot(...meters(p, place.c)) <= 2000
const project = p => {
  const [x,y] = meters(p,center)
  return [W/2 + x*scale + pan[0], H/2 + y*scale + pan[1]]
}

function mapHTML() {
  const city = page==='ask'
  const detail = page==='detail'
  const key = city ? (phase==='edit' ? `<i></i>Punkt = fikcyjny profil` : `<i class="yes"></i>Za <i class="no"></i>Przeciw · przykład`) :
    detail ? `<i class="no"></i>Ciężkie obrażenia <i></i>Pozostałe` :
    scooters() ? `<i></i>Zdarzenie z hulajnogą <i class="no"></i>Ciężko ranny` :
    `<i></i>Wybrany przejazd <i class="no"></i>Kolejne zdarzenie <b>3</b>Liczba zdarzeń`
  return `<section class="map" aria-label="Mapa Poznania">
    <canvas aria-label="${city?'Rozmieszczenie profili syntetycznych':'Zdarzenia policyjne'}"></canvas>
    <div id="pins"></div><div id="tooltip" hidden></div>
    <div class="map-head">${city ? `${icon('users')} ${local?'Okolica ronda · 2 km':'Cały Poznań · 42 osiedla'}` :
      detail ? `<button data-action="city">${icon('back')}Mapa miasta</button>` :
      scooters() ? `<button data-action="fit">${icon('pin')}Poznań · zdarzenia z hulajnogą</button>` :
      `<button data-action="list">${icon('list')}Poznań · 26 przejazdów ${icon('down',16)}</button>`}</div>
    <div class="tools">
      ${tool('plus','Przybliż')}${tool('minus','Oddal')}${tool('fit','Wycentruj mapę')}
      ${detail?'':tool('layers','Nazwy osiedli i warstwy mapy')}
    </div>
    ${detail?'<span class="schematic">Schemat ulic · pozycje z GPS</span>':''}
    <div class="legend">${key}</div><div id="scale"></div>
  </section>`
}
function initMap() {
  canvas = $('canvas')
  if (!canvas) return
  ctx = canvas.getContext('2d')
  resetView()
  observer.observe(canvas)
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId)
    drag = [e.clientX-pan[0],e.clientY-pan[1]]
  }
  canvas.onpointerup = canvas.onpointercancel = () => drag=null
  canvas.onpointerleave = () => { hovered = null; $('#tooltip').hidden = true; drawMap() }
  canvas.onpointermove = e => {
    const tip = $('#tooltip')
    tip.hidden = true
    if (drag) {
      pan = [e.clientX-drag[0], e.clientY-drag[1]]
      drawMap()
    } else if (page==='ask') {
      const found = data.osiedla.find(o => ctx.isPointInPath(o.shape,e.offsetX*ratio(),e.offsetY*ratio()))
      if (hovered!==found) {hovered=found; drawMap()}
      if (found) {
        tip.textContent = found.n
        tip.hidden=false
        tip.style.left = Math.min(W-tip.offsetWidth-6,e.offsetX+15)+'px'
        tip.style.top = Math.min(H-tip.offsetHeight-6,e.offsetY+15)+'px'
      }
    }
  }
  canvas.onwheel = e => {
    e.preventDefault()
    changeZoom(Math.exp(-e.deltaY*.0018),e.offsetX,e.offsetY)
  }
}
function resetView() {
  pan=[0,0]; drag=null; hovered=null; zoom=1
  center = page==='detail'||(page==='ask'&&local) ? place.c :
    page==='places'?[16.918,52.406]:[16.9025,52.4006]
  drawMap()
}
function changeZoom(f,x=W/2,y=H/2) {
  const next = Math.min(10,Math.max(.45,zoom*f))
  pan = [x-W/2,y-H/2].map((v,i)=>v-(v-pan[i])*next/zoom)
  zoom=next
  drawMap()
}
const ratio = () => Math.min(2,window.devicePixelRatio||1)
function drawMap() {
  if (!canvas?.isConnected) return
  W = canvas.clientWidth; H = canvas.clientHeight
  if (!W || !H) return
  const d = ratio()
  if (canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)) {
    canvas.width=Math.round(W*d); canvas.height=Math.round(H*d)
  }
  ctx.setTransform(d,0,0,d,0,0)
  ctx.clearRect(0,0,W,H)
  const size = page==='detail'?178:page==='places'?13400:local?5600:25900
  scale = zoom*Math.min(W,H)/size
  const bars = [1,2,5,10,20,50,100,200,500,1000,2000,5000,10000]
  const dist = bars.find(n=>n*scale>=48)||10000
  $('#scale').style.width = `${dist*scale}px`
  $('#scale').textContent = dist>=1000 ? `${dist/1000} km`:`${dist} m`
  if (page==='detail') return drawDetail()
  const palette = dark() ? ['#203d47','#21424b','#203943','#244751'] : ['#d8e9e6','#cde3df','#cee4e5','#d3e6e2']
  const border = dark()?'#46707a':'#92b9ba'
  ctx.lineJoin='round'
  const city = new Path2D()
  data.osiedla.forEach(o=>{
    o.shape=new Path2D()
    o.r.forEach(r=>{o.shape.addPath(path(r,true))})
    city.addPath(o.shape)
  })
  ctx.lineWidth=3.5; ctx.strokeStyle=border; ctx.stroke(city)
  data.osiedla.forEach((o,i)=>{
    ctx.fillStyle = hovered===o?(dark()?'#36616b':'#b0d6cf'):palette[i%4]
    ctx.fill(o.shape)
    ctx.lineWidth=1.5; ctx.strokeStyle=dark()?'#395967':'#fff'; ctx.stroke(o.shape)
  })
  ctx.save()
  ctx.clip(city)
  ctx.lineWidth=Math.max(3,scale*122); ctx.strokeStyle=dark()?'#408da6':'#82bed7'
  ctx.stroke(path(river)); ctx.restore()
  if (page==='ask') drawPopulation()
  else if (showEvents) drawEvents()
  if (showLabels) {
    labels.forEach(([s,x,y],i)=>{
      if (i>11&&scale<.04) return
      const [a,b]=project([x,y])
      if (a<245&&b<85 || b>H-68 || a>W-90&&b<225) return
      if (page==='places'&&!scooters()&&data.przejazdy.some(p=>Math.hypot(...meters([x,y],p.c))*scale<44)) return
      if (page==='places'&&!scooters()&&Math.hypot(...meters([x,y],place.c))*scale<125) return
      label(s,project([x,y]),scale>.04?14:12)
    })
  }
  if (scooters()) data.zdarzenia.filter(z=>z[3]&&z[2]<=year).forEach(z=>dot(project(z),z[4]>=2?5.5:4,z[4]>=2?'#ec5d31':'#1854ad',1))
  else if (page==='places') drawPins()
}
function path(points,close=false) {
  const p = new Path2D()
  points.forEach(c=>p.lineTo(...project(c)))
  if (close) p.closePath()
  return p
}
function label(text,[x,y],size,angle=0) {
  ctx.save()
  ctx.translate(x,y);ctx.rotate(angle);ctx.textAlign='center'
  ctx.font=`600 ${size}px "Avenir Next", sans-serif`
  ctx.strokeStyle=dark()?'#203943':'#eaf4f3'
  ctx.lineWidth=4;ctx.strokeText(text,0,0)
  ctx.fillStyle=dark()?'#b9d9dd':'#496872'; ctx.fillText(text,0,0)
  ctx.restore()
}
function dot([x,y],r,color,stroke=0) {
  ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill()
  if (stroke) {ctx.strokeStyle='white';ctx.lineWidth=stroke;ctx.stroke()}
}
function drawPopulation() {
  const r = Math.max(2.2,Math.min(5,scale*88))
  const night=dark()
  const blue = night?'#8fc4ff':'#1854ad'
  if (local) {
    ctx.beginPath();ctx.arc(...project(place.c),2000*scale,0,Math.PI*2)
    ctx.setLineDash([5,5]);ctx.lineWidth=2;ctx.strokeStyle=blue;ctx.stroke();ctx.setLineDash([])
  }
  data.mieszkancy.forEach((p,i)=>{
    const pos = project(p)
    if (local&&!nearby(p)) return dot(pos,r*.6,'#71859966')
    const rank = (i*1031%2500)/2500
    const answer = (i*3571%2500)<support()*25 ? (night?'#30ddbd':'#008672'):'#ff6138'
    if (phase==='running'&&rank>progress) return dot(pos,r,'#7990ba88')
    const live=phase==='running' && progress-rank<.04
    if (live) dot(pos,r*3.2,answer+'44')
    dot(pos,r*(live?1.5:1),phase==='edit'?blue:answer,night?0:.6)
  })
  if (local) label(place.n,project(place.c),14)
}
function drawEvents() {
  const shown = data.zdarzenia.filter(p=>p[2]<=year)
  shown.forEach(p=>dot(project(p),1.9,dark()?'#a7dddf99':'#265b6d66'))
}
function drawPins() {
  const pins = $('#pins'), used=[]
  if (!pins.children.length) {
    pins.innerHTML = ordered().map(p=>`<button class="pin" data-site="${p.id}" title="${p.n}" aria-label="${p.n}"></button>`).join('')
  }
  ordered().forEach((p,i)=>{
    const pin = pins.children[i], [x,y] = project(p.c)
    let a=x,b=y,k=0
    while (used.some(([u,v])=>Math.hypot(a-u,b-v)<35)&&k<80) {
      k++
      a=x+16*Math.sqrt(k)*Math.cos(k*2.4)
      b=y+16*Math.sqrt(k)*Math.sin(k*2.4)
    }
    used.push([a,b])
    if(k) {
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle='#556779';ctx.lineWidth=1;ctx.stroke()
    }
    pin.style.left=a+'px';pin.style.top=b+'px'
    const again=p.zd.filter(z=>z[2]>2021&&z[2]<=year).length
    pin.className='pin'+(again?' repeat':'')+(i===0?' focus':'')
    pin.innerHTML=`${p.a+again}${i===0?`<span>${p.n} ${icon('right',16)}</span>`:''}`
    pin.setAttribute('aria-label',`${p.n}, liczba zdarzeń: ${p.a+again}`)
  })
}
function drawDetail() {
  const [cx,cy]=project(place.c)
  ctx.lineCap='round'
  if (place.id===13503) {
    const [x,y]=project([16.95638,52.4102])
    for (const [width,color] of [[28,dark()?'#344862':'#d4dfed'],[25,dark()?'#253247':'#fff'],[3,dark()?'#344862':'#d4dfed']]) {
      ctx.lineWidth=width*scale;ctx.strokeStyle=color
      ctx.beginPath();ctx.arc(x,y,35*scale,0,Math.PI*2);ctx.stroke()
      for(const t of [1.2,2.86,4.34,5.96]) {
        ctx.beginPath()
        ctx.moveTo(x+35*scale*Math.cos(t),y-35*scale*Math.sin(t))
        ctx.lineTo(x+500*scale*Math.cos(t),y-500*scale*Math.sin(t));ctx.stroke()
      }
    }
    label('Jana Pawła II',[cx+20*scale,cy+47*scale],14,1.2)
    label('Wyszyńskiego',[x-85*scale,y-30*scale],14,.28)
    label('Rondo Śródka',[x,y],14)
  }
  for (const type of [0,2,1]) for (const [kind,pts] of place.ctx) {
    if (kind!==type)continue
    ctx.lineWidth=type===1?15:5
    ctx.strokeStyle=type===1?'#2457f5':dark()?'#70b9bf':'#7dbbb9'
    if (type===2)ctx.setLineDash([4,5])
    ctx.stroke(path(pts));ctx.setLineDash([])
  }
  place.zd.forEach(([x,y,yr,s],i)=>{
    const pos=project([x,y])
    dot(pos,8,s>=2?'#e45424':'#1854ad',2)
    if (i===eventIndex) {
      ctx.beginPath();ctx.arc(...pos,19,0,Math.PI*2);ctx.strokeStyle='#ff7545';ctx.lineWidth=3;ctx.stroke()
      label(`${yr} · ${severity(s)}`,[pos[0],pos[1]-34],15)
    }
  })
}
