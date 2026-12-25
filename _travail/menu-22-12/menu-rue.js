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
    (tel?['n-web','n-maps','n-res','n-radar','n-ldr','tester','ecrire']
        :['rue-web','rue-maps','rue-res','rue-radar','tester','ecrire']).forEach(function(n){new Image().src='@IMG/'+n+'.webp'});
  }
  if(document.readyState==='complete') setTimeout(charge,300); else window.addEventListener('load',function(){setTimeout(charge,300)});
})();

/* téléphone, « les cartes » : la carte du milieu passe devant, son nom s'allume en haut, on touche un nom pour y aller */
(function(){
  var nav=document.getElementById('ldr-nav'); if(!nav) return;
  var L=nav.querySelector('#ldr-acc-offres .ldr-acc-liste'),O=nav.querySelector('.ldr-onglets'); if(!L||!O) return;
  var B=[].slice.call(O.querySelectorAll('button')),C=B.map(function(b){return L.querySelector('.ldr-acc-offre.ldr-c-'+b.getAttribute('data-o'))}),t=0;
  if(C.indexOf(null)>-1) return;
  function milieu(c){return c.offsetLeft-L.offsetLeft+c.offsetWidth/2}
  function maj(){
    t=0; var m=L.scrollLeft+L.clientWidth/2,pres=0,dm=1e9;
    C.forEach(function(c,k){var d=Math.abs(milieu(c)-m)/(c.offsetWidth||1); if(d<dm){dm=d;pres=k} c.style.setProperty('--d',Math.min(1,d).toFixed(3))});
    B.forEach(function(b,k){b.classList.toggle('ldr-on',k===pres)});
  }
  function dem(){ if(!t) t=requestAnimationFrame(maj) }
  function va(k,doux){L.scrollTo({left:milieu(C[k])-L.clientWidth/2,behavior:doux?'smooth':'auto'})}
  L.addEventListener('scroll',dem,{passive:true}); window.addEventListener('resize',dem);
  B.forEach(function(b,k){b.addEventListener('click',function(){va(k,true)})});
  new MutationObserver(function(){
    if(!nav.classList.contains('ldr-nav-ouvert')) return;
    var ici=0; C.forEach(function(c,k){ if(c.classList.contains('ldr-ici')) ici=k });
    va(ici,false); dem();
  }).observe(nav,{attributes:true,attributeFilter:['class']});
  maj();
})();
