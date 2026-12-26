# RudelFotos mit Team-Ordnern, Testseite

Testet das Layout eines Fotoalbums mit einem Ordner pro Team (U9, U11, U13 usw.). Alle Alben sind erfunden, die Bilder gezeichnet. Login, Hochladen und Datenbank gibt es hier nicht.

| Datei | Inhalt |
|---|---|
| `daten.js` | Ordner und Alben, hier etwas ergänzen |
| `seiten.js` | Startseite, Ordner, Album, «Meine Fotos», Formular |
| `socialseiten.js`, `social.js` | Fotos und Videos abgeben, Seite «Social Media» |
| `videos/` | erzeugte Testvideos |
| `fotoansicht.js` | Einzelnes Foto und Diashow |
| `bilder.js` | gezeichnete Platzhalter |
| `app.js` | Adressen und Wechsel zwischen den Seiten |

Ein Album mit mehreren Teams erscheint in jedem dieser Ordner. «Gefällt mir» und «Das bin ich» bleiben nur im eigenen Browser.

Abgegebene Dateien bleiben unverändert im Speicher des eigenen Browsers (IndexedDB), nichts wird hochgeladen. Die Höchstgrössen stehen in `daten.js`.

Lokal ansehen mit einem kleinen Webserver, zum Beispiel `npx serve`. Schriften: Bungee und Inter (SIL Open Font License, siehe `schriften/`).

**Dieses Repo ist öffentlich: keine echten Fotos, Namen oder Zugangsdaten hineinlegen.**
