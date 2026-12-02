/* CV: reveal on scroll, progressive. */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rs = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var y = document.getElementById("yr"); if (y) y.textContent = new Date().getFullYear();
  function all() { rs.forEach(function (e) { e.classList.add("is-in"); }); }
  addEventListener("beforeprint", all);
  if (reduce || !("IntersectionObserver" in window)) return all();
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px" });
  rs.forEach(function (e) { io.observe(e); });
})();
