/* Sanimenou · Espace Sanimenou (côté patron) et page « Suivre ma demande » */
(function(){
"use strict";
var S=window.SANI,$=S.$,$$=S.$$,esc=S.esc;
function lire(c,def){try{return JSON.parse(localStorage.getItem(c))||def}catch(e){return def}}
function ecrire(c,x){try{localStorage.setItem(c,JSON.stringify(x))}catch(e){}}
var CLE_E="sanimenou-envois",CLE_B="sanimenou-bloques",CLE_S="sanimenou-statuts";
var ETAPES=["Reçue","Vue par Sanimenou","Rappel","Passage fixé"];
function statut(num){return lire(CLE_S,{})[num]||{e:0}}
function poser(num,x){var t=lire(CLE_S,{});t[num]=Object.assign(t[num]||{e:0},x);ecrire(CLE_S,t)}
function quand(t){var d=new Date(t),n=new Date(),h=d.getHours()+" h "+("0"+d.getMinutes()).slice(-2);return (d.toDateString()===n.toDateString()?"aujourd'hui":d.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"}))+" à "+h}
/* la frise de suivi, partagée par le client et le patron */
function frise(num,d,t){var s=statut(num);
 var sous=[quand(t),s.e>=1?"Votre bon a été ouvert":"dès qu'il ouvre votre bon",s.e>=2?"C'est fait"+(d.rappel?" ("+esc(d.rappel.toLowerCase())+")":""):(d.rappel?esc(d.rappel.toLowerCase())+", ":"")+"avec vos photos sous les yeux",s.e>=3&&s.passage?esc(s.passage):"le jour et l'heure s'affichent ici"];
 return '<div class="suivi">'+ETAPES.map(function(x,i){return '<div class="'+(i<=s.e?"fait":i===s.e+1?"cours":"")+'"><i></i><span><b>'+x+"</b>"+sous[i]+"</span></div>"}).join("")+"</div>"}
window.SANI.frise=frise;

/* ---------------- Suivre ma demande ---------------- */
var sv=$("#suivre");
if(sv){var inp=$("#s-num"),rep=$("#s-rep");
 function chercher(){var v=inp.value.trim().toUpperCase().replace(/\s/g,"");if(/^\d{4}$/.test(v))v="S-"+v;if(/^S\d{4}$/.test(v))v="S-"+v.slice(1);
  var env=lire(CLE_E,{}),trouve=null;Object.keys(env).forEach(function(k){if(env[k].d.num===v)trouve=env[k]});
  if(!trouve){rep.innerHTML='<p class="msg-err">Aucun bon n° '+esc(v||"…")+' sur cet appareil. Vérifiez le numéro, ou appelez le '+S.TEL+".</p>";return}
  rep.innerHTML='<div class="papier apparait" style="transform:none"><span class="pince" aria-hidden="true"></span><span class="tampon">Reçu</span><h2>Bon de demande</h2><span class="num">n° '+esc(trouve.d.num)+" · "+quand(trouve.t)+'</span><dl class="lignes">'+trouve.d.lignes.map(function(l){return "<div><dt>"+esc(l[0])+"</dt><dd>"+esc(l[1])+"</dd></div>"}).join("")+"</dl>"+frise(trouve.d.num,trouve.d,trouve.t)+"</div>"}
 $("#s-ok").addEventListener("click",chercher);inp.addEventListener("keydown",function(e){if(e.key==="Enter")chercher()});
 var q=new URLSearchParams(window.__Q!=null?window.__Q:location.search).get("n");if(q){inp.value=q;chercher()}
 setInterval(function(){if(rep.querySelector(".papier"))chercher()},4000);}

/* ---------------- Espace Sanimenou ---------------- */
var pa=$("#patron");if(!pa)return;
var CODE="2580",filtre="afaire";
function entrer(){$("#p-porte").hidden=true;$("#p-app").hidden=false;try{sessionStorage.setItem("sanimenou-patron","1")}catch(e){}rendre()}
try{if(sessionStorage.getItem("sanimenou-patron"))entrer()}catch(e){}
$("#p-ok").addEventListener("click",function(){if($("#p-code").value.trim()===CODE)entrer();else{$("#p-err").hidden=false;$("#p-code").classList.add("err")}});
$("#p-code").addEventListener("keydown",function(e){if(e.key==="Enter")$("#p-ok").click()});
$("#p-sortir").addEventListener("click",function(){try{sessionStorage.removeItem("sanimenou-patron")}catch(e){}location.reload()});
$("#p-filtres").addEventListener("click",function(e){var b=e.target.closest(".puce");if(!b)return;filtre=b.dataset.f;$$("#p-filtres .puce").forEach(function(x){x.setAttribute("aria-pressed",x===b)});rendre()});
function liste(){var env=lire(CLE_E,{});return Object.keys(env).map(function(tel){return {tel:tel,t:env[tel].t,d:env[tel].d,s:statut(env[tel].d.num)}}).sort(function(a,b){return b.t-a.t})}
function rendre(){var L=liste(),bl=lire(CLE_B,[]),af=L.filter(function(x){return !x.s.arch&&x.s.e<3});
 $("#p-nb").textContent=af.length;$("#p-nb").hidden=!af.length;
 var vis=L.filter(function(x){return filtre==="tous"?true:filtre==="arch"?x.s.arch:!x.s.arch&&(filtre==="afaire"?x.s.e<3:x.s.e>=3)});
 var z=$("#p-liste");
 if(!vis.length){z.innerHTML='<div class="p-vide"><b>Rien ici pour le moment.</b><span>Faites une demande depuis le site (page « Demande ») : elle arrive ici, sur le même appareil.</span><span class="ombre"><a class="laiton" href="demande.html">Faire une demande d\'essai</a></span></div>';}
 else z.innerHTML=vis.map(function(x){var d=x.d,urg=d.lignes[0]&&/Fuite/.test(d.lignes[0][1]),b=bl.indexOf(x.tel)>-1;
  return '<article class="p-bon'+(urg?" urg":"")+(x.s.e===0?" neuf":"")+'" data-tel="'+x.tel+'" data-num="'+esc(d.num)+'">'
  +'<header><span class="p-n">'+esc(d.num)+'</span>'+(urg?'<span class="p-tag rouge">Fuite</span>':"")+(x.s.e===0?'<span class="p-tag">Nouveau</span>':"")+'<span class="p-t">'+quand(x.t)+"</span></header>"
  +'<dl class="lignes">'+d.lignes.map(function(l){return "<div><dt>"+esc(l[0])+"</dt><dd>"+esc(l[1])+"</dd></div>"}).join("")+"</dl>"
  +(d.desc?'<p class="p-desc">« '+esc(d.desc)+" »</p>":"")
  +(d.photos&&d.photos.length?'<div class="vignettes">'+d.photos.map(function(p,i){return '<img src="'+p+'" alt="Photo '+(i+1)+'" data-zoom="1">'}).join("")+"</div>":"")
  +'<div class="p-etat">'+ETAPES.map(function(e,i){return '<span class="'+(i<=x.s.e?"ok":"")+'">'+e+"</span>"}).join("")+"</div>"
  +(x.s.passage?'<p class="p-pass">Passage : <b>'+esc(x.s.passage)+"</b></p>":"")
  +'<div class="p-act"><a class="p-b tel" href="tel:'+x.tel+'">'+S.ico("tel")+"Appeler</a>"
  +(x.s.e<1?'<button type="button" class="p-b" data-a="vu">Je l\'ai vu</button>':"")
  +(x.s.e<2?'<button type="button" class="p-b" data-a="rappel">Rappelé</button>':"")
  +(x.s.e<3?'<button type="button" class="p-b laitonne" data-a="passage">Fixer le passage</button>':"")
  +(x.s.arch?'<button type="button" class="p-b" data-a="desarch">Remettre</button>':'<button type="button" class="p-b" data-a="arch">Archiver</button>')
  +'<button type="button" class="p-b rouge" data-a="'+(b?"debloquer":"bloquer")+'">'+(b?"Débloquer ce numéro":"Bloquer ce numéro")+"</button></div>"
  +'<form class="p-form" hidden onsubmit="return false"><label class="lab">Jour et heure du passage</label><div class="ou"><input class="champ" type="datetime-local"><button type="button" class="ok">OK</button></div></form>'
  +"</article>"}).join("");
}
$("#p-liste").addEventListener("click",function(e){var im=e.target.closest("[data-zoom]");if(im){S.feuille('<div class="c" style="padding-top:60px"><img src="'+im.src+'" alt="" style="width:100%;border-radius:6px"></div>');return}
 var b=e.target.closest("[data-a]");var ok=e.target.closest(".p-form .ok");var art=e.target.closest(".p-bon");if(!art)return;var num=art.dataset.num,tel=art.dataset.tel;
 if(ok){var v=$("input",art.querySelector(".p-form")).value;if(!v)return;var dt=new Date(v);poser(num,{e:3,passage:dt.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})+" à "+dt.getHours()+" h "+("0"+dt.getMinutes()).slice(-2)});rendre();return}
 if(!b)return;var a=b.dataset.a,s=statut(num);
 if(a==="vu")poser(num,{e:Math.max(s.e,1)});
 if(a==="rappel")poser(num,{e:Math.max(s.e,2)});
 if(a==="passage"){var f=art.querySelector(".p-form");f.hidden=!f.hidden;if(!f.hidden)$("input",f).focus();return}
 if(a==="arch")poser(num,{arch:true});if(a==="desarch")poser(num,{arch:false});
 if(a==="bloquer"){if(!b.dataset.sur){b.dataset.sur="1";b.textContent="Sûr ? Toucher encore pour bloquer";return}var bl=lire(CLE_B,[]);if(bl.indexOf(tel)<0)bl.push(tel);ecrire(CLE_B,bl)}
 if(a==="debloquer"){ecrire(CLE_B,lire(CLE_B,[]).filter(function(x){return x!==tel}))}
 rendre()});
window.addEventListener("storage",rendre);setInterval(function(){if(!$("#p-app").hidden&&!document.querySelector(".p-form:not([hidden])"))rendre()},5000);
})();
