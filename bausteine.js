import { ALBEN, ORDNER } from './daten.js'

/** Baut ein Element. Texte landen immer als Text, nie als HTML. Funktionen hören auf das Ereignis mit ihrem Namen. */
export function el(name, eigenschaften = {}, ...kinder) {
  const element = document.createElement(name)
  for (const [schluessel, wert] of Object.entries(eigenschaften)) {
    if (typeof wert === 'function') element.addEventListener(schluessel, wert)
    else if (wert === true) element.setAttribute(schluessel, '')
    else if (wert !== false && wert != null) element.setAttribute(schluessel, wert)
  }
  element.append(...kinder.flat().filter(kind => kind))
  return element
}

const ZEICHEN = {
  zahnrad: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5M8 14.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5',
  bild: 'M4 4h16v16H4zM12 8a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5M7 20c0-3 2-4 5-4s5 1 5 4',
  herz: 'M12 20 4.6 12.4a4.6 4.6 0 0 1 6.5-6.5l.9.9.9-.9a4.6 4.6 0 0 1 6.5 6.5z',
  person: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8M4 21c0-5 3-7 8-7s8 2 8 7',
  personen: 'M9 5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7M2 20c0-4 2.5-6 7-6s7 2 7 6M16 5a3.5 3.5 0 0 1 0 7M19 15c2 .8 3 2.5 3 5',
  teilen: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7',
  stern: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z',
  fahne: 'M6 21V4h12l-3 4.5 3 4.5H6',
}

export function zeichen(name, gefuellt = false) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const linie = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: 24, height: 24, fill: gefuellt ? 'currentColor' : 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) svg.setAttribute(k, v)
  linie.setAttribute('d', ZEICHEN[name])
  svg.append(linie)
  return svg
}

export const zahl = (n, eins, viele) => n === 0 ? `Noch keine ${viele}` : n === 1 ? `1 ${eins}` : `${n} ${viele}`
export const datumLesbar = datum => new Date(`${datum}T12:00`).toLocaleDateString('de-CH', { day: 'numeric', month: 'long', year: 'numeric' })
export const ordnerMit = id => ORDNER.find(ordner => ordner.id === id)
export const teamnamen = album => album.teams.map(id => ordnerMit(id).name).join(', ')
export const alleAlben = () => [...ALBEN].sort((a, b) => b.datum.localeCompare(a.datum))
export const albenVon = ordner => alleAlben().filter(album => album.teams.includes(ordner))

/** Nach Saison, neuste zuerst. Eine Saison beginnt im August. */
export function nachSaison(alben) {
  const gruppen = new Map()
  for (const album of alben) {
    const [jahr, monat] = album.datum.split('-').map(Number)
    const start = monat >= 8 ? jahr : jahr - 1
    const name = `${start}/${String(start + 1).slice(2)}`
    gruppen.set(name, [...gruppen.get(name) ?? [], album])
  }
  return [...gruppen]
}

function gespeichert(schluessel, sonst) {
  try { return JSON.parse(localStorage.getItem(`ordnertest-${schluessel}`)) ?? sonst } catch { return sonst }
}
/** Einstellungen und Markierungen, nur in diesem Browser. */
export const speicher = {
  lesen: gespeichert,
  merken(schluessel, wert) { try { localStorage.setItem(`ordnertest-${schluessel}`, JSON.stringify(wert)) } catch { /* Ohne Speicher gilt es bis zum Neuladen nicht. */ } },
}

let uhr
/** Kurze Meldung am unteren Rand. */
export function melden(text) {
  const feld = document.getElementById('meldung')
  feld.textContent = text
  feld.hidden = false
  clearTimeout(uhr)
  uhr = setTimeout(() => { feld.hidden = true }, 3500)
}
export const nurLayout = () => melden('Das geht in der Testseite nicht, hier siehst du nur das Layout.')
