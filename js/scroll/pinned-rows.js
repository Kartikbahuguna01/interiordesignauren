/* Pinned horizontal scroll: Specialities, New Arrivals, Our Expertise */
// Pinned horizontal scroll: Our Design Specialities + New Arrivals.
// Vertical scroll position is the single source of truth (sticky pin, no scroll hijacking, native momentum).
// A light lerp smooths the track; all reveal/exit effects are pure functions of position, so scrolling up reverses them exactly.
(function() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var clamp = function(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }, eo = function(x) {
    x = clamp(x);
    return 1 - Math.pow(1 - x, 3);
  };
  var insts = [], raf = 0, last = 0, lastW = innerWidth, lastH = innerHeight;
  function Inst(secId, cardsId, thumbId, opt) {
    opt = opt || {};
    var sec = document.getElementById(secId), cards = document.getElementById(cardsId), thumb = document.getElementById(thumbId);
    if (!sec || !cards || !thumb) return;
    var pin = document.createElement("div");
    pin.className = "hs__pin";
    while (sec.firstChild) pin.appendChild(sec.firstChild);
    sec.appendChild(pin);
    sec.classList.add("hs-on");
    var items = [].slice.call(cards.children), track = thumb.parentNode;
    var o = { sec, pin, cards, dist: 0, range: 0, L: [], W: [], cp: 0, cv: 0, rp: -1, rv: -1, vw: 0, top: 0 };
    o.measure = function() {
      // the pin hugs its content; centre it in the viewport while it is stuck
      o.top = Math.round((innerHeight - pin.offsetHeight) / 2);
      pin.style.setProperty("--pin-top", o.top + "px");
      o.vw = cards.clientWidth;
      var pad = parseFloat(getComputedStyle(sec).paddingLeft) || 0, lastEl = items[items.length - 1];
      o.L = items.map(function(e) {
        return e.offsetLeft;
      });
      o.W = items.map(function(e) {
        return e.offsetWidth;
      });
      o.dist = Math.max(0, lastEl.offsetLeft + lastEl.offsetWidth + pad - o.vw);
      o.range = o.dist * (o.vw > 1024 ? 1.15 : 1);
      if (opt.stagger) o.range = Math.max(o.range, innerHeight * 0.9);
      sec.style.height = pin.offsetHeight + o.range + "px";
      o.rp = -1;
    };
    o.target = function() {
      var r = sec.getBoundingClientRect(), vh = innerHeight;
      var p = o.range > 0 ? clamp(((o.top - r.top) / o.range - 0.03) / 0.94) : 0, v = clamp((vh * 0.95 - r.top) / (vh * 0.7));
      return { p, v, off: r.top > vh * 1.3 || r.bottom < -vh * 0.3 };
    };
    o.render = function() {
      var p = o.cp, v = o.cv, vw = o.vw, tx = p * o.dist;
      cards.style.transform = "translate3d(" + (-tx).toFixed(2) + "px,0,0)";
      pin.style.setProperty("--h", eo(v * 1.5).toFixed(3));
      for (var i = 0; i < items.length; i++) {
        var left = o.L[i] - tx, w = o.W[i], right = left + w, e = opt.stagger && o.dist <= 0 ? 1 : clamp((vw - left) / (vw * 0.32)), vi = opt.stagger ? clamp((p * 1.15 + v * 0.35 - i * 0.16) / 0.3) : clamp(v * 1.6 - i * 0.1);
        var r = eo(vi) * eo(e), x = clamp((vw * 0.16 - right) / (vw * 0.16)), st = items[i].style;
        st.setProperty("--r", r.toFixed(3));
        st.setProperty("--o", (clamp(r * 1.6) * (1 - 0.55 * x)).toFixed(3));
        st.setProperty("--cs", ((0.94 + 0.06 * r) * (1 - 0.05 * x)).toFixed(4));
        st.setProperty("--is", (1.16 + (1 - r) * 0.12).toFixed(4));
        st.setProperty("--px", (-((left + w / 2) / vw - 0.5) * 9).toFixed(2) + "%");
        st.setProperty("--m", eo((r - 0.35) / 0.65).toFixed(3));
      }
      thumb.style.left = p * (track.clientWidth - thumb.offsetWidth) + "px";
      o.rp = p;
      o.rv = v;
    };
    // returns true while still easing toward the target
    o.step = function(dt) {
      var t = o.target(), a = 1 - Math.exp(-dt / 0.085);
      if (t.off) {
        o.cp = t.p;
        o.cv = t.v;
      } else {
        o.cp += (t.p - o.cp) * a;
        o.cv += (t.v - o.cv) * a;
        if (Math.abs(t.p - o.cp) < 5e-4) o.cp = t.p;
        if (Math.abs(t.v - o.cv) < 5e-4) o.cv = t.v;
      }
      if (o.cp !== o.rp || o.cv !== o.rv) o.render();
      return o.cp !== t.p || o.cv !== t.v;
    };
    // keyboard focus on an off-screen card: scroll the page so the card is brought into view
    items.forEach(function(el) {
      el.addEventListener("focus", function() {
        pin.scrollLeft = 0;
        var b = el.getBoundingClientRect();
        if (b.left >= 0 && b.right <= o.vw || o.range <= 0 || o.dist <= 0) return;
        var tx = Math.min(o.dist, Math.max(0, el.offsetLeft + el.offsetWidth + 40 - o.vw)), top = sec.getBoundingClientRect().top + scrollY;
        scrollTo(0, top - o.top + (0.03 + tx / o.dist * 0.94) * o.range);
      });
    });
    o.measure();
    insts.push(o);
  }
  function tick(t) {
    var dt = Math.min(0.05, (t - last) / 1e3) || 0.016, busy = false;
    last = t;
    for (var i = 0; i < insts.length; i++) if (insts[i].step(dt)) busy = true;
    raf = busy ? requestAnimationFrame(tick) : 0;
  }
  function wake() {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }
  function remeasure() {
    insts.forEach(function(o) {
      o.measure();
    });
    wake();
  }
  try {
    Inst("specialities", "cards", "thumb");
    Inst("arrivals", "cards2", "thumb2");
    Inst("expertise", "cards3", "thumb3", { stagger: true });
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", function() {
      // ignore small height-only changes (mobile URL bar) to avoid scroll jumps
      if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 120) return;
      lastW = innerWidth;
      lastH = innerHeight;
      remeasure();
    });
    addEventListener("load", remeasure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
    insts.forEach(function(o) {
      o.cp = o.target().p;
      o.cv = o.target().v;
      o.render();
    });
    wake();
  } catch (err) {
    insts.forEach(function(o) {
      o.sec.classList.remove("hs-on");
      o.sec.style.height = "";
      o.cards.style.transform = "";
    });
    console.error("Horizontal scroll disabled:", err);
  }
})();
