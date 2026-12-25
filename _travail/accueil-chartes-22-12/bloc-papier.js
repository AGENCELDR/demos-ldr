(function(){
  /* la plume écrit 1, 2, 3 quand la feuille arrive à l'écran */
  var f=document.querySelector('.ldr-bloc .pap'),l=f&&f.querySelector('ol');
  if(!l||!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(l.getBoundingClientRect().top<innerHeight)return;
  f.classList.add('attend');
  var o=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;o.disconnect();f.classList.add('ecrit');requestAnimationFrame(function(){requestAnimationFrame(function(){f.classList.remove('attend')})})},{rootMargin:'0px 0px -16% 0px'});
  o.observe(l);
})();
