/* ==========================================================================
   script.js — gemeinsames Verhalten aller Seiten (Vanilla JS, kein Build)
   --------------------------------------------------------------------------
   Wird auf JEDER Seite nach data.js eingebunden. Aufbau:

     1  Farbsystem (Hintergrundfarbe, Speicherung, Kontrast)  ← läuft sofort
     2  Header (Navigation, Farbrad), Footer, Kontaktdaten
     3  Video-Player (Film auf Projektseiten)
     4  Startseite: Opener & Scroll-Hinweis
     5  Endlos-Reihen (Startseite, Index, Stills) & Hinweis „View project“
     6  Startseite & Index (aus data.js)
     7  Projektseite (aus data.js): Kopf, Film, Fenster, Stills, Vor/Zurück
     8  Fenster (Shorts): verschieben, Größe ändern, minimieren, schließen …
     9  Vollbild-Ansicht für Stills
   ========================================================================== */
(function () {
  "use strict";

  var DATA = window.PORTFOLIO;
  if (!DATA) { console.error("data.js was not loaded."); return; }

  var html = document.documentElement;
  // Schrift-Probe: ?font=doto (ganze Seite in Doto) / ?font=default
  try {
    // Standard steht in data.js (site.font); ?font=default bzw. ?font=doto überschreibt es im eigenen Browser
    var fq = /[?&]font=(doto|default)/.exec(location.search);
    if (fq) localStorage.setItem("pw-font", fq[1]);
    var font = localStorage.getItem("pw-font") || (window.PORTFOLIO && window.PORTFOLIO.site.font) || "default";
    if (font === "doto") html.classList.add("font-doto");
  } catch (e) {}
  // Pfad zurück zum Hauptordner: "" auf der Startseite, "../" in Unterordnern.
  var ROOT = html.dataset.root || "";
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var HOVER_NONE = window.matchMedia("(hover: none)").matches;
  var SMALL = window.matchMedia("(max-width: 760px)");

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }
  function projectUrl(p) { return ROOT + "projects/" + p.id + ".html"; }

  // Feine Pfeile (überall gleich): Richtung per Drehung
  // Feiner, hoher Winkel ohne Kreis (Reihen und Vollbild)
  function chevronSvg(dir) {
    return '<svg class="chevron" viewBox="0 0 16 44" aria-hidden="true"' + (dir < 0 ? ' style="transform:scaleX(-1)"' : '') + '>' +
      '<path d="M2 2l12 20-12 20" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function arrowSvg(deg) {
    return '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(' + (deg || 0) + 'deg)">' +
      '<path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }


  /* ========================================================================
     1  FARBSYSTEM
     Läuft sofort (noch vor dem ersten Rendern), damit beim Seitenwechsel
     nichts in der falschen Farbe aufblitzt.
     ======================================================================== */
  var STORE_KEY = "portfolio-bg";
  var NAME_PREFIX = "pfbg=";                 // Reserve: window.name überlebt Seitenwechsel auch auf file://
  var HEX_RE = /^#[0-9a-f]{6}$/i;
  var current = null;
  var recolorTimer = 0;

  function readStored() {
    try {
      if (window.name && window.name.indexOf(NAME_PREFIX) === 0) {
        var n = window.name.slice(NAME_PREFIX.length);
        if (HEX_RE.test(n)) return n.toLowerCase();
      }
    } catch (e) {}
    try {
      var v = sessionStorage.getItem(STORE_KEY);   // nur für diesen Besuch – neuer Besuch startet mit der Grundfarbe
      if (v && HEX_RE.test(v)) return v.toLowerCase();
    } catch (e) {}
    return null;
  }

  function store(hex) {
    try { sessionStorage.setItem(STORE_KEY, hex); } catch (e) {}
    try { if (!window.name || window.name.indexOf(NAME_PREFIX) === 0) window.name = NAME_PREFIX + hex; } catch (e) {}
  }

  function hexToRgb(h) {
    var n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function luminance(rgb) {
    var f = function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
  }
  // Schwarz oder Weiß – je nachdem, was auf der Farbe mehr Kontrast hat (WCAG)
  function inkFor(hex) {
    var L = luminance(hexToRgb(hex));
    return 1.05 / (L + 0.05) > (L + 0.05) / 0.05 ? "#ffffff" : "#000000";
  }
  function presetHex(id) {
    for (var i = 0; i < DATA.colors.length; i++) if (DATA.colors[i].id === id) return DATA.colors[i].hex;
    return DATA.colors[0].hex;
  }

  function applyColor(hex, animate) {
    hex = hex.toLowerCase();
    if (animate && !REDUCED) {
      html.classList.add("is-recoloring");
      clearTimeout(recolorTimer);
      recolorTimer = setTimeout(function () { html.classList.remove("is-recoloring"); }, 750);
    }
    var ink = inkFor(hex);
    html.style.setProperty("--bg", hex);
    html.style.setProperty("--ink", ink);
    html.style.colorScheme = ink === "#ffffff" ? "dark" : "light";
    html.classList.toggle("is-dark", ink === "#ffffff");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", hex);
    current = hex;
    updateColorControls();
  }
  function setColor(hex) { applyColor(hex, true); store(hex.toLowerCase()); }

  applyColor(readStored() || presetHex(DATA.defaultColor), false);


  /* ========================================================================
     2  HEADER, FOOTER, KONTAKTDATEN
     ======================================================================== */
  function buildHeader() {
    var el = document.querySelector('[data-component="header"]');
    if (!el) return;
    var page = document.body.dataset.page || "";

    var nav = DATA.navigation.map(function (n) {
      var cur = n.id === page || (n.id === "index" && page === "project");
      return '<li><a href="' + ROOT + n.href + '"' + (cur ? ' aria-current="page"' : "") + '>' + esc(n.label) + '</a></li>';
    }).join("");

    // Farbrad: die Palettenfarben als Kreissegmente
    var n = DATA.colors.length;
    var wheel = DATA.colors.map(function (c, i) {
      return c.hex + " " + (i / n * 360).toFixed(1) + "deg " + ((i + 1) / n * 360).toFixed(1) + "deg";
    }).join(", ");

    var swatches = DATA.colors.map(function (c) {
      return '<button type="button" class="swatch" data-color="' + c.hex + '" style="--c:' + c.hex + '"' +
        ' aria-pressed="false" aria-label="Background: ' + esc(c.name) + '" title="' + esc(c.name) + '"></button>';
    }).join("");

    el.className = "site-header" + (page === "home" ? " is-over-video" : "");
    el.innerHTML =
      '<a class="skip-link" href="#main">Skip to content</a>' +
      '<a class="brand" href="' + ROOT + 'index.html" title="Home">' + esc(DATA.site.name) + '</a>' +
      '<nav class="nav" aria-label="Main"><ul>' + nav + '</ul></nav>' +
      '<div class="colors">' +
        '<button type="button" class="colors__toggle" aria-expanded="false" aria-controls="color-panel"' +
        ' aria-label="Change background colour" title="Background colour" style="--wheel: conic-gradient(' + wheel + ')"></button>' +
        '<div class="colors__panel" id="color-panel" role="group" aria-label="Background colour" hidden>' + swatches +
          '<label class="swatch swatch--custom" title="Pick any colour">' +
            '<input type="color" class="visually-hidden" id="custom-color" aria-label="Pick any background colour">' +
          '</label>' +
        '</div>' +
      '</div>';
  }

  function buildFooter() {
    var el = document.querySelector('[data-component="footer"]');
    if (!el) return;
    var page = document.body.dataset.pageId || "";
    var links = DATA.legal.map(function (l) {
      return '<li><a href="' + ROOT + l.href + '"' + (l.id === page ? ' aria-current="page"' : "") + '>' + esc(l.label) + '</a></li>';
    }).join("");
    el.className = "site-footer";
    el.innerHTML =
      (DATA.site.link
        ? '<a class="site-footer__name" href="' + esc(DATA.site.link) + '" target="_blank" rel="noopener">© ' + new Date().getFullYear() + ' ' + esc(DATA.site.name) + '</a>'
        : '<span>© ' + new Date().getFullYear() + ' ' + esc(DATA.site.name) + '</span>') +
      '<nav aria-label="Legal"><ul>' + links + '</ul></nav>';
  }

  // Kontaktseite: E-Mail und Profile kommen aus data.js
  function fillContact() {
    document.querySelectorAll("[data-email]").forEach(function (a) {
      a.href = "mailto:" + DATA.site.email; a.textContent = DATA.site.email;
    });
    var ul = document.querySelector("[data-social]");
    if (ul) ul.innerHTML = DATA.social.map(function (s) {
      return '<li><a href="' + esc(s.href) + '" target="_blank" rel="noopener"><span>' + esc(s.label) + '</span>' +
        '<span class="contact__handle">' + esc(s.handle || "") + arrowSvg(-45) + '</span></a></li>';
    }).join("");
  }

  function updateColorControls() {
    document.querySelectorAll(".swatch[data-color]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.color.toLowerCase() === current ? "true" : "false");
    });
    var input = document.getElementById("custom-color");
    if (input) input.value = current;
  }

  function initColors() {
    var box = document.querySelector(".colors");
    if (!box) return;
    var toggle = box.querySelector(".colors__toggle");
    var panel = box.querySelector(".colors__panel");
    function open(v) {
      panel.hidden = !v;
      toggle.setAttribute("aria-expanded", v ? "true" : "false");
      box.classList.toggle("is-open", v);
    }
    toggle.addEventListener("click", function () { open(panel.hidden); });
    panel.addEventListener("click", function (e) {
      var sw = e.target.closest(".swatch[data-color]");
      if (sw) setColor(sw.dataset.color);
    });
    var input = document.getElementById("custom-color");
    input.addEventListener("input", function (e) { setColor(e.target.value); });
    document.addEventListener("pointerdown", function (e) { if (!box.contains(e.target)) open(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) { open(false); toggle.focus(); }
    });
    updateColorControls();
  }


  /* ========================================================================
     3  VIDEO-PLAYER
     Jedes Element mit [data-player] enthält ein <video>. Die Bedienelemente
     (Play/Pause, Ton, Timeline) werden hier automatisch eingesetzt.
       data-player="film"    Projektseite: startet erst auf Klick, mit Ton
     (Das Showreel der Startseite läuft ohne Bedienelemente, siehe 4.)
     ======================================================================== */
  var ICON_PLAY_PAUSE =
    '<svg viewBox="0 0 14 14" aria-hidden="true"><path class="i-a" d="M3 1.5v11l9-5.5z"/>' +
    '<path class="i-b" d="M2.5 1h3v12h-3zM8.5 1h3v12h-3z"/></svg>';
  var ICON_SOUND =
    '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 5h2.5L7 2v10L3.5 9H1z"/>' +
    '<g class="i-a" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M9.4 5.4l3.2 3.2M12.6 5.4L9.4 8.6"/></g>' +
    '<g class="i-b" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M9.2 4.8a3.2 3.2 0 0 1 0 4.4M11 3a5.7 5.7 0 0 1 0 8"/></g></svg>';

  function fmtTime(s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }

  function createPlayer(root) {
    var video = root.querySelector("video");
    if (!video) return;
    var isFilm = root.dataset.player === "film";

    var ui = document.createElement("div");
    ui.className = "player__ui";
    ui.innerHTML =
      '<div class="player__row"><div class="player__buttons">' +
        '<button type="button" class="player__btn" data-action="toggle">' + ICON_PLAY_PAUSE + '</button>' +
        '<button type="button" class="player__btn" data-action="mute">' + ICON_SOUND + '</button>' +
      '</div></div>' +
      '<div class="player__timeline" role="slider" tabindex="0" aria-label="Video position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
        '<div class="player__track"><div class="player__fill"></div></div><div class="player__thumb"></div>' +
      '</div>';
    root.appendChild(ui);

    // Film: großer Startknopf in der Mitte, bis das Video einmal gestartet wurde
    var big = null;
    if (isFilm) {
      big = document.createElement("button");
      big.type = "button"; big.className = "player__big"; big.setAttribute("aria-label", "Play film");
      big.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3.5 1.5v11l9-5.5z"/></svg>';
      root.appendChild(big);
    }

    var btnToggle = ui.querySelector('[data-action="toggle"]');
    var btnMute = ui.querySelector('[data-action="mute"]');
    var tl = ui.querySelector(".player__timeline");

    video.muted = true;                 // Ton nur auf ausdrücklichen Klick
    video.loop = !isFilm;
    video.playsInline = true;

    var userPaused = false, dragging = false, resumeAfterDrag = false;
    var visible = true, wantPlay = video.autoplay;
    var raf = 0, idleTimer = 0;

    function duration() { return isFinite(video.duration) && video.duration > 0 ? video.duration : 0; }
    function render() {
      var d = duration();
      if (!dragging) tl.style.setProperty("--p", d ? video.currentTime / d : 0);
      tl.setAttribute("aria-valuenow", d ? Math.round(video.currentTime / d * 100) : 0);
      tl.setAttribute("aria-valuetext", fmtTime(video.currentTime) + " of " + fmtTime(d));
    }
    function frame() { render(); raf = requestAnimationFrame(frame); }
    function sync() {
      root.classList.toggle("is-playing", !video.paused);
      root.classList.toggle("is-paused", video.paused);
      root.classList.toggle("is-unmuted", !video.muted);
      var l1 = video.paused ? "Play video" : "Pause video";
      btnToggle.setAttribute("aria-label", l1); btnToggle.title = l1;
      var l2 = video.muted ? "Sound on" : "Sound off";
      btnMute.setAttribute("aria-label", l2); btnMute.title = l2;
    }
    function tryPlay() {
      var p = video.play();
      if (p && p.catch) p.catch(sync);  // Autoplay blockiert → sichtbar als „pausiert“
    }
    function play() {
      userPaused = false; wantPlay = true;
      if (isFilm && !root.classList.contains("is-started")) {
        root.classList.add("is-started");
        video.muted = false;            // Klick = Erlaubnis für Ton
        if (video.volume === 0) video.volume = 0.8;
      }
      tryPlay();
    }
    function pause() { userPaused = true; wantPlay = false; video.pause(); }

    video.addEventListener("play", function () { sync(); if (!raf) frame(); });
    video.addEventListener("pause", function () { sync(); cancelAnimationFrame(raf); raf = 0; render(); });
    video.addEventListener("volumechange", sync);
    video.addEventListener("loadedmetadata", render);
    video.addEventListener("seeked", render);
    video.addEventListener("ended", function () { wantPlay = false; });

    ui.addEventListener("click", function (e) {
      var b = e.target.closest("[data-action]");
      if (!b) return;
      if (b.dataset.action === "toggle") { if (video.paused) play(); else pause(); }
      else {
        video.muted = !video.muted;
        if (!video.muted && video.volume === 0) video.volume = 0.8;
      }
    });
    if (big) big.addEventListener("click", play);
    root._toggle = function () { if (video.paused) play(); else pause(); };   // für die Leertaste
    if (isFilm) video.addEventListener("click", function () { if (video.paused) play(); else pause(); });

    /* --- Timeline: Klick, Ziehen, Tastatur --- */
    function seekFromPointer(e) {
      var r = tl.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      var d = duration();
      if (d) video.currentTime = p * d;
      tl.style.setProperty("--p", p);
    }
    tl.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      dragging = true;
      root.classList.add("is-dragging");
      resumeAfterDrag = !video.paused;
      if (resumeAfterDrag) video.pause();
      tl.setPointerCapture(e.pointerId);
      seekFromPointer(e);
    });
    tl.addEventListener("pointermove", function (e) { if (dragging) seekFromPointer(e); });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      root.classList.remove("is-dragging");
      if (resumeAfterDrag && !userPaused) tryPlay();
      render();
    }
    tl.addEventListener("pointerup", endDrag);
    tl.addEventListener("pointercancel", endDrag);
    tl.addEventListener("keydown", function (e) {
      var d = duration(); if (!d) return;
      var t = video.currentTime;
      if (e.key === "ArrowRight") t += 2;
      else if (e.key === "ArrowLeft") t -= 2;
      else if (e.key === "Home") t = 0;
      else if (e.key === "End") t = d - 0.1;
      else return;
      e.preventDefault();
      video.currentTime = Math.min(d, Math.max(0, t));
      render();
    });

    /* --- Bedienelemente nur bei Mausbewegung zeigen --- */
    function wake() {
      root.classList.add("is-active");
      clearTimeout(idleTimer);
      idleTimer = setTimeout(function hide() {
        if (ui.matches(":hover") || dragging) { idleTimer = setTimeout(hide, 1200); return; }
        root.classList.remove("is-active");
      }, 2600);
    }
    root.addEventListener("pointermove", function (e) { if (e.pointerType !== "touch") wake(); });
    root.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "touch") return;
      clearTimeout(idleTimer); idleTimer = setTimeout(function () { root.classList.remove("is-active"); }, 400);
    });

    /* --- Pausieren, wenn nicht sichtbar; danach nur weiter, wenn es vorher lief --- */
    var api = {
      setVisible: function (v) {
        if (v === visible) return;
        visible = v;
        if (!v) video.pause();
        else if (wantPlay && !userPaused) tryPlay();
      }
    };
    root._player = api;
    if (root.dataset.player !== "opener" && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { api.setVisible(en.isIntersecting); });
      }, { threshold: 0.12 }).observe(root);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) video.pause();
      else if (visible && wantPlay && !userPaused) tryPlay();
    });

    sync(); render();
    if (video.autoplay) tryPlay();
  }

  // Kleine Endlos-Videos ohne Bedienelemente: laden und laufen nur, wenn sichtbar
  var autoIO = null;
  function observeAutoplay(scope) {
    var vids = (scope || document).querySelectorAll("video[data-autopause]");
    if (!vids.length) return;
    if (!("IntersectionObserver" in window)) {
      vids.forEach(function (v) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      return;
    }
    if (!autoIO) autoIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && !v.closest(".is-closed") && !v.dataset.held) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.1 });
    vids.forEach(function (v) {
      if (v.dataset.observed) return;
      v.dataset.observed = "1"; v.muted = true;
      // erster Start an einer bestimmten Stelle (z. B. passend zum Standbild)
      if (v.dataset.start) v.addEventListener("loadedmetadata", function () { v.currentTime = +v.dataset.start; }, { once: true });
      autoIO.observe(v);
    });
  }


  /* ========================================================================
     4  STARTSEITE: OPENER & SCROLL-HINWEIS
     ======================================================================== */
  function initOpener() {
    var opener = document.querySelector(".opener");
    if (!opener) return;
    var header = document.querySelector(".site-header");
    var video = opener.querySelector("video");
    if (video) { video.muted = true; video.loop = true; video.playsInline = true; }
    function playOpener() { if (video) { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); } }
    document.addEventListener("visibilitychange", function () {
      if (!video) return;
      if (document.hidden) video.pause(); else if (!covered) playOpener();
    });

    var cue = opener.querySelector(".scroll-cue");
    if (cue) {
      cue.innerHTML = arrowSvg(90);
      cue.addEventListener("click", function (e) {
        var target = document.getElementById("works");
        if (!target) return;
        e.preventDefault();
        window.scrollTo({ top: target.offsetTop, behavior: REDUCED ? "auto" : "smooth" });
      });
    }

    var ticking = false, covered = false;
    function onScroll() {
      ticking = false;
      var y = window.scrollY, vh = window.innerHeight;
      if (header) {
        var over = y < vh - header.offsetHeight - 4;
        header.classList.toggle("is-over-video", over);
        // Farbrad gibt es erst bei den Projekten: offenes Feld über dem Video schließen
        if (over) {
          var panel = header.querySelector(".colors__panel");
          if (panel && !panel.hidden) header.querySelector(".colors__toggle").click();
        }
      }
      if (cue) cue.classList.toggle("is-hidden", y > 40);
      var nowCovered = y >= vh - 2;
      if (nowCovered !== covered) {
        covered = nowCovered;
        opener.style.visibility = covered ? "hidden" : "";
        if (video) { if (covered) video.pause(); else playOpener(); }
      }
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();
  }


  /* ========================================================================
     5  ENDLOS-REIHEN
     Eine Reihe wird mehrfach hintereinander gesetzt. Kommt man in die Nähe
     eines Endes, springt die Position unbemerkt um eine ganze Runde zurück –
     so kann man unendlich weit seitlich scrollen.
     Bedienung: Wischen / Trackpad / Ziehen mit der Maus / Pfeile / Tastatur.
     ======================================================================== */
  function makeLoopStrip(strip, opts) {
    opts = opts || {};
    var originals = Array.prototype.slice.call(strip.children);
    if (!originals.length) return null;
    var setW = 0, copies = 1;

    function cloneSet() {
      originals.forEach(function (el) {
        var c = el.cloneNode(true);
        c.setAttribute("aria-hidden", "true");
        c.setAttribute("tabindex", "-1");
        c.querySelectorAll("a, button").forEach(function (x) { x.setAttribute("tabindex", "-1"); });
        c.classList.add("is-clone");
        strip.appendChild(c);
      });
      copies++;
    }
    function measure() {
      // Breite einer Runde = Abstand vom ersten Original zu seiner ersten Kopie
      var firstClone = strip.children[originals.length];
      setW = firstClone ? firstClone.offsetLeft - originals[0].offsetLeft : 0;
    }
    function ensureCopies() {
      if (copies < 2) cloneSet();
      measure();
      if (setW <= 0) return;
      var need = Math.max(5, Math.ceil(strip.clientWidth / setW) * 2 + 3);
      while (copies < need) cloneSet();
      measure();
    }
    function middle() { return setW * Math.floor(copies / 2); }
    // Position in die mittlere Runde zurücklegen; liefert die Verschiebung
    function wrap(force) {
      if (setW <= 0) return 0;
      var x = strip.scrollLeft, lo = setW, hi = setW * (copies - 1) - strip.clientWidth;
      if (!force && x >= lo && x <= hi) return 0;
      var nx = middle() + (((x - middle()) % setW) + setW) % setW;
      var d = nx - x;
      if (Math.abs(d) > 1) { strip.scrollLeft = nx; return d; }
      return 0;
    }

    ensureCopies();
    strip.scrollLeft = middle();
    strip.classList.add("is-loop");

    var idle = 0, api = { onShift: null };
    function shifted(d) { if (d && api.onShift) api.onShift(d); }
    strip.addEventListener("scroll", function () {
      shifted(wrap(false));
      clearTimeout(idle);
      idle = setTimeout(function () { shifted(wrap(true)); }, 180);
    }, { passive: true });
    window.addEventListener("resize", function () {
      var rel = setW ? (strip.scrollLeft - middle()) / setW : 0;
      ensureCopies();
      strip.scrollLeft = middle() + rel * setW;
    });
    // Bilder ohne feste Maße können die Breite nachträglich ändern
    strip.querySelectorAll("img").forEach(function (im) {
      if (!im.complete) im.addEventListener("load", function () { measure(); }, { once: true });
    });
    if (opts.onClones) opts.onClones(strip);
    return api;
  }

  // Gemeinsame Bedienung für Reihen: Pfeile, Tastatur, Ziehen mit der Maus
  function initStrip(wrapEl) {
    var strip = wrapEl.querySelector("[data-strip]");
    if (!strip) return;
    var loop = makeLoopStrip(strip, { onClones: function (s) { observeAutoplay(s); } });
    var prev = wrapEl.querySelector(".strip-arrow--prev"), next = wrapEl.querySelector(".strip-arrow--next");
    function step(dir, f) { strip.scrollBy({ left: dir * strip.clientWidth * (f || 0.8), behavior: REDUCED ? "auto" : "smooth" }); }
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
    strip.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { step(1, 0.5); e.preventDefault(); }
      if (e.key === "ArrowLeft") { step(-1, 0.5); e.preventDefault(); }
    });

    /* Mit der Maus ziehen (Touch scrollt nativ). Nach einem Zug kein versehentlicher Klick. */
    var down = false, moved = false, sx = 0, sl = 0;
    if (loop) loop.onShift = function (d) { sl += d; };
    strip.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 5) { moved = true; strip.classList.add("is-dragging"); }
      if (moved) strip.scrollLeft = sl - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false; strip.classList.remove("is-dragging");
    });
    strip.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    strip.addEventListener("dragstart", function (e) { e.preventDefault(); });
  }

  function arrowsHtml() {
    return '<button type="button" class="strip-arrow strip-arrow--prev" aria-label="Scroll left">' + chevronSvg(-1) + '</button>' +
      '<button type="button" class="strip-arrow strip-arrow--next" aria-label="Scroll right">' + chevronSvg(1) + '</button>';
  }

  // Ein Bild oder Video einer Reihe
  function mediaHtml(m) {
    if (m.video) {
      return '<video muted loop playsinline preload="none" data-autopause' + (m.start ? ' data-start="' + (+m.start) + '"' : '') + (m.poster ? ' poster="' + ROOT + esc(m.poster) + '"' : "") +
        ' aria-label="' + esc(m.alt) + '"><source src="' + ROOT + esc(m.video) + '" type="video/mp4"></video>';
    }
    return '<img src="' + ROOT + esc(m.src) + '" alt="' + esc(m.alt) + '" width="' + m.w + '" height="' + m.h + '" loading="lazy" decoding="async" draggable="false">';
  }
  function ratio(m) { return (m.w && m.h ? m.w / m.h : 1).toFixed(4); }

  // Kleines Etikett „View project“, das dem Mauszeiger über klickbaren Reihen folgt
  function initCursorLabel() {
    if (HOVER_NONE) return;
    var targets = document.querySelectorAll("[data-cursor-label]");
    if (!targets.length) return;
    var tip = document.createElement("div");
    tip.className = "cursor-label"; tip.setAttribute("aria-hidden", "true");
    document.body.appendChild(tip);
    targets.forEach(function (t) {
      t.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        var dragging = t.querySelector(".is-dragging") || t.classList.contains("is-dragging");
        tip.textContent = t.dataset.cursorLabel;
        tip.style.transform = "translate(" + (e.clientX + 14) + "px," + (e.clientY + 16) + "px)";
        tip.classList.toggle("is-on", !dragging && !e.target.closest(".strip-arrow"));
      });
      t.addEventListener("pointerleave", function () { tip.classList.remove("is-on"); });
    });
  }


  /* ========================================================================
     6  STARTSEITE & INDEX (aus data.js)
     ======================================================================== */
  // Kategorien als schlichter Text (ohne farbige Kapseln)
  function tagsHtml(p) {
    return '<span class="cats">' + (p.tags || []).map(function (t) {
      return '<span class="cat">' + esc(t.t) + '</span>';
    }).join('<span class="cat__sep" aria-hidden="true"> · </span>') + '</span>';
  }

  function yearHtml(p) { return p.year ? ' <span class="work__year">(' + esc(p.year) + ')</span>' : ""; }

  /* Startseite: pro Projekt eine seitlich endlos scrollbare Reihe in voller Höhe */
  function initWorks() {
    var box = document.querySelector("[data-works]");
    if (!box) return;
    box.innerHTML = DATA.projects.map(function (p) {
      var href = projectUrl(p);
      return '<article class="work" aria-label="' + esc(p.title) + '">' +
        '<div class="work__head">' +
          '<a class="work__title" href="' + href + '">' + esc(p.title) + yearHtml(p) + '</a>' +
          tagsHtml(p) +
          '<a class="work__view" href="' + href + '">View project</a>' +
        '</div>' +
        '<div class="work__body" data-cursor-label="View project">' +
          '<div class="work__strip" data-strip tabindex="0" role="group" aria-label="' + esc(p.title) + ': images, scroll sideways">' +
            (p.preview || []).map(function (m) {
              return '<a class="work__img" href="' + href + '" style="--r:' + ratio(m) + '" tabindex="-1">' + mediaHtml(m) + '</a>';
            }).join("") +
          '</div>' + arrowsHtml() +
        '</div>' +
      '</article>';
    }).join("");
    box.querySelectorAll(".work__body").forEach(initStrip);
  }

  /* Index: eine Zeile pro Projekt (Titel | endlose Bildreihe | Tags) */
  function initProjectIndex() {
    var list = document.querySelector("[data-index-list]");
    if (!list) return;
    list.innerHTML = DATA.projects.map(function (p) {
      var href = projectUrl(p);
      return '<li class="index__row">' +
        '<div class="index__who"><a href="' + href + '"><span class="title">' + esc(p.title) + '</span>' + yearHtml(p) + '</a>' + tagsHtml(p) + '</div>' +
        '<div class="index__body" data-cursor-label="View project">' +
          '<div class="index__thumbs" data-strip tabindex="0" role="group" aria-label="' + esc(p.title) + ': images, scroll sideways">' +
            (p.preview || []).map(function (m) {
              return '<a class="index__img" href="' + href + '" style="--r:' + ratio(m) + '" tabindex="-1">' + mediaHtml(m) + '</a>';
            }).join("") +
          '</div>' + arrowsHtml() +
        '</div>' +
      '</li>';
    }).join("");
    list.querySelectorAll(".index__body").forEach(initStrip);
  }


  /* ========================================================================
     7  PROJEKTSEITE (aus data.js)
     Reihenfolge: Kopf → Film → Fenster (Shorts) → Stills → Vor/Zurück
     ======================================================================== */
  function findProject(id) {
    for (var i = 0; i < DATA.projects.length; i++) if (DATA.projects[i].id === id) return i;
    return -1;
  }

  // Text mit Leerzeile (\n\n) = mehrere Absätze
  function textHtml(t, cls) {
    return String(t).split(/\n\s*\n/).map(function (para) { return '<p class="' + cls + '">' + esc(para.trim()) + '</p>'; }).join("");
  }

  function initProjectPage() {
    var main = document.querySelector("[data-project-page]");
    if (!main) return;
    var i = findProject(document.body.dataset.project);
    if (i < 0) { main.innerHTML = '<p class="project__missing">Project not found. Check the id in data.js.</p>'; return; }
    var p = DATA.projects[i];
    var stills = p.stills === "preview" ? (p.preview || []).filter(function (m) { return !m.video; }) : (p.stills || []);   // Bilder und Videos
    var out = "";

    out += '<section class="project__head" aria-labelledby="project-title">' +
      '<h1 class="project__title" id="project-title">' + esc(p.title) + '</h1>' +
      '<ul class="project__meta">' + [p.year, p.medium, p.place].filter(Boolean).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>' +
      (p.text && !p.film ? '<div class="project__textbox">' + textHtml(p.text, "project__text") + '</div>' : "") +
    '</section>';

    if (p.film) {
      out += '<section class="film" aria-label="Film">' +
        '<div class="player player--film" data-player="film" style="--r:' + ratio(p.film) + '">' +
          '<video playsinline preload="metadata"' + (p.film.poster ? ' poster="' + ROOT + esc(p.film.poster) + '"' : "") +
          ' aria-label="' + esc(p.title) + ', film">' +
          (p.film.webm ? '<source src="' + ROOT + esc(p.film.webm) + '" type="video/webm">' : "") +
          '<source src="' + ROOT + esc(p.film.src) + '" type="video/mp4"></video>' +
          (p.warning ? '<p class="film__warning" role="note"><span class="film__warning-label">Flicker warning</span>' + esc(p.warning) + '</p>' : '') +
        '</div></section>';
      // Mit Film steht der Text unter dem Film
      if (p.text) out += '<section class="project__about' + (p.text2 ? ' project__about--two' : '') + '" aria-label="About the work"><div class="project__textbox">' + textHtml(p.text, "project__text") + '</div>' +
        (p.text2 ? '<p class="project__text project__text--second">' + esc(p.text2) + '</p>' : '') + '</section>';
    }

    if (p.magazine && p.magazine.length) out += magazineHtml(p);

    if (p.shorts && p.shorts.length) {
      out += '<section class="windows" aria-label="Shorts" data-windows>' +
        '<div class="windows__desk">' + p.shorts.map(windowHtml).join("") + '</div>' +
        '<div class="windows__bar"><div class="windows__dock" aria-label="Closed windows"></div>' +
          '<button type="button" class="windows__reset">Reset</button></div>' +
      '</section>';
    }

    // Galerien: stills (1) und optional stills2 (2)
    var galleries = [stills, p.stills2 || []].filter(function (g) { return g.length; });
    galleries.forEach(function (g, n) {
      out += '<section class="stills' + (n ? ' stills--more' : '') + '" aria-label="' + (n ? 'Gallery ' + (n + 1) : 'Stills') + '">' +
        '<div class="stills__body">' +
          '<div class="stills__strip" data-strip tabindex="0" role="group" aria-label="Gallery, scroll sideways">' +
            g.map(function (m, k) {
              return '<button type="button" class="stills__item" data-index="' + k + '" style="--r:' + ratio(m) + '" aria-label="Open ' + (m.video ? "video " : "image ") + (k + 1) + ' full screen">' +
                mediaHtml(m) + '</button>';
            }).join("") +
          '</div>' + arrowsHtml() +
        '</div></section>';
    });

    out += '<nav class="pager" aria-label="Project navigation"></nav>';
    main.innerHTML = out;
    document.title = p.title + " — " + DATA.site.name;

    // Vor / Zurück
    var list = DATA.projects, pager = main.querySelector(".pager");
    if (list.length > 1) {
      var prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
      pager.innerHTML =
        '<a class="pager__prev" href="' + projectUrl(prev) + '" rel="prev"><span>Previous</span><span class="pager__title">' + esc(prev.title) + '</span></a>' +
        '<a class="pager__all" href="' + ROOT + 'pages/index.html"><span>Overview</span><span class="pager__title">Index</span></a>' +
        '<a class="pager__next" href="' + projectUrl(next) + '" rel="next"><span>Next</span><span class="pager__title">' + esc(next.title) + '</span></a>';
    }

    main.querySelectorAll("[data-player]").forEach(createPlayer);
    var win = main.querySelector("[data-windows]");
    if (win) initWindows(win);
    main.querySelectorAll(".stills__body").forEach(function (st, n) { initStrip(st); initLightbox(st, galleries[n]); });
    var mag = main.querySelector("[data-magazine]");
    if (mag) initMagazine(mag, p.magazine);
    initSpaceKey(main);
  }

  /* ---- Magazin: Doppelseiten zum Umblättern -------------------------------
     Klick rechts/links, Pfeiltasten (wenn im Bild) oder Wischen blättert.
     Die rechte Hälfte klappt über die Mitte um – wie bei einem Heft.       */
  function magazineHtml(p) {
    var m = p.magazine;
    return '<section class="mag" aria-label="' + esc(p.title) + ': magazine" data-magazine tabindex="0">' +
      '<div class="mag__book" style="--r:' + ratio(m[0]) + '">' +
        '<div class="mag__half mag__half--l"></div><div class="mag__half mag__half--r"></div>' +
        '<div class="mag__leaf" hidden><div class="mag__face mag__face--front"></div><div class="mag__face mag__face--back"></div></div>' +
        '<button type="button" class="mag__hit mag__hit--prev" aria-label="Previous page">' + chevronSvg(-1) + '</button>' +
        '<button type="button" class="mag__hit mag__hit--next" aria-label="Next page">' + chevronSvg(1) + '</button>' +
      '</div>' +
      '<p class="mag__count" aria-live="polite"></p>' +
    '</section>';
  }
  function initMagazine(root, pages) {
    var book = root.querySelector(".mag__book");
    var L = root.querySelector(".mag__half--l"), R = root.querySelector(".mag__half--r");
    var leaf = root.querySelector(".mag__leaf");
    var front = root.querySelector(".mag__face--front"), back = root.querySelector(".mag__face--back");
    var count = root.querySelector(".mag__count");
    var idx = 0, busy = false, DUR = REDUCED ? 0 : 900;
    function url(k) { return 'url("' + ROOT + pages[k].src + '")'; }
    function paint(el, k) { el.style.backgroundImage = url(k); }
    var loaded = {};
    function preload(k) { k = (k + pages.length) % pages.length; if (loaded[k]) return; loaded[k] = 1; var i = new Image(); i.src = ROOT + pages[k].src; }
    function show(k) {
      idx = k; paint(L, k); paint(R, k);
      preload(k + 1); preload(k + 2); preload(k - 1);
      count.textContent = (k + 1) + " / " + pages.length;
      book.setAttribute("aria-label", pages[k].alt || "");
    }
    function turn(dir) {
      if (busy) return;
      var to = (idx + dir + pages.length) % pages.length;
      if (!DUR) { show(to); return; }
      busy = true;
      // vorwärts: rechte Seite klappt nach links; rückwärts: linke Seite klappt nach rechts
      leaf.className = "mag__leaf mag__leaf--" + (dir > 0 ? "next" : "prev");
      if (dir > 0) { paint(front, idx); paint(back, to); paint(R, to); }
      else { paint(front, idx); paint(back, to); paint(L, to); }
      leaf.hidden = false;
      void leaf.offsetWidth;
      leaf.classList.add("is-turning");
      setTimeout(function () {
        show(to); leaf.hidden = true; leaf.classList.remove("is-turning"); busy = false;
      }, DUR);
    }
    root.querySelector(".mag__hit--prev").addEventListener("click", function () { turn(-1); });
    root.querySelector(".mag__hit--next").addEventListener("click", function () { turn(1); });
    document.addEventListener("keydown", function (e) {
      if (html.classList.contains("has-lightbox") || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
      var r = root.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.6 || r.bottom < window.innerHeight * 0.4) return;   // nur wenn im Bild
      e.preventDefault(); turn(e.key === "ArrowRight" ? 1 : -1);
    });
    var sx = null;
    book.addEventListener("pointerdown", function (e) { sx = e.clientX; });
    book.addEventListener("pointerup", function (e) {
      if (sx === null) return; var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50 && e.pointerType !== "mouse") turn(dx < 0 ? 1 : -1);
    });
    show(0);
  }

  // Leertaste: Film starten/stoppen, wenn er im Bild ist – sonst alle Fenster-Videos
  function initSpaceKey(main) {
    function seen(el) {
      var r = el.getBoundingClientRect(), h = window.innerHeight;
      return Math.max(0, Math.min(r.bottom, h) - Math.max(r.top, 0)) / Math.min(r.height || 1, h);
    }
    document.addEventListener("keydown", function (e) {
      if (e.key !== " " || e.repeat || html.classList.contains("has-lightbox")) return;
      var t = e.target;
      if (t.closest && t.closest("input, textarea, select, [contenteditable]")) return;
      var film = main.querySelector('[data-player="film"]');
      var desk = main.querySelector("[data-windows]");
      var target = film && seen(film) >= 0.4 ? "film" : desk && seen(desk) > 0.15 ? "windows" : "";
      if (!target) return;
      e.preventDefault();
      if (document.activeElement && document.activeElement.tagName === "BUTTON") document.activeElement.blur();   // sonst löst der Knopf zusätzlich aus
      if (target === "film") { film._toggle(); return; }
      var vids = Array.prototype.filter.call(desk.querySelectorAll("video"), function (v) { return !v.closest(".is-closed"); });
      var anyOn = vids.some(function (v) { return !v.paused; });
      vids.forEach(function (v) {
        if (anyOn) { v.dataset.held = "1"; v.pause(); }
        else { delete v.dataset.held; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      });
    });
  }


  /* ========================================================================
     8  FENSTER (Shorts)
     Jedes Video sitzt in einem kleinen Fenster: an der Titelleiste ziehen =
     verschieben, an der Ecke unten rechts ziehen = Größe ändern.
     Knöpfe: Ton (dezent), minimieren, maximieren, schließen.
     Geschlossene Fenster landen unten als Reiter; „Reset“ ordnet alles neu.
     Auf dem Handy stehen die Fenster untereinander.
     ======================================================================== */
  // Ausgangsanordnung: x, y und Breite in % der Fläche (y ebenfalls in % der Breite)
  var WIN_LAYOUT = [
    [3, 3, 34], [41, 0, 21], [60, 7, 35], [23, 19, 27], [53, 25, 17],
    [71, 34, 25], [6, 39, 30], [39, 44, 23], [64, 55, 20], [18, 60, 26],
    [46, 66, 22], [74, 72, 21]
  ];
  var WIN_ICONS = {
    sound: ICON_SOUND,
    min: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6h7" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>',
    max: '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2.5" y="2.5" width="7" height="7" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>',
    restore: '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2.5" y="4.5" width="5" height="5" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M4.5 4.5v-2h5v5h-2" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>',
    close: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>'
  };

  function windowHtml(s, k) {
    var t = esc(s.title || ("short" + ("0" + (k + 1)).slice(-2)));
    return '<div class="win" data-k="' + k + '"' + (s.w && s.h ? ' style="--r:' + (s.w / s.h).toFixed(4) + '" data-r="' + (s.w / s.h).toFixed(4) + '"' : '') + ' role="group" aria-label="' + t + '">' +
      '<div class="win__bar">' +
        '<span class="win__title" aria-hidden="true"></span>' +
        '<span class="win__btns">' +
          '<button type="button" class="win__btn win__btn--sound" data-win="sound" aria-label="Sound on" title="Sound on">' + WIN_ICONS.sound + '</button>' +
          '<button type="button" class="win__btn" data-win="min" aria-label="Minimise" title="Minimise">' + WIN_ICONS.min + '</button>' +
          '<button type="button" class="win__btn" data-win="max" aria-label="Maximise" title="Maximise">' + WIN_ICONS.max + '</button>' +
          '<button type="button" class="win__btn" data-win="close" aria-label="Close" title="Close">' + WIN_ICONS.close + '</button>' +
        '</span>' +
      '</div>' +
      '<div class="win__body"><video muted loop playsinline preload="none" data-autopause' +
        (s.poster ? ' poster="' + ROOT + esc(s.poster) + '"' : "") + ' aria-label="' + t + '">' +
        '<source src="' + ROOT + esc(s.src) + '" type="video/mp4"></video></div>' +
      '<span class="win__resize" aria-hidden="true"></span>' +
    '</div>';
  }

  function initWindows(section) {
    var desk = section.querySelector(".windows__desk");
    var dock = section.querySelector(".windows__dock");
    var wins = Array.prototype.slice.call(desk.querySelectorAll(".win"));
    var state = [];   // je Fenster: { x, y, w } in Anteilen der Flächenbreite
    var z = 10;
    var backdrop = document.createElement("div");
    backdrop.className = "windows__backdrop";
    document.body.appendChild(backdrop);

    function layout() {
      state = wins.map(function (w, k) {
        var L = WIN_LAYOUT[k % WIN_LAYOUT.length], lap = Math.floor(k / WIN_LAYOUT.length);
        var r = +w.dataset.r || 16 / 9, f = r < 16 / 9 ? Math.sqrt(r / (16 / 9)) : 1;   // Hochformat schmaler
        return { x: L[0] / 100, y: (L[1] + lap * 64) / 100, w: L[2] * f / 100 };
      });
    }
    function place() {
      var W = desk.clientWidth, maxBottom = 0;
      wins.forEach(function (w, k) {
        if (SMALL.matches) { w.style.left = w.style.top = w.style.width = ""; return; }
        var s = state[k];
        w.style.left = (s.x * W) + "px";
        w.style.top = (s.y * W) + "px";
        w.style.width = (s.w * W) + "px";
        if (!w.classList.contains("is-closed")) maxBottom = Math.max(maxBottom, s.y * W + w.offsetHeight);
      });
      desk.style.height = SMALL.matches ? "" : (Math.max(maxBottom, 120) + 24) + "px";
    }
    function front(w) { w.style.zIndex = ++z; }

    function setSound(w, on) {
      var v = w.querySelector("video");
      if (on) {
        // nur ein Fenster mit Ton gleichzeitig
        wins.forEach(function (o) { if (o !== w) setSound(o, false); });
        v.muted = false; v.volume = 0.35;   // dezent
        if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      } else v.muted = true;
      w.classList.toggle("is-sound", on);
      var b = w.querySelector('[data-win="sound"]');
      b.setAttribute("aria-label", on ? "Sound off" : "Sound on"); b.title = on ? "Sound off" : "Sound on";
    }
    function setMax(w, on) {
      w.classList.toggle("is-max", on);
      backdrop.classList.toggle("is-on", !!desk.querySelector(".is-max"));
      var b = w.querySelector('[data-win="max"]');
      b.setAttribute("aria-label", on ? "Restore size" : "Maximise"); b.title = on ? "Restore size" : "Maximise";
      b.innerHTML = on ? WIN_ICONS.restore : WIN_ICONS.max;
      var m = w.querySelector('[data-win="min"]');
      m.setAttribute("aria-label", on ? "Restore size" : "Minimise"); m.title = on ? "Restore size" : "Minimise";
      if (on) { w.classList.remove("is-min"); front(w); }
    }
    function closeWin(w) {
      setMax(w, false); setSound(w, false);
      w.classList.add("is-closed");
      w.querySelector("video").pause();
      var tab = document.createElement("button");
      tab.type = "button"; tab.className = "dock__tab"; tab.textContent = ("0" + (+w.dataset.k + 1)).slice(-2);
      tab.setAttribute("aria-label", "Reopen window " + tab.textContent);
      tab.addEventListener("click", function () { reopen(w, tab); });
      w._tab = tab;
      dock.appendChild(tab);
      place();
    }
    function reopen(w, tab) {
      w.classList.remove("is-closed");
      if (tab && tab.parentNode) tab.parentNode.removeChild(tab);
      w._tab = null;
      front(w); place();
      var p = w.querySelector("video").play(); if (p && p.catch) p.catch(function () {});
    }

    section.addEventListener("click", function (e) {
      var b = e.target.closest("[data-win]");
      if (!b) return;
      var w = b.closest(".win"), a = b.dataset.win;
      if (a === "sound") setSound(w, !w.classList.contains("is-sound"));
      // Im Vollbild führt „–“ zurück zur normalen Größe, sonst klappt es das Fenster ein
      if (a === "min") { if (w.classList.contains("is-max")) setMax(w, false); else w.classList.toggle("is-min"); place(); }
      if (a === "max") setMax(w, !w.classList.contains("is-max"));
      if (a === "close") closeWin(w);
    });
    backdrop.addEventListener("click", function () { wins.forEach(function (w) { setMax(w, false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") wins.forEach(function (w) { setMax(w, false); });
    });
    section.querySelector(".windows__reset").addEventListener("click", function () {
      wins.forEach(function (w) {
        setMax(w, false); setSound(w, false); w.classList.remove("is-min");
        if (w.classList.contains("is-closed")) reopen(w, w._tab);
      });
      layout(); place();
    });

    /* Ziehen (Titelleiste) und Größe ändern (Ecke) */
    wins.forEach(function (w, k) {
      w.addEventListener("pointerdown", function () { front(w); });
      function drag(handle, onMove) {
        handle.addEventListener("pointerdown", function (e) {
          if (SMALL.matches || w.classList.contains("is-max")) return;
          if (e.target.closest("button")) return;
          if (e.pointerType === "mouse" && e.button !== 0) return;
          e.preventDefault();
          handle.setPointerCapture(e.pointerId);
          w.classList.add("is-moving");
          var sx = e.clientX, sy = e.clientY, s0 = { x: state[k].x, y: state[k].y, w: state[k].w };
          function move(ev) { onMove(s0, ev.clientX - sx, ev.clientY - sy, desk.clientWidth); place(); }
          function up() {
            w.classList.remove("is-moving");
            handle.removeEventListener("pointermove", move);
            handle.removeEventListener("pointerup", up);
            handle.removeEventListener("pointercancel", up);
          }
          handle.addEventListener("pointermove", move);
          handle.addEventListener("pointerup", up);
          handle.addEventListener("pointercancel", up);
        });
      }
      drag(w.querySelector(".win__bar"), function (s0, dx, dy, W) {
        var s = state[k];
        s.x = Math.min(1 - s.w * 0.3, Math.max(-s.w * 0.7, s0.x + dx / W));
        s.y = Math.max(0, s0.y + dy / W);
      });
      drag(w.querySelector(".win__resize"), function (s0, dx, dy, W) {
        state[k].w = Math.min(1, Math.max(180 / W, s0.w + dx / W));
      });
    });

    layout(); place();
    observeAutoplay(section);
    window.addEventListener("resize", place);
    if (SMALL.addEventListener) SMALL.addEventListener("change", place);
    wins.forEach(function (w) {
      var v = w.querySelector("video");
      v.addEventListener("loadedmetadata", place, { once: true });
    });
  }


  /* ========================================================================
     9  VOLLBILD-ANSICHT FÜR STILLS
     Klick auf ein Bild öffnet es groß. Weiterblättern mit Pfeilen, Tastatur
     oder Wischen; schließen mit ×, Esc oder Klick neben das Bild.
     ======================================================================== */
  function initLightbox(scope, items) {
    if (!items.length) return;
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Image viewer");
    box.hidden = true;
    box.innerHTML =
      '<button type="button" class="lightbox__close" aria-label="Close">' + WIN_ICONS.close + '</button>' +
      '<button type="button" class="lightbox__nav lightbox__nav--prev" aria-label="Previous image">' + chevronSvg(-1) + '</button>' +
      '<figure class="lightbox__fig"><img alt=""><video muted loop playsinline hidden></video></figure>' +
      '<button type="button" class="lightbox__nav lightbox__nav--next" aria-label="Next image">' + chevronSvg(1) + '</button>' +
      '<span class="lightbox__count" aria-live="polite"></span>';
    document.body.appendChild(box);
    var img = box.querySelector("img"), vid = box.querySelector(".lightbox__fig video"), count = box.querySelector(".lightbox__count");
    var idx = 0, opener = null;

    function show(k) {
      idx = (k + items.length) % items.length;
      var m = items[idx];
      if (m.video) {
        img.hidden = true; img.removeAttribute("src");
        vid.hidden = false; vid.src = ROOT + m.video; vid.setAttribute("aria-label", m.alt || "");
        if (m.poster) vid.poster = ROOT + m.poster;
        var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {});
      } else {
        vid.pause(); vid.hidden = true; vid.removeAttribute("src");
        img.hidden = false; img.src = ROOT + m.src; img.alt = m.alt || "";
      }
      count.textContent = (idx + 1) + " / " + items.length;
    }
    function open(k, from) {
      opener = from; show(k);
      box.hidden = false; html.classList.add("has-lightbox");
      requestAnimationFrame(function () { box.classList.add("is-on"); });
      box.querySelector(".lightbox__close").focus();
    }
    function close() {
      box.classList.remove("is-on"); html.classList.remove("has-lightbox"); vid.pause();
      setTimeout(function () { box.hidden = true; }, REDUCED ? 0 : 250);
      if (opener) opener.focus({ preventScroll: true });
    }
    scope.addEventListener("click", function (e) {
      var b = e.target.closest(".stills__item");
      if (b) open(+b.dataset.index, b);
    });
    box.querySelector(".lightbox__close").addEventListener("click", close);
    box.querySelector(".lightbox__nav--prev").addEventListener("click", function () { show(idx - 1); });
    box.querySelector(".lightbox__nav--next").addEventListener("click", function () { show(idx + 1); });
    box.addEventListener("click", function (e) { if (e.target === box || e.target.classList.contains("lightbox__fig")) close(); });
    document.addEventListener("keydown", function (e) {
      if (box.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === " " && !vid.hidden) {
        e.preventDefault(); box.tabIndex = -1; box.focus({ preventScroll: true });   // Knopf soll nicht mit auslösen
        if (vid.paused) vid.play(); else vid.pause();
      }
      else if (e.key === "ArrowRight") show(idx + 1);
      else if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "Tab") {               // Fokus im Dialog halten
        var f = box.querySelectorAll("button"), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
        else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
      }
    });
    var tx = null;
    box.addEventListener("pointerdown", function (e) { tx = e.clientX; });
    box.addEventListener("pointerup", function (e) {
      if (tx === null) return;
      var dx = e.clientX - tx; tx = null;
      if (Math.abs(dx) > 50 && e.pointerType !== "mouse") show(idx + (dx < 0 ? 1 : -1));
    });
  }


  /* ========================================================================
     START
     ======================================================================== */
  function init() {
    buildHeader();
    buildFooter();
    fillContact();
    initColors();
    initWorks();
    initProjectIndex();
    initProjectPage();
    initOpener();
    observeAutoplay(document);
    initCursorLabel();
    updateColorControls();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
