import { ABGEGEBEN, ANGEKREUZT, HOECHSTENS_MB, MARKIERT, PERSONEN } from './daten.js'
import { alleAlben, speicher, teamnamen, ordnerMit } from './bausteine.js'
import { fotosVon } from './bilder.js'

const MB = 1024 * 1024
/** Selbst abgegebene Dateien, unverändert im Speicher dieses Browsers. */
let eigene = []

function datenbank() {
  return new Promise((fertig, gescheitert) => {
    const anfrage = indexedDB.open('ordnertest', 1)
    anfrage.onupgradeneeded = () => anfrage.result.createObjectStore('dateien', { keyPath: 'id' })
    anfrage.onsuccess = () => fertig(anfrage.result)
    anfrage.onerror = () => gescheitert(anfrage.error)
  })
}
async function imSpeicher(art, schritt) {
  const db = await datenbank()
  try {
    return await new Promise((fertig, gescheitert) => {
      const vorgang = db.transaction('dateien', art)
      const anfrage = schritt(vorgang.objectStore('dateien'))
      vorgang.oncomplete = () => fertig(anfrage?.result)
      vorgang.onabort = vorgang.onerror = () => gescheitert(vorgang.error)
    })
  } finally { db.close() }
}

export async function abgegebeneLaden() {
  try { eigene = (await imSpeicher('readonly', ablage => ablage.getAll())).map(mitAdresse) } catch { eigene = [] }
}
const mitAdresse = datei => ({ ...datei, adresse: URL.createObjectURL(datei.inhalt), eigene: true })

/** Ganz oder gar nicht: Hat eine Datei keinen Platz, wird keine gespeichert. */
export async function abgeben(dateien) {
  const neue = dateien.map(datei => ({ id: `datei-${crypto.randomUUID()}`, ...datei }))
  await imSpeicher('readwrite', ablage => { for (const datei of neue) ablage.add(datei) })
  eigene.push(...neue.map(mitAdresse))
}

export async function loeschen(id) {
  await imSpeicher('readwrite', ablage => ablage.delete(id))
  URL.revokeObjectURL(eigene.find(datei => datei.id === id)?.adresse)
  eigene = eigene.filter(datei => datei.id !== id)
  const { [id]: _, ...uebrige } = eintraege()
  speicher.merken('social', uebrige)
}

export function dateiart({ type, name }) {
  if (type.startsWith('video/') || /\.(mp4|mov|m4v|webm)$/i.test(name)) return 'video'
  if (type.startsWith('image/') || /\.(jpe?g|png|heic|heif|webp)$/i.test(name)) return 'foto'
  return null
}
export const groesseLesbar = bytes => bytes < MB ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${Math.ceil(bytes / MB)} MB`

/** Warum die Datei nicht geht, sonst null. */
export function hindernis(datei) {
  const art = dateiart(datei)
  if (!art) return 'Das ist weder ein Foto noch ein Video.'
  if (datei.size <= HOECHSTENS_MB[art] * MB) return null
  return `${art === 'video' ? 'Dieses Video' : 'Dieses Foto'} ist zu gross (${groesseLesbar(datei.size)}, höchstens ${HOECHSTENS_MB[art]} MB). Schick es bitte direkt dem Fotoverantwortlichen, im Original und nicht als normales WhatsApp-Video, sonst leidet die Qualität.`
}

/** Frühere Testeinträge hiessen noch «Instagram». */
const eintraege = () => Object.fromEntries(Object.entries(speicher.lesen('social', ANGEKREUZT)).map(([id, e]) => [id, e.kanal === 'Instagram' ? { ...e, kanal: 'Social Media' } : e]))
export const gesperrte = () => speicher.lesen('gesperrt', [])
const markierte = () => ({ ...MARKIERT, ...speicher.lesen('markiert', {}) })
export const markiertAuf = id => markierte()[id] ?? []

export function personSetzen(id, person, an) {
  const uebrige = markiertAuf(id).filter(andere => andere !== person)
  speicher.merken('markiert', { ...speicher.lesen('markiert', {}), [id]: an ? [...uebrige, person] : uebrige })
}
export function sperren(person, an) {
  const uebrige = gesperrte().filter(andere => andere !== person)
  speicher.merken('gesperrt', an ? [...uebrige, person] : uebrige)
}
export function standSetzen(id, angaben) {
  const alle = eintraege()
  speicher.merken('social', { ...alle, [id]: { ...alle[id], ...angaben } })
}

export const istAngekreuzt = id => id in eintraege()
/** Gibt false zurück, wenn das Bild schon bearbeitet ist und darum angekreuzt bleibt. */
export function ankreuzen(id, von) {
  const { [id]: bisher, ...uebrige } = eintraege()
  if (bisher && bisher.stand !== 'offen') return false
  speicher.merken('social', bisher ? uebrige : { ...uebrige, [id]: { von, stand: 'offen' } })
  return true
}

/** Alles für die Seite «Social Media»: angekreuzte Fotos aus den Alben und alle abgegebenen Dateien. */
export function sammlung() {
  const alle = eintraege(), nein = gesperrte()
  const ausAlben = alleAlben().flatMap(album => fotosVon(album).filter(foto => foto.id in alle).map(foto => ({
    id: foto.id, art: 'foto', adresse: foto.bild, name: `${album.id}-${foto.nummer}.svg`, anlass: album.titel, teams: teamnamen(album), ...alle[foto.id],
  })))
  const abgegebene = [...eigene].reverse().concat(ABGEGEBEN).map(datei => ({ ...datei, teams: ordnerMit(datei.team).name, stand: datei.social ? 'offen' : 'eingang', ...alle[datei.id] }))
  return [...abgegebene, ...ausAlben].map(ding => {
    const moechtenNicht = PERSONEN.filter(({ id }) => nein.includes(id) && markiertAuf(ding.id).includes(id)).map(({ name }) => name)
    return { ...ding, moechtenNicht, liste: ding.stand === 'verwendet' && moechtenNicht.length > 0 ? 'entfernen' : ding.stand }
  })
}

const notizkennung = (person, ding) => [person, ding.id, ding.kanal, ding.datum].join('|')
/** Veröffentlichte Bilder mit dieser Person, die sie oder ihre Eltern noch nicht als gesehen bestätigt haben. */
export function notizen(person) {
  const gesehen = speicher.lesen('gesehen', [])
  return sammlung().filter(ding => ding.stand === 'verwendet' && markiertAuf(ding.id).includes(person) && !gesehen.includes(notizkennung(person, ding)))
}
export function gesehenSetzen(person, dinge) {
  speicher.merken('gesehen', [...speicher.lesen('gesehen', []), ...dinge.map(ding => notizkennung(person, ding))])
}
