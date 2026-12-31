(function(){
  var q=function(s){return [].slice.call(document.querySelectorAll('.ldr-bloc '+s))},z=q('.refl'),a=q('.asp')[0];
  if(!z.length||!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  /* les reflets glissent un peu quand on fait défiler, comme sur un vrai sol mouillé */
  var vus=[],prevu=0;
  function bouge(){prevu=0;var h=innerHeight;vus.forEach(function(e){var r=e.getBoundingClientRect(),t=(r.top+r.height/2-h/2)/(h/2+r.height/2);e.style.setProperty('--gl',(Math.max(-1,Math.min(1,t))*Math.min(14,innerWidth*.021)).toFixed(1)+'px')})}
  function demande(){if(!prevu)prevu=requestAnimationFrame(bouge)}
  var o=new IntersectionObserver(function(l){l.forEach(function(x){var i=vus.indexOf(x.target);if(x.isIntersecting&&i<0)vus.push(x.target);if(!x.isIntersecting&&i>=0)vus.splice(i,1)});demande()},{rootMargin:'80px'});
  z.forEach(function(e){o.observe(e)});
  addEventListener('scroll',demande,{passive:true});addEventListener('resize',demande);
  /* café, salon, fleuriste, boutique : les quatre vitrines s'allument l'une après l'autre */
  if(!a||a.getBoundingClientRect().top<innerHeight)return;
  a.classList.add('soir');a.style.setProperty('--m','-8%');
  var p=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;p.disconnect();
    var m=innerWidth<600?['34%','63%','80%']:['28%','58%','83%'],i=0;
    (function suite(){if(i<m.length){a.style.setProperty('--m',m[i++]);setTimeout(suite,260)}else a.classList.remove('soir')})()
  },{rootMargin:'0px 0px -12% 0px'});
  p.observe(a);
})();
