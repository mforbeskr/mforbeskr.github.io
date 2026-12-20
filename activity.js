// Live GitHub activity at the foot of the start screen: a small contribution graph, a few numbers,
// and the latest public activity written out like a git log.
// The graph has no official API, so it comes from github-contributions-api.jogruber.de (reads the public
// profile, the same count GitHub shows, and allows browsers to ask). The log comes from activity.json on
// the activity-data branch, which a GitHub Action (.github/workflows/activity.yml, tools/gen-activity.mjs)
// rebuilds every 30 minutes from the repos themselves, private ones included but unnamed. If that file
// can't be read, GitHub's public events feed is used instead (it lags and has no private repos).
// Both are kept for a while in the browser session; if neither can be reached the block stays hidden.
// While the tab is open and visible it stays live: the log is checked every 10 minutes and the graph
// every 30, only what changed is redrawn, and the "5m / 2h" ages keep counting.
(function () {
  "use strict";

  var box = document.querySelector("[data-gh-live]");
  var site = window.SITE;
  if (!box || !site || !site.github) return;

  var i18n = window.I18N || { lang: "en", t: function (k, en) { return en; } };
  var t = i18n.t;
  var da = i18n.lang === "da";
  var locale = da ? "da-DK" : "en-GB";
  var user = site.github.user;

  function cached(key, maxAge, url) {
    try {
      var hit = JSON.parse(sessionStorage.getItem(key));
      if (hit && hit.user === user && Date.now() - hit.at < maxAge) return Promise.resolve(hit.data);
    } catch (e) {}
    return fetch(url)
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then(function (data) {
        try {
          sessionStorage.setItem(key, JSON.stringify({ user: user, at: Date.now(), data: data }));
        } catch (e) {}
        return data;
      });
  }

  var noon = function (iso) {
    return new Date(iso + "T12:00:00");
  };

  // ---- The graph and the numbers ----
  var graph = box.querySelector(".gh-graph");
  var weeks = [];
  var shown = 0;
  var graphSig = "";

  // As many of the latest weeks as fit; the cell size and gap come from style.css (--cell, --gap)
  function draw() {
    if (!weeks.length) return;
    var css = getComputedStyle(graph);
    var gap = parseFloat(css.getPropertyValue("--gap")) || 3, cell = parseFloat(css.getPropertyValue("--cell")) || 10;
    var n = Math.max(10, Math.min(weeks.length, Math.floor((graph.clientWidth + gap) / (cell + gap))));
    if (n === shown) return;
    shown = n;
    var html = "";
    var lastMonth = -1;
    weeks.slice(-n).forEach(function (week, c) {
      var first = noon(week[0].date);
      var label = "";
      if (first.getMonth() !== lastMonth) {
        if (lastMonth !== -1 && c < n - 2) label = first.toLocaleDateString(locale, { month: "short" }).replace(".", "");
        lastMonth = first.getMonth();
      }
      html += '<div class="gh-week" style="--c:' + c + '"><span class="gh-month">' + label + "</span>";
      week.forEach(function (d) {
        var tip = (d.count === 1 ? t("gh.one", "1 contribution") : t("gh.many", "{n} contributions").replace("{n}", d.count)) +
          " · " + noon(d.date).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
        html += '<i class="gh-day" data-level="' + d.level + '" title="' + tip + '"></i>';
      });
      html += "</div>";
    });
    graph.innerHTML = html;
  }

  function showGraph(data) {
    var today = new Date().toISOString().slice(0, 10);
    var days = (data.contributions || []).filter(function (d) {
      return d.date <= today;
    });
    if (!days.length) return false;
    // Unchanged since the last look: keep what is drawn
    var sig = days[0].date + days.map(function (d) { return d.count; }).join(",");
    if (sig === graphSig) return true;
    graphSig = sig;
    shown = 0;
    weeks = [];
    var week = [];
    days.forEach(function (d) {
      if (noon(d.date).getDay() === 0 && week.length) {
        weeks.push(week);
        week = [];
      }
      week.push(d);
    });
    if (week.length) weeks.push(week);
    if (weeks[0].length < 7) weeks.shift();

    var best = 0, run = 0;
    days.forEach(function (d) {
      run = d.count > 0 ? run + 1 : 0;
      if (run > best) best = run;
    });
    var thisWeek = weeks[weeks.length - 1].reduce(function (a, d) { return a + d.count; }, 0);
    var total = data.total && data.total.lastYear != null ? data.total.lastYear : days.reduce(function (a, d) { return a + d.count; }, 0);
    var set = function (name, value) {
      var el = box.querySelector('[data-gh="' + name + '"]');
      if (el) el.textContent = value.toLocaleString(locale);
    };
    set("total", total);
    set("week", thisWeek);
    set("best", best);
    return true;
  }

  // ---- The log: public events, newest first, one short line each ----
  var lines = box.querySelector(".gh-lines");
  var known = null; // the lines on screen, so a refresh can tell which ones are new

  function ago(when) {
    var m = Math.max(1, Math.round((Date.now() - new Date(when)) / 6e4));
    if (m < 60) return m + "m";
    var h = Math.round(m / 60);
    if (h < 24) return h + (da ? "t" : "h");
    return Math.round(h / 24) + "d";
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function cut(s, n) {
    return s.length > n ? s.slice(0, n - 1) + "…" : s;
  }

  // One line per event, in short git-like English (the same in both languages, like a terminal)
  function line(e) {
    var p = e.payload || {};
    var hidden = e.private || !e.repo.name;
    var repo = hidden ? 'a <span class="r">private repo</span>' : '<span class="r">' + esc(e.repo.name.split("/").pop()) + "</span>";
    var verb = function (v) { return '<span class="v">' + v + "</span> "; };
    var hash = function (h) { return '<span class="h">' + esc(h) + "</span>"; };
    var ref = function (r) { return '<span class="b">' + esc(cut(r || "", 26)) + "</span>"; };
    switch (e.type) {
      case "PushEvent":
        if (p.size > 1) return verb("pushed") + hash(p.size + " commits") + " to " + repo;
        return verb("committed") + hash((p.head || "").slice(0, 7)) + " to " + repo;
      case "PullRequestEvent":
        var pr = hash("#" + p.number);
        if (p.action === "merged" || (p.action === "closed" && p.pull_request && p.pull_request.merged)) return verb("merged") + "PR " + pr + " into " + repo;
        if (p.action === "opened") return verb("opened") + "PR " + pr + " in " + repo;
        if (p.action === "closed") return verb("closed") + "PR " + pr + " in " + repo;
        return null;
      case "PullRequestReviewEvent":
        return verb("reviewed") + "PR " + hash("#" + (p.pull_request ? p.pull_request.number : "")) + " in " + repo;
      case "CreateEvent":
        if (p.ref_type === "repository") return verb("created") + (hidden ? repo : "repo " + repo);
        return verb("branched") + ref(p.ref) + " in " + repo;
      case "DeleteEvent":
        return verb("deleted") + ref(p.ref) + " in " + repo;
      case "IssuesEvent":
        return verb(p.action === "closed" ? "closed" : p.action === "opened" ? "opened" : esc(p.action)) + "issue " + hash("#" + (p.issue ? p.issue.number : "")) + " in " + repo;
      case "IssueCommentEvent":
        return verb("commented") + "on " + hash("#" + (p.issue ? p.issue.number : "")) + " in " + repo;
      case "ReleaseEvent":
        return verb("released") + hash(p.release ? p.release.tag_name : "") + " in " + repo;
      case "WatchEvent":
        return verb("starred") + repo;
      case "ForkEvent":
        return verb("forked") + repo;
      case "PublicEvent":
        return verb("published") + repo;
      default:
        return null;
    }
  }

  // The newest 6, printed oldest first like a terminal, so the latest sits just above the cursor
  function showLog(events) {
    var picked = [];
    events
      .slice()
      .sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; })
      .forEach(function (e) {
        if (picked.length >= 6) return;
        var l = line(e);
        if (l) picked.push({ at: e.created_at, html: l });
      });
    if (!picked.length) return false;
    var before = known;
    var changed = !before;
    known = {};
    picked.forEach(function (p) {
      known[p.at + p.html] = true;
      if (before && !before[p.at + p.html]) changed = true;
    });
    if (before && Object.keys(before).length !== picked.length) changed = true;
    if (!changed) return true;
    var out = picked.reverse().map(function (p, i) {
      var fresh = before && !before[p.at + p.html] ? ' class="is-new"' : "";
      return "<li" + fresh + ' style="--n:' + i + '"><span class="when" data-at="' + esc(p.at) + '">' + ago(p.at) + '</span><span class="what">' + p.html + "</span></li>";
    });
    lines.innerHTML = out.join("") + '<li class="gh-cursor" style="--n:' + out.length + '"><span class="when"></span><span class="what">$ <i></i></span></li>';
    return true;
  }

  function ages() {
    Array.prototype.forEach.call(lines.querySelectorAll(".when[data-at]"), function (el) {
      el.textContent = ago(el.getAttribute("data-at"));
    });
  }

  var hour = 36e5;
  var GRAPH_EVERY = hour / 2;
  var LOG_EVERY = hour / 6;

  function getGraph() {
    return cached("githubActivity", GRAPH_EVERY, "https://github-contributions-api.jogruber.de/v4/" + encodeURIComponent(user) + "?y=last").then(showGraph, function () { return false; });
  }

  function getLog() {
    return cached("githubLog", LOG_EVERY, "https://raw.githubusercontent.com/" + encodeURIComponent(user) + "/" + encodeURIComponent(user) + ".github.io/activity-data/activity.json")
      .then(function (data) { return showLog(data.events || []); })
      .catch(function () { return false; })
      .then(function (ok) {
        return ok || cached("githubEvents", LOG_EVERY, "https://api.github.com/users/" + encodeURIComponent(user) + "/events/public?per_page=40").then(showLog, function () { return false; });
      });
  }

  Promise.all([getGraph(), getLog()]).then(function (ok) {
    if (!ok[0] && !ok[1]) return;
    box.classList.toggle("no-graph", !ok[0]);
    box.classList.toggle("no-log", !ok[1]);
    box.hidden = false;
    draw();
    var queued = false;
    window.addEventListener("resize", function () {
      if (queued) return;
      queued = true;
      setTimeout(function () {
        queued = false;
        draw();
      }, 150);
    });
    // The squares light up week by week and the log types itself out, the first time it comes into view
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        box.classList.add("is-on");
        io.disconnect();
      }, { threshold: 0.3 });
      io.observe(box);
    } else box.classList.add("is-on");

    // Live while the tab is visible; a hidden tab asks for nothing. A failed check keeps what is shown.
    var next = { graph: Date.now() + GRAPH_EVERY, log: Date.now() + LOG_EVERY };
    function tick() {
      if (document.hidden) return;
      var now = Date.now();
      if (now >= next.log) {
        next.log = now + LOG_EVERY;
        getLog().then(function (ok) {
          if (ok) box.classList.remove("no-log");
        });
      }
      if (now >= next.graph) {
        next.graph = now + GRAPH_EVERY;
        getGraph().then(function (ok) {
          if (!ok) return;
          box.classList.remove("no-graph");
          draw();
        });
      }
      ages();
    }
    setInterval(tick, 6e4);
    document.addEventListener("visibilitychange", tick);
  });
})();
