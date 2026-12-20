// Front-page scenery. The landscape stays pinned behind the whole page and changes as you scroll:
// each [data-scene] marker hands over to the next scene, which fades in over the previous one.
// The first handover is joined up instead, and follows the scroll all the way from the start screen to
// the portfolio (--travel, 0 to 1): by day the two pictures are two storeys of one house, and you ride
// down past the floor edge between them; at night both are the same lake, with their waterlines lined
// up, and one melts into the other (style.css, "One long background").
// A scene is a background picture plus a few small layers on a 16:9 frame (tools/scene-markup.mjs):
// animated effects (stars, mist, falling water) and cut-out foreground pieces, some of which sway
// gently. No camera moves and no full-screen layers moving at their own pace, so it looks the same
// on every screen and graphics card.
// A veil in the page colour keeps text readable: it follows how much of the screen is taken up by
// content, so text always sits on a calm background, while the hero and each .scene-break
// (where there is no text) show the landscape in full.
// The canvas adds the "air" for each scene: drifting petals or violet fireflies at night; by day,
// sunlit motes, plus gulls over the terrace.
// On desktop the picture drifts a little with the cursor: one flat picture sliding sideways, never
// tied to scrolling, so it stays smooth.
// Only the theme you are looking at is fetched, scene by scene as you near it. Phones skip the air and drift,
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
  var work = document.getElementById("work");
  var bar = document.querySelector(".site-nav");
  var canvas = scene.querySelector(".scene-fx");
  var ctx = canvas && canvas.getContext("2d");

  var active = 1;
  // Pointer position, -1 (left edge) to 1 (right edge): target and eased value
  var pan = { x: 0, tx: 0 };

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
  function workTop() {
    var top = parseFloat(getComputedStyle(work).paddingTop) || 0;
    for (var el = work; el; el = el.offsetParent) top += el.offsetTop;
    return top;
  }

  var lastTravel = -1, inside = null, indoors = 0;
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

    // From the foot of the start screen to where the portfolio lands (as in rail.js and edge.js)
    var travel = 0, tip = 0;
    if (stage && work) {
      var from = stage.getBoundingClientRect().bottom + y - vh;
      var to = workTop() - (bar ? bar.offsetHeight : 0) - 28;
      var way = Math.max(1, to - Math.max(0, from));
      travel = Math.max(0, Math.min(1, (y - Math.max(0, from)) / way));
      tip = Math.min(0.8, (window.edgeReach || 0) * vh / way); // where edge.js tips over
    }

    var next = 1;
    markers.forEach(function (m, i) {
      var n = Number(m.dataset.scene);
      if (n === 2 && work ? travel >= 0.5 : tops[i] < vh * 0.7) next = n;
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

    if (travel !== lastTravel) {
      lastTravel = travel;
      scene.style.setProperty("--travel", travel.toFixed(4));
      var mix = Math.max(0, Math.min(1, (travel - 0.08) / 0.84));
      scene.style.setProperty("--mix", (mix * mix * (3 - 2 * mix)).toFixed(4));
      // The darkness waits for the tipping point: pushing at the edge changes nothing, then it falls
      // (or lifts, on the way up) during the roll. Which way you are going is settled at either end.
      if (inside === null) inside = travel >= 0.5;
      if (travel === 0) inside = false;
      else if (travel === 1) inside = true;
      var fall = Math.max(0, Math.min(1, (inside ? travel : travel - tip) / (1 - tip)));
      indoors = fall * fall * (3 - 2 * fall);
      scene.style.setProperty("--indoors", indoors.toFixed(4));
      scene.classList.toggle("is-above", travel === 0);
      scene.classList.toggle("is-below", travel === 1);
    }

    // Fully veiled once text fills half the screen, but not before you are over the edge.
    scene.style.setProperty("--dim", (Math.min(1, (covered / vh) * 2) * (stage && work ? indoors : 1)).toFixed(3));
    scene.style.setProperty("--scrim", (1 - Math.min(1, y / vh)).toFixed(3));
  }

  // ---------- Air ----------
  var W = 0, H = 0, motes = [], comet = null, birds = [], nextComet = 0, nextBirds = 0;

  function mode() {
    return (root.dataset.theme === "light" ? "day" : "night") + active;
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = scene.offsetWidth;
    H = scene.offsetHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    resetAir();
  }

  function resetAir() {
    var m = mode();
    var count = m === "night1" ? 46 : m.indexOf("night") === 0 ? 30 : 26;
    motes = [];
    for (var i = 0; i < Math.round(count * Math.min(1, W / 1400)); i++) motes.push(newMote(true));
    birds = [];
  }

  function newMote(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? H * Math.random() : -10,
      vx: (Math.random() - 0.5) * 0.25,
      vy: 0.3 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      size: 0.8 + Math.random() * 1.6,
      hue: Math.random() < 0.7 ? 0 : 1,
    };
  }

  function dot(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.283);
    ctx.fill();
  }

  function fireflies(t) {
    motes.forEach(function (m) {
      m.x += m.vx + Math.sin(t / 1400 + m.phase) * 0.25;
      m.y += Math.sin(t / 1900 + m.phase) * 0.18;
      if (m.y < H * 0.5) m.y = H * (0.55 + Math.random() * 0.4);
      if (m.x < -10) m.x = W + 10;
      if (m.x > W + 10) m.x = -10;
      var glow = 0.5 + 0.5 * Math.sin(t / 600 + m.phase * 3);
      var color = m.hue ? "255,214,250," : "196,150,255,";
      dot(m.x, m.y, m.size * 4, "rgba(" + color + (0.12 * glow).toFixed(3) + ")");
      dot(m.x, m.y, m.size, "rgba(" + color + (0.35 + 0.65 * glow).toFixed(3) + ")");
    });
  }

  function petals(t) {
    motes.forEach(function (m, i) {
      m.y += m.vy * 0.5;
      m.x += 0.35 + Math.sin(t / 1100 + m.phase) * 0.6;
      if (m.y > H + 10 || m.x > W + 10) {
        motes[i] = newMote(false);
        motes[i].x = Math.random() * W * 1.2 - W * 0.2;
      }
      var spin = t / 900 + m.phase;
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(spin);
      ctx.scale(1, 0.3 + 0.7 * Math.abs(Math.sin(spin * 0.7)));
      ctx.fillStyle = m.hue ? "rgba(214,176,255,0.75)" : "rgba(150,84,226,0.8)";
      ctx.beginPath();
      ctx.ellipse(0, 0, m.size * 2.6, m.size * 1.4, 0, 0, 6.283);
      ctx.fill();
      ctx.restore();
    });
  }

  function shootingStars(t) {
    if (!comet && t > nextComet) {
      comet = { x: W * (0.35 + Math.random() * 0.6), y: H * Math.random() * 0.25, life: 0 };
      nextComet = t + 7000 + Math.random() * 9000;
    }
    if (!comet) return;
    comet.life += 1;
    var p = comet.life / 55, hx = comet.x - p * 260, hy = comet.y + p * 110, a = Math.sin(p * Math.PI);
    var grad = ctx.createLinearGradient(hx, hy, hx + 90, hy - 38);
    grad.addColorStop(0, "rgba(255,255,255," + (0.9 * a).toFixed(3) + ")");
    grad.addColorStop(1, "rgba(200,170,255,0)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + 90, hy - 38);
    ctx.stroke();
    if (p >= 1) comet = null;
  }

  function specks(t) {
    motes.forEach(function (m, i) {
      m.x += m.vx + Math.sin(t / 1700 + m.phase) * 0.2;
      m.y -= m.vy * 0.25;
      if (m.y < H * 0.25) { motes[i] = newMote(false); motes[i].y = H; }
      var a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t / 900 + m.phase));
      dot(m.x, m.y, m.size * 0.9, "rgba(255,240,200," + a.toFixed(3) + ")");
    });
  }

  function flock(t) {
    if (!birds.length && t > nextBirds) {
      var dir = Math.random() < 0.5 ? 1 : -1, y0 = H * (0.1 + Math.random() * 0.2);
      for (var b = 0; b < 2 + Math.floor(Math.random() * 2); b++) {
        birds.push({ x: dir > 0 ? -40 - b * 50 : W + 40 + b * 50, y: y0 + b * 16 + Math.random() * 10, v: dir * 1.2, phase: Math.random() * 6 });
      }
      nextBirds = t + 10000 + Math.random() * 12000;
    }
    var span = 8;
    ctx.strokeStyle = "rgba(52,70,96,0.55)";
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    birds = birds.filter(function (bird) {
      bird.x += bird.v;
      bird.y += Math.sin(t / 500 + bird.phase) * 0.15;
      var flap = Math.sin(t / 110 + bird.phase) * span * 0.45;
      ctx.beginPath();
      ctx.moveTo(bird.x - span, bird.y - flap);
      ctx.quadraticCurveTo(bird.x - span * 0.4, bird.y - 2, bird.x, bird.y + 1);
      ctx.quadraticCurveTo(bird.x + span * 0.4, bird.y - 2, bird.x + span, bird.y - flap);
      ctx.stroke();
      return bird.x > -80 && bird.x < W + 80;
    });
  }

  var lastMode = "";
  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    if (Math.abs(pan.tx - pan.x) > 0.001) {
      pan.x += (pan.tx - pan.x) * 0.06;
      scene.style.setProperty("--pan", (-pan.x * 22).toFixed(1) + "px");
    }
    var m = mode();
    if (m !== lastMode) {
      lastMode = m;
      resetAir();
    }
    ctx.clearRect(0, 0, W, H);
    if (m === "night1") { petals(t); shootingStars(t); }
    else if (m === "night2" || m === "night3") { fireflies(t); shootingStars(t); }
    else {
      specks(t);
      if (m === "day1") flock(t);
    }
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
  window.placeScene = place;

  if (skipMotion || !ctx) {
    if (canvas) canvas.remove();
    return;
  }
  // The animated "air" starts once the page has settled (see whenSettled in script.js).
  (window.whenSettled || function (fn) { fn(); })(function () {
    resize();
    new ResizeObserver(resize).observe(scene);
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "mouse") pan.tx = (e.clientX / window.innerWidth) * 2 - 1;
    }, { passive: true });
    requestAnimationFrame(frame);
  });
})();
