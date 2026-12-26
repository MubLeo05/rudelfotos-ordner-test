import { alleAlben, ordnerMit } from './bausteine.js'
import { fotosVon } from './bilder.js'
import { diashow, fotoansicht } from './fotoansicht.js'
import { abgegebeneLaden } from './social.js'
import { abgabeseite, istSocialliste, socialseite } from './socialseiten.js'
import { albumformular, albumseite, anmeldeseite, LISTEN, markierteFotos, meineFotos, ordnerseite, startseite, unbekannt } from './seiten.js'

const seite = document.getElementById('seite'), darueber = document.getElementById('darueber')
const blaetterstand = new Map()
let offen = null, vorher = null, jetzt = null

/** Adressen: #/u11, #/u11/herbstcamp, #/u11/herbstcamp/3. Statt des Ordners steht «alben», wenn man über das Datum kommt. */
function bestimmen() {
  const [erstes, zweites, ...rest] = location.hash.replace(/^#\/?/, '').split('/')
  if (!erstes) return { inhalt: startseite(zeichnen) }
  if (erstes === 'neu') return { inhalt: albumformular() }
  if (erstes === 'anmelden') return { inhalt: anmeldeseite() }
  if (erstes === 'abgeben') return { inhalt: abgabeseite() }
  if (erstes === 'social') return { inhalt: socialseite(istSocialliste(zweites) ? zweites : 'offen', zeichnen) }
  if (erstes === 'meine-fotos') {
    const art = LISTEN.some(liste => liste.art === zweites) ? zweites : 'ich'
    const grund = `#/meine-fotos/${art}`
    return { inhalt: meineFotos(art), grund, auf: fotoAnsicht(markierteFotos(art), foto => foto.id === rest.join('/'), foto => `${grund}/${foto.id}`, grund) }
  }
  const ordner = ordnerMit(erstes)
  if (!ordner && erstes !== 'alben') return { inhalt: unbekannt() }
  if (!zweites) return ordner ? { inhalt: ordnerseite(ordner) } : { inhalt: startseite(zeichnen) }
  const album = alleAlben().find(({ id }) => id === zweites)
  if (!album || (ordner && !album.teams.includes(ordner.id))) return { inhalt: unbekannt() }
  const grund = `#/${erstes}/${album.id}`, fotos = fotosVon(album)
  const auf = rest[0] === 'diashow' ? diashow({ album, fotos, schliessen: () => zurueckZu(grund) }) : fotoAnsicht(fotos, foto => String(foto.nummer) === rest[0], foto => `${grund}/${foto.nummer}`, grund)
  return { inhalt: albumseite(album, erstes), grund, auf }
}

function fotoAnsicht(fotos, gesucht, adresse, grund) {
  const stelle = fotos.findIndex(gesucht)
  return stelle < 0 ? null : fotoansicht({ fotos, stelle, adresse, schliessen: () => zurueckZu(grund) })
}

/** Wer von dort kam, geht im Verlauf zurück, sonst gäbe es die Seite dort doppelt. */
function zurueckZu(ziel) {
  if (vorher === ziel) history.back()
  else location.replace(ziel)
}

function zeichnen() {
  const { inhalt, auf = null } = bestimmen()
  offen?.beenden()
  offen = auf
  document.title = `${inhalt.titel} · RudelFotos Test`
  seite.replaceChildren(...inhalt.teile)
  seite.inert = auf !== null
  document.documentElement.classList.toggle('gesperrt', auf !== null)
  darueber.replaceChildren(...auf ? [auf.element] : [])
  auf?.oeffnen()
}

function gewechselt() {
  const warOffen = offen !== null
  vorher = jetzt
  jetzt = location.hash || '#/'
  if (!warOffen) blaetterstand.set(vorher, stand)
  zeichnen()
  if (offen) return
  scrollTo(0, warOffen ? stand : blaetterstand.get(jetzt) ?? 0)
  if (!warOffen) seite.focus({ preventScroll: true })
}

/** Wo die Seite zuletzt stand, solange nichts darüber liegt. */
let stand = 0
addEventListener('scroll', () => { if (!offen) stand = scrollY }, { passive: true })
history.scrollRestoration = 'manual'
addEventListener('hashchange', gewechselt)
jetzt = location.hash || '#/'
await abgegebeneLaden()
zeichnen()
