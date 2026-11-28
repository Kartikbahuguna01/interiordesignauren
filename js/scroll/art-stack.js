/* The Art of Design: sticky stacking steps */
// The Art of Design: sticky stacking steps. Reveal + "covered" state are pure functions of scroll position (fully reversible).
(function() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var sec = document.getElementById("process");
  if (!sec) return;
  var rows = [].slice.call(sec.querySelectorAll(".art__row")), raf = 0;
  var clamp = function(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }, eo = function(x) {
    x = clamp(x);
    return 1 - Math.pow(1 - x, 3);
  };
  var stickTop = 0;
  // every step is as tall as its content (plus --row-pad) and sticks centred in the viewport
  var fit = function() {
    var pad = parseFloat(getComputedStyle(rows[0]).paddingTop) || 0, inner = Math.max.apply(null, rows.map(function(r) {
      return r.querySelector(".art__inner").offsetHeight;
    })), h = Math.round(inner + 2 * pad);
    stickTop = Math.round((innerHeight - h) / 2);
    sec.style.setProperty("--art-row-h", h + "px");
    sec.style.setProperty("--art-top", stickTop + "px");
  };
  try {
    sec.classList.add("art-on");
    fit();
    var frame = function() {
      raf = 0;
      var vh = innerHeight, tops = rows.map(function(r) {
        return r.getBoundingClientRect().top;
      }), hs = rows.map(function(r) {
        return r.offsetHeight;
      });
      rows.forEach(function(r, i) {
        var e = clamp((vh - tops[i]) / (vh * 0.75)), st = r.style;
        st.setProperty("--er", eo(e * 1.2).toFixed(3));
        st.setProperty("--t1", eo(e * 1.35).toFixed(3));
        st.setProperty("--t2", eo(e * 1.35 - 0.15).toFixed(3));
        st.setProperty("--t3", eo(e * 1.35 - 0.3).toFixed(3));
        st.setProperty("--c", i < rows.length - 1 ? clamp(1 - (tops[i + 1] - stickTop) / hs[i]).toFixed(3) : "0");
      });
    };
    var queue = function() {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    var refit = function() {
      fit();
      queue();
    };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", refit);
    addEventListener("load", refit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
    frame();
  } catch (err) {
    sec.classList.remove("art-on");
    console.error("Art of Design effects disabled:", err);
  }
})();
