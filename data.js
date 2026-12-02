/* ==========================================================================
   data.js — ZENTRALE INHALTE & EINSTELLUNGEN
   --------------------------------------------------------------------------
   Hier pflegst du alles, was auf mehreren Seiten vorkommt:
   Name, E-Mail, Navigation, Farben und die Projektliste.

   Neues Projekt hinzufügen:
     1. Eine Projektseite kopieren (z. B. projects/projekt-01.html -> projekt-06.html)
     2. Unten in "projects" einen Eintrag ergänzen (id = Dateiname ohne .html)
     3. Bilder in assets/images/projekt-06/ ablegen
     -> Das Projekt erscheint automatisch in der Werkübersicht und
        in der Vor/Zurück-Navigation der Projektseiten.

   Alle Pfade hier sind relativ zum Hauptordner (dort, wo index.html liegt).
   ========================================================================== */

window.PORTFOLIO = {

  /* ---------- Allgemeines ---------------------------------------------- */
  site: {
    name: "Dein Name",                    // ◄ PLATZHALTER: erscheint am Cursor, in der Navigation, im Footer
    email: "deine-adresse@example.org"    // ◄ PLATZHALTER: wird auf der Kontaktseite verwendet
  },

  /* ---------- Hauptnavigation ------------------------------------------ */
  navigation: [
    { id: "works",   label: "Arbeiten", href: "index.html#works" },
    { id: "about",   label: "Über",     href: "pages/about.html" },
    { id: "contact", label: "Kontakt",  href: "pages/contact.html" }
  ],

  /* ---------- Rechtliches (Footer) ------------------------------------- */
  legal: [
    { id: "impressum",   label: "Impressum",   href: "pages/impressum.html" },
    { id: "datenschutz", label: "Datenschutz", href: "pages/datenschutz.html" }
  ],

  /* ---------- Hintergrundfarben ---------------------------------------- */
  /* Textfarbe (schwarz/weiß) wird automatisch nach Kontrast gewählt.      */
  defaultColor: "white",
  colors: [
    { id: "white",  name: "Weiß",    hex: "#ffffff" },
    { id: "black",  name: "Schwarz", hex: "#000000" },
    { id: "pink",   name: "Pink",    hex: "#ff1f93" },
    { id: "green",  name: "Giftgrün", hex: "#39ff14" },
    { id: "blue",   name: "Blau",    hex: "#1e40ff" },
    { id: "yellow", name: "Gelb",    hex: "#ffe600" },
    { id: "red",    name: "Rot",     hex: "#ff1a1a" }
  ],

  /* ---------- Social Links (Kontaktseite) ------------------------------ */
  social: [
    { label: "Instagram", href: "#" },   // ◄ PLATZHALTER: eigene Links eintragen
    { label: "Vimeo",     href: "#" },
    { label: "Are.na",    href: "#" }
  ],

  /* ---------- Projekte -------------------------------------------------- */
  /* Reihenfolge = Reihenfolge in Übersicht und Navigation.
     cover  = Vorschaubild in der Übersicht  ◄ HIER EIGENES BILD
     alt    = Bildbeschreibung (Barrierefreiheit)
     style  = optional: eigene Layout-Werte für die Übersicht, z. B.
              "--ratio: 3/4; --y: 4vw"  (siehe style.css, Abschnitt "Werkübersicht") */
  projects: [
    {
      id: "projekt-01", number: "01", title: "Arbeitstitel 01", year: "20XX", medium: "Video",
      cover: "assets/images/projekt-01/cover.jpg",
      alt: "Platzhalter: fließende Neonformen in Pink, Rot und Blau, Standbild einer Videoarbeit"
    },
    {
      id: "projekt-02", number: "02", title: "Arbeitstitel 02", year: "20XX", medium: "Fotografie",
      cover: "assets/images/projekt-02/cover.jpg",
      alt: "Platzhalter: organische Oberfläche in Pink, Grün und Weiß, analoge Fotografie"
    },
    {
      id: "projekt-03", number: "03", title: "Arbeitstitel 03", year: "20XX", medium: "Malerei",
      cover: "assets/images/projekt-03/cover.jpg",
      alt: "Platzhalter: dick aufgetragene Farbflächen in Neonfarben, Malerei"
    },
    {
      id: "projekt-04", number: "04", title: "Arbeitstitel 04", year: "20XX", medium: "Skulptur / Installation",
      cover: "assets/images/projekt-04/cover.jpg",
      alt: "Platzhalter: glänzende, bunt gemusterte Skulptur vor violettem Hintergrund"
    },
    {
      id: "projekt-05", number: "05", title: "Arbeitstitel 05", year: "20XX", medium: "Experimentell",
      cover: "assets/images/projekt-05/cover.jpg",
      alt: "Platzhalter: konzentrische Farbbänder in allen Neonfarben, experimentelle Arbeit"
    }
  ]
};
