/* Home page behaviour. Everything here is progressive: the page reads fine without it. */
(function () {
  "use strict";

  // The first app in the story. Change this one string to rename it everywhere
  // (the HTML also carries the same text as a no-script fallback in [data-first-app]).
  var FIRST_APP_NAME = "Hobee";

  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  $$("[data-first-app]").forEach(function (el) { el.textContent = FIRST_APP_NAME; });
  var yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

  // Reveal on scroll
  var reveals = $$(".reveal, .chart");
  if (reduce.matches || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }
  $$(".chart .bars li").forEach(function (li, i) { li.style.setProperty("--n", i % 7); });

  // Nav: background after scroll, hide on scroll down, progress hairline
  var nav = $("#nav"), lastY = window.scrollY, ticking = false;
  var shot = $("#plShot");
  function onScroll() {
    var y = window.scrollY, max = document.body.scrollHeight - innerHeight;
    nav.classList.toggle("is-scrolled", y > 8);
    if (!reduce.matches) nav.classList.toggle("is-hidden", y > lastY && y > 400 && !nav.contains(document.activeElement));
    nav.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    lastY = y;
    // Pill Land hero shot settles from 0.94 to 1 as it rises into view
    if (shot && !reduce.matches) {
      var r = shot.getBoundingClientRect();
      var t = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.9)));
      shot.style.setProperty("--sc", (0.94 + 0.06 * t).toFixed(4));
    }
    ticking = false;
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Current section in nav
  if ("IntersectionObserver" in window) {
    var links = $$('.nav nav a[href^="#"]');
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (a) { a.classList.remove("is-current"); });
          map[e.target.id].classList.add("is-current");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
  }

  // Hero pill: cycles through the states Pill Land shows
  var pill = $("#heroPill");
  if (pill && !reduce.matches) {
    var state = 0, timer = null;
    var next = function () { state = (state + 1) % 4; pill.setAttribute("data-state", state); };
    var start = function () { if (!timer) timer = setInterval(next, 2600); };
    var stop = function () { clearInterval(timer); timer = null; };
    start();
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
    pill.addEventListener("pointerenter", stop);
    pill.addEventListener("pointerleave", start);
  }

  // Pill Land tour: sticky frame follows the step in view (desktop only)
  var steps = $$(".step"), frames = $$(".stage-frame img");
  if (steps.length && frames.length && "IntersectionObserver" in window) {
    var setShot = function (n) {
      steps.forEach(function (s, i) { s.classList.toggle("is-on", i === n); });
      frames.forEach(function (f, i) { f.classList.toggle("is-on", i === n); });
    };
    var to = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setShot(+e.target.getAttribute("data-shot")); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach(function (s) { to.observe(s); });
  }

  // Copy email
  var toast = $("#toast"), tt;
  function say(msg) { toast.textContent = msg; toast.classList.add("is-on"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("is-on"); }, 2000); }
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var text = b.getAttribute("data-copy");
      var done = function () { b.classList.add("is-done"); var t = $(".copy-t", b); if (t) t.textContent = "Copied"; say("Email copied"); setTimeout(function () { b.classList.remove("is-done"); if (t) t.textContent = "Copy"; }, 1800); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { say(text); });
      else say(text);
    });
  });

  // Feedback form. PLACEHOLDER: no destination is wired yet.
  var form = $("#tryForm"), status = $("#formStatus");
  if (form) {
    form.addEventListener("submit", function (e) {
      var endpoint = form.getAttribute("data-endpoint");
      var email = form.elements.email;
      if (!email.value || !email.checkValidity()) { e.preventDefault(); status.textContent = "Add an email so I can reply."; email.focus(); return; }
      if (!endpoint) {
        e.preventDefault();
        status.textContent = "Thanks. This draft form isn't connected yet, so nothing was sent.";
      }
    });
  }

  // Same-page anchor jumps get a soft view transition where supported
  if (document.startViewTransition && !reduce.matches) {
    $$('.path a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var target = document.getElementById(a.getAttribute("href").slice(1));
        if (!target) return;
        e.preventDefault();
        document.startViewTransition(function () {
          doc.style.scrollBehavior = "auto";
          target.scrollIntoView();
          doc.style.scrollBehavior = "";
          history.pushState(null, "", a.getAttribute("href"));
        });
      });
    });
  }
})();
