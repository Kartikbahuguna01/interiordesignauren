
/* Cursor mask reveal ("lens").
   A soft-edged circle follows the cursor and reveals an alternate photograph
   (or, where none is given, a closer detail of the same photo) underneath.

   Where it is used
     - hero                 reveals a sunlit room inside the dark hero      (data-lens-src on #top)
     - Specialities cards   reveal a second composition of the same room    (data-lens-src on .card)
     - New Arrivals cards   reveal a second view of the product             (data-lens-src on .product)
   Cards without data-lens-src reveal a detail crop of their own photo.

   Behaviour
     - mouse:   the lens grows under the cursor, follows it with easing, shrinks when it leaves
     - touch:   no hover exists, so hero = touch and drag to reveal; cards = a short automatic
                sweep the first time each card scrolls into view
   Normal cursors are kept everywhere; the ring is purely decorative.
   The look (mask softness, zoom) is in css/motion.css under "Cursor lens". */
(function () {
  'use strict';
  var A = window.Auren;
  if (!A || A.reduced) return;

  var ring = null, active = null, running = false, lenses = [], last = 0;

  function el(tag, cls) { var n = document.createElement(tag); n.className = cls; return n; }

  function makeRing() {
    ring = el('div', 'lens-ring'); ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);
  }

  function Lens(host, mount, src, isHero) {
    this.mount = mount; this.isHero = isHero;
    this.layer = el('div', 'lens'); this.layer.setAttribute('aria-hidden', 'true');
    this.img = document.createElement('img'); this.img.alt = ''; this.img.decoding = 'async';
    this.layer.appendChild(this.img);
    this.src = src;
    if (!src) {                                     // no alternate photo: zoom into the card's own picture
      var base = mount.querySelector('img');
      this.src = base ? (base.currentSrc || base.src) : '';
      this.layer.classList.add('lens--detail');
      this.layer.style.setProperty('--z', '1.7');
      this.img.style.transformOrigin = '62% 38%';
    }
    this.loaded = false; this.ready = false;         // ready = photo decoded, safe to reveal (no flicker)
    this.x = this.tx = this.y = this.ty = this.r = this.tr = 0;
    this.R = 140; this.rect = null; this.sweep = 0; this.on = false; this.dim = false;
    this.aw = 0; this.awT = 0;                       // 'away': fades the lens out (pointer over the header)

    if (isHero) {
      var shade = mount.querySelector('.hero__shade');
      this.layer.classList.add('lens--hero');
      this.halo = el('div', 'lens-halo'); this.halo.setAttribute('aria-hidden', 'true');
      mount.insertBefore(this.layer, shade);        // photo → lens → halo → shade → text
      mount.insertBefore(this.halo, shade);
    } else mount.appendChild(this.layer);
  }

  Lens.prototype.load = function () {
    if (this.loaded || !this.src) { return; }
    this.loaded = true;
    var self = this, img = this.img;
    var done = function () { if (!self.ready) { self.ready = true; kick(); } };
    img.src = this.src;
    if (img.decode) img.decode().then(done, done); else img.onload = done;
    setTimeout(done, 1500);                         // never wait forever
  };
  Lens.prototype.measure = function () {
    this.rect = this.mount.getBoundingClientRect();
    var m = Math.min(this.rect.width, this.rect.height);
    /* hero: a medium circle, about a quarter of the screen width (~360px across on a laptop) */
    this.R = this.isHero ? A.clamp(m * .2, 108, 190) : A.clamp(m * .36, 64, 150);
  };
  Lens.prototype.setDim = function (target) {       // calmer reveal while over the headline / button
    if (!this.isHero) return;
    var over = !!(target && target.closest && target.closest('.hero__title, .cta'));
    if (over === this.dim) return;
    this.dim = over;
    this.halo.classList.toggle('is-dim', over);
  };
  Lens.prototype.show = function (clientX, clientY, target) {
    this.load(); this.measure();
    this.tx = clientX - this.rect.left; this.ty = clientY - this.rect.top;
    if (!this.on) { this.x = this.tx; this.y = this.ty; }       // open exactly under the pointer
    this.tr = this.R; this.on = true; this.sweep = 0; this.awT = 0;
    this.layer.classList.add('is-on');
    this.setDim(target);
    if (A.fine && !this.isHero) { active = this; ring.style.width = ring.style.height = (this.R * 2) + 'px'; }
    kick();
  };
  Lens.prototype.move = function (clientX, clientY, target) {
    if (!this.on) return;
    this.rect = this.mount.getBoundingClientRect();
    this.tx = clientX - this.rect.left; this.ty = clientY - this.rect.top;
    this.setDim(target);
  };
  Lens.prototype.hide = function () { this.tr = 0; this.sweep = 0; kick(); };
  /* pointer moved onto the header: fade the lens out where it is (no shrinking pale dot) */
  Lens.prototype.away = function () { this.awT = 1; this.tr = 0; this.sweep = 0; kick(); };

  Lens.prototype.autoSweep = function () {                      // touch alternative
    this.load(); this.measure();
    this.on = true; this.sweep = performance.now();
    this.layer.classList.add('is-on'); kick();
  };

  /* returns true while this lens still needs frames. dt = seconds since last frame, so the
     easing feels identical on 60 Hz and 120 Hz screens. */
  Lens.prototype.step = function (now, dt) {
    if (!this.on) return false;
    var hero = this.isHero;
    if (this.sweep) {
      var t = (now - this.sweep) / 2300;
      if (t >= 1) { this.sweep = 0; this.on = false; this.r = 0; this.layer.classList.remove('is-on'); return false; }
      var e = A.ease.inOut(t), w = this.rect.width, h = this.rect.height;
      this.x = w * (.2 + .6 * e); this.y = h * (.36 + .26 * Math.sin(t * Math.PI));
      this.r = this.R * Math.sin(Math.PI * t);
    } else {
      if (hero) this.aw += (this.awT - this.aw) * (1 - Math.exp(-dt * 11));
      var f = 1 - Math.exp(-dt * (hero ? 9 : 13.4));            // position: silky, slightly trailing
      this.x += (this.tx - this.x) * f;
      this.y += (this.ty - this.y) * f;
      var want = this.ready ? this.tr : 0;                      // wait for the photo to be decoded
      var k = want > this.r ? (hero ? 5 : 8.4) : (hero ? (this.awT ? 14 : 6) : 6.3);
      this.r += (want - this.r) * (1 - Math.exp(-dt * k));
      if (this.tr === 0 && this.r < .6) {
        this.on = false; this.r = 0; this.layer.classList.remove('is-on');
        if (hero) { this.mount.style.setProperty('--lp', '0'); this.aw = 0; this.awT = 0; }
        if (active === this) active = null;
        return false;
      }
    }
    var xs = this.x.toFixed(1) + 'px', ys = this.y.toFixed(1) + 'px';
    var rs = Math.max(.5, this.r).toFixed(1) + 'px', ps = (this.r / this.R).toFixed(3);
    var s = this.layer.style;
    s.setProperty('--lx', xs); s.setProperty('--ly', ys); s.setProperty('--lr', rs); s.setProperty('--lp', ps);
    if (hero) {                                                 // the halo reads the same values from the hero
      var la = 1 - this.aw;
      s.opacity = (Math.min(1, ps * 3.2) * la).toFixed(3);    // fades in/out with the radius: never a stray dot
      s.setProperty('--ox', ((this.x - this.rect.width / 2) * -.03).toFixed(1) + 'px');
      s.setProperty('--oy', ((this.y - this.rect.height / 2) * -.03).toFixed(1) + 'px');
      var m = this.mount.style; m.setProperty('--la', la.toFixed(3));
      m.setProperty('--lx', xs); m.setProperty('--ly', ys); m.setProperty('--lr', rs); m.setProperty('--lp', ps);
    }
    return true;
  };

  /* ---------- shared animation loop: runs only while a lens is moving ---------- */
  function frame(now) {
    var dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    var busy = false;
    for (var i = 0; i < lenses.length; i++) if (lenses[i].step(now, dt)) busy = true;
    if (active && A.fine) {                                       // decorative ring (cards only)
      var rc = active.mount.getBoundingClientRect();
      var k = active.r / active.R;
      ring.style.opacity = k > .04 ? 1 : 0;
      ring.style.transform = 'translate3d(' + (rc.left + active.x) + 'px,' + (rc.top + active.y) + 'px,0) translate(-50%,-50%) scale(' + k.toFixed(3) + ')';
    } else if (ring) ring.style.opacity = 0;
    if (busy) requestAnimationFrame(frame); else { running = false; last = 0; }
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

  /* ---------- wire up ---------- */
  function attach(host, mount, src, isHero) {
    var lens = new Lens(host, mount, src, isHero);
    lenses.push(lens);

    if (isHero) {                                                  // decode the reveal photo while idle, so the first hover is instant
      (window.requestIdleCallback || function (f) { setTimeout(f, 1200); })(function () { lens.load(); });
    }

    if (A.fine) {                                                  // mouse / pen
      /* "inside" is tracked by hand: if the page loads with the pointer already resting on
         the element, the browser never sends pointerenter, so the first move starts the lens. */
      var inside = false;
      /* On the hero the lens stays off over the logo / menu button and the offer banner,
         so their white text and lines never sit on a bright reveal. */
      function blocked(e) { return isHero && e.target.closest && e.target.closest('.header, .offer'); }
      function enter(e) { if (e.pointerType === 'touch' || blocked(e)) return; inside = true; lens.show(e.clientX, e.clientY, e.target); }
      mount.addEventListener('pointerenter', enter);
      mount.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        if (blocked(e)) { if (inside) { inside = false; lens.away(); } return; }
        if (!inside) enter(e); else lens.move(e.clientX, e.clientY, e.target);
      });
      mount.addEventListener('pointerleave', function () { inside = false; lens.hide(); });
    } else if (isHero) {                                           // touch: press and drag on the hero
      mount.addEventListener('pointerdown', function (e) { lens.show(e.clientX, e.clientY, e.target); });
      mount.addEventListener('pointermove', function (e) { lens.move(e.clientX, e.clientY, e.target); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { mount.addEventListener(n, function () { lens.hide(); }); });
    } else if ('IntersectionObserver' in window) {                 // touch: one gentle sweep per card
      new IntersectionObserver(function (en, ob) {
        if (en[0].isIntersecting) { lens.autoSweep(); ob.disconnect(); }
      }, { threshold: .75 }).observe(mount);
    }
  }

  makeRing();

  var hero = document.querySelector('[data-lens]');
  if (hero) attach(hero, hero, hero.getAttribute('data-lens-src'), true);

  document.querySelectorAll('.card, .product').forEach(function (card) {
    var mount = card.querySelector('.card__img, .product__img');
    if (mount) attach(card, mount, card.getAttribute('data-lens-src'), false);
  });
})();

