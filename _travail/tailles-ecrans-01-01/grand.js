(function(){
/* Grands écrans : au-delà de 1920 px de large, les tailles grandissent avec l'écran (mêmes proportions qu'en 1920), et les aigles restent entiers dans la fenêtre. En dessous, ce code ne fait rien. */
var D=document,W=window,R=D.documentElement,z=1,k=1,vus=[],tail=[],obs=0,t=0;
/* laissés tels quels : adresses, seuils d'écran, les écrans de téléphone de la page Fiche Google (posés au pixel par leur propre code), les étiquettes dessinées de la vitrine */
var re=/(url\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\)|@(?:media|supports|import)[^{;]*|#fg-mom (?!\.msg)[^{}]*?\.(?:ec|e\d|g-(?!aide))[^{}]*\{[^}]*\}|\.vi-et[^{}]*\{[^}]*\})|(\d*\.?\d+)px\b/g;
function r2(v){return Math.round(v*100)/100}
function ecrit(o){var n=z===1?o.t:o.t.replace(re,function(m,saute,v){return saute?m:r2(v*z)+'px'});if(o.e.textContent!==n)o.e.textContent=n}
function trait(o){o.e.setAttribute('width',r2(o.w*z));o.e.setAttribute('height',r2(o.h*z))}
function prend(e){if(e.__ge)return;var n=e.nodeName.toLowerCase();
if(n==='style'){var x=e.textContent;if(!x||e.id==='ldr-ge')return;e.__ge=1;var o={e:e,t:x};vus.push(o);ecrit(o)}
else if(n==='svg'||n==='img'||n==='source'){var w=e.getAttribute('width'),h=e.getAttribute('height');if(!(+w>0&&+h>0))return;e.__ge=1;o={e:e,w:+w,h:+h};tail.push(o);trait(o)}}
function dans(n){if(n.nodeType===3)n=n.parentNode;if(!n||n.nodeType!==1)return;prend(n);var l=n.querySelectorAll('style,svg[width],img[width],source[width]');for(var i=0;i<l.length;i++)prend(l[i])}
function regle(){var w=W.innerWidth,h=W.innerHeight,i,g=w>1920,
nk=g?Math.round(1000*Math.min(1,h*.9/(w*.465)))/1000:1,nz=g?Math.round(1000*Math.max(1,Math.min(w/1920,h/760)))/1000:1;
if(nk!==k){k=nk;R.style.setProperty('--ldr-k',k)}
if(nz===z)return;z=nz;R.style.setProperty('--ldr-z',z);
if(!obs){obs=new MutationObserver(function(l){if(z>1)for(var i=0;i<l.length;i++)for(var j=0;j<l[i].addedNodes.length;j++)dans(l[i].addedNodes[j])});obs.observe(R,{childList:true,subtree:true})}
if(z>1)dans(R);for(i=0;i<vus.length;i++)ecrit(vus[i]);for(i=0;i<tail.length;i++)trait(tail[i])}
regle();W.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(regle,120)});
})();
