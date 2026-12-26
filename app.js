import { ALBEN, ORDNER } from './daten.js'

const FARBEN = ['#2f6f73', '#e0702d', '#d9a441', '#4b5d78', '#8a4b3c', '#6f8f5b']
const SPEICHER = 'ordnertest-meinteam'
const inhalt = document.getElementById('inhalt')
const wahl = document.getElementById('meinteam')

/** Baut ein Element. Texte landen immer als Text, nie als HTML. */
function el(name, eigenschaften = {}, ...kinder) {
  const element = document.createElement(name)
  for (const [schluessel, wert] of Object.entries(eigenschaften)) element.setAttribute(schluessel, wert)
  element.append(...kinder.filter(kind => kind != null))
  return element
}

const albenVon = ordner => ALBEN.filter(album => album.teams.includes(ordner)).sort((a, b) => b.datum.localeCompare(a.datum))
const zahl = (n, eins, viele) => n === 0 ? `Noch keine ${viele}` : n === 1 ? `1 ${eins}` : `${n} ${viele}`
const datumLesbar = datum => new Date(`${datum}T12:00`).toLocaleDateString('de-CH', { day: 'numeric', month: 'long', year: 'numeric' })
const namen = album => album.teams.map(id => ORDNER.find(ordner => ordner.id === id).name).join(', ')
const farbe = (album, i = 0) => FARBEN[(ALBEN.indexOf(album) + i) % FARBEN.length]

/** Die Saison beginnt im August. */
function saison(datum) {
  const [jahr, monat] = datum.split('-').map(Number)
  const start = monat >= 8 ? jahr : jahr - 1
  return `Saison ${start}/${String(start + 1).slice(2)}`
}

function ordnerkarte(ordner) {
  const alben = albenVon(ordner.id)
  const vorschau = el('span', { class: 'vorschau', 'aria-hidden': 'true' })
  for (const album of alben.slice(0, 3)) vorschau.append(el('i', { style: `background:${farbe(album)}` }))
  return el('li', {}, el('a', { class: 'ordner', href: `#/${ordner.id}` },
    vorschau, el('strong', {}, ordner.name), el('small', {}, zahl(alben.length, 'Album', 'Alben'))))
}

function ordnerliste(titel, ordner) {
  return el('section', {}, el('h2', {}, titel), el('ul', { class: 'ordnerraster' }, ...ordner.map(ordnerkarte)))
}

function startseite() {
  const mein = ORDNER.find(({ id }) => id === wahl.value)
  return {
    titel: 'Alle Teams',
    teile: [
      el('h1', {}, 'Fotos nach Team'),
      mein && ordnerliste('Mein Team', [mein]),
      ordnerliste(mein ? 'Weitere Ordner' : 'Alle Ordner', ORDNER.filter(ordner => ordner !== mein)),
    ],
  }
}

function pfad(...stufen) {
  return el('nav', { class: 'pfad', 'aria-label': 'Pfad' }, el('ol', {},
    ...stufen.map(([name, ziel]) => el('li', {}, ziel ? el('a', { href: ziel }, name) : el('span', { 'aria-current': 'page' }, name)))))
}

function albumkarte(album, ordner) {
  return el('li', {}, el('a', { class: 'album', href: `#/${ordner.id}/${album.id}` },
    el('span', { class: 'titelbild', style: `background:${farbe(album)}`, 'aria-hidden': 'true' }),
    el('strong', {}, album.titel),
    el('small', {}, `${datumLesbar(album.datum)} · ${zahl(album.anzahl, 'Foto', 'Fotos')}`),
    album.teams.length > 1 ? el('small', {}, namen(album)) : null))
}

function ordnerseite(ordner) {
  const jeSaison = new Map()
  for (const album of albenVon(ordner.id)) jeSaison.set(saison(album.datum), [...jeSaison.get(saison(album.datum)) ?? [], album])
  return {
    titel: ordner.name,
    teile: [
      pfad(['Alle Teams', '#/'], [ordner.name]),
      el('h1', {}, ordner.name),
      jeSaison.size === 0 ? el('p', { class: 'leer' }, 'In diesem Ordner gibt es noch keine Alben.') : null,
      ...[...jeSaison].map(([name, alben]) => el('section', {}, el('h2', {}, name), el('ul', { class: 'albenraster' }, ...alben.map(album => albumkarte(album, ordner))))),
    ],
  }
}

function albumseite(ordner, album) {
  const fotos = Array.from({ length: album.anzahl }, (_, i) => el('li', { style: `background:${farbe(album, i)}` }, `Foto ${i + 1}`))
  return {
    titel: `${album.titel} · ${ordner.name}`,
    teile: [
      pfad(['Alle Teams', '#/'], [ordner.name, `#/${ordner.id}`], [album.titel]),
      el('h1', {}, album.titel),
      el('p', { class: 'angaben' }, `${datumLesbar(album.datum)} · ${zahl(album.anzahl, 'Foto', 'Fotos')} · ${namen(album)}`),
      el('ul', { class: 'fotoraster' }, ...fotos),
    ],
  }
}

function unbekannt() {
  return { titel: 'Nicht gefunden', teile: [pfad(['Alle Teams', '#/'], ['Nicht gefunden']), el('h1', {}, 'Das gibt es nicht'), el('p', {}, 'Dieser Ordner oder dieses Album ist nicht vorhanden.')] }
}

function seite() {
  const [ordnerId, albumId] = location.hash.replace(/^#\/?/, '').split('/')
  if (!ordnerId) return startseite()
  const ordner = ORDNER.find(({ id }) => id === ordnerId)
  if (!ordner) return unbekannt()
  if (!albumId) return ordnerseite(ordner)
  const album = albenVon(ordner.id).find(({ id }) => id === albumId)
  return album ? albumseite(ordner, album) : unbekannt()
}

function zeigen() {
  const { titel, teile } = seite()
  document.title = `${titel} · Team-Ordner Test`
  inhalt.replaceChildren(...teile.filter(Boolean))
}

wahl.append(el('option', { value: '' }, 'Keines'), ...ORDNER.filter(({ id }) => id !== 'verein').map(({ id, name }) => el('option', { value: id }, name)))
const gemerkt = localStorage.getItem(SPEICHER) ?? 'u11'
wahl.value = ORDNER.some(({ id }) => id === gemerkt) ? gemerkt : ''
wahl.addEventListener('change', () => { localStorage.setItem(SPEICHER, wahl.value); zeigen() })
addEventListener('hashchange', () => { zeigen(); scrollTo(0, 0); inhalt.focus({ preventScroll: true }) })
zeigen()
