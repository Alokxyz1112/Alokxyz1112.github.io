/* Home page behaviour. Everything here is progressive: the page reads fine without it. */
(function () {
  "use strict";

  // The first app in the story. Change this one string to rename it everywhere
  // (the HTML also carries the same text as a no-script fallback in [data-first-app]).
  var FIRST_APP_NAME = "Hobee";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  $$("[data-first-app]").forEach(function (el) { el.textContent = FIRST_APP_NAME; });
  var yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

  // Reveal on scroll
  var reveals = $$(".reveal, .chart, .mega");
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

  // Journey spine: the amber line fills as you read, each app lights up when the line reaches it
  var line = $("#line"), stops = $$(".st", line || document), shot = $("#plShot"), px = $$("[data-px]"), ticking = false;
  function onScroll() {
    ticking = false;
    if (line) {
      var r = line.getBoundingClientRect(), mid = innerHeight * 0.55;
      var p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      line.style.setProperty("--lp", p.toFixed(4));
      stops.forEach(function (s) {
        var n = $(".node", s);
        if (n) s.classList.toggle("is-reached", n.getBoundingClientRect().top < mid);
      });
    }
    if (px.length && !reduce.matches) {
      var dk = $("#plDesk"), dr = dk && dk.getBoundingClientRect();
      if (dr && dr.bottom > -200 && dr.top < innerHeight + 400) {
        var d = dr.top + dr.height / 2 - innerHeight / 2;
        px.forEach(function (e) {
          var v = Math.max(-90, Math.min(90, d * parseFloat(e.getAttribute("data-px"))));
          e.style.setProperty("--py", v.toFixed(1) + "px");
        });
      }
    }
    if (shot && !reduce.matches) {
      var q = shot.getBoundingClientRect();
      var t = Math.min(1, Math.max(0, (innerHeight - q.top) / (innerHeight * 0.9)));
      shot.style.setProperty("--sc", (0.94 + 0.06 * t).toFixed(4));
    }
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  if (reduce.matches) { stops.forEach(function (s) { s.classList.add("is-reached"); }); if (line) line.style.setProperty("--lp", 1); }
  else onScroll();

  // Contribution calendar: start at the latest weeks on narrow screens
  var heat = $("#heat"); if (heat) heat.scrollLeft = heat.scrollWidth;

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
})();
