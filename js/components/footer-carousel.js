
/**
 * footer-carousel.js — footer image slideshow + entrance animation.
 *
 *  - Slides wipe in from the right (CSS keyframes in footer.css).
 *  - Autoplay pauses on hover / focus, while the tab is hidden and while the
 *    footer is off-screen. Dots, arrow keys and swipe change slides manually.
 *  - The footer content animates in the first time it scrolls into view.
 */
(function () {
  const INTERVAL_MS = 5500;      // calm pace while the footer is only on screen
  const ACTIVE_INTERVAL_MS = 2800; // faster pace while the cursor is inside it
  const TRANSITION_MS = 1300;

  const footer = document.querySelector('.ft');
  const media = footer && footer.querySelector('.ft__media');
  if (!media) return;

  const slides = [...media.querySelectorAll('.ft__slide')];
  const dots = [...media.querySelectorAll('.ft__dots button')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current = 0;
  let timer = 0;
  let busy = false;
  let visible = false;
  let inside = false;

  const interval = () => (inside ? ACTIVE_INTERVAL_MS : INTERVAL_MS);
  const applyInterval = () => media.style.setProperty('--ft-interval', interval() + 'ms');
  applyInterval();

  /* ---------- Slideshow ---------- */

  function show(next) {
    if (busy || next === current) return;
    busy = true;

    const from = slides[current];
    const to = slides[next];

    const img = to.querySelector('img');
    if (img) img.loading = 'eager';

    from.classList.remove('is-active');
    from.classList.add('is-leaving');
    to.classList.add('is-entering');

    dots[current].classList.remove('is-active');
    dots[current].removeAttribute('aria-current');
    dots[next].classList.add('is-active');
    dots[next].setAttribute('aria-current', 'true');

    current = next;

    window.setTimeout(() => {
      from.classList.remove('is-leaving');
      to.classList.remove('is-entering');
      to.classList.add('is-active');
      busy = false;
    }, reduced ? 600 : TRANSITION_MS);
  }

  function next() { show((current + 1) % slides.length); }
  function prev() { show((current - 1 + slides.length) % slides.length); }

  /* ---------- Autoplay ---------- */

  function stop() {
    window.clearTimeout(timer);
    media.classList.add('is-paused');
  }

  function start() {
    window.clearTimeout(timer);
    if (!visible || document.hidden) return stop();
    media.classList.remove('is-paused');
    timer = window.setTimeout(() => { next(); start(); }, interval());
  }

  // Restart the progress fill (and the timer) after a manual change.
  function restartFill() {
    const active = dots[current];
    active.classList.remove('is-active');
    void active.offsetWidth;
    active.classList.add('is-active');
  }

  function go(fn) {
    fn();
    window.setTimeout(restartFill, 0);
    start();
  }

  dots.forEach((dot, i) => dot.addEventListener('click', () => go(() => show(i))));

  // Cursor enters the footer: change slide at once and speed the show up.
  footer.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch') return;
    inside = true;
    applyInterval();
    go(next);
  });
  footer.addEventListener('pointerleave', () => {
    inside = false;
    applyInterval();
    restartFill();
    start();
  });
  media.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(next);
    if (e.key === 'ArrowLeft') go(prev);
  });
  document.addEventListener('visibilitychange', start);

  // Touch swipe
  let startX = 0;
  media.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  media.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) go(dx < 0 ? next : prev);
  }, { passive: true });

  /* ---------- Cursor glow + wordmark shine ---------- */

  const panel = footer.querySelector('.ft__panel');
  const letters = [...footer.querySelectorAll('.ft__mark span')];
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (panel && finePointer && !reduced) {
    const mark = footer.querySelector('.ft__mark');
    const pos = { x: 0, y: 0, tx: 0, ty: 0, rx: 0, ry: 0, trx: 0, try: 0 };
    let raf = 0;

    const paint = () => {
      const p = panel.getBoundingClientRect();
      pos.x += (pos.tx - pos.x) * 0.14;   // eased follow
      pos.y += (pos.ty - pos.y) * 0.14;
      pos.rx += (pos.trx - pos.rx) * 0.1;  // eased tilt
      pos.ry += (pos.try - pos.ry) * 0.1;

      panel.style.setProperty('--mx', pos.x + 'px');
      panel.style.setProperty('--my', pos.y + 'px');
      mark.style.setProperty('--tx', pos.rx.toFixed(2) + 'deg');
      mark.style.setProperty('--ty', pos.ry.toFixed(2) + 'deg');

      // Letters near the cursor rise and swell slightly
      letters.forEach((el) => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const near = Math.max(0, 1 - Math.abs(pos.x + p.left - cx) / (p.width * 0.16));
        const live = panel.classList.contains('is-lit') ? near : 0;
        el.style.setProperty('--lx', pos.x + p.left - r.left + 'px');
        el.style.setProperty('--ly', pos.y + p.top - r.top + 'px');
        el.style.translate = '0 ' + (-live * p.width * 0.014).toFixed(1) + 'px';
        el.style.scale = (1 + live * 0.07).toFixed(3);
      });

      const settling = Math.abs(pos.tx - pos.x) + Math.abs(pos.ty - pos.y)
        + Math.abs(pos.trx - pos.rx) + Math.abs(pos.try - pos.ry) > 0.05;
      raf = settling || panel.classList.contains('is-lit') ? requestAnimationFrame(paint) : 0;
    };

    panel.addEventListener('pointermove', (e) => {
      const r = panel.getBoundingClientRect();
      const m = mark.getBoundingClientRect();
      pos.tx = e.clientX - r.left;
      pos.ty = e.clientY - r.top;
      // Wordmark tilts toward the cursor (max ±12° / ±8°)
      pos.try = Math.max(-1, Math.min(1, (e.clientX - (m.left + m.width / 2)) / (r.width * 0.5))) * 12;
      pos.trx = Math.max(-1, Math.min(1, (e.clientY - (m.top + m.height / 2)) / (r.height * 0.5))) * -8;
      if (!panel.classList.contains('is-lit')) {
        pos.x = pos.tx;
        pos.y = pos.ty;
        panel.classList.add('is-lit');
      }
      if (!raf) raf = requestAnimationFrame(paint);
    });
    panel.addEventListener('pointerleave', () => {
      panel.classList.remove('is-lit');
      pos.trx = 0;
      pos.try = 0;
      if (!raf) raf = requestAnimationFrame(paint);
    });

  }

  /* ---------- Entrance + visibility ---------- */

  footer.querySelectorAll('.ft__col, .ft__social, .ft__mark').forEach((group) => {
    [...group.children].forEach((el, i) => el.style.setProperty('--i', i));
  });
  footer.classList.add('is-ready');

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) footer.classList.add('is-in');
      start();
    }, { threshold: 0.25 }).observe(footer);
  } else {
    visible = true;
    footer.classList.add('is-in');
    start();
  }
})();

