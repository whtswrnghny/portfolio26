/* ==========================================================================
   script.js — gemeinsames Verhalten aller Seiten (Vanilla JS, kein Build)
   --------------------------------------------------------------------------
   Wird auf JEDER Seite nach data.js eingebunden. Aufbau:

     1  Farbsystem  (Hintergrundfarbe, Speicherung, Kontrast)  ← läuft sofort
     2  Seitenkomponenten (Navigation, Footer, Farbauswahl, Pipette)
     3  Video-Player (Play/Pause, Ton, Timeline)
     4  Startseite: Opener (Cursor-Name, Scroll-Verhalten)
     5  Werkübersicht & Projekt-Navigation (aus data.js)
     6  Collage (verschiebbare Elemente) & Parallax
   ========================================================================== */
(function () {
  "use strict";

  var DATA = window.PORTFOLIO;
  if (!DATA) { console.error("data.js wurde nicht geladen."); return; }

  var html = document.documentElement;
  // Pfad zurück zum Hauptordner: "" auf der Startseite, "../" in Unterordnern.
  // Wird im <html>-Tag jeder Seite gesetzt: <html data-root="../">
  var ROOT = html.dataset.root || "";
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var HOVER_NONE = window.matchMedia("(hover: none)").matches;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }


  /* ========================================================================
     1  FARBSYSTEM
     Läuft sofort (noch vor dem ersten Rendern), damit beim Seitenwechsel
     nichts in der falschen Farbe aufblitzt.
     ======================================================================== */
  var STORE_KEY = "portfolio-bg";
  var NAME_PREFIX = "pfbg=";                 // Reserve: window.name überlebt Seitenwechsel auch auf file://
  var HEX_RE = /^#[0-9a-f]{6}$/i;
  var current = null;                        // aktuell gewählter Hex-Wert
  var recolorTimer = 0;

  function readStored() {
    try {
      if (window.name && window.name.indexOf(NAME_PREFIX) === 0) {
        var n = window.name.slice(NAME_PREFIX.length);
        if (HEX_RE.test(n)) return n.toLowerCase();
      }
    } catch (e) {}
    try {
      var v = localStorage.getItem(STORE_KEY);
      if (v && HEX_RE.test(v)) return v.toLowerCase();
    } catch (e) {}
    return null;
  }

  function store(hex) {
    try { localStorage.setItem(STORE_KEY, hex); } catch (e) {}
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
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", hex);
    current = hex;
    updateColorControls();
  }

  function setColor(hex) { applyColor(hex, true); store(hex.toLowerCase()); }

  applyColor(readStored() || presetHex(DATA.defaultColor), false);


  /* ========================================================================
     2  SEITENKOMPONENTEN
     ======================================================================== */
  var toastTimer = 0;
  function toast(msg) {
    var t = document.querySelector(".toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "toast";
      t.setAttribute("role", "status");
      t.setAttribute("aria-live", "polite");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    // kurz warten, damit die Einblend-Transition greift
    requestAnimationFrame(function () { t.classList.add("is-on"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 4200);
  }

  var PIPETTE_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/>' +
    '<path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg>';

  function buildHeader() {
    var el = document.querySelector('[data-component="header"]');
    if (!el) return;
    var page = document.body.dataset.page || "";

    function aria(id) {
      var cur = id === page || (id === "works" && page === "project");
      return cur ? ' aria-current="page"' : "";
    }
    var nav = DATA.navigation.map(function (n) {
      return '<li><a href="' + ROOT + n.href + '"' + aria(n.id) + '>' + esc(n.label) + '</a></li>';
    }).join("");

    var swatches = DATA.colors.map(function (c) {
      return '<button type="button" class="swatch" data-color="' + c.hex + '" style="--c:' + c.hex + '"' +
        ' aria-pressed="false" aria-label="Hintergrundfarbe ' + esc(c.name) + '" title="' + esc(c.name) + '"></button>';
    }).join("");

    var back = "";
    if (page && page !== "home") {
      var toWorks = page === "project";
      back = '<a class="back" href="' + ROOT + (toWorks ? "index.html#works" : "index.html") + '"' +
        ' aria-label="Zurück zu ' + (toWorks ? "den Arbeiten" : "Start") + '" title="Zurück zu ' + (toWorks ? "den Arbeiten" : "Start") + '">←</a>';
    }

    el.className = "site-header" + (page === "home" ? " is-over-video" : "");
    el.innerHTML =
      '<a class="skip-link" href="#main">Zum Inhalt springen</a>' +
      '<div class="site-header__left">' + back +
        '<a class="brand" href="' + ROOT + 'index.html" title="Zur Startseite">' + esc(DATA.site.name) + '</a>' +
        '<nav class="nav" aria-label="Hauptnavigation"><ul>' + nav + '</ul></nav>' +
      '</div>' +
      '<div class="colors" role="group" aria-label="Hintergrundfarbe">' + swatches +
        '<button type="button" class="pipette" aria-pressed="false"' +
        ' aria-label="Pipette: Farbe aus dem Bild aufnehmen" title="Pipette: Farbe aus Bild oder Video aufnehmen">' + PIPETTE_SVG + '</button>' +
        '<input type="color" class="visually-hidden" id="fallback-color" tabindex="-1" aria-hidden="true">' +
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
      '<span>© ' + new Date().getFullYear() + ' ' + esc(DATA.site.name) + '</span>' +
      '<nav aria-label="Rechtliches"><ul>' + links + '</ul></nav>';
  }

  function updateColorControls() {
    var onPreset = false;
    document.querySelectorAll(".swatch").forEach(function (b) {
      var on = b.dataset.color.toLowerCase() === current;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) onPreset = true;
    });
    var p = document.querySelector(".pipette");
    if (p) p.setAttribute("aria-pressed", onPreset ? "false" : "true");
  }

  var fallbackHinted = false;
  function initColors() {
    var group = document.querySelector(".colors");
    if (!group) return;
    group.addEventListener("click", function (e) {
      var sw = e.target.closest(".swatch");
      if (sw) { setColor(sw.dataset.color); return; }
      if (e.target.closest(".pipette")) pick();
    });
    var input = document.getElementById("fallback-color");
    if (input) input.addEventListener("input", function (e) { setColor(e.target.value); });
    updateColorControls();
  }

  // Pipette: native EyeDropper API (Chrome, Edge, Opera) – sonst nativer Farbwähler
  function pick() {
    if ("EyeDropper" in window) {
      new window.EyeDropper().open().then(function (res) {
        setColor(res.sRGBHex);
      }).catch(function (err) {
        if (err && err.name === "AbortError") return;     // Esc gedrückt: nichts tun
        openColorPicker();
      });
    } else {
      openColorPicker();
    }
  }

  function openColorPicker() {
    var input = document.getElementById("fallback-color");
    if (!input) return;
    if (!fallbackHinted) {
      toast("Dieser Browser hat keine Bildschirm-Pipette. Stattdessen öffnet sich der Farbwähler.");
      fallbackHinted = true;
    }
    input.value = current;
    if (input.showPicker) { try { input.showPicker(); return; } catch (e) {} }
    input.click();
  }


  /* ========================================================================
     3  VIDEO-PLAYER
     Jedes Element mit [data-player] enthält ein <video>. Die Bedienelemente
     (Play/Pause, Ton, Timeline) werden hier automatisch eingesetzt – so
     sehen alle Videos auf der Seite gleich aus und es gibt nur einen Code.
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
    var extra = root.querySelector(".player__extra");

    var ui = document.createElement("div");
    ui.className = "player__ui";
    ui.innerHTML =
      '<div class="player__row"><div class="player__buttons">' +
        '<button type="button" class="player__btn" data-action="toggle">' + ICON_PLAY_PAUSE + '</button>' +
        '<button type="button" class="player__btn" data-action="mute">' + ICON_SOUND + '</button>' +
      '</div></div>' +
      '<div class="player__timeline" role="slider" tabindex="0" aria-label="Position im Video" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
        '<div class="player__track"><div class="player__fill"></div></div><div class="player__thumb"></div>' +
      '</div>';
    if (extra) ui.querySelector(".player__row").appendChild(extra);   // z. B. der Enter-Button
    root.appendChild(ui);

    var btnToggle = ui.querySelector('[data-action="toggle"]');
    var btnMute = ui.querySelector('[data-action="mute"]');
    var tl = ui.querySelector(".player__timeline");

    video.muted = true;                 // Ton nur auf ausdrücklichen Klick
    video.loop = true;
    video.playsInline = true;

    var userPaused = false, dragging = false, resumeAfterDrag = false, visible = true;
    var raf = 0, idleTimer = 0;

    function duration() { return isFinite(video.duration) && video.duration > 0 ? video.duration : 0; }

    function render() {
      var d = duration();
      if (!dragging) tl.style.setProperty("--p", d ? video.currentTime / d : 0);
      tl.setAttribute("aria-valuenow", d ? Math.round(video.currentTime / d * 100) : 0);
      tl.setAttribute("aria-valuetext", fmtTime(video.currentTime) + " von " + fmtTime(d));
    }
    function frame() { render(); raf = requestAnimationFrame(frame); }

    function sync() {
      root.classList.toggle("is-playing", !video.paused);
      root.classList.toggle("is-paused", video.paused);
      root.classList.toggle("is-unmuted", !video.muted);
      var l1 = video.paused ? "Video abspielen" : "Video pausieren";
      btnToggle.setAttribute("aria-label", l1); btnToggle.title = l1;
      var l2 = video.muted ? "Ton einschalten" : "Ton ausschalten";
      btnMute.setAttribute("aria-label", l2); btnMute.title = l2;
    }

    function tryPlay() {
      var p = video.play();
      if (p && p.catch) p.catch(sync);  // Autoplay blockiert → sichtbar als „pausiert“
    }

    video.addEventListener("play", function () { sync(); if (!raf) frame(); });
    video.addEventListener("pause", function () { sync(); cancelAnimationFrame(raf); raf = 0; render(); });
    video.addEventListener("volumechange", sync);
    video.addEventListener("loadedmetadata", render);
    video.addEventListener("seeked", render);

    ui.addEventListener("click", function (e) {
      var b = e.target.closest("[data-action]");
      if (!b) return;
      if (b.dataset.action === "toggle") {
        if (video.paused) { userPaused = false; tryPlay(); } else { userPaused = true; video.pause(); }
      } else {
        video.muted = !video.muted;
        if (!video.muted && video.volume === 0) video.volume = 0.8;
      }
    });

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
      if (resumeAfterDrag) video.pause();          // beim Ziehen anhalten = flüssigeres Spulen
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

    /* --- Pausieren, wenn nicht sichtbar (spart Akku); Nutzerwahl bleibt erhalten --- */
    var api = {
      setVisible: function (v) {
        if (v === visible) return;
        visible = v;
        if (!v) video.pause();
        else if (!userPaused) tryPlay();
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
      else if (visible && !userPaused) tryPlay();
    });

    sync(); render();
    if (video.autoplay) tryPlay();
  }

  function initPlayers() {
    document.querySelectorAll("[data-player]").forEach(createPlayer);
    // Kleine Endlos-Videos ohne Bedienelemente: nur laufen lassen, wenn sichtbar
    var loops = document.querySelectorAll("video[data-autopause]");
    if (loops.length && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { var p = en.target.play(); if (p && p.catch) p.catch(function () {}); }
          else en.target.pause();
        });
      }, { threshold: 0.1 });
      loops.forEach(function (v) { io.observe(v); });
    }
  }


  /* ========================================================================
     4  STARTSEITE: OPENER
     - Header wechselt von „über dem Video“ zu normal
     - Name folgt dem Cursor (Touch: schwebt von allein, folgt dem Finger)
     - Video pausiert, sobald die Werkübersicht es komplett verdeckt
     ======================================================================== */
  function initOpener() {
    var opener = document.querySelector(".opener");
    if (!opener) return;
    var header = document.querySelector(".site-header");
    var playerEl = opener.querySelector("[data-player]");
    var api = playerEl && playerEl._player;
    var nameEl = opener.querySelector(".cursor-name");

    /* --- Scroll-Zustand --- */
    var ticking = false, covered = false;
    function onScroll() {
      ticking = false;
      var y = window.scrollY, vh = window.innerHeight;
      if (header) header.classList.toggle("is-over-video", y < vh - header.offsetHeight - 4);
      var nowCovered = y >= vh - 2;
      if (nowCovered !== covered) {
        covered = nowCovered;
        opener.style.visibility = covered ? "hidden" : "";
        if (api) api.setVisible(!covered);
      }
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();

    /* --- Name am Cursor --- */
    if (!nameEl) return;
    nameEl.textContent = DATA.site.name;
    var x = 0, y = 0, tx = 0, ty = 0;
    var lastTouch = -1e9;

    function aim(px, py) {
      var w = nameEl.offsetWidth;
      tx = px + 16; ty = py + 14;
      if (tx + w > window.innerWidth - 10) tx = px - 16 - w;       // am Rand auf die andere Seite
      if (ty + 18 > window.innerHeight - 10) ty = py - 30;
    }

    opener.addEventListener("pointermove", function (e) {
      var overUi = e.target.closest(".player__btn, .player__timeline, .player__extra");
      if (e.pointerType === "touch") { lastTouch = performance.now(); aim(e.clientX, e.clientY); return; }
      aim(e.clientX, e.clientY);
      nameEl.classList.toggle("is-on", !overUi);                   // über Bedienelementen ausblenden
    });
    opener.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch" && !e.target.closest(".player__ui")) { lastTouch = performance.now(); aim(e.clientX, e.clientY); }
    });
    opener.addEventListener("pointerleave", function (e) {
      if (e.pointerType !== "touch") nameEl.classList.remove("is-on");
    });

    if (HOVER_NONE) {
      // Smartphone/Tablet: kein Mauszeiger → der Name treibt langsam durchs Bild
      // und springt zum Finger, wenn man das Video berührt.
      nameEl.classList.add("is-on");
      aim(window.innerWidth * 0.3, window.innerHeight * 0.45);
      x = tx; y = ty;
    }

    function tick(now) {
      if (!covered) {
        if (HOVER_NONE && !REDUCED && now - lastTouch > 2500) {
          var t = now / 1000;
          tx = window.innerWidth * (0.5 + 0.30 * Math.sin(t * 0.23)) - nameEl.offsetWidth / 2;
          ty = window.innerHeight * (0.5 + 0.26 * Math.sin(t * 0.31 + 1.3));
        }
        x += (tx - x) * 0.16; y += (ty - y) * 0.16;
        nameEl.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }


  /* ========================================================================
     5  WERKÜBERSICHT & PROJEKT-NAVIGATION (aus data.js)
     ======================================================================== */
  function initWorks() {
    var grid = document.querySelector("[data-works]");
    if (!grid) return;
    grid.innerHTML = DATA.projects.map(function (p) {
      return '<a class="work" href="' + ROOT + 'projects/' + p.id + '.html"' + (p.style ? ' style="' + esc(p.style) + '"' : "") + '>' +
        '<div class="work__media"><img src="' + ROOT + p.cover + '" alt="' + esc(p.alt) + '" loading="lazy" decoding="async"></div>' +
        '<span class="work__caption"><span class="work__title" data-no="' + esc(p.number) + '">' + esc(p.title) + '</span>' +
        '<span>' + esc(p.year) + '</span></span></a>';
    }).join("");
    var count = document.querySelector("[data-works-count]");
    if (count) count.textContent = "(" + DATA.projects.length + ")";
  }

  function initPager() {
    var el = document.querySelector("[data-pager]");
    if (!el) return;
    var list = DATA.projects;
    var i = -1;
    for (var k = 0; k < list.length; k++) if (list[k].id === document.body.dataset.project) i = k;
    if (i < 0 || list.length < 2) return;
    var prev = list[(i - 1 + list.length) % list.length];
    var next = list[(i + 1) % list.length];
    function link(p, cls, rel, label) {
      return '<a class="' + cls + '" href="' + ROOT + 'projects/' + p.id + '.html" rel="' + rel + '"><span>' + label + '</span>' +
        '<span class="pager__title">' + esc(p.number) + ' ' + esc(p.title) + '</span></a>';
    }
    el.innerHTML = link(prev, "pager__prev", "prev", "← Zurück") +
      '<a class="pager__all" href="' + ROOT + 'index.html#works"><span>Übersicht</span><span class="pager__title">Alle Arbeiten</span></a>' +
      link(next, "pager__next", "next", "Weiter →");
  }


  /* ========================================================================
     6  COLLAGE (verschiebbare Elemente) & PARALLAX
     ======================================================================== */
  function initCollages() {
    document.querySelectorAll("[data-collage]").forEach(function (board) {
      var z = 10;
      board.querySelectorAll(".collage__item").forEach(function (item) {
        item.setAttribute("tabindex", "0");

        function place(l, t) {
          var iw = item.offsetWidth, ih = item.offsetHeight;
          l = Math.min(board.clientWidth - iw * 0.65, Math.max(-iw * 0.35, l));
          t = Math.min(board.clientHeight - ih * 0.7, Math.max(-ih * 0.3, t));
          item.style.setProperty("--x", (l / board.clientWidth * 100).toFixed(2) + "%");
          item.style.setProperty("--y", (t / board.clientHeight * 100).toFixed(2) + "%");
        }

        item.addEventListener("pointerdown", function (e) {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          e.preventDefault();
          item.setPointerCapture(e.pointerId);
          item.style.zIndex = ++z;
          item.classList.add("is-drag");
          var sx = e.clientX, sy = e.clientY, l0 = item.offsetLeft, t0 = item.offsetTop;
          function move(ev) { place(l0 + ev.clientX - sx, t0 + ev.clientY - sy); }
          function up() {
            item.classList.remove("is-drag");
            item.removeEventListener("pointermove", move);
            item.removeEventListener("pointerup", up);
            item.removeEventListener("pointercancel", up);
          }
          item.addEventListener("pointermove", move);
          item.addEventListener("pointerup", up);
          item.addEventListener("pointercancel", up);
        });

        // Tastatur: Pfeiltasten verschieben, damit die Collage nicht nur mit Maus/Touch funktioniert
        item.addEventListener("keydown", function (e) {
          var step = 14, dx = 0, dy = 0;
          if (e.key === "ArrowLeft") dx = -step; else if (e.key === "ArrowRight") dx = step;
          else if (e.key === "ArrowUp") dy = -step; else if (e.key === "ArrowDown") dy = step;
          else return;
          e.preventDefault();
          item.style.zIndex = ++z;
          place(item.offsetLeft + dx, item.offsetTop + dy);
        });
      });
    });
  }

  // Leichte Tiefenwirkung bei Mausbewegung (nur Geräte mit Maus, nicht bei reduzierter Bewegung)
  function initParallax() {
    if (REDUCED || HOVER_NONE) return;
    document.querySelectorAll("[data-parallax]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) - 0.5) * 2);
        el.style.setProperty("--my", (((e.clientY - r.top) / r.height) - 0.5) * 2);
      });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--mx", 0); el.style.setProperty("--my", 0);
      });
    });
  }


  /* ========================================================================
     START
     ======================================================================== */
  function init() {
    buildHeader();
    buildFooter();
    initColors();
    initWorks();
    initPager();
    initPlayers();
    initOpener();
    initCollages();
    initParallax();
    updateColorControls();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
