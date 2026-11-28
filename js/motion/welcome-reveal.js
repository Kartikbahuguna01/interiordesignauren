
/* Welcome to Auren Studio: Apple-style reveal. Words fade, de-blur and settle in one by one,
   driven by scroll position and eased with a soft spring, so it is smooth in both directions. */
(function(){
  var p=document.querySelector('[data-apple-text]');if(!p)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var text=p.textContent.trim().split(/\s+/);p.textContent='';
  var words=text.map(function(w,i){var s=document.createElement('span');s.className='aw';s.textContent=w;p.appendChild(s);if(i<text.length-1)p.appendChild(document.createTextNode(' '));return s});
  p.classList.add('is-split');
  var n=words.length,span=.28,cur=0,raf=0,last=0;
  var clamp=function(x){return x<0?0:x>1?1:x},ease=function(x){return 1-Math.pow(1-x,3)};
  function target(){var r=p.getBoundingClientRect(),vh=innerHeight;return clamp((vh*.9-r.top)/(vh*.4+r.height*.5))}
  function render(){
    for(var i=0;i<n;i++){
      var e=ease(clamp((cur*(1+span)-i/n)/span)),st=words[i].style;
      st.opacity=(.14+.86*e).toFixed(3);
      st.filter=e>=.995?'none':'blur('+((1-e)*5).toFixed(2)+'px)';
      st.transform=e>=.995?'none':'translate3d(0,'+((1-e)*14).toFixed(1)+'px,0)';
    }
  }
  function tick(t){
    var dt=Math.min(.05,(t-last)/1000)||.016;last=t;
    var tg=target();cur+=(tg-cur)*(1-Math.exp(-dt/.14));
    if(Math.abs(tg-cur)<.0008)cur=tg;
    render();raf=(cur!==tg)?requestAnimationFrame(tick):0;
  }
  function wake(){if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
  addEventListener('scroll',wake,{passive:true});addEventListener('resize',wake);
  cur=target();render();wake();
})();
