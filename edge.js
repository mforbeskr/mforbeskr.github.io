// The edge between the start screen and the portfolio: a feeling, nothing you see. Scrolling down from
// the start screen gets heavier and heavier, and slides back if you let go. Push far enough and you
// tip over the edge and roll down into the portfolio. Scrolling up from the top of the portfolio is
// the same push back, a bit easier. Only wheel, touch and arrow/page keys are held back: links, the
// rail, the scrollbar, Home and End go straight through, and with reduced motion the page scrolls as
// normal. The scenery behind follows along (scene.js).
(function () {
  "use strict";

  var stage = document.querySelector(".hero-stage");
  var work = document.getElementById("work");
  if (!stage || !work || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var root = document.documentElement;
  var DOWN = 400, UP = 300; // how much pushing (wheel pixels) it takes to get over
  var PACE = 1.5;           // the most push that counts per millisecond, so one hard flick isn't enough
  var REACH = 0.36;         // how far (in screens) the page gives before it tips over
  var REST = 260;           // let go for this long (ms) and you start sliding back

  window.edgeReach = REACH; // scene.js holds the darkness back until here

  var foot = 0, land = 0, vh = 0;
  function measure() {
    vh = window.innerHeight;
    var r = stage.getBoundingClientRect();
    foot = Math.max(0, Math.round(r.bottom + window.scrollY - vh));
    // the same landing spot as the rail's (rail.js)
    var y = 0;
    for (var el = work; el; el = el.offsetParent) y += el.offsetTop;
    var bar = document.querySelector(".site-nav");
    land = Math.round(y + parseFloat(getComputedStyle(work).paddingTop) - (bar ? bar.offsetHeight : 0) - 28);
  }

  var dir = 0;        // 1 pushing down the page, -1 back up, 0 not at the edge
  var push = 0;       // how far the push has come, 0 to 1
  var pos = 0;        // the scroll position, with decimals
  var last = 0;       // when the last push came
  var holding = false;
  var glide = null;   // the run down the other side
  var frame = null, then = 0;

  function go(y) {
    window.scrollTo({ top: y, behavior: "instant" });
    if (window.placeScene) window.placeScene(); // move the scenery in the same frame
  }

  function over(d) {
    var from = window.scrollY, to = d > 0 ? land : foot;
    glide = { from: from, to: to, at: performance.now(), ms: Math.max(300, Math.min(800, Math.abs(to - from) * 0.9)), t: 0, more: 0, given: 0 };
    dir = d;
    run();
  }

  function stop() {
    dir = 0;
    push = 0;
    glide = null;
    root.classList.remove("is-tipping");
  }

  function run() {
    if (frame) return;
    then = performance.now();
    root.classList.add("is-tipping");
    frame = requestAnimationFrame(step);
  }

  function step(now) {
    frame = null;
    var dt = Math.min(50, Math.max(0, now - then));
    then = now;
    if (glide) {
      var t = glide.t = Math.min(1, Math.max(0, (now - glide.at) / glide.ms));
      var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      glide.given += (glide.more - glide.given) * (1 - Math.exp(-dt / 80));
      go(glide.from + (glide.to - glide.from) * e + glide.given);
      if (t === 1 && Math.abs(glide.more - glide.given) < 1) {
        stop();
        return;
      }
    } else if (dir) {
      if (!holding && now - last > REST) push = Math.max(0, push - dt / 650);
      var base = dir > 0 ? foot : land;
      // heavier towards the edge: the same push moves the page less and less
      var target = base + dir * vh * REACH * (1 - Math.pow(1 - push, 2.1));
      pos += (target - pos) * (1 - Math.exp(-dt / 70));
      go(pos);
      if (push >= 1 && Math.abs(target - pos) < vh * 0.025) over(dir);
      else if (push === 0 && Math.abs(pos - base) < 0.5) {
        go(base);
        stop();
        return;
      }
    } else return;
    frame = requestAnimationFrame(step);
  }

  // Scrolling on during the roll carries over into the new section, so there is no dead moment when
  // you land. Only its second half counts: before that it is still the push that tipped you over.
  function carry(dy) {
    if (glide.t > 0.45 && Math.sign(dy) === dir) glide.more += dy;
  }

  function heave(d, amount) {
    if (dir !== d) {
      dir = d;
      push = 0;
      pos = window.scrollY;
    }
    push = Math.min(1, push + amount * (1.35 - 0.7 * push));
    last = performance.now();
    run();
  }

  // Would this scroll run into the edge? Returns the direction, or 0 to leave it alone.
  function blocked(dy) {
    var y = window.scrollY;
    if (dy > 0 && y < land - 2 && y + dy > foot) return 1;
    if (dy < 0 && y > foot + 2 && y + dy < land && y <= land + Math.abs(dy)) return -1;
    return 0;
  }

  // Pushing back while pushing gives way; anywhere else it starts or goes on with one
  function shove(dy, amount) {
    if (dir) {
      if (Math.sign(dy) === dir) heave(dir, amount);
      else push = Math.max(0, push - amount * 2);
      return;
    }
    var d = blocked(dy);
    var y = window.scrollY;
    // Left standing in between (by the scrollbar, say): just carry on down that side
    if (y > foot + 4 && y < land - 4) over(d || Math.sign(dy));
    else heave(d, amount);
  }

  function elsewhere() {
    return document.querySelector("dialog[open]") || root.classList.contains("veil-on");
  }

  var lastWheel = 0;
  window.addEventListener("wheel", function (e) {
    if (e.ctrlKey || e.shiftKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || elsewhere()) return;
    var now = performance.now();
    var dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1);
    if (glide && glide.t < 1) {
      e.preventDefault();
      carry(dy);
      return;
    }
    if (glide) stop(); // landed: the page is yours again
    if (!dir) {
      measure();
      if (!blocked(dy)) return;
    }
    e.preventDefault();
    var counts = Math.min(Math.abs(dy), 120, Math.max(16, now - lastWheel) * PACE);
    lastWheel = now;
    shove(dy, counts / ((dir || Math.sign(dy)) > 0 ? DOWN : UP));
  }, { passive: false });

  // Touch: the finger drags the page, heavier and heavier. Letting go early slides back.
  var touchY = null, atEdge = false, coming = 0;
  window.addEventListener("touchstart", function (e) {
    touchY = e.touches.length === 1 ? e.touches[0].clientY : null;
    atEdge = !!dir && !glide;
    coming = 0;
    holding = atEdge;
    measure();
  }, { passive: true });
  window.addEventListener("touchmove", function (e) {
    if (glide) {
      if (e.cancelable) e.preventDefault();
      if (touchY !== null && e.touches.length === 1) {
        carry(touchY - e.touches[0].clientY);
        touchY = e.touches[0].clientY;
      }
      return;
    }
    if (touchY === null || e.touches.length !== 1 || elsewhere()) return;
    var dy = touchY - e.touches[0].clientY;
    if (!dy) return;
    if (!atEdge && !blocked(dy)) {
      touchY = e.touches[0].clientY;
      return;
    }
    if (!e.cancelable) return; // the browser already owns this scroll; caught below as it coasts
    e.preventDefault();
    touchY = e.touches[0].clientY;
    atEdge = holding = true;
    shove(dy, Math.abs(dy) / (vh * (dy > 0 ? 0.4 : 0.32)));
  }, { passive: false });
  function lift() {
    if (!atEdge && !glide && touchY !== null) {
      var y = window.scrollY;
      coming = y <= foot + 2 ? 1 : y >= land - 2 ? -1 : 0;
    }
    holding = atEdge = false;
    touchY = null;
  }
  window.addEventListener("touchend", lift, { passive: true });
  window.addEventListener("touchcancel", lift, { passive: true });
  // A flick that coasts into the edge stops there
  window.addEventListener("scroll", function () {
    if (!coming || dir || elsewhere()) return;
    var y = window.scrollY;
    if (coming > 0 && y > foot + 2 && y < land) go(foot);
    else if (coming < 0 && y < land - 2 && y > foot) go(land);
  }, { passive: true });
  // A click (a link, the rail) or a new page position is never a coasting flick
  window.addEventListener("click", function () { coming = 0; }, true);

  window.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || elsewhere()) return;
    if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable], video")) return;
    var space = e.key === " ";
    if (space && e.target.closest && e.target.closest("a, button")) return;
    var d = e.key === "ArrowDown" || e.key === "PageDown" || (space && !e.shiftKey) ? 1
      : e.key === "ArrowUp" || e.key === "PageUp" || (space && e.shiftKey) ? -1 : 0;
    if (!d) return;
    if (glide) return e.preventDefault();
    var arrow = e.key.indexOf("Arrow") === 0;
    measure();
    if (!dir && !blocked(d * (arrow ? 40 : vh * 0.9))) return;
    e.preventDefault();
    // Arrows push step by step; a page key is meant to get somewhere, so it goes straight over
    if (arrow) shove(d, 0.16);
    else {
      var y = window.scrollY;
      if (d > 0 && y < foot - 4) go(foot);
      else if (d < 0 && y > land + 4) go(land);
      else over(d);
    }
  });
})();
