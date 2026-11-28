/* Stories of Inspired Living: side-scrolling testimonials, counter and drag */
// Stories of Inspired Living: side-scrolling reviews. Neighbours shrink and dim; counter + scroll rail follow.
(function() {
  var row = document.getElementById("rvRow");
  if (!row) return;
  var cards = [].slice.call(row.querySelectorAll(".rvcard")), now = document.getElementById("rvNow"), thumb = document.getElementById("thumb4"), track = thumb.parentNode, n = cards.length, raf = 0, shown = -1, lastPos = 0, lead = 0;
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function step() {
    return cards[1].offsetLeft - cards[0].offsetLeft;
  }
  function update() {
    raf = 0;
    var st = step(), pos = row.scrollLeft / st, dv = pos - lastPos;
    lastPos = pos;
    lead = Math.abs(dv) > 2e-3 ? dv > 0 ? 0.14 : -0.14 : 0;
    var idx = Math.max(0, Math.min(n - 1, Math.round(pos + lead)));
    cards.forEach(function(c, i) {
      var d = Math.min(1, Math.abs(i - pos));
      if (!calm) {
        c.style.setProperty("--s", (1 - 0.15 * d).toFixed(3));
        c.style.setProperty("--b", (1 - 0.45 * d).toFixed(3));
      }
      c.classList.toggle("is-active", i === idx);
    });
    if (idx !== shown) {
      shown = idx;
      now.textContent = ("0" + (idx + 1)).slice(-2);
    }
    var m = row.scrollWidth - row.clientWidth, r = m > 0 ? row.scrollLeft / m : 0;
    thumb.style.left = r * (track.clientWidth - thumb.offsetWidth) + "px";
  }
  function queue() {
    update();
  }
  // update in the same frame as the scroll: nothing trails behind
  row.addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  update();
  function go(i) {
    i = Math.max(0, Math.min(n - 1, i));
    row.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: calm ? "auto" : "smooth" });
  }
  cards.forEach(function(c, i) {
    c.addEventListener("click", function() {
      if (!moved && i !== shown) go(i);
    });
  });
  row.addEventListener("keydown", function(e) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(shown + 1);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(shown - 1);
    }
  });
  // mouse drag (touch already scrolls natively)
  var down = false, sx = 0, sl = 0, moved = false, start = 0, lastX = 0;
  row.addEventListener("pointerdown", function(e) {
    if (e.pointerType !== "mouse") return;
    down = true;
    moved = false;
    sx = e.clientX;
    lastX = sx;
    sl = row.scrollLeft;
    start = shown;
  });
  addEventListener("pointermove", function(e) {
    if (!down) return;
    var dx = e.clientX - sx;
    lastX = e.clientX;
    if (Math.abs(dx) > 4) {
      moved = true;
      row.classList.add("is-drag");
    }
    if (moved) row.scrollLeft = sl - dx;
  });
  addEventListener("pointerup", function() {
    if (!down) return;
    down = false;
    if (moved) {
      row.classList.remove("is-drag");
      var d = sx - lastX;
      go(d > 60 ? start + 1 : d < -60 ? start - 1 : start);
    }
    setTimeout(function() {
      moved = false;
    }, 0);
  });
})();
