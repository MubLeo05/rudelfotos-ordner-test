import { ORDNER, PERSONEN } from './daten.js'
import { fotosVon } from './bilder.js'
import { albenVon, alleAlben, datumLesbar, el, nachSaison, nurLayout, ordnerMit, speicher, teamnamen, zahl, zeichen } from './bausteine.js'
import { gesehenSetzen, notizen } from './social.js'

const offeneSaisons = new Set()
export const testhinweis = () => el('p', { class: 'testhinweis' }, 'Testseite: erfundene Alben, gezeichnete Bilder')
/** Zum Testen im Menü wählbar: mitglied, coach oder foto (Fotoverantwortlich). */
export const rolle = () => speicher.lesen('rolle', 'foto')
const ROLLEN = [['mitglied', 'Mitglied'], ['coach', 'Coach'], ['foto', 'Fotoverantwortlich']]
/** Wessen Notizen die Startseite zeigt: die Person selbst oder ihre Eltern. */
const ich = () => PERSONEN.find(({ id }) => id === speicher.lesen('ich', 'mia'))
const meinTeam = () => ordnerMit(speicher.lesen('meinteam', 'u11'))

export function logo(groesse) {
  return el('span', { class: 'logo', style: `--groesse:${groesse}`, 'aria-hidden': 'true' }, 'RF')
}

function menue(neuZeichnen) {
  const inhalt = el('div', { class: 'menue', hidden: true },
    el('p', { class: 'leise' }, 'Angemeldet als Test Person'),
    el('label', {}, 'Mein Team (zum Testen)', el('select', { change: e => { speicher.merken('meinteam', e.target.value); neuZeichnen() } },
      el('option', { value: '' }, 'Keines'),
      ORDNER.filter(({ id }) => id !== 'verein').map(({ id, name }) => el('option', { value: id, selected: id === meinTeam()?.id }, name)))),
    el('label', {}, 'Rolle (zum Testen)', el('select', { change: e => { speicher.merken('rolle', e.target.value); neuZeichnen() } },
      ROLLEN.map(([id, name]) => el('option', { value: id, selected: id === rolle() }, name)))),
    el('label', {}, 'Ich bin, oder mein Kind ist (zum Testen)', el('select', { change: e => { speicher.merken('ich', e.target.value); neuZeichnen() } },
      el('option', { value: '' }, 'Niemand davon'),
      PERSONEN.map(({ id, name }) => el('option', { value: id, selected: id === ich()?.id }, name)))),
    rolle() !== 'mitglied' && el('a', { href: '#/abgeben' }, 'Fotos und Videos abgeben'),
    rolle() === 'foto' && el('a', { href: '#/social/offen' }, 'Social Media'),
    rolle() === 'foto' && el('a', { href: '#/neu' }, 'Album anlegen'),
    rolle() === 'foto' && el('button', { click: nurLayout }, 'Meldungen und Papierkorb'),
    el('a', { href: '#/anmelden' }, 'Abmelden'))
  const knopf = el('button', { class: 'rund', 'aria-label': 'Menü', 'aria-expanded': 'false', click: () => umschalten(inhalt.hidden) }, zeichen('zahnrad'))
  const huelle = el('div', { class: 'menuehuelle', keydown: e => { if (e.key === 'Escape' && !inhalt.hidden) { umschalten(false); knopf.focus() } } }, knopf, inhalt)
  const daneben = e => { if (!huelle.contains(e.target)) umschalten(false) }
  function umschalten(offen) {
    inhalt.hidden = !offen
    knopf.setAttribute('aria-expanded', String(offen))
    document[offen ? 'addEventListener' : 'removeEventListener']('pointerdown', daneben)
  }
  return huelle
}

export function unterkopf(titel, zurueck, text) {
  return el('header', { class: 'unterkopf' }, el('a', { href: zurueck }, `‹ ${text}`), el('h1', {}, titel))
}

function abschnitt(titel, ...inhalt) {
  return el('section', {}, el('h2', {}, titel), inhalt)
}

function albumkarte(album, ordner) {
  return el('li', {}, el('a', { class: 'albumkarte', href: `#/${ordner}/${album.id}` },
    el('img', { src: fotosVon(album)[0].bild, alt: '' }),
    album.neu && el('span', { class: 'neu' }, 'Neu'),
    el('strong', {}, album.titel),
    el('small', {}, datumLesbar(album.datum)),
    el('small', {}, `${zahl(album.anzahl, 'Foto', 'Fotos')} · ${teamnamen(album)}`)))
}
const albenliste = (alben, ordner, art = '') => el('ul', { class: `alben ${art}` }, alben.map(album => albumkarte(album, ordner)))

function ordnerkarte({ id, name }) {
  const alben = albenVon(id)
  return el('li', {}, el('a', { class: 'ordner', href: `#/${id}` },
    el('span', { class: 'ordnerbilder' }, alben.slice(0, 3).map(album => el('img', { src: fotosVon(album)[0].bild, alt: '' }))),
    el('strong', {}, name), el('small', {}, zahl(alben.length, 'Album', 'Alben'))))
}

function saisonzeile(saison, alben, ordner) {
  const schluessel = `${ordner}-${saison}`
  return el('li', {}, el('details', { open: offeneSaisons.has(schluessel), toggle: e => { offeneSaisons[e.target.open ? 'add' : 'delete'](schluessel) } },
    el('summary', {}, el('img', { src: fotosVon(alben[0])[0].bild, alt: '' }), el('span', {}, el('strong', {}, saison), el('small', {}, zahl(alben.length, 'Album', 'Alben')))),
    albenliste(alben, ordner)))
}

/** Hinweis beim Öffnen, dass ein Bild mit dieser Person veröffentlicht wurde. Bleibt, bis man «Gesehen» wählt. */
function notizkarte(neuZeichnen) {
  const person = ich(), dinge = person ? notizen(person.id) : []
  if (dinge.length === 0) return null
  const gesehen = () => { gesehenSetzen(person.id, dinge); neuZeichnen(); document.getElementById('seite').focus({ preventScroll: true }) }
  return el('section', { class: 'notiz', 'aria-label': 'Veröffentlichte Bilder' },
    el('ul', {}, dinge.map(({ art, adresse, anlass, kanal, datum }) => el('li', {},
      art === 'video' ? el('video', { src: `${adresse}#t=0.1`, controls: true, playsinline: true, preload: 'metadata', 'aria-label': `Video mit ${person.name}` }) : el('img', { src: adresse, alt: `Foto mit ${person.name}` }),
      el('p', {}, el('strong', {}, `Ein ${art === 'video' ? 'Video' : 'Foto'} mit ${person.name} wurde auf ${kanal === 'Website' ? 'der Website' : kanal} veröffentlicht.`), el('br'), el('small', {}, `${anlass} · ${datumLesbar(datum)}`))))),
    el('p', { class: 'leise' }, 'Nicht einverstanden? Melde dich beim Fotoverantwortlichen, dann wird es entfernt.'),
    el('button', { class: 'knopf', click: gesehen }, 'Gesehen'))
}

export function startseite(neuZeichnen) {
  const nachTeam = speicher.lesen('reihenfolge', 'team') === 'team'
  const mein = meinTeam()
  const waehlen = reihenfolge => () => { speicher.merken('reihenfolge', reihenfolge); neuZeichnen() }
  const eigene = mein ? albenVon(mein.id).slice(0, 3) : []
  return {
    titel: 'Alle Alben',
    teile: [
      testhinweis(),
      el('header', { class: 'startkopf' }, logo('2.75rem'), el('h1', {}, 'RudelFotos'),
        el('a', { class: 'rund', href: '#/meine-fotos/ich', 'aria-label': 'Meine Fotos' }, zeichen('bild')), menue(neuZeichnen)),
      el('main', {},
        notizkarte(neuZeichnen),
        el('div', { class: 'umschalter', role: 'group', 'aria-label': 'Reihenfolge der Alben' },
          el('button', { 'aria-pressed': String(nachTeam), click: waehlen('team') }, 'Nach Team'),
          el('button', { 'aria-pressed': String(!nachTeam), click: waehlen('datum') }, 'Nach Datum')),
        nachTeam && [
          eigene.length > 0 && abschnitt(`Mein Team · ${mein.name}`, albenliste(eigene, mein.id, 'gross')),
          abschnitt('Alle Teams', el('ul', { class: 'ordnerraster' }, ORDNER.map(ordnerkarte))),
        ],
        !nachTeam && nachSaison(alleAlben()).map(([saison, alben]) => abschnitt(`Saison ${saison}`, albenliste(alben, 'alben')))),
    ],
  }
}

export function ordnerseite(ordner) {
  const [neuste, ...frueher] = nachSaison(albenVon(ordner.id))
  return {
    titel: ordner.name,
    teile: [
      testhinweis(), unterkopf(ordner.name, '#/', 'Alle Teams'),
      el('main', {},
        !neuste && el('p', {}, 'In diesem Ordner gibt es noch keine Alben.'),
        neuste && abschnitt(`Saison ${neuste[0]}`, albenliste(neuste[1], ordner.id)),
        frueher.length > 0 && abschnitt('Frühere Saisons', el('ul', { class: 'saisons' }, frueher.map(([saison, alben]) => saisonzeile(saison, alben, ordner.id))))),
    ],
  }
}

function fotoraster(fotos, ziel) {
  return el('ul', { class: 'fotoraster' }, fotos.map((foto, i) => el('li', { style: `--v:${foto.verhaeltnis}` },
    el('a', { href: ziel(foto) }, el('img', { src: foto.bild, alt: `Foto ${i + 1}`, loading: 'lazy' })))))
}

export function albumseite(album, ordnerId) {
  const weg = `#/${ordnerId}/${album.id}`
  const ordner = ordnerMit(ordnerId)
  return {
    titel: album.titel,
    teile: [
      testhinweis(), unterkopf(album.titel, ordner ? `#/${ordnerId}` : '#/', ordner?.name ?? 'Alle Alben'),
      el('main', {},
        el('p', { class: 'leise' }, `${datumLesbar(album.datum)} · ${zahl(album.anzahl, 'Foto', 'Fotos')} · ${teamnamen(album)}`, el('br'), `Hochgeladen von Test Person (${album.anzahl})`),
        el('div', { class: 'knopfreihe' },
          el('button', { class: 'knopf', click: nurLayout }, 'Fotos hochladen'),
          el('button', { class: 'knopf still', click: nurLayout }, 'Auswählen'),
          el('button', { class: 'knopf still', click: nurLayout }, 'Ändern'),
          el('a', { class: 'knopf still', href: `${weg}/diashow` }, 'Diashow')),
        fotoraster(fotosVon(album), foto => `${weg}/${foto.nummer}`)),
    ],
  }
}

export const LISTEN = [
  { art: 'ich', name: 'Darauf bin ich', leer: 'Öffne ein Foto und tippe unten auf «Das bin ich». Dann findest du es hier wieder.' },
  { art: 'markiert', name: 'Vom Coach markiert', leer: 'Hier stehen Fotos, auf denen ein Coach dich oder dein Kind markiert hat. Noch gibt es keine.' },
  { art: 'gefaellt', name: 'Gefällt mir', leer: 'Öffne ein Foto und tippe unten auf «Gefällt mir». Dann findest du es hier wieder.' },
]

export function markierteFotos(art) {
  const gemerkte = new Set(speicher.lesen(art, []))
  return alleAlben().flatMap(fotosVon).filter(foto => gemerkte.has(foto.id))
}

export function meineFotos(art) {
  const fotos = markierteFotos(art)
  return {
    titel: 'Meine Fotos',
    teile: [
      testhinweis(), unterkopf('Meine Fotos', '#/', 'Alle Alben'),
      el('main', {},
        el('nav', { class: 'pillen', 'aria-label': 'Liste' }, LISTEN.map(liste => el('a', { class: 'pille', href: `#/meine-fotos/${liste.art}`, 'aria-current': liste.art === art && 'page' }, `${liste.name} (${markierteFotos(liste.art).length})`))),
        el('p', { class: 'leise' }, 'Nur du siehst diese Seite.'),
        fotos.length === 0 ? el('p', {}, LISTEN.find(liste => liste.art === art).leer) : fotoraster(fotos, foto => `#/meine-fotos/${art}/${foto.id}`)),
    ],
  }
}

export function albumformular() {
  return {
    titel: 'Album anlegen',
    teile: [
      testhinweis(), unterkopf('Album anlegen', '#/', 'Alle Alben'),
      el('main', {}, el('form', { submit: e => { e.preventDefault(); nurLayout() } },
        el('label', {}, 'Titel', el('input', { type: 'text', required: true })),
        el('label', {}, 'Datum', el('input', { type: 'date', required: true })),
        el('fieldset', {}, el('legend', {}, 'In welche Team-Ordner?'),
          el('div', { class: 'wahl' }, ORDNER.map(({ id, name }) => el('label', {}, el('input', { type: 'checkbox', name: 'team', value: id }), name)))),
        el('button', { class: 'knopf' }, 'Album anlegen'))),
    ],
  }
}

export function anmeldeseite() {
  return {
    titel: 'Anmelden',
    teile: [testhinweis(), el('main', { class: 'anmelden' }, logo('8rem'), el('h1', {}, 'RudelFotos'),
      el('p', {}, 'Die Fotos sehen nur Mitglieder und ihre Familien. In der Testseite kommst du ohne Login weiter.'),
      el('a', { class: 'knopf', href: '#/' }, 'Weiter zur Testseite'))],
  }
}

export function unbekannt() {
  return { titel: 'Nicht gefunden', teile: [testhinweis(), unterkopf('Das gibt es nicht', '#/', 'Alle Alben'), el('main', {}, el('p', {}, 'Dieser Ordner oder dieses Album ist nicht vorhanden.'))] }
}
