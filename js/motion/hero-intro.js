
/* Hero: cinematic opening + slow parallax.
   Opening (timings live in css/motion.css):
     1. the photograph opens from a framed window to full bleed, easing down from a slight zoom
     2. the title rises line by line out of a mask
     3. the button and the offer banner follow
   Scrolling: the photo drifts slower than the page, the copy fades out gently. */
(function () {
  'use strict';
  var A = window.Auren;
  if (!A || A.reduced) return;

  var hero = document.getElementById('top');
  var title = hero.querySelector('.hero__title');
  var content = hero.querySelector('.hero__content');
  var html = document.documentElement;

  A.splitBr(title);                                   // title -> masked lines

  function play() {
    html.classList.add('is-loaded');
    // once the sequence has finished, drop the start delays so hover states respond instantly
    setTimeout(function () { html.classList.add('is-intro-done'); }, 3200);
  }
  var bg = hero.querySelector('.hero__bg');
  var decoded = bg.decode ? bg.decode().catch(function () {}) : Promise.resolve();
  Promise.all([decoded, new Promise(function (r) { A.ready(r); })]).then(function () {
    requestAnimationFrame(function () { requestAnimationFrame(play); });
  });

  /* ---------- scroll parallax (only while the hero is on screen) ---------- */
  A.onScroll(function (y) {
    var h = hero.offsetHeight;
    if (y > h) return;
    var p = y / h;
    hero.style.setProperty('--hy', (y * .12).toFixed(1) + 'px');          // photo drifts down slowly
    hero.style.setProperty('--hc', (-y * .16).toFixed(1) + 'px');         // copy lifts a little
    hero.style.setProperty('--ho', A.clamp(1 - p * 1.35, 0, 1).toFixed(3)); // and fades
  });
})();

