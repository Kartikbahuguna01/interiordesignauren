
/* Micro-interactions.
   1. Magnetic buttons    [data-magnetic] buttons lean toward the cursor, then settle back.
   2. Circular arrows     the arrow slides out and a second one slides in from the opposite corner.
   3. Active menu link    the menu underlines the section you are currently reading.
   Hover colours, underlines and zooms are plain CSS in css/motion.css and the section files. */
(function () {
  'use strict';
  var A = window.Auren;
  if (!A || A.reduced) return;

  /* ---------- 1. magnetic buttons (mouse only) ---------- */
  if (A.fine) {
    var mags = [].slice.call(document.querySelectorAll('[data-magnetic]')).map(function (el) {
      return { el: el, x: 0, y: 0, tx: 0, ty: 0 };
    });
    var running = false;
    function loop() {
      var busy = false;
      mags.forEach(function (m) {
        m.x += (m.tx - m.x) * .16; m.y += (m.ty - m.y) * .16;
        if (Math.abs(m.x - m.tx) < .05 && Math.abs(m.y - m.ty) < .05) {
          m.x = m.tx; m.y = m.ty;
          if (!m.tx && !m.ty) { m.el.style.translate = ''; return; }
        } else busy = true;
        m.el.style.translate = m.x.toFixed(2) + 'px ' + m.y.toFixed(2) + 'px';
      });
      if (busy) requestAnimationFrame(loop); else running = false;
    }
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var moved = false;
      mags.forEach(function (m) {
        var r = m.el.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = e.clientX - cx, dy = e.clientY - cy;
        var reach = Math.max(r.width, r.height) * .85;               // pull starts a little outside the button
        var near = Math.abs(dx) < r.width / 2 + reach * .35 && Math.abs(dy) < r.height / 2 + reach * .35;
        var nx = near ? dx * .26 : 0, ny = near ? dy * .38 : 0;
        if (nx !== m.tx || ny !== m.ty) { m.tx = nx; m.ty = ny; moved = true; }
      });
      if (moved && !running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
  }

  /* ---------- 2. circular arrows: slide out / slide in ---------- */
  document.querySelectorAll('.card__arrow').forEach(function (a) {
    var svg = a.querySelector('svg');
    if (!svg) return;
    var twin = svg.cloneNode(true);
    twin.classList.add('arr-in');
    a.appendChild(twin);
  });

  /* ---------- 3. active menu link ---------- */
  if ('IntersectionObserver' in window) {
    var links = {};
    document.querySelectorAll('.menu a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {                       // sections that just left the middle of the screen
        var a = links[en.target.id];
        if (a && !en.isIntersecting) a.removeAttribute('aria-current');
      });
      entries.forEach(function (en) {                       // the section now in the middle
        var a = links[en.target.id];
        if (!a || !en.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
        a.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    Object.keys(links).forEach(function (id) {
      var s = document.getElementById(id); if (s) io.observe(s);
    });
  }
})();

