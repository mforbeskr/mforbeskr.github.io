// Reading effects: headlines rise in word by word, the pull quote lights up as it scrolls past,
// the last word of each section heading turns with the mouse, list items arrive one after another, and résumé timelines fill in as you read down them.
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Wrap each word in a mask so it can slide up; the spaces stay as text, so it reads normally.
  // A non-breaking space keeps two words together as one (like "trainee spot", both highlighted).
  function splitWords(el, cls) {
    var words = el.textContent.trim().split(/[ \t\r\n]+/);
    el.textContent = "";
    words.forEach(function (word, i) {
      var outer = document.createElement("span");
      outer.className = cls;
      outer.style.setProperty("--i", i);
      var inner = document.createElement("span");
      inner.textContent = word;
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return el.querySelectorAll("." + cls);
  }

  document.querySelectorAll("[data-split]").forEach(function (el) {
    splitWords(el, "word");
  });

  var quote = document.querySelector("[data-scrub] p");
  var quoteWords = quote ? splitWords(quote, "qw") : [];

  // Give list items their place in line so CSS can stagger them.
  document.querySelectorAll(".skill-words, .check-list").forEach(function (list) {
    Array.prototype.forEach.call(list.children, function (item, i) {
      item.style.setProperty("--i", i);
    });
  });

  var timelines = Array.prototype.slice.call(document.querySelectorAll(".timeline"));

  if (reduceMotion) return;
  root.classList.add("story-ready");

  // The monument word of each section heading turns with the mouse, anywhere on the page, the way the
  // name in the intro does (script.js): towards the cursor around its own middle, with the near end
  // tipping after it. Only the ones on screen move.
  var turning = [];
  if ("IntersectionObserver" in window && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var mouse = null, spin = null;
    var clamp = function (v) { return Math.max(-1, Math.min(1, v)); };
    var aimAt = function (w) {
      // Measured on the heading, which stands still, so the turn never feeds back into itself
      var r = w.el.parentNode.getBoundingClientRect();
      var cx = r.left + w.el.offsetLeft - w.el.parentNode.offsetLeft + w.el.offsetWidth / 2, cy = r.top + r.height / 2;
      w.tx = clamp((mouse.x - cx) / Math.max(1, mouse.x > cx ? window.innerWidth - cx : cx));
      w.ty = clamp((mouse.y - cy) / Math.max(1, mouse.y > cy ? window.innerHeight - cy : cy));
    };
    var turn = function () {
      var moving = false;
      turning.forEach(function (w) {
        if (!w.seen) return;
        var dx = w.tx - w.x, dy = w.ty - w.y;
        if (Math.abs(dx) + Math.abs(dy) < 0.001) return;
        moving = true;
        w.x += dx * 0.06;
        w.y += dy * 0.06;
        w.el.style.setProperty("--tx", w.x.toFixed(4));
        w.el.style.setProperty("--ty", w.y.toFixed(4));
        w.el.style.setProperty("--tz", (w.x * w.y).toFixed(4));
      });
      spin = moving ? requestAnimationFrame(turn) : null;
    };
    var follow = function () {
      if (!mouse) return;
      turning.forEach(function (w) { if (w.seen) aimAt(w); });
      if (!spin) spin = requestAnimationFrame(turn);
    };
    var eyes = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        turning.forEach(function (w) {
          if (w.el.parentNode !== e.target) return;
          w.seen = e.isIntersecting;
          w.el.classList.toggle("is-turning", w.seen);
        });
      });
      follow();
    });
    document.querySelectorAll(".home-title").forEach(function (title) {
      var el = title.querySelector(".word:last-child");
      if (!el) return;
      turning.push({ el: el, seen: false, x: 0, y: 0, tx: 0, ty: 0 });
      eyes.observe(title);
    });
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      mouse = { x: e.clientX, y: e.clientY };
      follow();
    }, { passive: true });
  }

  function update() {
    var vh = window.innerHeight;

    if (quoteWords.length) {
      // Words light up as the quote travels from the bottom 85% to 40% of the screen.
      var q = quote.getBoundingClientRect();
      var t = Math.min(1, Math.max(0, (vh * 0.85 - (q.top + q.height / 2)) / (vh * 0.45)));
      var lit = Math.round(t * quoteWords.length);
      for (var w = 0; w < quoteWords.length; w++) quoteWords[w].classList.toggle("is-lit", w < lit);
    }

    // A timeline fills down to the reading line; each entry's dot lights up once the line passes it.
    // (rail.js leaves enough room at the end of the page for the last entries to reach the line.)
    var line = vh * 0.5;
    timelines.forEach(function (tl) {
      var r = tl.getBoundingClientRect();
      tl.style.setProperty("--fill", Math.min(1, Math.max(0, (line - r.top) / r.height)).toFixed(3));
      Array.prototype.forEach.call(tl.children, function (li) {
        li.classList.toggle("is-passed", li.getBoundingClientRect().top + 8 < line);
      });
    });
  }

  var queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    // Coalesce scroll bursts, but don't depend on animation frames alone (they pause in hidden tabs).
    setTimeout(function () {
      queued = false;
      update();
    }, 16);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();
