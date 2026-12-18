# Portfolio – Paula Walkenhorst

Lokal testen: `index.html` per Doppelklick im Browser öffnen (kein Build, keine Installation).

## Wo ändere ich was?
- `data.js`   – Name, E-Mail, Navigation, Farben, Social Links und **alle Projekte** (zentral)
- `style.css` – gesamtes Gestaltungssystem
- `script.js` – Verhalten (Player, Endlos-Reihen, Fenster, Vollbild, Farbrad)
- `assets/videos/opener.mp4` – Showreel der Startseite (gleicher Dateiname genügt)

## Seiten
- `index.html` – Startseite: Showreel, darunter ein Projekt pro Bildschirm
- `pages/index.html` – Index: alle Projekte als Liste
- `projects/<id>.html` – Projektseiten; Inhalt kommt komplett aus `data.js`
- `pages/about.html`, `contact.html`, `legal-notice.html`, `privacy.html` (grau hinterlegte Texte = Platzhalter)

## Neues Projekt
1. Dateien ablegen: Bilder in `assets/images/<id>/`, Videos in `assets/videos/<id>/`
2. In `data.js` unter `projects` einen Eintrag ergänzen (bestehenden kopieren; Felder sind oben in der Datei erklärt)
3. `projects/projekt-02.html` kopieren, in `<id>.html` umbenennen, darin `data-project="…"` und `<title>` anpassen

## Medien – Richtwerte
- Showreel Startseite: MP4 (H.264), 20–60 s, ohne Ton, höchstens 10–15 MB
- Shorts / Vorschau-Videos: 2–8 MB pro Clip
- Ganzer Film: MP4, höchstens ca. 90 MB (GitHub lehnt Dateien über 100 MB ab)
- Fotos: JPG, ca. 2400 px an der langen Seite

Schriften liegen lokal in `assets/fonts/` (Instrument Sans, Pinyon Script, beide SIL OFL; Lizenztexte beim Veröffentlichen beilegen).
