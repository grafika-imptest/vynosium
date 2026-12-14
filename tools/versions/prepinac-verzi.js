/*
 * Přepínač verzí návrhu Výnosium — vlevo dole na každé stránce.
 *
 * Jeden soubor pro všechny verze: publish skript ho vloží do každého HTML
 * a doplní do něj seznam stránek jednotlivých verzí (__VERZE_DATA__).
 * Odkaz vede na stejnou stránku v jiné verzi; když tam neexistuje, na její
 * obdobu (aliases), jinak na úvod té verze.
 *
 * Shadow DOM, aby přepínač nerozbily globální styly žádné z verzí
 * (Tailwind preflight resetuje tlačítka i písmo).
 */
(function () {
  "use strict";
  var DATA = __VERZE_DATA__;
  var STORAGE = "vynosium.prepinac.sbaleno";

  function currentVersion() {
    var path = location.pathname;
    var rest = path.indexOf(DATA.base) === 0 ? path.slice(DATA.base.length) : path;
    if (rest === "") rest = "/";
    for (var i = 0; i < DATA.versions.length; i++) {
      var v = DATA.versions[i];
      if (!v.path) continue;
      var prefix = "/" + v.path + "/";
      if (rest === "/" + v.path || rest.indexOf(prefix) === 0) {
        return { version: v, sub: rest.slice(prefix.length - 1) || "/" };
      }
    }
    var root = DATA.versions.filter(function (v) { return !v.path; })[0];
    return { version: root, sub: rest };
  }

  function normalise(sub) {
    if (sub.slice(-1) !== "/") sub += "/";
    return sub.replace(/index\.html\/$/, "");
  }

  function hrefFor(target, sub) {
    var pages = DATA.pages[target.id] || [];
    var has = function (p) { return pages.indexOf(p) !== -1; };
    var wanted = normalise(sub);
    var chosen = "/";

    if (has(wanted)) {
      chosen = wanted;
    } else {
      // Same page under another name, or its section (e.g. a detail whose
      // slug differs between versions falls back to the listing).
      var candidates = [wanted, "/" + wanted.split("/")[1] + "/"];
      outer: for (var c = 0; c < candidates.length; c++) {
        for (var a = 0; a < DATA.aliases.length; a++) {
          var group = DATA.aliases[a];
          if (group.indexOf(candidates[c]) === -1) continue;
          for (var g = 0; g < group.length; g++) {
            if (has(group[g])) { chosen = group[g]; break outer; }
          }
        }
      }
    }
    return DATA.base + (target.path ? "/" + target.path : "") + chosen;
  }

  var refresh = null;

  function build() {
    if (document.getElementById("vynosium-prepinac")) return;
    var here = currentVersion();
    var host = document.createElement("div");
    host.id = "vynosium-prepinac";
    var root = host.attachShadow({ mode: "open" });
    var collapsed = false;
    try { collapsed = localStorage.getItem(STORAGE) === "1"; } catch (e) {}

    var style =
      ":host{all:initial}" +
      ".box{position:fixed;left:16px;bottom:16px;z-index:2147483000;font:500 13px/1.3 system-ui,-apple-system,'Segoe UI',sans-serif;color:#fff;background:#1d1b36;border-radius:16px;box-shadow:0 12px 32px -12px rgba(0,0,0,.55);padding:10px 10px 10px 14px;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 32px)}" +
      "@media (max-width:1023px){.box{bottom:96px}}" +
      ".lbl{display:flex;flex-direction:column;min-width:0}" +
      ".lbl b{font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase;opacity:.6}" +
      ".lbl span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px}" +
      ".tabs{display:flex;gap:4px;background:rgba(255,255,255,.1);border-radius:999px;padding:3px}" +
      "a{display:inline-flex;align-items:center;justify-content:center;min-width:36px;height:32px;padding:0 10px;border-radius:999px;color:#fff;text-decoration:none;font-weight:700}" +
      "a:hover{background:rgba(255,255,255,.14)}" +
      "a[aria-current]{background:#ff7a59;color:#1d1b36}" +
      "a:focus-visible,button:focus-visible{outline:2px solid #ffd25e;outline-offset:2px}" +
      "button{all:unset;cursor:pointer;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;opacity:.7}" +
      "button:hover{opacity:1;background:rgba(255,255,255,.12)}" +
      ".mini{padding:8px 12px;gap:6px;cursor:pointer}" +
      "@media (max-width:520px){.lbl span{display:none}}";

    function render() {
      var html = "<style>" + style + "</style>";
      if (collapsed) {
        html +=
          '<div class="box mini" role="button" tabindex="0" aria-label="Rozbalit přepínač verzí">' +
          "<strong>" + here.version.label + "</strong><span aria-hidden>▴</span></div>";
      } else {
        html += '<nav class="box" aria-label="Verze návrhu">';
        html += '<div class="lbl"><b>Verze návrhu</b><span>' + here.version.note + "</span></div>";
        html += '<div class="tabs">';
        var ordered = DATA.versions.slice().sort(function (a, b) { return a.id < b.id ? -1 : 1; });
        for (var i = 0; i < ordered.length; i++) {
          var v = ordered[i];
          var active = v.id === here.version.id;
          html +=
            '<a href="' + (active ? "#" : hrefFor(v, here.sub)) + '"' +
            (active ? ' aria-current="page"' : "") +
            ' title="' + v.label + " · " + v.note + '">' + v.label.replace("Verze ", "") + "</a>";
        }
        html += "</div>";
        html += '<button type="button" aria-label="Sbalit přepínač verzí">✕</button></nav>';
      }
      root.innerHTML = html;

      var toggle = root.querySelector(collapsed ? ".mini" : "button");
      var flip = function () {
        collapsed = !collapsed;
        try { localStorage.setItem(STORAGE, collapsed ? "1" : "0"); } catch (e) {}
        render();
      };
      toggle.addEventListener("click", flip);
      toggle.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
      });
      var current = root.querySelector("a[aria-current]");
      if (current) current.addEventListener("click", function (e) { e.preventDefault(); });
    }

    render();
    document.body.appendChild(host);

    // Client-side navigation (Next.js links) changes the page without a
    // reload: recompute the targets, and put the host back if a re-render
    // of the page dropped it.
    refresh = function () {
      here = currentVersion();
      if (!host.isConnected) document.body.appendChild(host);
      render();
    };
  }

  ["pushState", "replaceState"].forEach(function (name) {
    var original = history[name];
    history[name] = function () {
      var result = original.apply(this, arguments);
      if (refresh) setTimeout(refresh, 0);
      return result;
    };
  });
  window.addEventListener("popstate", function () {
    if (refresh) setTimeout(refresh, 0);
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
