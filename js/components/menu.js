/* Full-screen menu: the burger button opens and closes it */
// Hamburger menu
(function() {
  var b = document.getElementById("burger"), m = document.getElementById("menu");
  function set(o) {
    if (o) window.scrollTo(0, 0);
    b.setAttribute("aria-expanded", o);
    b.setAttribute("aria-label", o ? "Close menu" : "Open menu");
    m.classList.toggle("is-open", o);
    document.body.classList.toggle("menu-open", o);
  }
  b.addEventListener("click", function() {
    set(b.getAttribute("aria-expanded") !== "true");
  });
  m.addEventListener("click", function(e) {
    if (e.target.tagName === "A") set(false);
  });
  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape") set(false);
  });
})();
