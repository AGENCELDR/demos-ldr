/* Sites exemples de l'Agence LDR, ouverts dans la page « Site web ».
   Tout reste dans le navigateur du visiteur : aucun appel, aucun envoi, aucun paiement. */
(function(){
var F=window.parent!==window,D=document,H=D.documentElement,k=(location.pathname.match(/([^\/]+)\/[^\/]*$/)||[])[1]||'',Q=location.search,t;
/* ouvert tout seul (adresse copiée) : on revient sur la page de l'agence, l'exemple s'y ouvre avec son bandeau */
if(!F&&/github\.io$|workers\.dev$|pages\.dev$/.test(location.hostname)&&!/[?&]seul/.test(Q)){location.replace('https://www.agence-ldr.fr/77c26f05#exemple-'+k);return}
/* filigrane de l'agence : par-dessus tout le site, sans jamais prendre un appui */
(function(){var f=D.createElement('div'),T='<text x="0" y="0" transform="translate(X Y) rotate(-22)" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="21" letter-spacing="5" fill="C" fill-opacity="O">AGENCE LDR</text>',
v=function(x,y){return T.replace('X',x+1).replace('Y',y+1).replace('C','#000').replace('O','.14')+T.replace('X',x).replace('Y',y).replace('C','#fff').replace('O','.21')};
f.id='ldr-filigrane';f.setAttribute('aria-hidden','true');
f.style.cssText='position:fixed;inset:0;z-index:2147482000;pointer-events:none;margin:0;padding:0;border:0;will-change:transform;background:url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">'+v(18,128)+v(218,278)+'</svg>')+'") 0 0/400px 300px repeat';
function pose(){var c=D.querySelector('dialog[open]')||H;if(f.parentNode!==c)c.appendChild(f)}
D.addEventListener('DOMContentLoaded',function(){pose();if(D.querySelector('dialog'))new MutationObserver(pose).observe(D.body,{attributes:true,subtree:true,attributeFilter:['open']})})})();
/* navigateur qui interdit la mémoire aux pages insérées : une mémoire de la visite, pour que le panier marche quand même */
['localStorage','sessionStorage'].forEach(function(n){try{var s=window[n];s.setItem('ldr-t','1');s.removeItem('ldr-t')}catch(e){var m={},o={getItem:function(c){return Object.prototype.hasOwnProperty.call(m,c)?m[c]:null},setItem:function(c,v){m[c]=String(v)},removeItem:function(c){delete m[c]},clear:function(){m={}},key:function(i){return Object.keys(m)[i]||null}};Object.defineProperty(o,'length',{get:function(){return Object.keys(m).length}});try{Object.defineProperty(window,n,{configurable:true,get:function(){return o}})}catch(x){}}});
function dit(x){if(F)parent.postMessage(x,'*')}
function mot(x){var b=D.getElementById('ldr-mot');if(!b){b=D.createElement('div');b.id='ldr-mot';b.setAttribute('role','status');
b.style.cssText='position:fixed;left:16px;right:16px;bottom:calc(92px + env(safe-area-inset-bottom,0px));margin:0 auto;z-index:2147483000;width:fit-content;max-width:430px;box-sizing:border-box;padding:14px 20px;border-radius:14px 14px 14px 4px;background:#fff;color:#14181f;font:600 17px/1.35 "Plus Jakarta Sans",Figtree,system-ui,sans-serif;text-align:left;box-shadow:0 14px 40px rgba(0,0,0,.45);pointer-events:none;transition:opacity .2s'}
(D.querySelector('dialog[open]')||D.body).appendChild(b);b.textContent=x;b.style.opacity=1;clearTimeout(t);t=setTimeout(function(){b.style.opacity=0},3800)}
var M=[[/^tel:/i,'Sur votre site, ce bouton appelle votre numéro.'],[/^sms:/i,'Sur votre site, ce bouton vous envoie un SMS.'],[/^mailto:/i,'Sur votre site, ce bouton vous écrit un e-mail.'],[/maps|google\.|openstreetmap|waze/i,'Sur votre site, ce bouton montre le chemin jusqu’à votre porte.']];
D.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';
for(var i=0;i<4;i++)if(M[i][0].test(h)){e.preventDefault();mot(M[i][1]);return}
if(/agence-ldr\.fr/.test(h)&&F){e.preventDefault();e.stopPropagation();dit({ldr:'sortir'})}else if(/^https?:/i.test(h)&&a.host!==location.host&&!/agence-ldr\.fr/.test(h)){e.preventDefault();mot('Exemple : ce lien ne sort pas du site.')}},true);
window.open=function(u){u=String(u||'');for(var i=0;i<4;i++)if(M[i][0].test(u)){mot(M[i][1]);return null}mot('Exemple : ce lien ne sort pas du site.');return null};
/* Échap : ce qui est ouvert dans le site se ferme d'abord, ensuite le site */
var es='';addEventListener('keydown',function(e){if(e.key==='Escape')es=(D.querySelector('dialog[open]')?'d':'')+D.body.className+D.body.innerHTML.length},true);
addEventListener('keydown',function(e){if(F&&e.key==='Escape'){var v=es;setTimeout(function(){if(v===(D.querySelector('dialog[open]')?'d':'')+D.body.className+D.body.innerHTML.length)dit({ldr:'echap'})},60)}});
/* une page qui demande d'avoir déjà choisi quelque chose : on fait les gestes du client avant de la montrer */
var A={
fleuriste:{commande:['#h-go','#f-add']},boulangerie:{sac:['[data-add]','[data-add]','[data-add]@2','#sacbar']},boucherie:{commande:['+Ajouter','+Ajouter@1','+Ajouter@2','#commande=']}};
function un(s){var m=s.split('@'),n=+m[1]||0;if(/=$/.test(s)){location.hash=s.slice(0,-1);return}
var l=s.charAt(0)==='+'?[].filter.call(D.querySelectorAll('button'),function(b){return b.getClientRects().length&&b.textContent.indexOf(m[0].slice(1))>=0}):D.querySelectorAll(m[0]);l[n]&&l[n].click()}
function gestes(fini){var g=((A[k]||{})[(Q.match(/[?&]va=(\w+)/)||[])[1]]||[]).slice();(function s(){if(!g.length)return fini();un(g.shift());setTimeout(s,140)})()}
if(F){H.classList.add('ldr-dedans');
D.addEventListener('DOMContentLoaded',function(){setTimeout(function(){gestes(function(){var n=0;(function voit(){var p=0;[].forEach.call(D.images,function(i){var r=i.getBoundingClientRect();if(r.width>60&&r.top<innerHeight&&r.bottom>0&&r.left<innerWidth&&r.right>0&&!i.complete)p++});
if((!p&&(!D.fonts||D.fonts.status==='loaded'))||++n>28){/* arrivé au milieu d'une page : les photos ont poussé le texte, on revient au bon endroit */var c=location.hash.slice(1),z=c&&scrollY>40&&D.getElementById(c);if(z&&z.getClientRects().length)z.scrollIntoView();requestAnimationFrame(function(){requestAnimationFrame(function(){dit({ldr:'pret'})})})}else setTimeout(voit,100)})()})},30)})}
})();
