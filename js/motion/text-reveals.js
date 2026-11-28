
/* Text reveals: the AUREN Story copy arrives line by line, the button last.
   [data-lines-reveal]  line-by-line reveal, staggered, once
   (Section headings are static by design; the welcome paragraph lives in welcome-reveal.js.)
   The CSS lives in css/motion.css. Nothing here changes the wording. */
(function () {
  'use strict';
  var A = window.Auren;
  if (!A || A.reduced || !('IntersectionObserver' in window)) return;

  /* ---------- 1. AUREN Story copy: line by line ---------- */
  var group = document.querySelector('[data-lines-reveal]');
  var groupEls = group ? group.querySelectorAll('.story__title, p') : [];
  function splitGroup() {
    var all = [];
    groupEls.forEach(function (el) { all = all.concat(A.splitLines(el)); });
    all.forEach(function (l, i) { l.style.setProperty('--i', i); });
    group.style.setProperty('--n', all.length);                // the button arrives after the last line
    group.classList.add('is-split');
  }
  if (group) {
    new IntersectionObserver(function (en, ob) {
      if (en[0].isIntersecting) { group.classList.add('is-in'); ob.disconnect(); }
    }, { threshold: .3 }).observe(group);
  }

  /* ---------- go (after fonts, so line measuring is exact) ---------- */
  if (group) {
    A.ready(splitGroup);
    A.onResize(splitGroup);
  }
})();

