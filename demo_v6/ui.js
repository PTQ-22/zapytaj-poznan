const icons = {
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  right: 'M9 5l7 7-7 7',
  plus: 'M5 12h14M12 5v14',
  close: 'M5 5l14 14M5 19 19 5',
  moon: 'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
  history: 'M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v6l4 2',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16',
  wave: 'M1 12h4l2-7 4 15 4-17 3 13 2-4h3',
  health: 'M9 2h6v7h7v6h-7v7H9v-7H2V9h7Z',
  people: 'M15 21v-2a6 5 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM17 4a3 3 0 0 1 0 6M18 14q4 1 4 6',
  bike: 'M9 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm14 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM5 16l4-8h7l-4 8H5m7 0L8 5H6m13 11L15 4h3',
  scooter: 'M7 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm15 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM7 18h5l6-7m1 5L16 3h-5',
  note: 'M5 2h10l4 4v16H5ZM9 10h6m-6 4h6m-6 4h4',
  download: 'M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5',
  edit: 'M4 16L17 3l4 4-13 13-5 1Zm10-10 4 4',
  play: 'M6 3l14 9-14 9Z',
  pause: 'M8 4v16M16 4v16',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  check: 'M4 12l5 5L20 6'
}
export const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
export const esc = str => str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const number = n => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
export const $ = selector => document.querySelector(selector)
