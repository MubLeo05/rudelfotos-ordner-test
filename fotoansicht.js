import { el, melden, nurLayout, speicher, zeichen } from './bausteine.js'
import { logo, rolle } from './seiten.js'
import { ankreuzen, istAngekreuzt } from './social.js'

/** Ein Foto über den ganzen Bildschirm. Blättern mit Pfeiltasten, Knöpfen oder Wischen. */
export function fotoansicht({ fotos, stelle, adresse, schliessen }) {
  const bild = el('img', {}), zaehler = el('p', { role: 'status' }), angabe = el('p', { class: 'fotoangabe' }), taten = el('div', { class: 'fototaten' })
  const zurueck = el('button', { class: 'pfeil links', 'aria-label': 'Vorheriges Foto', click: () => blaettern(-1) }, '‹')
  const weiter = el('button', { class: 'pfeil rechts', 'aria-label': 'Nächstes Foto', click: () => blaettern(1) }, '›')
  const zu = el('button', { class: 'knopf still', click: schliessen }, 'Schliessen')

  function markierung(art, name, form, dank) {
    const foto = fotos[stelle], gemerkte = speicher.lesen(art, []), an = gemerkte.includes(foto.id)
    return el('button', { 'aria-pressed': String(an), 'data-art': art, click: () => {
      speicher.merken(art, an ? gemerkte.filter(id => id !== foto.id) : [...gemerkte, foto.id])
      zeichnen(an ? 'Nicht mehr gemerkt' : dank)
      taten.querySelector(`[data-art=${art}]`).focus()
    } }, zeichen(form, an), name)
  }

  function socialknopf() {
    const { id } = fotos[stelle], an = istAngekreuzt(id)
    return el('button', { 'aria-pressed': String(an), 'aria-label': 'Gut für Social Media', 'data-art': 'social', click: () => {
      zeichnen(!ankreuzen(id, 'Test Person') ? 'Schon bearbeitet, bleibt angekreuzt' : an ? 'Nicht mehr für Social Media' : 'Gut für Social Media, der Fotoverantwortliche sieht es')
      taten.querySelector('[data-art=social]').focus()
    } }, zeichen('stern', an), 'Social')
  }

  function zeichnen(text = 'Hochgeladen von Test Person') {
    const foto = fotos[stelle]
    bild.src = foto.bild
    bild.alt = `Foto ${foto.nummer} aus ${foto.album.titel}`
    zaehler.textContent = `${stelle + 1} von ${fotos.length}`
    angabe.textContent = text
    zurueck.hidden = stelle === 0
    weiter.hidden = stelle === fotos.length - 1
    taten.replaceChildren(
      markierung('gefaellt', 'Gefällt mir', 'herz', 'Gemerkt unter «Meine Fotos»'),
      markierung('ich', 'Das bin ich', 'person', 'Gemerkt unter «Meine Fotos»'),
      ...rolle() === 'mitglied' ? [] : [socialknopf()],
      el('button', { click: nurLayout }, zeichen('personen'), 'Personen'),
      el('button', { click: teilen }, zeichen('teilen'), 'Teilen'),
      el('button', { click: nurLayout }, zeichen('fahne'), 'Melden'))
  }

  async function teilen() {
    try { await navigator.clipboard.writeText(location.href); melden('Der Link ist kopiert.') } catch { melden('Der Link liess sich nicht kopieren.') }
  }

  function blaettern(schritt) {
    if (!fotos[stelle + schritt]) return
    stelle += schritt
    history.replaceState(null, '', adresse(fotos[stelle]))
    zeichnen()
  }

  function taste(e) {
    if (e.key === 'Escape') schliessen()
    else if (e.key === 'ArrowRight') blaettern(1)
    else if (e.key === 'ArrowLeft') blaettern(-1)
  }
  let beginn = null
  const element = el('div', { class: 'dunkel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Foto' },
    el('div', { class: 'fotoleiste' }, zu, zaehler, el('button', { class: 'knopf still', click: nurLayout }, 'Herunterladen')),
    el('div', { class: 'buehne',
      touchstart: e => { beginn = e.touches.length === 1 ? e.touches[0].clientX : null },
      touchend: e => { const weg = beginn === null ? 0 : e.changedTouches[0].clientX - beginn; if (Math.abs(weg) > 50) blaettern(weg < 0 ? 1 : -1) } }, bild, zurueck, weiter),
    angabe, taten)
  zeichnen()
  return { element, oeffnen: () => { addEventListener('keydown', taste); zu.focus() }, beenden: () => removeEventListener('keydown', taste) }
}

/** Alle Fotos nacheinander, am Schluss wieder von vorne. */
export function diashow({ album, fotos, schliessen }) {
  let stelle = 0, uhr = null
  const bild = el('img', {}), zaehler = el('p', {})
  const pause = el('button', { class: 'knopf still', click: () => laufen(uhr === null) })
  function zeigen(schritt) {
    stelle = (stelle + schritt + fotos.length) % fotos.length
    bild.src = fotos[stelle].bild
    bild.alt = `Foto ${stelle + 1}`
    zaehler.textContent = `${stelle + 1} von ${fotos.length}`
  }
  function laufen(an) {
    clearInterval(uhr)
    uhr = an ? setInterval(() => zeigen(1), 5000) : null
    pause.textContent = an ? 'Pause' : 'Weiter'
  }
  function taste(e) {
    if (e.key === 'Escape') schliessen()
    else if (e.key === 'ArrowRight') zeigen(1)
    else if (e.key === 'ArrowLeft') zeigen(-1)
  }
  zeigen(0)
  const element = el('div', { class: 'dunkel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Diashow' },
    el('div', { class: 'buehne' }, bild),
    el('div', { class: 'diashowleiste' }, logo('2.75rem'), el('h1', {}, album.titel), zaehler, pause, el('button', { class: 'knopf still', click: schliessen }, 'Beenden')))
  return { element, oeffnen: () => { addEventListener('keydown', taste); laufen(true); pause.focus() }, beenden: () => { removeEventListener('keydown', taste); clearInterval(uhr) } }
}
