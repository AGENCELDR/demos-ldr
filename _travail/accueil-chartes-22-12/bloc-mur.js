(function(){
  /* les chiffres s'allument l'un après l'autre quand on arrive devant */
  var m=document.querySelector('.ldr-bloc .mur');
  if(!m||!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches||m.getBoundingClientRect().top<innerHeight)return;
  var l=[].slice.call(m.querySelectorAll('li')),n=l.map(function(){var i=document.createElement('i');i.className='noir';i.setAttribute('aria-hidden','true');m.appendChild(i);return i}),file=0;
  var o=new IntersectionObserver(function(e){e.forEach(function(x){if(!x.isIntersecting)return;o.unobserve(x.target);var i=n[l.indexOf(x.target)],t=performance.now(),d=Math.max(0,file-t);file=t+d+420;setTimeout(function(){i.classList.add('on');setTimeout(function(){i.remove()},1100)},d)})},{rootMargin:'0px 0px -4% 0px',threshold:.25});
  l.forEach(function(x){o.observe(x)});
})();
