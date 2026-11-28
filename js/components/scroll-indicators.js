/* Progress line under Specialities, New Arrivals and Our Expertise (used when reduced motion is on) */
// Specialities: brown scroll indicator follows the horizontal scroll position (no easing)
(function() {
  var c = document.getElementById("cards"), t = document.getElementById("thumb"), tr = t.parentNode;
  function u() {
    var m = c.scrollWidth - c.clientWidth, r = m > 0 ? c.scrollLeft / m : 0;
    t.style.left = r * (tr.clientWidth - t.offsetWidth) + "px";
  }
  c.addEventListener("scroll", u, { passive: true });
  window.addEventListener("resize", u);
  u();
})();
// New Arrivals: same scroll indicator behaviour
(function() {
  var c = document.getElementById("cards2"), t = document.getElementById("thumb2"), tr = t.parentNode;
  function u() {
    var m = c.scrollWidth - c.clientWidth, r = m > 0 ? c.scrollLeft / m : 0;
    t.style.left = r * (tr.clientWidth - t.offsetWidth) + "px";
  }
  c.addEventListener("scroll", u, { passive: true });
  window.addEventListener("resize", u);
  u();
})();
// Our Expertise: same scroll indicator behaviour
(function() {
  var c = document.getElementById("cards3"), t = document.getElementById("thumb3"), tr = t.parentNode;
  function u() {
    var m = c.scrollWidth - c.clientWidth, r = m > 0 ? c.scrollLeft / m : 0;
    t.style.left = r * (tr.clientWidth - t.offsetWidth) + "px";
  }
  c.addEventListener("scroll", u, { passive: true });
  window.addEventListener("resize", u);
  u();
})();
