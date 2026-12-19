#!/usr/bin/env python3
"""Fabrique demo/index.html : le thème Comptoir C++ validé (boulangerie fictive Pain & Ficelle),
tel quel, avec seulement ce qu'il faut pour vivre dans l'accueil de l'agence :
 - sa propre clé de stockage (ne partage rien avec la page du catalogue),
 - 4 modes d'affichage choisis par l'adresse : #client, #patron, #patron-compact, #essai,
 - des messages envoyés à la page de l'agence (commande passée, commande prête, panier),
 - l'espace patron qui se redessine tout seul quand une commande arrive.
Rien n'est changé dans le dessin du thème.

Usage : python3 fabriquer_demo.py <site-c.html source> <demo/index.html destination>
"""
import sys, re

src, dst = sys.argv[1], sys.argv[2]
h = open(src, encoding='utf-8').read()

def une_fois(avant, apres, txt):
    assert txt.count(avant) == 1, (txt.count(avant), avant[:80])
    return txt.replace(avant, apres)

# 1. tête : pas d'indexation + mode posé avant le premier affichage
h = une_fois('<meta name="viewport" content="width=device-width, initial-scale=1">',
 '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
 '<meta name="robots" content="noindex,nofollow">\n'
 '<script>(function(){var m=(location.hash||"").slice(1);if(!/^(client|patron|patron-compact|essai)$/.test(m))m="";'
 'window.LDR_MODE=m;if(m){document.documentElement.className+=" emb emb-"+m+(m.indexOf("patron")===0?" emb-pat":"");}})();</script>', h)

# 1 bis. allègement : l'écran du patron sur l'accueil ne charge pas les photos du site client qu'il ne montre pas.
#  - le préchargement de la grande photo du haut n'est posé que pour les modes où le site client se voit ;
#  - photos du haut, de la carte et des vignettes du patron en chargement différé (elles arrivent quand on les montre) ;
#  - en mode patron, tout ce qui n'est pas l'espace patron est retiré de l'affichage (rien n'est supprimé du site).
h = une_fois('<link rel="preload" as="image" href="img/sacs-tel.webp" media="(max-width: 760px)">\n', '', h)
h = une_fois('<link rel="preload" as="image" href="img/sacs-pc.webp" media="(min-width: 761px)">\n', '', h)
h = une_fois('if(m){document.documentElement.className+=" emb emb-"+m+(m.indexOf("patron")===0?" emb-pat":"");}})();</script>',
 'if(m){document.documentElement.className+=" emb emb-"+m+(m.indexOf("patron")===0?" emb-pat":"");}'
 'if(m.indexOf("patron")!==0){[["sacs-tel","(max-width: 760px)"],["sacs-pc","(min-width: 761px)"]].forEach(function(a){'
 'var l=document.createElement("link");l.rel="preload";l.as="image";l.href="img/"+a[0]+".webp";l.media=a[1];document.head.appendChild(l);});}'
 '})();</script>', h)
h = une_fois('fetchpriority="high">', 'fetchpriority="high" loading="lazy">', h)
assert h.count('<img src="img/p-') == 8
h = h.replace('<img src="img/p-', '<img loading="lazy" src="img/p-')
assert h.count('<img src="${IMG[k]}" alt="">') == 2
h = h.replace('<img src="${IMG[k]}" alt="">', '<img src="${IMG[k]}" alt="" loading="lazy">')

# 2. styles des modes (ajoutés, rien de retiré)
css = r"""
<style id="ldr-modes">
html.emb{scrollbar-width:none}html.emb::-webkit-scrollbar{display:none}
html.emb-client,html.emb-pat{overflow:hidden}
html.emb-client body{min-height:1300px}
html.emb-client #carte,html.emb-client #avis,html.emb-client #trouver,html.emb-client .pied,html.emb-client #barre{display:none!important}
html.emb-pat body>*:not(.ep){display:none!important}
html.emb-pat .ep-top{background:linear-gradient(rgba(24,27,30,.86),rgba(24,27,30,.9)),#22262a url(img/ardoise-p.webp) center/cover}
html.emb-pat .ep{display:block}
html.emb-pat .ep-toast{display:none!important}
html.emb-patron .ep-filtres{gap:6px}
html.emb-patron .ep-filtres button{padding:0 9px;font-size:12.5px}
html.emb-pat .ep-code{display:none}
html.emb-pat .ep-app{display:grid}
html.emb-pat #ep-quitter{display:none}
html.emb-patron-compact .ep-ouvert,html.emb-patron-compact .ep-filtres,html.emb-patron-compact .ep-nav,html.emb-patron-compact .ep-note{display:none!important}
html.emb-patron-compact .ep-top-l,html.emb-patron-compact .ep-cren{display:none!important}
html.emb-patron-compact .ep-top{padding-top:14px;padding-bottom:14px}
html.emb-patron-compact .ep-phrase{margin-top:0}
html.emb-patron-compact .ep-corps{padding-top:10px}
html.emb-patron-compact .ep-toast{display:none!important}
#ldr-attente{display:none}
html.emb-patron-compact #ldr-attente{display:flex;align-items:center;gap:10px;margin:8px 4px 0;font-size:14px;line-height:1.3;color:#6b6a65}
html.emb-patron-compact #ldr-attente:empty{display:none}
html.emb-patron-compact #ldr-attente.vide{margin:2px 0 0;min-height:96px;padding:18px 16px;justify-content:center;border:1.5px dashed #c4c0b4;border-radius:16px;color:#55534d;font-size:15px}
#ldr-attente i{flex:none;width:9px;height:9px;border-radius:50%;background:#e0a526;animation:ldrBat 1.4s infinite}
@keyframes ldrBat{0%{box-shadow:0 0 0 0 rgba(224,165,38,.6)}70%{box-shadow:0 0 0 10px rgba(224,165,38,0)}100%{box-shadow:0 0 0 0 rgba(224,165,38,0)}}
.co.nouvelle{animation:ldrNouv 2.2s cubic-bezier(.2,.8,.2,1)}
@keyframes ldrNouv{0%{transform:translateY(-18px) scale(.94);opacity:0}22%{transform:none;opacity:1;box-shadow:0 0 0 5px rgba(224,165,38,.75),0 14px 30px rgba(0,0,0,.18)}70%{box-shadow:0 0 0 5px rgba(224,165,38,.75),0 14px 30px rgba(0,0,0,.18)}100%{box-shadow:0 1px 0 rgba(0,0,0,.06),0 6px 16px rgba(0,0,0,.04)}}
.ep-phrase span.saute{display:inline-block;animation:ldrSaute .7s cubic-bezier(.2,.8,.2,1)}
@keyframes ldrSaute{0%{transform:scale(1)}35%{transform:scale(1.16)}100%{transform:scale(1)}}
.ldr-tap{position:fixed;z-index:9999;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,rgba(255,255,255,.95) 0 18%,rgba(255,255,255,.5) 19% 38%,rgba(255,255,255,0) 60%);box-shadow:0 0 0 2px rgba(255,255,255,.85),0 4px 18px rgba(0,0,0,.35);animation:ldrTap .75s ease-out forwards}
@keyframes ldrTap{0%{transform:scale(.35);opacity:0}25%{transform:scale(1);opacity:1}70%{transform:scale(.82);opacity:1}100%{transform:scale(1.5);opacity:0}}
</style>
"""
h = une_fois('</head>', css + '</head>', h)

# 3. clé de stockage propre à l'accueil
h = une_fois("const CLE='pf-demo2';", "const CLE='ldr-accueil-demo-1';", h)

# 4. nom du client (la page de l'agence peut le donner pendant la démonstration)
h = une_fois("D.cmds.push({n:numTxt(),p:'Vous',h:heure,items,t:tot,s:'recue'});D.dernier=numTxt();sauver();",
 "D.cmds.push({n:numTxt(),p:window.LDR_NOM||'Vous',h:heure,items,t:tot,s:'recue'});D.dernier=numTxt();sauver();"
 "LDR_dire({ldr:'commande',n:numTxt(),p:window.LDR_NOM||'Vous',t:tot,h:heure,items:items});", h)

# 5. le patron dit « prête » : on prévient la page de l'agence
h = une_fois("if(c.s==='recue'){c.s='prete';toast('N° '+c.n+' : le client voit « prête »');}",
 "if(c.s==='recue'){c.s='prete';toast('N° '+c.n+' : le client voit « prête »');LDR_dire({ldr:'prete',n:c.n,p:c.p});}", h)

# 5 bis. correction : toutes les 2,5 s le thème relit ses données, les cartes déjà dessinées gardaient l'ancienne copie
#        et le bouton « Prête » ne changeait plus rien (seul le message s'affichait). On reprend la commande à jour.
if "d.querySelector('button').onclick=()=>{c=D.cmds.find(x=>x.n===c.n)||c;" not in h:   # le thème a reçu la même correction le 19/12
    h = une_fois("d.querySelector('button').onclick=()=>{if(c.s==='recue')",
     "d.querySelector('button').onclick=()=>{c=D.cmds.find(x=>x.n===c.n)||c;if(c.s==='recue')", h)

# 5 ter. correction : quand la page de l'agence remet la démonstration à zéro (« Rejouer » vide le stockage),
#        l'autre écran recevait des données vides et plantait (D.crens absent). On ignore une lecture vide.
h = une_fois("window.addEventListener('storage',()=>{D=lire();",
 "window.addEventListener('storage',()=>{const n0=lire();if(!n0.v)return;D=n0;", h)

# 6. code ajouté en fin de script
js = r"""
/* ===== Accueil de l'agence : modes, messages, démonstration ===== */
function LDR_dire(m){try{if(window.parent&&window.parent!==window)window.parent.postMessage(m,'*');}catch(e){}}
(function(){
  const M=window.LDR_MODE||'';
  /* l'espace patron se redessine quand une commande arrive d'un autre écran, la nouvelle est mise en avant */
  let vus=new Set(D.cmds.map(c=>c.n));
  function arrivee(){
    D=lire();if(!D.v)return;
    Object.keys(D.stock||{}).forEach(k=>{if(k in stock)stock[k]=D.stock[k];});
    const neuves=D.cmds.filter(c=>!vus.has(c.n)).map(c=>c.n);D.cmds.forEach(c=>vus.add(c.n));
    if(!neuves.length)return;
    neuves.forEach(n=>recentes.set(n,Date.now()));
    if(EP.classList.contains('entre')||M.indexOf('patron')===0){
      dessiner();
      const s=document.querySelector('#ep-phrase span');if(s){s.classList.remove('saute');void s.offsetWidth;s.classList.add('saute');}
      LDR_dire({ldr:'arrivee',n:neuves[neuves.length-1]});
    }
  }
  /* après chaque dessin de l'espace patron : la commande qui vient d'arriver reste mise en avant,
     et en mode compact (téléphone de l'accueil) on ne montre qu'une vraie commande à la fois */
  const recentes=new Map();
  function apresDessin(){
    const t0=Date.now();
    document.querySelectorAll('#ep-cmds .co').forEach(d=>{const t=d.querySelector('.t');if(!t)return;
      recentes.forEach((q,n)=>{const age=t0-q;if(age<2200&&t.textContent.indexOf('N° '+n)===0){d.classList.add('nouvelle');d.style.animationDelay=(-age)+'ms';}});});
    if(M!=='patron-compact')return;
    const ph=document.getElementById('ep-phrase');ph.innerHTML=ph.innerHTML.replace(/\s*Premier retrait[^<]*$/,'');
    const C=document.getElementById('ep-cmds');let vue1=0,attente=0;
    [...C.children].forEach(g=>{let garde=false;
      g.querySelectorAll('.co').forEach(d=>{d.style.display='';if(d.querySelector('.ex')){d.style.display='none';return;}
        if(!vue1){vue1=1;garde=true;}else{attente++;d.style.display='none';}});
      g.style.display=garde?'':'none';});
    if(!vue1){const d=C.querySelector('.co');if(d){d.style.display='';d.closest('#ep-cmds>*').style.display='';vue1=1;}}
    let v=document.getElementById('ldr-attente');if(!v){v=document.createElement('div');v.id='ldr-attente';C.parentNode.insertBefore(v,C.nextSibling);}
    v.className=vue1?'plus':'vide';
    v.innerHTML=vue1?(attente?'<i></i><span><b>'+attente+'</b> autre'+(attente>1?'s':'')+' commande'+(attente>1?'s':'')+' en attente</span>':''):'<i></i>En attente de la prochaine commande';
  }
  const _d3=dessiner;dessiner=function(){_d3.apply(this,arguments);apresDessin();};
  window.addEventListener('storage',e=>{if(e.key===null||e.key===CLE)arrivee();});
  window.LDR_arrivee=arrivee;
  /* modes patron : l'application du patron ouverte directement sur les commandes */
  if(M.indexOf('patron')===0){EP.classList.add('ouvert','entre');filtre='recue';vue('commandes');}
  /* mode client : la vue glisse vers le ticket dès qu'il y a un article, sans défilement à la main */
  function cadrer(){
    if(M!=='client')return;
    const t=document.querySelector('.ticket');const plein=Object.values(panier).some(a=>a.q>0)||t.classList.contains('valide');
    let y=0;
    if(plein){const r=t.getBoundingClientRect();const bas=r.bottom+window.scrollY+34;const s=document.querySelector('.sachet').getBoundingClientRect().top+window.scrollY;
      y=Math.max(0,Math.min(bas-window.innerHeight,s-150));}
    window.scrollTo({top:y,behavior:'smooth'});
  }
  const _r3=rendre;rendre=function(){_r3();LDR_dire({ldr:'panier',n:Object.values(panier).reduce((s,a)=>s+a.q,0)});setTimeout(cadrer,60);};
  document.getElementById('valider').addEventListener('click',()=>setTimeout(cadrer,80));
  window.LDR_cadrer=cadrer;
  /* la page de l'agence sait quand le visiteur prend la main */
  document.addEventListener('pointerdown',e=>{if(e.isTrusted)LDR_dire({ldr:'main',mode:M});},true);
  /* outils pour la démonstration : un doigt visible, puis le vrai clic */
  window.LDR_toucher=function(el){
    if(typeof el==='string')el=document.querySelector(el);if(!el)return false;
    const r=el.getBoundingClientRect();const d=document.createElement('span');d.className='ldr-tap';
    d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.top+r.height/2)+'px';document.body.appendChild(d);
    setTimeout(()=>{el.click();},260);setTimeout(()=>d.remove(),800);return true;
  };
  window.LDR_patron=function(on){if(on){EP.classList.add('ouvert','entre');D=lire();filtre='recue';vue('commandes');document.body.style.overflow='hidden';}else{EP.classList.remove('ouvert','entre');document.body.style.overflow='';}};
  window.LDR_etat=function(){return{panier:Object.values(panier).reduce((s,a)=>s+a.q,0),valide:document.querySelector('.ticket').classList.contains('valide'),cmds:D.cmds.length,recues:D.cmds.filter(c=>c.s==='recue').map(c=>c.n),dernier:D.dernier||null};};
  new MutationObserver(()=>LDR_dire({ldr:'cote',patron:EP.classList.contains('entre')})).observe(EP,{attributes:true,attributeFilter:['class']});
  if(M.indexOf('patron')===0)apresDessin();
  LDR_dire({ldr:'pret',mode:M});
})();
</script>
</body>"""
assert h.count('</script>\n</body>') == 1
h = h.replace('</script>\n</body>', js)

open(dst, 'w', encoding='utf-8').write(h)
print('écrit', dst, len(h), 'octets')
