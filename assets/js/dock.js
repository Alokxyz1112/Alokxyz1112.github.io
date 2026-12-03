/* The dock. A small live pill at the top of the page that follows what you are reading.
   Sections opt in with data-dock="kind|title|subtitle|value". *word* is set in italic.
   Progressive: without this script the panel of links is simply shown as a bar. */
(function () {
  "use strict";
  var dock = document.getElementById("dock");
  if (!dock) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hoverOk = window.matchMedia("(hover: hover) and (pointer: fine)");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var btn = $("#dockBtn"), panel = $("#dockPanel"), faces = $("#dockFaces");
  var LOGO = dock.getAttribute("data-logo");

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function fmt(s) { return esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
  var text = function (d) { return '<span class="d-t"><b>' + fmt(d.t) + '</b><small>' + fmt(d.s) + '</small></span>'; };
  var BOLT = '<span class="d-bolt"><svg viewBox="0 0 16 16"><path d="M9 1 3 9h4l-1 6 6-8H8z"/></svg></span>';
  var kinds = {
    logo: function (d) { return '<img class="d-logo" src="' + LOGO + '" alt="" width="32" height="32">' + text(d) + '<span class="d-dot"></span>'; },
    eq:   function (d) { return '<span class="d-art"></span>' + text(d) + '<span class="d-eq"><i></i><i></i><i></i><i></i></span>'; },
    ring: function (d) { return '<span class="d-ring"></span>' + text(d) + '<span class="d-mono" data-tick>' + esc(d.v || "24:59") + '</span>'; },
    cal:  function (d) { return '<span class="d-cal">' + esc(d.n || "10") + '</span>' + text(d) + '<span class="d-join">' + esc(d.v || "Join") + '</span>'; },
    icon: function (d) { return '<img class="d-logo" src="' + (dock.getAttribute("data-root") || "") + esc(d.n) + '" alt="" width="32" height="32">' + text(d) + '<span class="d-tag">' + esc(d.v) + '</span>'; },
    bolt: function (d) { return BOLT + text(d) + '<span class="d-mono">' + esc(d.v || "82%") + '</span>'; }
  };

  var current = "";
  function setFace(raw) {
    if (raw === current) return;
    current = raw;
    var p = raw.split("|"), d = { k: p[0], t: p[1] || "", s: p[2] || "", v: p[3] || "", n: p[4] || "" };
    var make = kinds[d.k] || kinds.logo;
    var face = document.createElement("span");
    face.className = "dock-face";
    face.innerHTML = make(d);
    var old = $$(".dock-face", faces);
    if (!old.length || reduce.matches) {
      faces.innerHTML = ""; faces.appendChild(face); return;
    }
    face.classList.add("is-in");
    old.forEach(function (o) { o.classList.remove("is-in"); o.classList.add("is-out"); setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 220); });
    faces.appendChild(face);
    btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
  }

  // follow the section in view
  var secs = $$("[data-dock]");
  if (secs.length) {
    setFace(secs[0].getAttribute("data-dock"));
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setFace(e.target.getAttribute("data-dock")); });
      }, { rootMargin: "-42% 0px -52% 0px" });
      secs.forEach(function (s) { io.observe(s); });
    }
  }

  // the focus countdown actually counts
  if (!reduce.matches) {
    var left = 24 * 60 + 59;
    setInterval(function () {
      if (document.hidden) return;
      left = left > 0 ? left - 1 : 24 * 60 + 59;
      var t = String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0");
      $$("[data-tick]").forEach(function (n) { n.textContent = t; });
    }, 1000);
  }

  // open and close
  var open = false, hoverT = 0;
  function setOpen(v) {
    open = v; dock.setAttribute("data-open", v ? "true" : "false");
    btn.setAttribute("aria-expanded", v ? "true" : "false");
  }
  btn.addEventListener("click", function () { setOpen(!open); });
  if (hoverOk.matches) {
    dock.addEventListener("pointerenter", function () { clearTimeout(hoverT); hoverT = setTimeout(function () { setOpen(true); }, 140); });
    dock.addEventListener("pointerleave", function () { clearTimeout(hoverT); hoverT = setTimeout(function () { setOpen(false); }, 260); });
  }
  document.addEventListener("pointerdown", function (e) { if (open && !dock.contains(e.target)) setOpen(false); });
  dock.addEventListener("focusout", function (e) { if (open && e.relatedTarget && !dock.contains(e.relatedTarget)) setOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) { setOpen(false); btn.focus(); } });
  $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { if (a.getAttribute("href").charAt(0) === "#" || a.target !== "_blank") setOpen(false); }); });
  $$("#dockPanel li").forEach(function (li, i) { li.style.setProperty("--k", i); });

  // launcher: Ctrl+Alt+Space
  var dlg = $("#launcher");
  if (dlg && typeof dlg.showModal === "function") {
    var input = $("#launchInput"), list = $("#launchList"), sel = 0, items = [];
    var src = $$("#dockPanel ul a");
    function render(q) {
      q = (q || "").trim().toLowerCase();
      list.innerHTML = "";
      items = src.filter(function (a) { return !q || a.textContent.toLowerCase().indexOf(q) !== -1; });
      items.forEach(function (a) { var c = a.cloneNode(true); c.removeAttribute("tabindex"); list.appendChild(c); });
      if (!items.length) { var p = document.createElement("p"); p.className = "l-empty"; p.textContent = "Nothing matches that."; list.appendChild(p); }
      sel = 0; mark();
    }
    function mark() { $$("a", list).forEach(function (a, i) { a.classList.toggle("is-sel", i === sel); if (i === sel) a.scrollIntoView({ block: "nearest" }); }); }
    function launch() { var a = $$("a", list)[sel]; if (a) a.click(); }
    function openLauncher() { setOpen(false); input.value = ""; render(""); if (!dlg.open) dlg.showModal(); input.focus(); }
    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey && e.altKey && (e.code === "Space" || e.key === " ")) { e.preventDefault(); dlg.open ? dlg.close() : openLauncher(); }
    });
    var hint = $("#dockHint"); if (hint) hint.addEventListener("click", openLauncher);
    $$("[data-open-launcher]").forEach(function (b) { b.addEventListener("click", openLauncher); });
    input.addEventListener("input", function () { render(input.value); });
    input.addEventListener("keydown", function (e) {
      var n = $$("a", list).length;
      if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(n, 1); mark(); }
      if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel + n - 1) % Math.max(n, 1); mark(); }
      if (e.key === "Enter") { e.preventDefault(); launch(); }
    });
    list.addEventListener("click", function (e) { if (e.target.closest("a")) dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  } else { var h = $("#dockHint"); if (h) h.parentNode.removeChild(h); }
})();

/* Segmented switchers: a tablist with data-switch="stackId" shows one child of the stack at a time.
   Arrow keys move, Home and End jump. Optional data-cap names a caption fed from the stack's data-caps. */
(function () {
  "use strict";
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  $$("[data-switch]").forEach(function (list) {
    var stack = document.getElementById(list.getAttribute("data-switch"));
    if (!stack) return;
    var tabs = $$("[role=tab]", list), panes = Array.prototype.slice.call(stack.children);
    var cap = list.getAttribute("data-cap") ? document.getElementById(list.getAttribute("data-cap")) : null;
    var caps = (stack.getAttribute("data-caps") || "").split("|");
    function show(n, focus) {
      tabs.forEach(function (t, i) { var on = i === n; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      if (!panes[n].classList.contains("is-on")) stack.classList.add("is-switched");
      panes.forEach(function (p, i) { p.classList.toggle("is-on", i === n); });
      if (cap && caps[n]) cap.textContent = caps[n];
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(i); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = null;
        if (k === "ArrowRight") n = (i + 1) % tabs.length;
        if (k === "ArrowLeft") n = (i + tabs.length - 1) % tabs.length;
        if (k === "Home") n = 0;
        if (k === "End") n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); show(n, true); }
      });
    });
  });
})();
