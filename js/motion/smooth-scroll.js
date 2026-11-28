
/* Smooth scrolling.
   - Mouse wheel / trackpad: the page glides to its target with gentle momentum.
   - Menu and anchor links: eased glide to the section (no instant jump).
   It still scrolls the real page, so the keyboard, scrollbar, "find in page" and
   the browser's back button all behave normally. Off on touch screens (native
   momentum is already smooth) and when "reduce motion" is on. */
(function () {
  'use strict';
  var A = window.Auren;
  if (!A || A.reduced) return;

  var cur = window.pageYOffset, target = cur, raf = 0, last = 0;
  var glide = null;                       // active anchor animation {from,to,t0,dur}
  var SMOOTH_MS = 95;                     // wheel smoothing time-constant (lower = snappier)

  function maxScroll() { return document.documentElement.scrollHeight - window.innerHeight; }

  /* A nested scroller (the open menu, a textarea…) keeps its own wheel behaviour. */
  function insideScroller(node, dy) {
    while (node && node !== document.body && node.nodeType === 1) {
      var cs = getComputedStyle(node);
      if (node.hasAttribute('data-native-scroll')) return true;
      if (/(auto|scroll)/.test(cs.overflowY) && node.scrollHeight > node.clientHeight + 1) {
        var atTop = node.scrollTop <= 0, atEnd = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
        if ((dy < 0 && !atTop) || (dy > 0 && !atEnd)) return true;
      }
      node = node.parentNode;
    }
    return false;
  }

  function tick(now) {
    var dt = Math.min(64, now - last); last = now;
    if (glide) {
      var t = A.clamp((now - glide.t0) / glide.dur, 0, 1);
      cur = glide.from + (glide.to - glide.from) * A.ease.inOut(t);
      target = cur;
      if (t >= 1) glide = null;
    } else {
      cur += (target - cur) * (1 - Math.exp(-dt / SMOOTH_MS));
      if (Math.abs(target - cur) < .4) cur = target;
    }
    window.scrollTo(0, cur);
    if (glide || cur !== target) raf = requestAnimationFrame(tick);
    else raf = 0;
  }
  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  /* Something else moved the page (keyboard, scrollbar drag, menu): hand control back. */
  window.addEventListener('scroll', function () {
    if (raf && Math.abs(window.pageYOffset - cur) > 3) {
      cancelAnimationFrame(raf); raf = 0; glide = null;
      cur = target = window.pageYOffset;
    }
  }, { passive: true });

  /* ---------- wheel ---------- */
  if (A.fine) {
    window.addEventListener('wheel', function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey) return;          // pinch-zoom etc.
      if (document.body.classList.contains('menu-open')) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;               // sideways gesture
      if (insideScroller(e.target, e.deltaY)) return;
      var d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      e.preventDefault();
      if (!raf) cur = target = window.pageYOffset;
      glide = null;
      target = A.clamp(target + d, 0, maxScroll());
      start();
    }, { passive: false });
  }

  /* ---------- anchor links (#section) ---------- */
  A.scrollTo = function (y, dur) {
    cancelAnimationFrame(raf); raf = 0;
    cur = window.pageYOffset;
    glide = { from: cur, to: A.clamp(y, 0, maxScroll()), t0: performance.now(), dur: dur || 1300 };
    start();
  };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var id = a.getAttribute('href');
    if (id.length < 2) return;                                          // "#" placeholder links
    var el = document.getElementById(id.slice(1));
    if (!el) return;
    e.preventDefault();
    var y = id === '#top' ? 0 : el.getBoundingClientRect().top + window.pageYOffset;
    A.scrollTo(y, Math.min(1800, 900 + Math.abs(y - window.pageYOffset) * .12));
    if (history.pushState) history.pushState(null, '', id);
    el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
  });
})();

