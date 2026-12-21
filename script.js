(function () {
  "use strict";

  var root = document.documentElement;
  var PAGES = ["index", "resume"];
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nativeTransitions = "onpagereveal" in window;

  // The front page intro stays hidden from the first paint until its fonts are in, so it never
  // flashes in a stand-in font before it plays (see startIntro below). A safety timer shows it anyway.
  if ("IntersectionObserver" in window && !reduceMotion) {
    root.classList.add("hello-wait");
    setTimeout(function () { root.classList.remove("hello-wait"); }, 3000);
  }

  function store(kind, key, value) {
    try {
      if (value === undefined) return window[kind].getItem(key);
      if (value === null) window[kind].removeItem(key);
      else window[kind].setItem(key, value);
    } catch (e) {
      return null;
    }
  }

  function pageIndex(href) {
    var url = new URL(href, location.href);
    if (url.origin !== location.origin) return -1;
    var name = url.pathname.split("/").pop().replace(/\.html$/, "") || "index";
    return PAGES.indexOf(name);
  }

  var here = pageIndex(location.href);

  // A choice made with the toggle wins; otherwise the page follows the browser/system setting (light or
  // dark), also when that changes while the page is open. This runs in <head>, before the first paint.
  // Light mode is being reworked on its own branch. Until it is ready the site is dark only, and the
  // theme switch just says "coming soon" and changes nothing. Set to false to bring light mode back.
  var LIGHT_SOON = true;
  var savedTheme = store("localStorage", "colorTheme");
  var systemDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function pickTheme() {
    if (LIGHT_SOON) return "dark";
    if (savedTheme === "dark" || savedTheme === "light") return savedTheme;
    return systemDark && systemDark.matches ? "dark" : "light";
  }
  root.dataset.theme = pickTheme();
  if (systemDark && systemDark.addEventListener) {
    systemDark.addEventListener("change", function () {
      if (LIGHT_SOON) return;
      if (savedTheme === "dark" || savedTheme === "light") return;
      root.dataset.theme = pickTheme();
      document.dispatchEvent(new CustomEvent("theme:changed"));
    });
  }
  var t = window.I18N ? window.I18N.t : function (key, english) {
    return english;
  };

  function currentTheme() {
    return root.dataset.theme;
  }

  // Heavy effects (the scenery's animation, the WebGL portrait) wait until the page has loaded and
  // any page-to-page slide has finished, so they don't compete with it. Scripts call
  // whenSettled(fn) to start then.
  var waiting = 1, settled = false, onSettle = [];
  function release() {
    if (--waiting > 0 || settled) return;
    settled = true;
    onSettle.forEach(function (fn) {
      fn();
    });
  }
  function holdUntil(done) {
    waiting++;
    done(release);
  }
  window.whenSettled = function (fn) {
    if (settled) fn();
    else onSettle.push(fn);
  };
  window.addEventListener("load", function () {
    setTimeout(release, 150);
  });

  function directionFrom(from) {
    if (from < 0 || here < 0 || from === here) return null;
    return from < here ? "forward" : "back";
  }

  if (nativeTransitions) {
    window.addEventListener("pageswap", function () {
      store("sessionStorage", "fromPage", String(here));
    });

    window.addEventListener("pagereveal", function (e) {
      if (!e.viewTransition) return;
      var raw = store("sessionStorage", "fromPage");
      store("sessionStorage", "fromPage", null);
      var dir = directionFrom(raw === null ? -1 : Number(raw));
      if (!dir) {
        // Skipping rejects the transition's "ready" promise; that's expected, so don't report it.
        e.viewTransition.ready.catch(function () {});
        e.viewTransition.skipTransition();
        return;
      }
      root.dataset.dir = dir;
      holdUntil(function (done) {
        e.viewTransition.finished.finally(function () {
          delete root.dataset.dir;
          done();
        });
      });
    });
  } else if (!reduceMotion) {
    var from = store("sessionStorage", "fromPage");
    store("sessionStorage", "fromPage", null);
    var enterDir = directionFrom(from === null ? -1 : Number(from));
    if (enterDir) {
      root.classList.add("fallback-enter-" + enterDir);
      holdUntil(function (done) {
        setTimeout(function () {
          root.classList.remove("fallback-enter-" + enterDir);
          done();
        }, 600);
      });
    }

    document.addEventListener("click", function (e) {
      var link = e.target.closest && e.target.closest("a[href]");
      if (!link || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === "_blank") return;
      var to = pageIndex(link.href);
      if (to < 0 || to === here) return;
      e.preventDefault();
      store("sessionStorage", "fromPage", String(here));
      root.classList.add("fallback-leave-" + (to > here ? "forward" : "back"));
      setTimeout(function () {
        location.href = link.href;
      }, 280);
    });

    window.addEventListener("pageshow", function (e) {
      if (e.persisted) root.classList.remove("fallback-leave-forward", "fallback-leave-back");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    // The nav is invisible at the top. On the front page it frosts over once the start screen's content slides
    // under it (and stays so from the second scene on, .scene-onward from scene.js); on pages
    // without scenery it frosts as soon as you scroll.
    var bar = document.querySelector(".site-nav");
    var start = document.querySelector(".start");
    if (bar && (start || !document.querySelector(".scene"))) {
      var frost = function () {
        bar.classList.toggle("is-solid", start ? start.getBoundingClientRect().top < bar.offsetHeight : window.scrollY > 8);
      };
      frost();
      window.addEventListener("scroll", frost, { passive: true });
      window.addEventListener("resize", frost);
    }

    var toggle = document.querySelector(".theme-toggle");
    if (toggle && LIGHT_SOON) {
      // The switch stays in place but only shows its note: on hover, on keyboard focus, or for a
      // moment after a tap on touch screens.
      var soon = t("theme.soon", "Light mode coming soon");
      toggle.classList.add("is-soon");
      toggle.dataset.soon = soon;
      toggle.setAttribute("aria-label", soon);
      toggle.setAttribute("aria-disabled", "true");
      var hideSoon;
      toggle.addEventListener("click", function () {
        toggle.classList.add("is-showing");
        clearTimeout(hideSoon);
        hideSoon = setTimeout(function () {
          toggle.classList.remove("is-showing");
        }, 2200);
      });
    } else if (toggle) {
      var labelToggle = function () {
        toggle.setAttribute("aria-label", currentTheme() === "dark"
          ? t("theme.toLight", "Switch to light mode")
          : t("theme.toDark", "Switch to dark mode"));
      };
      toggle.addEventListener("click", function () {
        var next = currentTheme() === "dark" ? "light" : "dark";
        root.dataset.theme = next;
        savedTheme = next;
        store("localStorage", "colorTheme", next);
        labelToggle();
      });
      labelToggle();
      document.addEventListener("theme:changed", labelToggle);
    }

    // Language toggle: it shows the language you'd switch to
    var langToggle = document.querySelector(".lang-toggle");
    if (langToggle && window.I18N) {
      langToggle.addEventListener("click", function () {
        window.I18N.set(window.I18N.lang === "da" ? "en" : "da");
      });
    }

    var reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !reduceMotion) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px" }
      );
      reveals.forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in");
        else io.observe(el);
      });
      root.classList.add("reveal-ready");

      // Safety net: anything in view or already scrolled past is shown, even if the observer
      // missed it (fast scrolls, nav jumps, a tab that was in the background).
      var sweep = function () {
        reveals.forEach(function (el) {
          if (!el.classList.contains("in") && el.getBoundingClientRect().top < window.innerHeight) {
            el.classList.add("in");
            io.unobserve(el);
          }
        });
      };
      window.addEventListener("scroll", sweep, { passive: true });
      window.addEventListener("hashchange", sweep);
      window.addEventListener("load", sweep);

      // The intro plays once when the page opens (see "The intro's heading" in style.css): .is-in on
      // .hero fades the name, the paragraph and the portrait in, once the paragraph's drop cap font
      // is in so nothing flashes in a stand-in font.
      var hero = document.querySelector(".hero");
      if (hero) {
        var startIntro = function () {
          if (startIntro.done) return;
          startIntro.done = true;
          root.classList.remove("hello-wait");
          hero.classList.add("is-in");
        };
        var fontsIn = document.fonts && document.fonts.load
          ? document.fonts.load('900 1em "Playfair Display"', "IJ")
          : Promise.resolve();
        var settle = new Promise(function (resolve) { setTimeout(resolve, 120); });
        Promise.all([fontsIn, settle]).then(startIntro, startIntro);
        setTimeout(startIntro, 2500);
      }
    }

    // Portfolio filters (tagged GitHub repos are added to the same grid later, see render.js).
    // Freelance is the default view and "All" sits last in the row; under any other filter a
    // button below the grid offers the full list.
    var filters = document.querySelectorAll(".filter");
    var grid = document.querySelector("#work [data-projects]");
    var showAll = document.querySelector("[data-show-all]");
    function allProjects() {
      return document.querySelectorAll("[data-projects] .project[data-tags]");
    }
    // The grid's cards only (on phones a divider label sits between the featured cards and the rest)
    function gridCards() {
      return grid ? Array.prototype.filter.call(grid.children, function (c) {
        return c.classList.contains("project");
      }) : [];
    }
    var divider = document.createElement("p");
    divider.className = "grid-divider";
    divider.setAttribute("aria-hidden", "true");
    divider.textContent = t("work.more", "More projects");
    function filterButton(tag) {
      for (var i = 0; i < filters.length; i++) if (filters[i].dataset.filter === tag) return filters[i];
      return null;
    }
    function updateShowAll(tag) {
      if (!grid || !showAll) return;
      var total = gridCards().length;
      var shown = gridCards().filter(function (p) {
        return !p.hidden;
      }).length;
      showAll.parentElement.hidden = tag === "all" || shown === total;
      showAll.textContent = t("showAll", "Show all {n} projects").replace("{n}", total);
    }
    // Mixed card sizes on a 24-column grid (style.css: --span on wide screens, data-wide/data-fill on
    // two-column screens). Under "All", the featured cards keep fixed slots in priority order: 1st biggest
    // with the 2nd beside it, then 3rd (bottom left), 4th, and the 5th and 6th as an equal pair. Under a
    // filter, the first two cards open as a big pair. Everything else gets mixed rows of 3 or 4.
    // No card is narrower than 5/24 of the row.
    var FEATURED_SLOTS = [14, 10, 8, 6, 5, 5];
    var ROWS = [[6, 6, 6, 6], [8, 5, 5, 6], [10, 7, 7], [5, 7, 6, 6], [8, 8, 8], [6, 5, 5, 8], [7, 7, 10]];
    var EVEN = [[24], [12, 12], [8, 8, 8], [6, 6, 6, 6]];
    function layoutProjects(tag) {
      if (!grid) return;
      var cards = gridCards().filter(function (p) {
        p.removeAttribute("data-span");
        p.removeAttribute("data-wide");
        p.removeAttribute("data-fill");
        p.style.removeProperty("--span");
        return !p.hidden;
      });
      var spans = [];
      var i = 0;
      if (tag === "all") {
        while (i < cards.length && i < FEATURED_SLOTS.length && cards[i].hasAttribute("data-featured")) spans.push(FEATURED_SLOTS[i++]);
        // Fewer featured cards than slots (e.g. one was unfeatured): mixed rows for all of them instead
        if (i < FEATURED_SLOTS.length && i < cards.length) {
          spans = [];
          i = 0;
        }
      } else if (cards.length >= 4) {
        spans = [14, 10];
        i = 2;
      }
      for (var row = 0; i < cards.length; row++) {
        var left = cards.length - i;
        var pattern = left <= 4 ? EVEN[left - 1] : ROWS[row % ROWS.length];
        if (left - pattern.length === 1) pattern = EVEN[2]; // never leave one card alone on the last row
        spans = spans.concat(pattern);
        i += pattern.length;
      }
      spans.forEach(function (span, k) {
        var p = cards[k];
        p.dataset.span = span;
        p.style.setProperty("--span", span);
        if (span >= 14) p.dataset.wide = "";
      });
      // Two-column screens: a lone half-width card at the end of the grid takes the whole row
      var halves = cards.filter(function (p) {
        return !p.hasAttribute("data-wide");
      });
      if (halves.length % 2) halves[halves.length - 1].dataset.fill = "";
      // Phones: every card sits two to a row, the featured ones first and taller, then a "More projects"
      // label and the rest as smaller cards. With an odd number of featured cards the first (top priority)
      // opens across the whole row, so the others pair up and the label never starts beside a card.
      var big = cards.filter(function (p) {
        p.removeAttribute("data-phone-fill");
        return p.hasAttribute("data-featured");
      });
      var small = cards.filter(function (p) {
        return !p.hasAttribute("data-featured");
      });
      if (big.length % 2 && small.length) big[0].dataset.phoneFill = "";
      if (big.length && small.length) grid.insertBefore(divider, small[0]);
      else if (divider.parentNode) divider.parentNode.removeChild(divider);
    }
    // Projects marked for "All" only carry no filter tags (content.js, render.js), so every filter skips them.
    function applyFilter(btn) {
      var tag = btn.dataset.filter;
      filters.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      allProjects().forEach(function (p) {
        p.hidden = tag !== "all" && p.dataset.tags.split(" ").indexOf(tag) === -1;
      });
      currentFilter = btn;
      updateShowAll(tag);
      layoutProjects(tag);
    }
    var currentFilter = null;
    // GitHub repos arrive after the page has loaded: filter them and update the count.
    document.addEventListener("projects:added", function () {
      if (currentFilter) applyFilter(currentFilter);
    });
    if (showAll) {
      showAll.addEventListener("click", function () {
        var all = filterButton("all");
        if (all) all.click();
      });
    }
    // Links elsewhere on the page (like the quick-facts cards) can jump to the portfolio pre-filtered.
    document.querySelectorAll("[data-filter-link]").forEach(function (link) {
      link.addEventListener("click", function () {
        var btn = filterButton(link.dataset.filterLink);
        if (btn) btn.click();
      });
    });

    // The page opens on Freelance; ?filter=all (or another filter) in a link opens that one instead.
    var DEFAULT_FILTER = "personal";
    var initialButton = filterButton(new URLSearchParams(location.search).get("filter") || DEFAULT_FILTER) || filterButton(DEFAULT_FILTER);
    if (initialButton) applyFilter(initialButton);
    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var url = new URL(location.href);
        if (btn.dataset.filter === DEFAULT_FILTER) url.searchParams.delete("filter");
        else url.searchParams.set("filter", btn.dataset.filter);
        history.replaceState(null, "", url);
        if (reduceMotion) return applyFilter(btn);
        // FLIP on the real cards (not a view transition): they stay live, so they can be hovered while
        // they glide, and nothing is lifted above the rail or the top bar.
        var before = new Map();
        allProjects().forEach(function (p) {
          if (p.offsetParent) before.set(p, p.getBoundingClientRect());
        });
        flights.forEach(function (a) {
          a.cancel();
        });
        flights = [];
        applyFilter(btn);
        allProjects().forEach(function (p) {
          if (!p.offsetParent) return;
          p.classList.add("in"); // shown straight away, not left waiting for the scroll reveal
          var from = before.get(p);
          var to = p.getBoundingClientRect();
          if (!from) {
            flights.push(p.animate([{ opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1 }], { duration: 320, easing: "ease-out" }));
            return;
          }
          var dx = from.left - to.left, dy = from.top - to.top;
          if (!dx && !dy) return;
          flights.push(p.animate([{ translate: dx + "px " + dy + "px" }, { translate: "0 0" }], { duration: 450, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }));
        });
      });
    });
    var flights = [];

    // Hobby neon signs: each icon is written once in the HTML; here it becomes three layers, the unlit
    // glass tube, the coloured glow and the white-hot core, and every tube gets its place in the
    // lighting order (--i). Hover lights a sign; on touch screens it lights as it scrolls into view.
    document.querySelectorAll(".hobby-art .neon").forEach(function (tube) {
      Array.prototype.forEach.call(tube.children, function (el, i) {
        el.style.setProperty("--i", i);
      });
      tube.classList.add("art-base");
      ["art-glow", "art-core"].forEach(function (cls) {
        var copy = tube.cloneNode(true);
        copy.setAttribute("class", "neon " + cls);
        tube.parentNode.appendChild(copy);
      });
    });
    if (window.matchMedia("(hover: none)").matches && "IntersectionObserver" in window) {
      var signs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) e.target.classList.add("is-lit");
        });
      }, { threshold: 0.6 });
      document.querySelectorAll(".hobby").forEach(function (h) {
        signs.observe(h);
      });
    }

    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  });
})();
