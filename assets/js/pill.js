/* Pill Land page behaviour. Progressive: content and links work without it. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // reveal
  var rv = $$(".reveal");
  if (reduce.matches || !("IntersectionObserver" in window)) rv.forEach(function (e) { e.classList.add("is-in"); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    rv.forEach(function (e) { io.observe(e); });
  }

  // bar
  var bar = $("#bar"), tick = false;
  function onScroll() { bar.classList.toggle("is-scrolled", scrollY > 8); tick = false; }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // current section
  if ("IntersectionObserver" in window) {
    var links = $$('.bar nav a'), map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (a) { a.classList.toggle("is-current", a === map[e.target.id]); }); } });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
  }

  // states: tabs with arrow keys, auto-advance until the user takes over
  var tabs = $$("#stateTabs [role=tab]"), pill = $("#stagePill"), ev = $$("#events li"), auto = null;
  function show(n, focus) {
    tabs.forEach(function (t, i) { var on = i === n; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    ev.forEach(function (l, i) { l.classList.toggle("is-on", i === n); });
    pill.setAttribute("data-state", n);
    pill.setAttribute("aria-labelledby", "t" + n);
  }
  function apply(n, focus) {
    if (document.startViewTransition && !reduce.matches && focus === "vt") document.startViewTransition(function () { show(n); });
    else show(n, focus === true);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { stopAuto(); apply(i, "vt"); });
    t.addEventListener("keydown", function (e) {
      var k = e.key, n = null;
      if (k === "ArrowRight") n = (i + 1) % tabs.length;
      if (k === "ArrowLeft") n = (i + tabs.length - 1) % tabs.length;
      if (k === "Home") n = 0; if (k === "End") n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); stopAuto(); show(n, true); }
    });
  });
  function stopAuto() { clearInterval(auto); auto = null; }
  if (!reduce.matches && pill && "IntersectionObserver" in window) {
    var cur = 0;
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && auto === null && !pill.dataset.touched) {
          auto = setInterval(function () { cur = (+pill.getAttribute("data-state") + 1) % 4; show(cur); }, 2800);
        } else if (!e.isIntersecting) stopAuto();
      });
    }, { threshold: 0.4 });
    vo.observe(pill);
    tabs.forEach(function (t) { t.addEventListener("click", function () { pill.dataset.touched = "1"; }); });
  }

  // hero shot: a very small parallax drift on pointer move (transform only)
  var shot = $("#heroShot");
  if (shot && fine.matches && !reduce.matches) {
    var raf = 0;
    addEventListener("pointermove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        var x = (e.clientX / innerWidth - 0.5) * -10, y = (e.clientY / innerHeight - 0.5) * -6;
        shot.style.setProperty("--tx", x.toFixed(1) + "px"); shot.style.setProperty("--ty", y.toFixed(1) + "px"); raf = 0;
      });
    }, { passive: true });
  }

  // custom cursor ring over the stage
  var stage = $(".stage");
  if (stage && fine.matches && !reduce.matches) {
    var c = document.createElement("span"); c.className = "cursor"; c.setAttribute("aria-hidden", "true"); document.body.appendChild(c);
    stage.style.cursor = "none";
    stage.addEventListener("pointerenter", function () { c.classList.add("is-on"); });
    stage.addEventListener("pointerleave", function () { c.classList.remove("is-on"); });
    stage.addEventListener("pointermove", function (e) {
      c.style.setProperty("--cx", e.clientX + "px"); c.style.setProperty("--cy", e.clientY + "px");
      c.style.setProperty("--cs", e.target.closest(".spill") ? "1.4" : ".7");
    }, { passive: true });
  }
})();
