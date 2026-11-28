
/* Parallax and scroll-linked reveals.
   The AUREN Story is the "magazine spread" of the page:
     - the photograph opens from a framed window to full width as it scrolls into view
     - the photo inside moves slower than its frame (depth)
     - the text column drifts the opposite way, so image and copy sit on different layers
   (The hero parallax lives in hero-intro.js; the horizontal rows and The Art of Design
   have their own scroll engines.) */
(function () {
  'use strict';
  var A = window.Auren;
  if (!A || A.reduced) return;

  var frame = document.querySelector('[data-mask-reveal]');
  var drift = document.querySelector('[data-drift]');
  if (!frame) return;
  var img = frame.querySelector('img');

  A.onScroll(function () {
    var vh = window.innerHeight, r = frame.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return;

    /* p: 0 when the frame's top edge enters the screen, 1 when it is ~70% up the screen */
    var p = A.clamp((vh - r.top) / (vh * .7), 0, 1);
    var e = A.ease.inOut(p);

    /* expanding mask: inset 12% -> 0 (smaller inset on phones so the image stays large) */
    var inset = (A.wide() ? 12 : 7) * (1 - e);
    frame.style.clipPath = 'inset(' + (inset * .8).toFixed(2) + '% ' + inset.toFixed(2) + '% ' + (inset * .8).toFixed(2) + '% ' + inset.toFixed(2) + '%)';

    /* depth: zoom settles while the picture slides slower than the page */
    var mid = A.clamp((r.top + r.height / 2) / vh, 0, 1);            // 1 at bottom of screen, 0 at top
    img.style.scale = (1.1 + .14 * (1 - e)).toFixed(3);
    img.style.translate = '0 ' + ((.5 - mid) * 9).toFixed(2) + '%';

    /* text column runs slightly ahead of the page (foreground layer) */
    if (drift) {
      var amp = A.wide() ? 38 : 10;
      drift.style.translate = '0 ' + (((mid - .5) * 2) * amp).toFixed(1) + 'px';
    }
  });
})();

