// The one place asset versions live. After changing a file, bump its number here; both pages
// pick it up, so index.html and resume.html never need touching for a cache refresh.
// This file itself has no version: GitHub Pages lets browsers keep it for 10 minutes at most.
(function () {
  var VERSIONS = {
    "style.css": 191,
    "lang.js": 38,
    "content.js": 37,
    "script.js": 64,
    "scene.js": 25,
    "rail.js": 14,
    "cloth.js": 8,
    "story.js": 11,
    "render.js": 26,
    "activity.js": 4,
    "edge.js": 5,
  };

  function url(file) {
    return file + "?v=" + VERSIONS[file];
  }

  // Written straight into the page while it is parsed, so stylesheets still block rendering
  // and scripts still run in order, exactly as plain tags would.
  function load(files, defer) {
    var html = "";
    for (var i = 0; i < files.length; i++) {
      var file = files[i];
      html += /\.css$/.test(file)
        ? '<link rel="stylesheet" href="' + url(file) + '">'
        : '<script src="' + url(file) + '"' + (defer ? " defer" : "") + "></scr" + "ipt>";
    }
    document.write(html);
  }

  window.loadAssets = function () {
    load(arguments, false);
  };
  window.loadAssets.defer = function () {
    load(arguments, true);
  };
})();
