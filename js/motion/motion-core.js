
/* Motion core: shared helpers for every animation module (loaded first).
   Exposes one global, window.Auren, with:
     reduced / fine       device checks (prefers-reduced-motion, mouse vs touch)
     clamp, lerp, ease    small maths helpers
     onScroll(fn)         run fn(scrollY) once per frame while the page scrolls
     onResize(fn)         run fn() after the window stops resizing
     splitLines(el)       wrap each visual line of a paragraph in a masked <span>
     splitBr(el)          same, but split on <br> (used for the hero title)   */
(function () {
  'use strict';

  var html = document.documentElement;
  var A = window.Auren = {};

  A.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  A.fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  A.wide = function () { return window.innerWidth > 768; };

  /* ---------- maths ---------- */
  A.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  A.lerp = function (a, b, t) { return a + (b - a) * t; };
  A.ease = {
    out:   function (t) { return 1 - Math.pow(1 - t, 3); },
    inOut: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    expo:  function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  };

  /* ---------- one scroll listener, one requestAnimationFrame per frame ---------- */
  var scrollFns = [], resizeFns = [], ticking = false, resizeTimer = 0;
  A.onScroll = function (fn) { scrollFns.push(fn); fn(window.pageYOffset); };
  A.onResize = function (fn) { resizeFns.push(fn); };

  function runScroll() {
    ticking = false;
    var y = window.pageYOffset;
    for (var i = 0; i < scrollFns.length; i++) scrollFns[i](y);
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(runScroll); }
  }, { passive: true });
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resizeFns.forEach(function (fn) { fn(); });
      runScroll();
    }, 160);
  });

  /* ---------- text splitting (headline / paragraph lines) ---------- */
  function wrapLine(text) {
    var o = document.createElement('span'), i = document.createElement('span');
    o.className = 'ln'; i.className = 'ln__in';
    i.textContent = text; o.appendChild(i); return { outer: o, inner: i };
  }

  /* Split on <br>: "Inspired by luxury<br>defined by detail" -> two masked lines */
  A.splitBr = function (el) {
    if (el.__split) return el.__split;
    var label = el.textContent;
    var parts = el.innerHTML.split(/<br\s*\/?>/i);
    el.setAttribute('aria-label', label);
    el.innerHTML = '';
    var lines = parts.map(function (txt, i) {
      var l = wrapLine(txt.replace(/<[^>]*>/g, '').trim());
      l.inner.setAttribute('aria-hidden', 'true');
      l.inner.style.setProperty('--i', i);
      el.appendChild(l.outer); return l.inner;
    });
    el.__split = lines; return lines;
  };

  /* Split a paragraph into its real visual lines by measuring each word. */
  A.splitLines = function (el) {
    if (el.__orig == null) el.__orig = el.textContent.replace(/\s+/g, ' ').trim();
    el.textContent = '';
    var words = el.__orig.split(' '), spans = [];
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.style.display = 'inline-block'; s.textContent = w;
      el.appendChild(s); if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
      spans.push(s);
    });
    var groups = [], top = null;
    spans.forEach(function (s, i) {
      var t = s.offsetTop;
      if (top === null || Math.abs(t - top) > 4) { groups.push([]); top = t; }
      groups[groups.length - 1].push(words[i]);
    });
    el.textContent = '';
    el.setAttribute('aria-label', el.__orig);
    var out = groups.map(function (g, i) {
      var l = wrapLine(g.join(' '));
      l.inner.setAttribute('aria-hidden', 'true');
      l.inner.style.setProperty('--i', i);
      el.appendChild(l.outer); return l.inner;
    });
    el.__split = out; return out;
  };

  /* ---------- fonts ready (with a safety timeout) ---------- */
  A.ready = function (cb) {
    var done = false;
    function go() { if (!done) { done = true; cb(); } }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    setTimeout(go, 1400);
  };

  window.__aurenMotion = true;
  if (A.reduced) html.classList.remove('js');
})();

