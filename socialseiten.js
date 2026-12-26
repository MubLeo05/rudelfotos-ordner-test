import { ALBEN, HOECHSTENS_MB, ORDNER, PERSONEN } from './daten.js'
import { datumLesbar, el, melden, ordnerMit, speicher } from './bausteine.js'
import { abgeben, dateiart, gesperrte, groesseLesbar, hindernis, loeschen, markiertAuf, personSetzen, sammlung, sperren, standSetzen } from './social.js'
import { rolle, testhinweis, unterkopf } from './seiten.js'

const LISTEN = [
  { art: 'offen', name: 'Offen', leer: 'Hier stehen Fotos und Videos, die Coaches für Social Media angekreuzt haben.' },
  { art: 'verwendet', name: 'Verwendet', leer: 'Noch nichts veröffentlicht.' },
  { art: 'entfernen', name: 'Entfernen', leer: 'Nichts zu entfernen.' },
  { art: 'eingang', name: 'Nicht angekreuzt', leer: 'Alles Abgegebene ist angekreuzt.' },
  { art: 'nein', name: 'Aussortiert', leer: 'Nichts aussortiert.' },
  { art: 'personen', name: 'Möchte nicht erscheinen' },
]

/** Spielt das Original ab. Kann der Browser das Format nicht, bleibt die Datei trotzdem ganz. */
function medium({ art, adresse, name }) {
  const fehler = el('p', { class: 'keinbild', hidden: true }, `Dieser Browser kann «${name}» nicht anzeigen. Das Original ist trotzdem da und lässt sich herunterladen.`)
  const element = art === 'video'
    ? el('video', { src: `${adresse}#t=0.1`, controls: true, playsinline: true, preload: 'metadata', 'aria-label': name })
    : el('img', { src: adresse, alt: name })
  element.addEventListener('error', () => { element.hidden = true; fehler.hidden = false })
  return [element, fehler]
}

const nurFuer = wer => ({ titel: 'Kein Zugang', teile: [testhinweis(), unterkopf('Kein Zugang', '#/', 'Alle Alben'), el('main', {}, el('p', {}, `Diese Seite sehen nur ${wer}. Zum Testen kannst du die Rolle im Menü der Startseite wechseln.`))] })

export function abgabeseite() {
  if (rolle() === 'mitglied') return nurFuer('Coaches und Fotoverantwortliche')
  let gewaehlte = []
  const liste = el('ul', { class: 'abgabeliste' }), warnungen = el('div', { class: 'warnungen', role: 'alert' })
  const alle = el('input', { type: 'checkbox', change: () => { for (const ding of gewaehlte) ding.kreuz.checked = alle.checked } })
  const alleZeile = el('label', { class: 'haken', hidden: true }, alle, 'Alle sind gut für Social Media')
  const knopf = el('button', { class: 'knopf', disabled: true }, 'Zuerst Dateien wählen')
  const auswahl = el('input', { type: 'file', multiple: true, accept: 'image/*,video/*,.mov,.heic', change: () => { hinzufuegen([...auswahl.files]); auswahl.value = '' } })
  const team = el('select', { required: true }, ORDNER.map(({ id, name }) => el('option', { value: id, selected: id === speicher.lesen('meinteam', 'u11') }, name)))
  const anlass = el('input', { type: 'text', required: true, list: 'anlaesse', placeholder: 'z. B. Weihnachtsturnier' })

  function hinzufuegen(dateien) {
    warnungen.replaceChildren(...dateien.map(datei => [datei, hindernis(datei)]).filter(([, grund]) => grund).map(([datei, grund]) => el('p', { class: 'warnung' }, el('strong', {}, datei.name), el('br'), grund)))
    for (const inhalt of dateien.filter(datei => !hindernis(datei))) {
      const art = dateiart(inhalt), adresse = URL.createObjectURL(inhalt)
      const kreuz = el('input', { type: 'checkbox', change: () => { alle.checked = gewaehlte.every(ding => ding.kreuz.checked) } })
      const angabe = el('small', {}, groesseLesbar(inhalt.size))
      const [bild, fehler] = medium({ art, adresse, name: inhalt.name })
      const zeigen = (b, h, sekunden) => { angabe.textContent = [`${b} × ${h}`, sekunden && `${Math.round(sekunden)} s`, groesseLesbar(inhalt.size)].filter(Boolean).join(' · ') }
      bild.addEventListener('loadedmetadata', () => zeigen(bild.videoWidth, bild.videoHeight, bild.duration))
      bild.addEventListener('load', () => zeigen(bild.naturalWidth, bild.naturalHeight))
      const ding = { inhalt, art, adresse, kreuz }
      ding.zeile = el('li', { class: 'medienkarte' }, bild, fehler, el('strong', {}, inhalt.name), angabe,
        el('label', { class: 'haken' }, kreuz, 'Gut für Social Media'),
        el('button', { type: 'button', class: 'knopf still', click: () => { entfernen(ding) } }, 'Weglassen'))
      gewaehlte.push(ding)
      liste.append(ding.zeile)
    }
    auffrischen()
  }
  function entfernen(ding) {
    URL.revokeObjectURL(ding.adresse)
    ding.zeile.remove()
    gewaehlte = gewaehlte.filter(anderes => anderes !== ding)
    auffrischen()
  }
  function auffrischen() {
    const n = gewaehlte.length
    alleZeile.hidden = n < 2
    alle.checked = n > 0 && gewaehlte.every(ding => ding.kreuz.checked)
    knopf.disabled = n === 0
    knopf.textContent = n === 0 ? 'Zuerst Dateien wählen' : n === 1 ? '1 Datei abgeben' : `${n} Dateien abgeben`
  }
  async function absenden(e) {
    e.preventDefault()
    knopf.disabled = true
    knopf.textContent = 'Wird gespeichert …'
    try {
      await abgeben(gewaehlte.map(({ inhalt, art, kreuz }) => ({ inhalt, art, name: inhalt.name, social: kreuz.checked, team: team.value, anlass: anlass.value.trim(), von: 'Test Person' })))
      const n = gewaehlte.length
      for (const ding of [...gewaehlte]) entfernen(ding)
      warnungen.replaceChildren()
      melden(n === 1 ? 'Danke, die Datei ist abgegeben.' : `Danke, ${n} Dateien sind abgegeben.`)
    } catch {
      warnungen.replaceChildren(el('p', { class: 'warnung' }, 'Das hat nicht geklappt, vermutlich fehlt in diesem Browser der Platz. Es wurde nichts abgegeben.'))
      auffrischen()
    }
  }
  return {
    titel: 'Fotos und Videos abgeben',
    teile: [testhinweis(), unterkopf('Fotos und Videos abgeben', '#/', 'Alle Alben'), el('main', {},
      el('p', { class: 'leise' }, 'Nur der Fotoverantwortliche sieht, was du hier abgibst. Alles bleibt in Originalqualität.'),
      el('p', { class: 'infokasten' }, 'Testseite: Deine Dateien bleiben in diesem Browser und werden nirgends hochgeladen.'),
      el('form', { class: 'breit', submit: absenden },
        el('label', {}, 'Team', team),
        el('label', {}, 'Anlass', anlass), el('datalist', { id: 'anlaesse' }, ALBEN.map(({ titel }) => el('option', { value: titel }))),
        el('label', { class: 'dateiwahl' }, 'Fotos und Videos wählen', auswahl, el('small', {}, `Fotos bis ${HOECHSTENS_MB.foto} MB, Videos bis ${HOECHSTENS_MB.video} MB`)),
        warnungen, alleZeile, liste, knopf))],
  }
}

function karte(ding, danach) {
  const tun = schritt => async () => { try { await schritt(); danach() } catch { melden('Das hat nicht geklappt.') } }
  const setzen = angaben => tun(() => standSetzen(ding.id, angaben))
  const gesperrt = ding.moechtenNicht.length > 0
  const kanal = el('select', { 'aria-label': 'Wo verwendet?' }, el('option', {}, 'Social Media'), el('option', {}, 'Website'))
  const knopf = (text, klick, art = ' still') => el('button', { class: `knopf${art}`, click: klick }, text)
  return el('li', { class: 'medienkarte' }, medium(ding),
    el('strong', {}, `${ding.anlass} · ${ding.teams}`),
    el('small', {}, `${ding.art === 'video' ? 'Video' : 'Foto'} von ${ding.von}`),
    ding.stand === 'verwendet' && el('small', {}, `Verwendet: ${ding.kanal}, ${datumLesbar(ding.datum)}`),
    gesperrt && el('p', { class: 'warnung' }, `Möchte nicht erscheinen: ${ding.moechtenNicht.join(', ')}. `, ding.liste === 'entfernen' ? `Bitte auf ${ding.kanal} entfernen.` : 'Bitte nicht verwenden.'),
    el('details', { class: 'personenwahl' }, el('summary', {}, `Personen (${markiertAuf(ding.id).length})`),
      PERSONEN.map(({ id, name, team }) => el('label', { class: 'haken' }, el('input', { type: 'checkbox', checked: markiertAuf(ding.id).includes(id), change: e => { personSetzen(ding.id, id, e.target.checked); danach() } }), `${name}, ${ordnerMit(team).name}`))),
    el('div', { class: 'knopfreihe' },
      ding.liste !== 'entfernen' && !(gesperrt && ding.stand === 'offen') && el('a', { class: 'knopf still', href: ding.adresse, download: ding.name }, 'Herunterladen'),
      ding.stand === 'eingang' && knopf('Für Social Media', setzen({ stand: 'offen' }), ''),
      ding.stand === 'offen' && !gesperrt && el('span', { class: 'verwenden' }, kanal, knopf('Verwendet', () => setzen({ stand: 'verwendet', kanal: kanal.value, datum: new Date().toLocaleDateString('sv-SE') })(), '')),
      ding.stand === 'offen' && knopf('Aussortieren', setzen({ stand: 'nein' })),
      ding.liste === 'entfernen' && knopf('Ist entfernt', setzen({ stand: 'nein' }), ''),
      ['verwendet', 'nein'].includes(ding.liste) && knopf('Wieder offen', setzen({ stand: 'offen' })),
      ding.eigene && ['nein', 'eingang'].includes(ding.stand) && knopf('Endgültig löschen', () => { if (confirm(`«${ding.name}» endgültig löschen?`)) tun(() => loeschen(ding.id))() })))
}

export function socialseite(art, neuZeichnen) {
  if (rolle() !== 'foto') return nurFuer('Fotoverantwortliche')
  const alles = sammlung(), dinge = alles.filter(ding => ding.liste === art)
  const anzahl = liste => liste === 'personen' ? gesperrte().length : alles.filter(ding => ding.liste === liste).length
  const danach = () => { neuZeichnen(); document.getElementById('seite').focus({ preventScroll: true }) }
  return {
    titel: 'Social Media',
    teile: [testhinweis(), unterkopf('Social Media', '#/', 'Alle Alben'), el('main', {},
      el('nav', { class: 'pillen umbruch', 'aria-label': 'Liste' }, LISTEN.map(({ art: a, name }) => el('a', { class: 'pille', href: `#/social/${a}`, 'aria-current': a === art && 'page' }, `${name} (${anzahl(a)})`))),
      art === 'personen'
        ? [el('p', { class: 'leise' }, 'Kreuze an, wer nicht mehr erscheinen möchte. Bilder mit dieser Person werden gesperrt, bereits verwendete stehen unter «Entfernen».'),
          el('div', { class: 'personenliste' }, PERSONEN.map(({ id, name, team }) => el('label', { class: 'haken' }, el('input', { type: 'checkbox', checked: gesperrte().includes(id), change: e => { sperren(id, e.target.checked); danach() } }), `${name}, ${ordnerMit(team).name}`)))]
        : [el('p', { class: 'leise' }, 'Die Warnung kommt nur bei markierten Personen. Schau vor dem Posten kurz hin, auch wegen Kindern anderer Vereine.'),
          dinge.length === 0 ? el('p', {}, LISTEN.find(liste => liste.art === art).leer) : el('ul', { class: 'medienraster' }, dinge.map(ding => karte(ding, danach)))])],
  }
}
export const istSocialliste = art => LISTEN.some(liste => liste.art === art)
