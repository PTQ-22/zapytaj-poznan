const shapes = {
  ask:'M21 11a9 9 0 0 1-9 9H4l1.6-3.8A9 9 0 1 1 21 11ZM8 11h.1m3.9 0h.1m3.9 0h.1',
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  hospital:'M4 20V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v15M2 21h20M9 9h6m-3-3v6m-3 9v-5h6v5',
  fiber:'M2 12h3l2-7 3 15 4-18 3 16 2-6h3',
  card:'M6 2h8l5 5v15H5V2zM14 2v6h5M9 12h6m-6 4h4',
  moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  users:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1M17 4a4 4 0 0 1 0 8m2 3q3 1 3 5',
  arrow:'M4 12h16m-7-7 7 7-7 7', back:'M20 12H4m7-7-7 7 7 7', right:'m9 6 6 6-6 6', down:'m6 9 6 6 6-6',
  plus:'M5 12h14M12 5v14', minus:'M5 12h14', close:'M6 6l12 12M18 6 6 18',
  fit:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.2',
  check:'m5 12 5 5 9-10', edit:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',
  play:'M6 4v16l13-8Z', pause:'M8 5v14m8-14v14', replay:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 3',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  data:'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
  pulse:'M3 8V4h4M17 4h4v4M3 16v4h4m10 0h4v-4M2 12h6l2-4 4 8 2-4h6',
  bike:'M9 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm14 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM5 16l5-8 3 8H5m8 0 4-8H9M7 5h4m8 11L16 4h-3'
}
function icon(key, size=20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${key==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${key==='pause'?4:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[key]}"/></svg>`
}

function scene(i) {
  const vehicle = i === 0 ? `
    <circle cx="56" cy="34" r="21" fill="#ffbe63"/>
    <g stroke="#16315d" stroke-linecap="round" stroke-width="4" fill="#f7fcff">
      <circle cx="61" cy="70" r="8"/><circle cx="127" cy="70" r="8"/>
      <path d="M61 70l8-6 9 6h34l10-18" fill="none"/>
      <path d="M127 70l-15-53h-11" fill="none"/>
      <path d="M120 47l-7-24M81 69h30" stroke="#fa562b" stroke-width="6"/>
      <path d="M105 17h14M54 59q9-6 17 1" fill="none"/>
    </g>
    <path d="M37 48h32m-21-7h32m-15-7h17" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`
    : `<circle cx="83" cy="34" r="22" fill="#ffcf70"/>
      <g stroke="#133458" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <circle cx="49" cy="63" r="14" fill="#eff9ff"/><circle cx="100" cy="63" r="14" fill="#eff9ff"/>
        <path d="M49 63l16-21 10 21H49m26 0 14-21H65" stroke="#00866f" stroke-width="4"/>
        <path d="M65 42l-4-9m-5 0h12m32 30L85 27h11q7 3 1 8M134 77V17"/>
        <rect x="124" y="10" rx="6" width="20" height="42" fill="#16335b"/>
      </g>
      <circle cx="134" cy="19" r="4" fill="#ff6c40"/><circle cx="134" cy="30" r="4" fill="#ffcf70"/>
      <circle cx="134" cy="42" r="5" fill="#31eb98"/>`
  return `<svg viewBox="0 0 180 88" class="scene" aria-hidden="true">
    <path fill="currentColor" opacity=".13" d="M0 76V42h12v-9h12v18h9V24h14v34h9V43h19v11h7V28h13v27h12V44h22V26h13v13h13V24h18v25h7v27Z"/>
    <path fill="currentColor" opacity=".26" d="M0 77V63q7-9 14-2 12-25 24 0 15-1 18 16ZM125 77q6-15 20-14 10-24 23-7 9-6 12 0v21Z"/>
    <path stroke="#fff" stroke-width="3" stroke-linecap="round" d="M12 20h22m-15-6h7m120-1h19m-7-5h13"/>
    <ellipse cx="90" cy="78" rx="80" ry="3" fill="currentColor" opacity=".26"/>
    ${vehicle}</svg>`
}

function avatar(i) {
  const hair = ['#fffaf4','#693624','#202942'][i]
  return `<svg class="avatar" aria-hidden="true" viewBox="0 0 48 48">
    <rect width="48" height="48" fill="${['#ffc792','#add9ff','#a4e4d6'][i]}"/>
    <ellipse cx="24" cy="49" rx="18" ry="14" fill="${['#d95627','#2553dc','#087562'][i]}"/>
    ${i===0?`<circle cx="33" cy="12" r="8" fill="${hair}"/>`:''}
    <ellipse cx="24" cy="21" rx="13" ry="14" fill="${hair}"/>
    <rect x="14" y="14" width="20" height="23" rx="10" fill="#efad7d"/>
    <path d="M12 23Q9 5 25 7T36 23L29 14Q22 20 12 23" fill="${hair}"/>
    <circle cx="20" cy="24" r="1"/><circle cx="28" cy="24" r="1"/>
    ${i===0?'<path d="M24 24h-1a4 4 0 1 1 0-.1h2a4 4 0 1 1 0 .1Z" stroke="#243959" fill="none"/>':''}
    <path d="M21 30q3 3 6 0" stroke="#95442d" stroke-width="1.5" fill="none"/>
  </svg>`
}
