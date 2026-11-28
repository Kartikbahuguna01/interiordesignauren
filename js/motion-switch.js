
/* Motion switch: the .js class turns on the animated start states in css/motion.css.
   Skipped for reduced-motion visitors; removed again if the scripts fail to load. */
(function(d){if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
d.documentElement.classList.add("js");
setTimeout(function(){if(!window.__aurenMotion)d.documentElement.classList.remove("js")},4500)})(document);
