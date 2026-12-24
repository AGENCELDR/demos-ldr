(function(){
  var nav=document.getElementById('ldr-nav'); if(!nav) return;
  var ordre=['ldr-c-web','ldr-c-maps','ldr-c-res','ldr-c-radar'];
  function range(sel){return ordre.map(function(c){return nav.querySelector(sel+'.'+c)}).filter(Boolean)}
  var pc=range('.ldr-mega-offre');
  function allume(liste,a){liste.forEach(function(x){x.classList.toggle('ldr-on',x===a)})}
  function depart(liste){return liste.filter(function(x){return x.classList.contains('ldr-ici')})[0]||liste[0]}
  /* PC : la vitrine visée s'ouvre et le reste, même si la souris part vers la dernière colonne */
  allume(pc,depart(pc));
  pc.forEach(function(a){['pointerenter','focus'].forEach(function(e){a.addEventListener(e,function(){allume(pc,a)})})});
  nav.addEventListener('mouseenter',function(){ if(!nav.classList.contains('ldr-mega-ouvert')) allume(pc,depart(pc)) });
  /* les images du menu se chargent dès que la page est prête : à l'ouverture, tout est déjà là */
  function charge(){
    var tel=window.matchMedia('(max-width:1023px)').matches;
    (tel?['rue-tel','aigle-ldr','rue-web','rue-maps','rue-res','rue-radar','vitrine','tablette']
        :['rue-web','rue-maps','rue-res','rue-radar','vitrine','tablette']).forEach(function(n){new Image().src='@IMG/'+n+'.webp'});
    if(tel) ['@AIGLE_WEB','@AIGLE_MAPS','@AIGLE_RES','@AIGLE_RADAR'].forEach(function(u){new Image().src=u});
  }
  if(document.readyState==='complete') setTimeout(charge,300); else window.addEventListener('load',function(){setTimeout(charge,300)});
})();
