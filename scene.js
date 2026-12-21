// Front-page scenery. The landscape stays pinned behind the whole page and changes as you scroll:
// each [data-scene] marker hands over to the next scene, which fades in over the previous one.
// A scene is a background picture plus a few small layers on a 16:9 frame (tools/scene-markup.mjs):
// a few animated effects (mist, falling water) and cut-out foreground pieces, some of which sway
// gently. No camera moves and no full-screen layers moving at their own pace, so it looks the same
// on every screen and graphics card.
// A veil in the page colour keeps text readable: it follows how much of the screen is taken up by
// content, so text always sits on a calm background, while the hero and each .scene-break
// (where there is no text) show the landscape in full.
// Nothing floats in front and the picture stays put: no particles, no cursor drift.
// Only the theme you are looking at is fetched, scene by scene as you near it. Phones skip the effects,
// and narrow screens aim their slice of each 16:9 scene at its data-focus point instead of the middle.
(function () {
  "use strict";

  var root = document.documentElement;
  var scene = document.querySelector(".scene");
  if (!scene) return;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var skipMotion = reduceMotion || window.matchMedia("(max-width: 760px)").matches;

  var chapters = Array.prototype.map.call(scene.querySelectorAll(".scene-chapter"), function (el) {
    return { el: el, wanted: false, loaded: {} };
  });
  var sets = Array.prototype.slice.call(scene.querySelectorAll(".scene-set"));
  var markers = Array.prototype.slice.call(document.querySelectorAll("[data-scene]"));
  var content = Array.prototype.slice.call(document.querySelectorAll("main > section:not(.hero), .site-footer"));
  // The portfolio rises into the bottom of the hero stage; that overlap doesn't count as text on
  // screen, so the scene stays clear at the very top.
  var stage = document.querySelector(".hero-stage");

  var active = 1;

  function theme() {
    return root.dataset.theme === "light" ? "day" : "night";
  }

  function load(chapter) {
    if (!chapter) return;
    chapter.wanted = true;
    var set = theme();
    if (chapter.loaded[set]) return;
    chapter.loaded[set] = true;
    var el = chapter.el.querySelector(".scene-" + set + "[data-src]");
    if (!el) return;
    el.style.backgroundImage = 'url("' + el.dataset.src + '")';
    // Photo scenes: the foreground pieces always (they are part of the picture), the animated
    // effects (data-fx) on desktop only, like the rest of the motion
    Array.prototype.forEach.call(el.querySelectorAll(".scene-layer[data-src]"), function (layer) {
      if (skipMotion && layer.hasAttribute("data-fx")) return;
      // A still stand-in for an effect (the banner on the rock) shows only where the effect does not
      if (!skipMotion && layer.hasAttribute("data-still")) return;
      layer.style.backgroundImage = 'url("' + layer.dataset.src + '")';
    });
    // Drawn scenes: the animated overlay (stars, falling water), desktop only
    var fx = el.querySelector(".scene-motion[data-src]");
    if (fx && !skipMotion) fx.style.backgroundImage = 'url("' + fx.dataset.src + '")';
    // What stands in front of the overlay (palms, trees), so the overlay stays behind them
    var top = el.querySelector(".scene-top[data-src]");
    if (top) top.style.backgroundImage = 'url("' + top.dataset.src + '")';
  }

  // Narrower than 16:9, the screen sees only a slice of each scene: centre it on the scene's focus.
  function aim() {
    if (!sets.length) return;
    var w = sets[0].offsetWidth, h = sets[0].offsetHeight;
    var iw = 2560 * Math.max(w / 2560, h / 1440);
    sets.forEach(function (set) {
      var f = parseFloat(set.dataset.focus) || 0.5;
      var p = iw - w < 1 ? 0.5 : Math.max(0, Math.min(1, (f * iw - w / 2) / (iw - w)));
      set.style.setProperty("--scene-x", (p * 100).toFixed(1) + "%");
      set.style.setProperty("--scene-p", p.toFixed(3));
    });
  }

  // ---------- Scroll: which scene and how much veil ----------
  // All positions are measured first and all styles written after, so the browser lays the page out
  // once per frame.
  function place() {
    var vh = window.innerHeight;
    var y = window.scrollY;
    var tops = markers.map(function (m) {
      return m.getBoundingClientRect().top;
    });
    var covered = 0;
    var floor = stage ? Math.max(0, stage.getBoundingClientRect().bottom) : 0;
    content.forEach(function (el) {
      var r = el.getBoundingClientRect();
      covered += Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, floor));
    });

    var next = 1;
    markers.forEach(function (m, i) {
      if (tops[i] < vh * 0.7) next = Number(m.dataset.scene);
      if (tops[i] < vh * 2.5) load(chapters[Number(m.dataset.scene) - 1]);
    });
    if (next !== active) {
      active = next;
      chapters.forEach(function (c, i) {
        c.el.classList.toggle("is-shown", i < active);
        c.el.classList.toggle("is-covered", i > 0 && i < active - 1);
      });
      // Past the first scene: the nav frosts over from here on (style.css, .site-nav)
      root.classList.toggle("scene-onward", active > 1);
    }

    // Fully veiled once text fills half the screen
    scene.style.setProperty("--dim", Math.min(1, (covered / vh) * 2).toFixed(3));
    scene.style.setProperty("--scrim", (1 - Math.min(1, y / vh)).toFixed(3));
  }

  // ---------- Wiring ----------
  // At most one placement per frame: scroll events can fire several times between two frames.
  var placeQueued = false;
  window.addEventListener("scroll", function () {
    if (placeQueued) return;
    placeQueued = true;
    requestAnimationFrame(function () {
      placeQueued = false;
      place();
    });
  }, { passive: true });
  window.addEventListener("resize", function () {
    aim();
    place();
  });
  // Switching theme fetches the other set for every scene that has been needed so far.
  new MutationObserver(function () {
    chapters.forEach(function (c) {
      if (c.wanted) load(c);
    });
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  // Fetch the later scenes once the page has settled, so they are ready before you reach them.
  window.addEventListener("load", function () {
    setTimeout(function () {
      chapters.forEach(load);
    }, 2500);
  });
  load(chapters[0]);
  aim();
  place();
})();
