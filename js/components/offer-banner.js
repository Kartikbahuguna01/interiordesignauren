/* Offer banner at the bottom of the hero (previous / next arrows) */
// Offer banner arrows. TODO: only one offer copy supplied; add more strings to cycle.
(function() {
  var offers = ["Get 15% off your first interior design project."], i = 0, t = document.getElementById("offerText");
  function go(d) {
    i = (i + d + offers.length) % offers.length;
    t.style.opacity = 0;
    setTimeout(function() {
      t.textContent = offers[i];
      t.style.opacity = 1;
    }, 200);
  }
  document.getElementById("offerPrev").addEventListener("click", function() {
    go(-1);
  });
  document.getElementById("offerNext").addEventListener("click", function() {
    go(1);
  });
})();
