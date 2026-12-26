// Erfundene Daten. Für neue Ordner eine Zeile in ORDNER ergänzen, für neue Alben eine in ALBEN.
export const ORDNER = [
  { id: 'u9', name: 'U9' },
  { id: 'u11', name: 'U11' },
  { id: 'u13', name: 'U13' },
  { id: 'u16', name: 'U16' },
  { id: 'u18', name: 'U18' },
  { id: 'herren', name: 'Herren' },
  { id: 'verein', name: 'Ganzer Verein' },
]

// Ein Album mit mehreren Teams erscheint in jedem dieser Ordner.
export const ALBEN = [
  { id: 'weihnachtsturnier', titel: 'Weihnachtsturnier', datum: '2026-12-19', teams: ['u9', 'u11'], anzahl: 24, neu: true },
  { id: 'heimrunde-dezember', titel: 'Heimrunde Dezember', datum: '2026-12-06', teams: ['u13'], anzahl: 18, neu: true },
  { id: 'chlausabend', titel: 'Chlausabend', datum: '2026-12-05', teams: ['verein'], anzahl: 15 },
  { id: 'spitzenspiel', titel: 'Spitzenspiel', datum: '2026-11-28', teams: ['herren'], anzahl: 21 },
  { id: 'meisterschaft-3', titel: 'Meisterschaft, 3. Runde', datum: '2026-11-15', teams: ['u16'], anzahl: 12 },
  { id: 'erstes-turnier', titel: 'Unser erstes Turnier', datum: '2026-11-08', teams: ['u9'], anzahl: 9 },
  { id: 'auswaertsspiel', titel: 'Auswärtsspiel', datum: '2026-10-25', teams: ['u18'], anzahl: 14 },
  { id: 'herbstcamp', titel: 'Herbstcamp', datum: '2026-10-10', teams: ['u11', 'u13', 'u16'], anzahl: 30 },
  { id: 'teamfotos', titel: 'Teamfotos', datum: '2026-09-12', teams: ['u11'], anzahl: 6 },
  { id: 'sommerfest', titel: 'Sommerfest', datum: '2026-06-27', teams: ['verein'], anzahl: 20 },
  { id: 'saisonabschluss', titel: 'Saisonabschluss', datum: '2026-04-18', teams: ['u11', 'u13'], anzahl: 16 },
  { id: 'playoffs', titel: 'Playoffs', datum: '2026-03-14', teams: ['herren', 'u18'], anzahl: 22 },
  { id: 'trainingstag', titel: 'Trainingstag', datum: '2025-11-22', teams: ['u11', 'u9'], anzahl: 11 },
  { id: 'herbstcamp-2025', titel: 'Herbstcamp 2025', datum: '2025-10-11', teams: ['u11', 'u13'], anzahl: 19 },
  { id: 'saisonstart', titel: 'Saisonstart', datum: '2024-09-14', teams: ['u11', 'herren'], anzahl: 13 },
]

/** Alle Namen sind erfunden. */
export const PERSONEN = [
  { id: 'lea', name: 'Lea Beispiel', team: 'u11' },
  { id: 'tim', name: 'Tim Probe', team: 'u11' },
  { id: 'mia', name: 'Mia Muster', team: 'u13' },
  { id: 'noah', name: 'Noah Test', team: 'u16' },
]

/** Wer auf welchem Bild markiert ist, Album und Fotonummer oder abgegebene Datei. */
export const MARKIERT = {
  'herbstcamp/2': ['lea', 'tim'],
  'herbstcamp/5': ['mia'],
  'weihnachtsturnier/1': ['lea'],
  'video-penalty': ['mia'],
}

/** Von Coaches angekreuzte Fotos aus den Alben, für den Anfang. */
export const ANGEKREUZT = {
  'herbstcamp/2': { von: 'Coach Beispiel', stand: 'offen' },
  'herbstcamp/5': { von: 'Coach Probe', stand: 'verwendet', kanal: 'Social Media', datum: '2026-10-14' },
  'weihnachtsturnier/1': { von: 'Coach Beispiel', stand: 'offen' },
}

/** Schon abgegebene Dateien, für den Anfang. */
export const ABGEGEBEN = [
  { id: 'video-torjubel', name: 'torjubel.mp4', art: 'video', adresse: 'videos/torjubel.mp4', team: 'u11', anlass: 'Weihnachtsturnier', von: 'Coach Beispiel', social: true },
  { id: 'video-penalty', name: 'penalty.mp4', art: 'video', adresse: 'videos/penalty.mp4', team: 'u13', anlass: 'Heimrunde Dezember', von: 'Coach Probe', social: true },
]

/** Höchstgrösse pro Datei in MB. Kleiner gerechnet wird nie, damit die Qualität bleibt. */
export const HOECHSTENS_MB = { foto: 60, video: 250 }
