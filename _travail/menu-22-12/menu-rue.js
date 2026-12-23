(function(){
  var nav=document.getElementById('ldr-nav'); if(!nav) return;
  var ordre=['ldr-c-web','ldr-c-maps','ldr-c-res','ldr-c-radar'];
  function range(sel){return ordre.map(function(c){return nav.querySelector(sel+'.'+c)}).filter(Boolean)}
  var pc=range('.ldr-mega-offre'), tel=range('.ldr-acc-offre'), t=0;
  function allume(liste,a){liste.forEach(function(x){x.classList.toggle('ldr-on',x===a)})}
  function depart(liste){return liste.filter(function(x){return x.classList.contains('ldr-ici')})[0]||liste[0]}
  /* PC : la vitrine visée s'ouvre et le reste, même si la souris part vers la dernière colonne */
  allume(pc,depart(pc));
  pc.forEach(function(a){['pointerenter','focus'].forEach(function(e){a.addEventListener(e,function(){allume(pc,a)})})});
  /* téléphone : la lumière avance d'une vitrine toutes les 3 secondes tant que le menu est ouvert */
  allume(tel,depart(tel));
  var calme=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function suite(){
    var ouvert=document.documentElement.classList.contains('ldr-menu-ouvert');
    if(!ouvert||document.hidden) return;
    var i=tel.findIndex(function(x){return x.classList.contains('ldr-on')});
    allume(tel,tel[(i+1)%tel.length]);
  }
  new MutationObserver(function(){
    var o=document.documentElement.classList.contains('ldr-menu-ouvert');
    if(o&&!t){allume(tel,depart(tel)); if(!calme) t=setInterval(suite,3000)}
    if(!o&&t){clearInterval(t);t=0}
  }).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  nav.addEventListener('mouseenter',function(){ if(!nav.classList.contains('ldr-mega-ouvert')) allume(pc,depart(pc)) });
})();
