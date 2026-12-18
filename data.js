/* ==========================================================================
   data.js — ZENTRALE INHALTE & EINSTELLUNGEN
   --------------------------------------------------------------------------
   Hier pflegst du alles, was auf mehreren Seiten vorkommt:
   Name, E-Mail, Navigation, Farben und die Projekte.

   NEUES PROJEKT HINZUFÜGEN
     1. Dateien ablegen:
          assets/images/<projekt-id>/   Stills (still-01.jpg, still-02.jpg …)
          assets/videos/<projekt-id>/   Film und Shorts (film.mp4, short-01.mp4 …)
     2. Unten in "projects" einen Eintrag ergänzen (am besten einen bestehenden kopieren).
     3. projects/projekt-02.html kopieren und in <projekt-id>.html umbenennen.
        In der Datei nur data-project="…" und den <title> anpassen.
     → Startseite, Index, Projektseite und Vor/Zurück entstehen automatisch.

   Felder eines Projekts
     id        Dateiname der Projektseite ohne .html (klein, ohne Leerzeichen)
     title     Titel                year / medium / place   Angaben unter dem Titel
     text      optional: Kurzbeschreibung (2–4 Sätze)
     tags      farbige Etiketten. Farben: violet, green, orange, pink, mint, yellow, blue
     preview   Reihe auf Startseite + Index. Bild: { src, w, h, alt }
               Video: { video, poster, w, h, alt }  (kurz, stumm, in Schleife)
     film      optional: Hauptfilm auf der Projektseite { src (MP4), webm (optional), poster, w, h }
     shorts    optional: kurze Clips als verschiebbare Fenster { src, poster, title }
     stills    optional: Galerie auf der Projektseite. Bild { src, w, h, alt } oder Video { video, poster, w, h, alt }
               (w/h = Pixelmaße des Bildes; bestimmen das Seitenverhältnis)

   Alle Pfade sind relativ zum Hauptordner (dort, wo index.html liegt).
   ========================================================================== */

window.PORTFOLIO = {

  /* ---------- Allgemeines ---------------------------------------------- */
  site: {
    name: "Paula Walkenhorst",
    link: "https://www.instagram.com/whtswrnghny/",   // Klick auf den Namen im Footer
    email: "hello@example.org"            // ◄ PLATZHALTER: deine E-Mail-Adresse (Kontaktseite)
  },

  /* ---------- Hauptnavigation ------------------------------------------ */
  navigation: [
    { id: "index",   label: "Index",   href: "pages/index.html" },
    { id: "about",   label: "About",   href: "pages/about.html" },
    { id: "contact", label: "Contact", href: "pages/contact.html" }
  ],

  /* ---------- Rechtliches (Footer) ------------------------------------- */
  legal: [
    { id: "legal-notice", label: "Legal notice",   href: "pages/legal-notice.html" },
    { id: "privacy",      label: "Privacy policy", href: "pages/privacy.html" }
  ],

  /* ---------- Hintergrundfarben ---------------------------------------- */
  /* Erscheinen in der kleinen Farbpalette im Header. Textfarbe (schwarz/weiß)
     wird automatisch nach Kontrast gewählt. Zusätzlich gibt es dort einen
     freien Farbwähler für jede beliebige Farbe. */
  defaultColor: "white",
  colors: [
    { id: "white", name: "White",      hex: "#ffffff" },
    { id: "black", name: "Black",      hex: "#000000" },
    { id: "grey",  name: "Grey",       hex: "#b5b5b5" },
    { id: "pink",  name: "Neon pink",  hex: "#ff2bd6" },
    { id: "rose",  name: "Rose",       hex: "#ffc6dd" },
    { id: "green", name: "Neon green", hex: "#5eff2a" },
    { id: "blue",  name: "Neon blue",  hex: "#1f4bff" },
    { id: "cyan",  name: "Cyan",       hex: "#03ffff" }
  ],

  /* ---------- Social Links (Kontaktseite) ------------------------------ */
  social: [
    { label: "Instagram", handle: "@whtswrnghny", href: "https://www.instagram.com/whtswrnghny/" }
  ],

  /* ---------- Projekte -------------------------------------------------- */
  /* Reihenfolge = Reihenfolge auf Startseite, Index und Vor/Zurück. */
  projects: [
    {
      id: "pinknoise", title: "pinknoise", year: "2025", medium: "Video, Performance", place: "Brittany",
      text: "",   // ◄ HIER KURZBESCHREIBUNG (Englisch)
      tags: [{ t: "VIDEO", c: "pink" }, { t: "PERFORMANCE", c: "mint" }],
      // Reihe auf Startseite + Index: Shorts und Stills im Wechsel (short-10 ersetzt still-05)
      preview: [
        { video: "assets/videos/pinknoise/short-01.mp4", poster: "assets/images/pinknoise/poster-01.jpg", w: 1280, h: 720, alt: "pinknoise, short 01" },
        { src: "assets/images/pinknoise/still-01.jpg", w: 1230, h: 688, alt: "pinknoise, video still: a face dissolving in red and pink" },
        { video: "assets/videos/pinknoise/short-02.mp4", poster: "assets/images/pinknoise/poster-02.jpg", w: 1280, h: 720, alt: "pinknoise, short 02" },
        { src: "assets/images/pinknoise/still-02.jpg", w: 2400, h: 1358, alt: "pinknoise, video still: a bare foot on pink and turquoise sand" },
        { video: "assets/videos/pinknoise/short-03.mp4", poster: "assets/images/pinknoise/poster-03.jpg", w: 1280, h: 720, alt: "pinknoise, short 03" },
        { src: "assets/images/pinknoise/still-03.jpg", w: 1744, h: 982, alt: "pinknoise, video still: layered red and pink light over the sea" },
        { video: "assets/videos/pinknoise/short-04.mp4", poster: "assets/images/pinknoise/poster-04.jpg", w: 1280, h: 720, alt: "pinknoise, short 04" },
        { src: "assets/images/pinknoise/still-04.jpg", w: 2400, h: 1344, alt: "pinknoise, video still: a face in blue light" },
        { video: "assets/videos/pinknoise/short-05.mp4", poster: "assets/images/pinknoise/poster-05.jpg", w: 1280, h: 720, alt: "pinknoise, short 05" },
        { video: "assets/videos/pinknoise/short-10.mp4", poster: "assets/images/pinknoise/poster-10.jpg", w: 1280, h: 720, alt: "pinknoise: a figure in pink on the rocks of the Breton coast" },
        { video: "assets/videos/pinknoise/short-06.mp4", poster: "assets/images/pinknoise/poster-06.jpg", w: 1280, h: 720, alt: "pinknoise, short 06" },
        { video: "assets/videos/pinknoise/short-07.mp4", poster: "assets/images/pinknoise/poster-07.jpg", w: 1280, h: 720, alt: "pinknoise, short 07" },
        { video: "assets/videos/pinknoise/short-08.mp4", poster: "assets/images/pinknoise/poster-08.jpg", w: 1280, h: 720, alt: "pinknoise, short 08" },
        { video: "assets/videos/pinknoise/short-09.mp4", poster: "assets/images/pinknoise/poster-09.jpg", w: 1280, h: 720, alt: "pinknoise, short 09" }
      ],
      film: { src: "assets/videos/pinknoise/film.mp4", poster: "assets/images/pinknoise/film-poster.jpg", w: 1920, h: 1080 },
      shorts: [
        { src: "assets/videos/pinknoise/short-01.mp4", poster: "assets/images/pinknoise/poster-01.jpg", title: "short01" },
        { src: "assets/videos/pinknoise/short-02.mp4", poster: "assets/images/pinknoise/poster-02.jpg", title: "short02" },
        { src: "assets/videos/pinknoise/short-03.mp4", poster: "assets/images/pinknoise/poster-03.jpg", title: "short03" },
        { src: "assets/videos/pinknoise/short-04.mp4", poster: "assets/images/pinknoise/poster-04.jpg", title: "short04" },
        { src: "assets/videos/pinknoise/short-05.mp4", poster: "assets/images/pinknoise/poster-05.jpg", title: "short05" },
        { src: "assets/videos/pinknoise/short-06.mp4", poster: "assets/images/pinknoise/poster-06.jpg", title: "short06" },
        { src: "assets/videos/pinknoise/short-07.mp4", poster: "assets/images/pinknoise/poster-07.jpg", title: "short07" },
        { src: "assets/videos/pinknoise/short-08.mp4", poster: "assets/images/pinknoise/poster-08.jpg", title: "short08" },
        { src: "assets/videos/pinknoise/short-09.mp4", poster: "assets/images/pinknoise/poster-09.jpg", title: "short09" },
        { src: "assets/videos/pinknoise/short-10.mp4", poster: "assets/images/pinknoise/poster-10.jpg", title: "short10" }
      ],
      // Galerie auf der Projektseite (Bilder und Videos möglich; short-10 ersetzt still-05)
      stills: [
        { src: "assets/images/pinknoise/still-01.jpg", w: 1230, h: 688, alt: "pinknoise, video still: a face dissolving in red and pink" },
        { src: "assets/images/pinknoise/still-02.jpg", w: 2400, h: 1358, alt: "pinknoise, video still: a bare foot on pink and turquoise sand" },
        { src: "assets/images/pinknoise/still-03.jpg", w: 1744, h: 982, alt: "pinknoise, video still: layered red and pink light over the sea" },
        { src: "assets/images/pinknoise/still-04.jpg", w: 2400, h: 1344, alt: "pinknoise, video still: a face in blue light" },
        { video: "assets/videos/pinknoise/short-10.mp4", poster: "assets/images/pinknoise/poster-10.jpg", w: 1280, h: 720, alt: "pinknoise: a figure in pink on the rocks of the Breton coast" }
      ]
    },

    {
      id: "algae", title: "algae", year: "", medium: "Video", place: "",   // ◄ Jahr und Ort ergänzen
      text: "",   // ◄ HIER KURZBESCHREIBUNG (Englisch)
      tags: [{ t: "VIDEO", c: "pink" }],
      // Reihe auf Startseite + Index: Loops aus dem Film und Stills im Wechsel
      preview: [
        { video: "assets/videos/algae/short-01.mp4", poster: "assets/images/algae/poster-01.jpg", w: 1280, h: 720, alt: "algae, short 01" },
        { src: "assets/images/algae/still-01.jpg", w: 1286, h: 724, alt: "algae, video still 01: glowing green algae fibres" },
        { video: "assets/videos/algae/short-02.mp4", poster: "assets/images/algae/poster-02.jpg", w: 1280, h: 720, alt: "algae, short 02" },
        { src: "assets/images/algae/still-02.jpg", w: 1286, h: 724, alt: "algae, video still 02: glowing green algae fibres" },
        { video: "assets/videos/algae/short-03.mp4", poster: "assets/images/algae/poster-03.jpg", w: 1280, h: 720, alt: "algae, short 03" },
        { src: "assets/images/algae/still-03.jpg", w: 1286, h: 724, alt: "algae, video still 03: glowing green algae fibres" },
        { video: "assets/videos/algae/short-04.mp4", poster: "assets/images/algae/poster-04.jpg", w: 1280, h: 720, alt: "algae, short 04" },
        { src: "assets/images/algae/still-04.jpg", w: 1286, h: 724, alt: "algae, video still 04: glowing green algae fibres" },
        { video: "assets/videos/algae/short-05.mp4", poster: "assets/images/algae/poster-05.jpg", w: 1280, h: 720, alt: "algae, short 05" },
        { src: "assets/images/algae/still-05.jpg", w: 1286, h: 724, alt: "algae, video still 05: glowing green algae fibres" },
        { video: "assets/videos/algae/short-06.mp4", poster: "assets/images/algae/poster-06.jpg", w: 1280, h: 720, alt: "algae, short 06" },
        { src: "assets/images/algae/still-06.jpg", w: 1286, h: 724, alt: "algae, video still 06: glowing green algae fibres" }
      ],
      // Ganzer Film (15:37 Min.): WebM für moderne Browser, MP4 als Ersatz für ältere Apple-Geräte
      film: { webm: "assets/videos/algae/film.webm", src: "assets/videos/algae/film.mp4", poster: "assets/images/algae/film-poster.jpg", w: 1280, h: 720 },
      shorts: [
        { src: "assets/videos/algae/short-01.mp4", poster: "assets/images/algae/poster-01.jpg", title: "short01" },
        { src: "assets/videos/algae/short-02.mp4", poster: "assets/images/algae/poster-02.jpg", title: "short02" },
        { src: "assets/videos/algae/short-03.mp4", poster: "assets/images/algae/poster-03.jpg", title: "short03" },
        { src: "assets/videos/algae/short-04.mp4", poster: "assets/images/algae/poster-04.jpg", title: "short04" },
        { src: "assets/videos/algae/short-05.mp4", poster: "assets/images/algae/poster-05.jpg", title: "short05" },
        { src: "assets/videos/algae/short-06.mp4", poster: "assets/images/algae/poster-06.jpg", title: "short06" }
      ],
      stills: [
        { src: "assets/images/algae/still-01.jpg", w: 1286, h: 724, alt: "algae, video still 01: glowing green algae fibres" },
        { src: "assets/images/algae/still-02.jpg", w: 1286, h: 724, alt: "algae, video still 02: glowing green algae fibres" },
        { src: "assets/images/algae/still-03.jpg", w: 1286, h: 724, alt: "algae, video still 03: glowing green algae fibres" },
        { src: "assets/images/algae/still-04.jpg", w: 1286, h: 724, alt: "algae, video still 04: glowing green algae fibres" },
        { src: "assets/images/algae/still-05.jpg", w: 1286, h: 724, alt: "algae, video still 05: glowing green algae fibres" },
        { src: "assets/images/algae/still-06.jpg", w: 1286, h: 724, alt: "algae, video still 06: glowing green algae fibres" }
      ]
    },

    /* ---- Ab hier: PLATZHALTER-Projekte (durch eigene Arbeiten ersetzen) ---- */
    {
      id: "projekt-02", title: "Working title 02", year: "20XX", medium: "Photography", place: "",
      text: "",
      tags: [{ t: "PHOTO", c: "green" }],
      preview: [
        { src: "assets/images/projekt-02/cover.jpg",   w: 1200, h: 1500, alt: "Placeholder image 1" },
        { src: "assets/images/projekt-02/foto-02.jpg", w: 1600, h: 1066, alt: "Placeholder image 2" },
        { src: "assets/images/projekt-02/foto-03.jpg", w: 1000, h: 1000, alt: "Placeholder image 3" },
        { src: "assets/images/projekt-02/foto-04.jpg", w: 1000, h: 1400, alt: "Placeholder image 4" },
        { src: "assets/images/projekt-02/foto-05.jpg", w: 1700, h: 900,  alt: "Placeholder image 5" },
        { src: "assets/images/projekt-02/foto-06.jpg", w: 1000, h: 1250, alt: "Placeholder image 6" }
      ],
      stills: "preview"   // "preview" = dieselben Bilder wie in der Reihe oben
    },
    {
      id: "projekt-03", title: "Working title 03", year: "20XX", medium: "Painting", place: "",
      text: "",
      tags: [{ t: "PAINTING", c: "orange" }],
      preview: [
        { src: "assets/images/projekt-03/cover.jpg",      w: 1100, h: 1400, alt: "Placeholder image 1" },
        { src: "assets/images/projekt-03/malerei-01.jpg", w: 1400, h: 1800, alt: "Placeholder image 2" },
        { src: "assets/images/projekt-03/malerei-02.jpg", w: 1800, h: 1300, alt: "Placeholder image 3" },
        { src: "assets/images/projekt-03/malerei-03.jpg", w: 1500, h: 1500, alt: "Placeholder image 4" },
        { src: "assets/images/projekt-03/detail-01.jpg",  w: 800,  h: 800,  alt: "Placeholder image 5" },
        { src: "assets/images/projekt-03/detail-02.jpg",  w: 700,  h: 700,  alt: "Placeholder image 6" }
      ],
      stills: "preview"
    },
    {
      id: "projekt-04", title: "Working title 04", year: "20XX", medium: "Sculpture / Installation", place: "",
      text: "",
      tags: [{ t: "SCULPTURE", c: "pink" }, { t: "INSTALLATION", c: "yellow" }],
      preview: [
        { src: "assets/images/projekt-04/cover.jpg",   w: 1000, h: 1250, alt: "Placeholder image 1" },
        { src: "assets/images/projekt-04/raum-01.jpg", w: 1400, h: 1000, alt: "Placeholder image 2" },
        { src: "assets/images/projekt-04/raum-02.jpg", w: 900,  h: 1200, alt: "Placeholder image 3" },
        { src: "assets/images/projekt-04/raum-03.jpg", w: 1200, h: 1200, alt: "Placeholder image 4" },
        { src: "assets/images/projekt-04/raum-04.jpg", w: 1600, h: 900,  alt: "Placeholder image 5" },
        { src: "assets/images/projekt-04/raum-05.jpg", w: 800,  h: 1000, alt: "Placeholder image 6" }
      ],
      stills: "preview"
    },
    {
      id: "projekt-05", title: "Working title 05", year: "20XX", medium: "Experimental", place: "",
      text: "",
      tags: [{ t: "EXPERIMENT", c: "blue" }],
      preview: [
        { src: "assets/images/projekt-05/cover.jpg",  w: 1200, h: 900,  alt: "Placeholder image 1" },
        { src: "assets/images/projekt-05/exp-01.jpg", w: 1000, h: 1300, alt: "Placeholder image 2" },
        { src: "assets/images/projekt-05/exp-02.jpg", w: 1100, h: 800,  alt: "Placeholder image 3" }
      ],
      shorts: [
        { src: "assets/videos/loop-a.mp4", title: "loop01" },
        { src: "assets/videos/loop-b.mp4", title: "loop02" }
      ],
      stills: "preview"
    }
  ]
};
