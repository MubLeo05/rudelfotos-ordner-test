// Gezeichnete Platzhalter statt Fotos: ein Stück Hallenboden mit Linien, Tor und Ball.
const PALETTEN = [['#2f6f73', '#8fc1b5'], ['#c9541b', '#f3b27a'], ['#41557a', '#9db4d8'], ['#7a4438', '#d9a08c'], ['#55753f', '#b9cf96'], ['#6a4f86', '#bda6d6']]
const FORMATE = [[3, 2], [3, 2], [2, 3], [4, 3], [3, 2], [16, 9], [3, 4]]

/** Gleiche Eingabe, gleiche Zahl zwischen 0 und 1. */
function zufall(text) {
  let wert = 2166136261
  for (const zeichen of text) wert = Math.imul(wert ^ zeichen.charCodeAt(0), 16777619)
  wert = Math.imul(wert ^ (wert >>> 15), 2246822519)
  return ((wert ^ (wert >>> 13)) >>> 0) / 4294967296
}

/** Die Fotos eines Albums, alle mit eigenem Format. */
export function fotosVon(album) {
  return Array.from({ length: album.anzahl }, (_, i) => {
    const [breite, hoehe] = i === 0 ? [3, 2] : FORMATE[Math.floor(zufall(`${album.id}-format-${i}`) * FORMATE.length)]
    return { album, nummer: i + 1, id: `${album.id}/${i + 1}`, verhaeltnis: breite / hoehe, bild: zeichnen(`${album.id}-${i}`, breite * 200, hoehe * 200) }
  })
}

function zeichnen(name, b, h) {
  const z = (was, von, bis) => Math.round(von + zufall(`${name}-${was}`) * (bis - von))
  const [dunkel, hell] = PALETTEN[z('farbe', 0, PALETTEN.length - 1)]
  const horizont = z('horizont', h * 0.3, h * 0.45), tor = z('tor', b * 0.15, b * 0.6), torbreite = b * 0.24
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}" viewBox="0 0 ${b} ${h}">
    <rect width="${b}" height="${h}" fill="${dunkel}"/><rect y="${horizont}" width="${b}" height="${h}" fill="${hell}"/>
    <g fill="none" stroke="#fff" stroke-width="6" opacity=".75"><path d="M0 ${horizont + 14}H${b}"/><ellipse cx="${z('kreis', 0, b)}" cy="${h}" rx="${b * 0.35}" ry="${h * 0.22}"/></g>
    <g fill="none" stroke="#d3261f" stroke-width="9"><path d="M${tor} ${horizont + 12}v${-torbreite * 0.7}h${torbreite}v${torbreite * 0.7}"/></g>
    <circle cx="${z('ballx', b * 0.15, b * 0.85)}" cy="${z('bally', h * 0.62, h * 0.88)}" r="${Math.min(b, h) * 0.045}" fill="#fff" stroke="#1c1c1a" stroke-width="3"/>
  </svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
