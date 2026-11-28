/* Stories of Inspired Living: vertical scroll drives the sideways row */
// Stories of Inspired Living: pinned; vertical scroll position drives the row's scrollLeft,
// so the existing counter / scale / dim / progress logic keeps working and everything reverses with the scroll.
(function() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var sec = document.getElementById("stories"), row = document.getElementById("rvRow");
  if (!sec || !row) return;
  var clamp = function(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }, eo = function(x) {
    x = clamp(x);
    return 1 - Math.pow(1 - x, 3);
  };
  var cards = [].slice.call(row.querySelectorAll(".rvcard")), pin, pinTop = 0, dist = 0, range = 0, L = [], W = [], rowL = 0, vw = 0, cp = 0, cv = 0, rp = -1, rv = -1, raf = 0, last = 0, lastW = innerWidth, lastH = innerHeight;
  try {
    pin = document.createElement("div");
    pin.className = "hs__pin";
    while (sec.firstChild) pin.appendChild(sec.firstChild);
    sec.appendChild(pin);
    sec.classList.add("hs-on");
    var measure = function() {
      // the pin hugs its content; centre it in the viewport while it is stuck
      pinTop = Math.round((innerHeight - pin.offsetHeight) / 2);
      pin.style.setProperty("--pin-top", pinTop + "px");
      row.scrollLeft = 0;
      vw = row.clientWidth;
      rowL = row.offsetLeft;
      L = cards.map(function(c) {
        return c.offsetLeft;
      });
      W = cards.map(function(c) {
        return c.offsetWidth;
      });
      dist = Math.max(0, row.scrollWidth - row.clientWidth);
      range = dist * (vw > 1024 ? 0.38 : 0.42);
      sec.style.height = pin.offsetHeight + range + "px";
      rp = -1;
    };
    var target = function() {
      var r = sec.getBoundingClientRect(), vh = innerHeight;
      return { p: range > 0 ? clamp(((pinTop - r.top) / range - 0.03) / 0.94) : 0, v: clamp((vh * 0.95 - r.top) / (vh * 0.7)), off: r.top > vh * 1.3 || r.bottom < -vh * 0.3 };
    };
    var render = function() {
      var sl = cp * dist;
      row.scrollLeft = sl;
      pin.style.setProperty("--h", eo(cv * 1.5).toFixed(3));
      for (var i = 0; i < cards.length; i++) {
        var left = L[i] - rowL - sl, r = eo(cv * 1.5 - i * 0.05) * eo((vw - left) / (vw * 0.26)), st = cards[i].style;
        st.setProperty("--r", r.toFixed(3));
        st.setProperty("--px", (-((left + W[i] / 2) / vw - 0.5) * 8).toFixed(2) + "%");
      }
      rp = cp;
      rv = cv;
    };
    var step = function(dt) {
      var t = target(), a = 1 - Math.exp(-dt / 0.05);
      if (t.off) {
        cp = t.p;
        cv = t.v;
      } else {
        cp += (t.p - cp) * a;
        cv += (t.v - cv) * a;
        if (Math.abs(t.p - cp) < 5e-4) cp = t.p;
        if (Math.abs(t.v - cv) < 5e-4) cv = t.v;
      }
      if (cp !== rp || cv !== rv) render();
      return cp !== t.p || cv !== t.v;
    };
    var tick = function(t) {
      var dt = Math.min(0.05, (t - last) / 1e3) || 0.016;
      last = t;
      raf = step(dt) ? requestAnimationFrame(tick) : 0;
    };
    var wake = function() {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    var remeasure = function() {
      measure();
      wake();
    };
    var goCard = function(i) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      if (range <= 0) return;
      var sl = Math.min(dist, L[i] - L[0]), top = sec.getBoundingClientRect().top + scrollY;
      scrollTo(0, top - pinTop + (0.03 + sl / dist * 0.94) * range);
    };
    // the row no longer scrolls by itself: block drag / click-to-scroll, route arrow keys to the page scroll
    sec.addEventListener("pointerdown", function(e) {
      if (row.contains(e.target)) e.stopPropagation();
    }, true);
    sec.addEventListener("click", function(e) {
      if (e.target.closest && e.target.closest(".rvcard")) e.stopPropagation();
    }, true);
    row.addEventListener("keydown", function(e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      e.stopPropagation();
      var cur = Math.round(cp * dist / (L[1] - L[0]));
      goCard(cur + (e.key === "ArrowRight" ? 1 : -1));
    }, true);
    measure();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", function() {
      if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 120) return;
      lastW = innerWidth;
      lastH = innerHeight;
      remeasure();
    });
    addEventListener("load", remeasure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
    var t0 = target();
    cp = t0.p;
    cv = t0.v;
    render();
    wake();
  } catch (err) {
    sec.classList.remove("hs-on");
    sec.style.height = "";
    console.error("Stories pin disabled:", err);
  }
})();
