/* Sanimenou · pages métier : la liste des travaux et l'outil de chaque métier */
(function(){
"use strict";
var S=window.SANI,$=S.$,$$=S.$$,esc=S.esc;
/* les travaux du métier : chaque carte prépare la demande */
$$("[data-travaux]").forEach(function(z){var s=S.SERV.filter(function(x){return x.id===z.dataset.travaux})[0];
 z.innerHTML=s.jobs.map(function(j){return '<a class="tv ap" href="'+S.lienDemande(j[3],j[4])+'"><span class="md">'+S.ico(j[2])+"</span><h3>"+esc(j[0])+"</h3><p>"+esc(j[1])+"</p>"+(j[5]?'<ul class="pts">'+j[5].map(function(x){return "<li>"+esc(x)+"</li>"}).join("")+"</ul>":"")+'<span class="go">C\'est mon cas</span></a>'}).join("")});

var o=$("[data-outil]");if(!o)return;
var choix={};
function puces(k,liste,multi){return '<div class="puces" role="group" data-k="'+k+'"'+(multi?' data-multi="1"':"")+">"+liste.map(function(v){return '<button type="button" class="puce" aria-pressed="false">'+esc(v)+"</button>"}).join("")+"</div>"}
o.addEventListener("click",function(e){var p=e.target.closest(".puce");if(!p)return;var g=p.parentNode,k=g.dataset.k,v=p.textContent;
 if(g.dataset.multi){choix[k]=choix[k]||[];var i=choix[k].indexOf(v);if(i>-1)choix[k].splice(i,1);else choix[k].push(v)}else choix[k]=choix[k]===v?"":v;
 $$(".puce",g).forEach(function(x){x.setAttribute("aria-pressed",g.dataset.multi?(choix[k].indexOf(x.textContent)>-1):x.textContent===choix[k])});rendre()});
var g=$(".g",o),d=$(".d",o),rendre;
function liste(items){return "<ul>"+items.map(function(t,i){return '<li class="apparait" style="animation-delay:'+i*60+'ms"><b>'+(i+1)+"</b><span>"+t+"</span></li>"}).join("")+"</ul>"}
function bouton(txt,href){return '<span class="ombre bloc"><a class="laiton gd" href="'+href+'">'+txt+"</a></span>"}

if(o.dataset.outil==="depannage"){
 var CAS={"Ça fuit":{g:["Fermez l'arrivée d'eau : le robinet d'arrêt est souvent près du compteur.","Si l'eau approche d'une prise, coupez le courant au tableau.","Mettez une bassine et épongez ce que vous pouvez.","Prenez une photo de la fuite : on saura quelle pièce apporter."],b:"Fuite",d:""},
  "C'est bouché":{g:["N'utilisez plus l'évier ou le WC concerné.","Évitez de vider beaucoup de produit chimique : ça abîme les tuyaux.","Regardez si l'eau remonte ailleurs, et notez où.","Prenez une photo : on viendra avec le bon matériel."],b:"Panne",d:"Évier ou WC bouché"},
  "La chasse d'eau coule":{g:["Fermez le petit robinet sous ou derrière le réservoir.","Notez la marque si elle est écrite sur le mécanisme.","Prenez une photo de l'intérieur du réservoir."],b:"Panne",d:"Chasse d'eau ou robinet"},
  "Plus d'eau chaude":{g:["Regardez au tableau si le disjoncteur du chauffe-eau est enclenché.","Vérifiez s'il y a de l'eau sous le ballon.","Prenez une photo de la plaque du ballon (marque, litres)."],b:"Panne",d:"Chauffe-eau"}};
 g.innerHTML='<h2>Que se passe-t-il chez vous ?</h2><p>Touchez votre cas : les premiers gestes s\'affichent, et votre demande se prépare.</p>'+puces("cas",Object.keys(CAS));
 rendre=function(){var c=CAS[choix.cas];if(!c){d.innerHTML='<h3>Les premiers gestes</h3><p class="vide">Choisissez votre cas à gauche.</p>';return}
  d.innerHTML='<h3 class="apparait">'+esc(choix.cas)+" : les premiers gestes</h3>"+liste(c.g.map(esc))+bouton("Demander une intervention",S.lienDemande(c.b,c.d))};
}
if(o.dataset.outil==="chauffage"){
 var AP={"Chaudière gaz":["L'année de pose, si vous la connaissez.","La surface à chauffer, à peu près."],"Chaudière fioul":["L'année de pose, si vous la connaissez.","La surface à chauffer, à peu près."],"Pompe à chaleur":["Une photo de l'unité dehors et de sa plaque.","La surface à chauffer, à peu près."],"Chauffe-eau":["La capacité en litres, écrite sur la plaque.","Le nombre de personnes à la maison."],"Radiateurs":["Le nombre de radiateurs concernés.","Les pièces à chauffer."]};
 var VERS={"Chaudière gaz":"Chaudière","Chaudière fioul":"Chaudière","Pompe à chaleur":"Autre","Chauffe-eau":"Chauffe-eau","Radiateurs":"Radiateurs"};
 g.innerHTML='<h2>Préparez votre demande</h2><p>Deux choix, et vous savez quoi nous dire.</p><span class="lab">Chez vous, c\'est…</span>'+puces("app",Object.keys(AP))+'<span class="lab">Vous voulez…</span>'+puces("but",["Remplacer","Installer du neuf","Réparer","Je ne sais pas encore"]);
 rendre=function(){if(!choix.app){d.innerHTML='<h3>Ce qui nous aidera</h3><p class="vide">Choisissez votre appareil à gauche.</p>';return}
  var it=["Une photo de l'appareil et de sa plaque (marque, modèle)."].concat(AP[choix.app]),rep=choix.but==="Réparer";
  var dd=rep?({"Chaudière gaz":"Chaudière","Chaudière fioul":"Chaudière","Chauffe-eau":"Chauffe-eau","Radiateurs":"Radiateurs"}[choix.app]||""):VERS[choix.app];
  d.innerHTML='<h3 class="apparait">'+esc(choix.app)+(choix.but?" · "+esc(choix.but.toLowerCase()):"")+'</h3><p class="info">Ce qui nous aidera à vous répondre vite :</p>'+liste(it.map(esc))+bouton(rep?"Demander une intervention":"Demander mon devis",S.lienDemande(rep?"Panne":"Devis",dd,"Chez moi : "+choix.app.toLowerCase()+(choix.but?". Je veux : "+choix.but.toLowerCase():"")+"."))};
}
if(o.dataset.outil==="sdb"){
 g.innerHTML='<h2>Votre projet en 3 choix</h2><p>On prépare le devis avec vous : voici de quoi commencer.</p><span class="lab">Vous voulez…</span>'+puces("quoi",["Rénover toute la pièce","Une douche à la place de la baignoire","Remplacer un équipement","Créer une salle de bain"])+'<span class="lab">La pièce est…</span>'+puces("taille",["Petite (moins de 4 m²)","Moyenne (4 à 8 m²)","Grande (plus de 8 m²)","Je ne sais pas"])+'<span class="lab">Vos envies <span style="font-weight:400;color:#56646a">(plusieurs choix)</span></span>'+puces("envies",["Douche de plain-pied","Baignoire","Double vasque","WC suspendu","Sèche-serviettes","Rangements"],true);
 rendre=function(){var L=[];if(choix.quoi)L.push(esc(choix.quoi));if(choix.taille)L.push("Pièce "+esc(choix.taille.toLowerCase()));if(choix.envies&&choix.envies.length)L.push("Envies : "+esc(choix.envies.join(", ").toLowerCase()));
  if(!L.length){d.innerHTML='<h3>Votre projet</h3><p class="vide">Il s\'écrit ici à mesure que vous choisissez.</p>';return}
  var txt=[choix.quoi,choix.taille?"pièce "+choix.taille.toLowerCase():"",choix.envies&&choix.envies.length?"envies : "+choix.envies.join(", ").toLowerCase():""].filter(Boolean).join(" · ");
  d.innerHTML='<h3>Votre projet</h3>'+liste(L)+'<p class="info">Ensuite : on vient voir la pièce et prendre les mesures, puis vous recevez un devis écrit.</p>'+bouton("Demander mon devis",S.lienDemande("Devis","Salle de bain",txt))};
}
if(o.dataset.outil==="entretien"){
 var RY={"Chaudière gaz":"Chaque année : l'entretien est obligatoire pour une chaudière.","Chaudière fioul":"Chaque année : l'entretien est obligatoire pour une chaudière.","Pompe à chaleur":"Tous les 2 ans : obligatoire pour une pompe à chaleur de 4 à 70 kW.","Poêle à granulés":"Chaque année, c'est conseillé. Le ramonage du conduit suit les règles de votre commune."};
 g.innerHTML='<h2>Quand faire l\'entretien ?</h2><p>Deux choix, et vous savez où vous en êtes.</p><span class="lab">Votre appareil</span>'+puces("app",Object.keys(RY))+'<span class="lab">Le dernier entretien</span>'+puces("der",["Moins d'un an","Plus d'un an","Je ne sais pas"]);
 rendre=function(){if(!choix.app){d.innerHTML='<h3>Votre rythme d\'entretien</h3><p class="vide">Choisissez votre appareil à gauche.</p>';return}
  var aj=choix.der==="Moins d'un an",etat=!choix.der?"":aj?"✓ Vous êtes à jour. Notez la date du prochain.":"C'est le moment de le prévoir.";
  d.innerHTML='<h3 class="apparait">'+esc(choix.app)+"</h3>"+liste([esc(RY[choix.app]),"On vous remet l'attestation d'entretien après la visite."])+(etat?'<p class="info apparait" style="font-weight:700;font-size:17px;color:'+(aj?"#9fe0bd":"#f4dfae")+'">'+esc(etat)+"</p>":"")+bouton("Demander mon entretien",S.lienDemande("Entretien",choix.app,"",choix.der))};
}
/* le premier choix est déjà fait : le panneau n'est jamais vide */
var p0=$(".puce",o);if(p0)p0.click();else rendre();
})();
