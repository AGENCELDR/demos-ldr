/* Sanimenou · exemple préparé par l'Agence LDR · commun à toutes les pages */
(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
function esc(t){var d=document.createElement("div");d.textContent=t==null?"":String(t);return d.innerHTML}
function sansAccent(s){return s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z]/g,"")}
var TEL="03 26 60 87 01",TELH="tel:+33326608701";
var ICO={
 goutte:'<path d="M12 3s-6.5 7.2-6.5 11.5a6.5 6.5 0 0 0 13 0C18.5 10.2 12 3 12 3z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
 flamme:'<path d="M12 21a6 6 0 0 0 6-6c0-4.5-4-6.5-4.5-11-2 1.5-3.5 4-3 7-1-.5-2-1.6-2.2-3C6.6 10 6 12.4 6 15a6 6 0 0 0 6 6z"/><path d="M12 21a2.5 2.5 0 0 1-2.5-2.5c0-1.8 2.5-3.5 2.5-3.5s2.5 1.7 2.5 3.5A2.5 2.5 0 0 1 12 21z"/>',
 douche:'<path d="M5 21V7a3.5 3.5 0 0 1 7 0v1"/><path d="M8.5 8h7a3.5 3.5 0 0 0-7 0z"/><path d="M10 12v1M12 13v1.5M14 12v1M11 16v1M13 17v1M15 15.5v1"/>',
 cle:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a1.4 1.4 0 0 0 0 2l1 1a1.4 1.4 0 0 0 2 0l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.3-.5-.5-2.3z"/>',
 panne:'<circle cx="12" cy="13" r="8"/><path d="M12 13l3.5-3.5M8 18h8M12 5V3"/>',
 devis:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>',
 maison:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/>',
 tel:'<path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/>',
 lieu:'<path d="M12 21s-7-6.6-7-12a7 7 0 0 1 14 0c0 5.4-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
 horloge:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 bouche:'<path d="M4 4h16M6 4v6a6 6 0 0 0 12 0V4"/><path d="M12 16v5M9 21h6"/>',
 robinet:'<path d="M4 10h9a3 3 0 0 1 3 3v2"/><path d="M8 10V7M5 7h6"/><path d="M16 18v.5M16 21v.5"/>',
 radiateur:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 6v12M11 6v12M15 6v12M5 21v-3M19 21v-3"/>',
 ballon:'<rect x="7" y="2.5" width="10" height="17" rx="4"/><path d="M10 22v-2.5M14 22v-2.5M12 7v3"/>',
 pac:'<rect x="3" y="5" width="18" height="13" rx="2"/><circle cx="10" cy="11.5" r="4"/><path d="M10 7.5v8M6 11.5h8M16.5 8.5h2M16.5 11.5h2M16.5 14.5h2"/>',
 baignoire:'<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/>',
 vasque:'<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M12 11V5a2 2 0 0 1 4 0"/><path d="M9 21h6"/>',
 wc:'<path d="M6 3h6v7H6zM4 10h14a6 6 0 0 1-6 6H8l-1 5h8"/>',
 controle:'<path d="M9 11l2 2 4-4"/><circle cx="12" cy="11" r="7.5"/><path d="M12 18.5V21"/>',
 bulle:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
 photo:'<path d="M4 7h3.5L9 5h6l1.5 2H20v12H4z"/><circle cx="12" cy="13" r="3.5"/>'
};
function ico(n){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(ICO[n]||"")+"</svg>"}
var SERV=[
 {id:"depannage",t:"Dépannage",url:"depannage.html",img:"depannage",ic:"goutte",sub:"Fuite, panne, canalisation bouchée",besoin:"Fuite",
  jobs:[["Fuite d'eau", "On trouve d'où vient l'eau, puis on répare à la source.", "goutte", "Fuite", "", ["Recherche de la fuite : raccord, joint, flexible ou soudure", "Flexibles, joints et raccords remplacés (cuivre, PER, multicouche)", "Tuyau cuivre percé : coupe et brasure d'un morceau neuf", "Robinet d'arrêt ou vanne qui fuit : remplacé"]], ["Canalisation bouchée", "Évier, lavabo, douche ou WC qui ne se vide plus.", "bouche", "Panne", "Évier ou WC bouché", ["Siphon démonté et nettoyé (évier, lavabo, douche)", "Débouchage au furet ou à la pompe", "WC bouché : cuvette et évacuation dégagées", "Si ça revient : on vous dit pourquoi (pente, diamètre, coude)"]], ["Chasse d'eau, robinet", "Ça coule sans arrêt, ça goutte, ça ne remplit plus.", "robinet", "Panne", "Chasse d'eau ou robinet", ["Chasse qui coule : joint de clapet ou mécanisme changé", "Réservoir qui ne se remplit plus : robinet flotteur", "Robinet ou mitigeur qui goutte : cartouche ou joints", "Remplacement complet si la pièce n'en vaut plus la peine"]], ["Plus d'eau chaude", "Chauffe-eau électrique qui ne chauffe plus ou qui fuit.", "ballon", "Panne", "Chauffe-eau", ["Contrôle de la résistance et du thermostat", "Groupe de sécurité qui goutte ou bloqué : remplacé", "Ballon entartré, anode usée : réparer ou changer, on vous le dit franchement", "Ballon percé : remplacement par la bonne capacité"]]]},
 {id:"chauffage",t:"Chauffage",url:"chauffage.html",img:"chauffage",ic:"flamme",sub:"Chaudière, chauffe-eau, radiateurs",besoin:"Devis",
  jobs:[["Chaudière", "Remplacement de votre vieille chaudière, mise en service comprise.", "flamme", "Devis", "Chaudière", ["Chaudière gaz à condensation, adaptée à la surface", "Dépose et évacuation de l'ancienne chaudière", "Raccordement, conduit de fumée, mise en service et réglages", "On vous montre le thermostat et les bons réglages"]], ["Chauffe-eau, ballon", "La bonne capacité pour la famille, au bon endroit.", "ballon", "Devis", "Chauffe-eau", ["Chauffe-eau électrique de 100 à 300 litres selon le foyer", "Chauffe-eau thermodynamique, qui consomme moins", "Groupe de sécurité et raccords neufs à chaque pose", "Pose au sol, au mur ou dans un placard selon la place"]], ["Radiateurs", "Ajouter, remplacer, ou faire chauffer ceux qui chauffent mal.", "radiateur", "Devis", "Radiateurs", ["Ajout ou remplacement : acier, fonte, sèche-serviettes à eau chaude", "Robinets thermostatiques pour régler pièce par pièce", "Désembouage quand le bas du radiateur reste froid", "Purge et équilibrage du réseau"]], ["Pompe à chaleur, poêle", "On regarde ensemble ce qui convient à votre maison.", "pac", "Devis", "Autre", ["Visite de votre installation actuelle", "Pompe à chaleur air-eau raccordée à vos radiateurs", "Poêle à granulés : emplacement et conduit", "Une réponse honnête si ce n'est pas adapté chez vous"]]]},
 {id:"sdb",t:"Salle de bain",url:"salle-de-bain.html",img:"sdb",ic:"douche",sub:"Création, rénovation, équipements",besoin:"Devis",
  jobs:[["Rénovation complète", "On reprend toute la pièce, plomberie comprise.", "douche", "Devis", "Salle de bain", ["Dépose de l'ancienne salle de bain et évacuation des gravats", "Arrivées d'eau et évacuations refaites", "Pose de la douche, de la vasque, du WC et du sèche-serviettes", "Plan de la pièce validé avec vous avant de commencer"]], ["Douche à l'italienne", "À la place de la baignoire, sans marche à enjamber.", "douche", "Devis", "Salle de bain", ["Dépose de la baignoire", "Receveur extra-plat ou douche de plain-pied selon le sol", "Étanchéité sous carrelage (système SPEC)", "Paroi vitrée, mitigeur thermostatique, barre d'appui si besoin"]], ["Baignoire", "Pose ou remplacement, droite, d'angle ou îlot.", "baignoire", "Devis", "Salle de bain", ["Baignoire choisie selon la place et l'usage", "Raccordement du vidage et du trop-plein", "Mitigeur bain-douche ou thermostatique", "Joint silicone net et étanche tout autour"]], ["Meuble vasque, WC", "Changer un équipement sans tout refaire.", "vasque", "Devis", "Salle de bain", ["Meuble simple ou double vasque, avec mitigeur", "WC posé ou suspendu (bâti-support)", "WC broyeur quand l'évacuation est loin", "Sèche-serviettes électrique ou à eau chaude"]]]},
 {id:"entretien",t:"Entretien",url:"entretien.html",img:"entretien",ic:"cle",sub:"Chaudière, contrôle, réglages",besoin:"Entretien",
  jobs:[["Entretien de chaudière", "La visite obligatoire chaque année, faite à fond.", "flamme", "Entretien", "Chaudière gaz", ["Nettoyage du corps de chauffe et du brûleur", "Contrôle des sécurités et mesure du monoxyde de carbone", "Réglages pour consommer moins", "Attestation d'entretien remise dans les 15 jours"]], ["Pompe à chaleur", "Le contrôle obligatoire tous les 2 ans (4 à 70 kW).", "pac", "Entretien", "Pompe à chaleur", ["Nettoyage de l'unité extérieure et des filtres", "Contrôle des raccordements et des pressions du circuit", "Vérification de la partie chauffage (radiateurs, vase d'expansion)", "Attestation remise après la visite"]], ["Radiateurs", "Pour que toutes les pièces chauffent pareil.", "radiateur", "Entretien", "", ["Purge de l'air", "Contrôle et remise à niveau de la pression", "Robinets grippés débloqués ou remplacés", "Équilibrage du réseau"]], ["Contrôle avant l'hiver", "Pour éviter la panne au premier froid.", "controle", "Entretien", "", ["Remise en route du chauffage et premiers réglages", "Chauffe-eau et groupe de sécurité vérifiés", "Recherche des petites fuites visibles", "Conseils pour protéger les tuyaux du gel"]]]}];
function lienDemande(b,d,n,d2){var q=[];if(b)q.push("b="+encodeURIComponent(b));if(d)q.push("d="+encodeURIComponent(d));if(d2)q.push("d2="+encodeURIComponent(d2));if(n)q.push("n="+encodeURIComponent(n));return "demande.html"+(q.length?"?"+q.join("&"):"")}
var COMMUNES=["Sainte-Menehould","Givry-en-Argonne","Valmy","Dommartin-Dampierre","Moiremont","Florent-en-Argonne","Vienne-le-Château","Vienne-la-Ville","La Neuville-au-Pont","Les Islettes","Le Claon","Futeau","Passavant-en-Argonne","Verrières","Élise-Daucourt","Daucourt","Courtémont","Dommartin-sur-Yèvre","Hans","Somme-Bionne","Braux-Sainte-Cohière","Braux-Saint-Remy","Voilemont","Chaudefontaine","Sivry-Ante","Villers-en-Argonne","Le Chemin","Gizaucourt","Herpont","Saint-Mard-sur-le-Mont"];
function commune(t){var k=sansAccent(t||"");return COMMUNES.filter(function(c){return sansAccent(c)===k})[0]}
window.SANI={$:$,$$:$$,esc:esc,ico:ico,SERV:SERV,COMMUNES:COMMUNES,commune:commune,lienDemande:lienDemande,TEL:TEL,TELH:TELH};

var page=document.body.dataset.page||"";
/* icônes déclarées dans le html : <i data-ico="nom"></i> */
$$("[data-ico]").forEach(function(e){e.outerHTML=ico(e.dataset.ico)});
/* liste des communes pour les champs */
var dl=document.createElement("datalist");dl.id="lc";dl.innerHTML=COMMUNES.map(function(c){return '<option value="'+c+'">'}).join("");document.body.appendChild(dl);

/* ---------- en-tête PC : menu, panneaux, repère ---------- */
var nav=$(".nav"),tete=$(".tete");
if(nav){
 nav.innerHTML='<a href="index.html" data-p="accueil">'+ico("maison")+"Accueil</a>"+SERV.map(function(s){return '<a href="'+s.url+'" data-p="'+s.id+'" data-m="'+s.id+'" aria-haspopup="true" aria-expanded="false">'+ico(s.ic)+s.t+'<i class="chev"></i></a>'}).join("")+'<a href="contact.html" data-p="contact">'+ico("lieu")+'Contact</a><span class="glis" aria-hidden="true"></span>';
 var glis=$(".glis",nav),ici=$('[data-p="'+page+'"]',nav);if(ici)ici.classList.add("ici");
 function poser(a){if(!a){glis.style.opacity=0;return}glis.style.opacity=1;glis.style.left=a.offsetLeft+10+"px";glis.style.width=a.offsetWidth-20+"px"}
 var mega=document.createElement("div");mega.className="mega";mega.id="mega";tete.appendChild(mega);
 var ouvert=null,tFerme=null,tOuvre=null;
 function remplir(s){mega.innerHTML='<div class="in"><a class="mg-photo" href="'+s.url+'"><img src="img/'+s.img+'.webp" alt=""><b>'+s.t+'</b><small>Voir la page '+s.t.toLowerCase()+' →</small></a>'
  +'<div class="mg-liste"><p>Choisissez, votre demande se prépare</p><ul>'+s.jobs.map(function(j){return '<li><a href="'+lienDemande(j[3],j[4])+'"><i></i><span><strong>'+esc(j[0])+"</strong><span>"+esc(j[1])+"</span></span></a></li>"}).join("")+"</ul></div>"
  +'<div class="mg-cote"><b>Le prix, par écrit, avant les travaux.</b><span>Chaque maison est différente : on vient voir, puis on vous donne un devis écrit.</span><span class="ombre bloc"><a class="laiton" href="'+lienDemande(s.besoin)+'">'+(s.besoin==="Fuite"?"Demander une intervention":s.besoin==="Entretien"?"Demander un entretien":"Demander un devis")+'</a></span><span>Plus simple ? <a class="tel" href="'+TELH+'">'+TEL+"</a></span></div></div>"}
 function ouvrir(a){clearTimeout(tFerme);var s=SERV.filter(function(x){return x.id===a.dataset.m})[0];if(!s)return;
  if(ouvert!==a){$$("[data-m]",nav).forEach(function(x){x.classList.remove("ouvert");x.setAttribute("aria-expanded","false")});remplir(s);a.classList.add("ouvert");a.setAttribute("aria-expanded","true");ouvert=a}
  mega.classList.add("on");poser(a)}
 function fermer(){clearTimeout(tOuvre);mega.classList.remove("on");if(ouvert){ouvert.classList.remove("ouvert");ouvert.setAttribute("aria-expanded","false")}ouvert=null;poser(ici)}
 function plusTard(){clearTimeout(tFerme);tFerme=setTimeout(fermer,220)}
 $$("a",nav).forEach(function(a){
  a.addEventListener("mouseenter",function(){clearTimeout(tOuvre);if(a.dataset.m){tOuvre=setTimeout(function(){ouvrir(a)},ouvert?0:110)}else{tFerme=setTimeout(fermer,120);poser(a)}});
  a.addEventListener("focus",function(){if(a.dataset.m)ouvrir(a);else{fermer();poser(a)}})});
 nav.addEventListener("mouseleave",function(){clearTimeout(tOuvre);plusTard()});
 mega.addEventListener("mouseenter",function(){clearTimeout(tFerme)});mega.addEventListener("mouseleave",plusTard);
 mega.addEventListener("focusout",function(e){if(!tete.contains(e.relatedTarget))fermer()});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&ouvert){var a=ouvert;fermer();a.focus()}});
 document.addEventListener("click",function(e){if(ouvert&&!tete.contains(e.target))fermer()});
 window.addEventListener("load",function(){poser(ici)});setTimeout(function(){poser(ici)},300);window.addEventListener("resize",function(){poser(ouvert||ici)});
 window.SANI.fermerMega=fermer;
}
/* en-tête qui se resserre */
function defil(){tete.classList.toggle("reduit",scrollY>40)}window.addEventListener("scroll",defil,{passive:true});defil();

/* ---------- tiroir téléphone ---------- */
var burger=$(".burger"),tir=$("#tiroir");
if(tir){
 var k=0;function i(){return ' style="--i:'+(k++)+'"'}
 tir.innerHTML='<a class="t-lien'+(page==="accueil"?" ici":"")+'" href="index.html"'+i()+">"+ico("maison")+'Accueil</a><p class="t-titre"'+i()+">Nos métiers</p>"
  +SERV.map(function(s){return '<a class="t-carte'+(page===s.id?" ici":"")+'" href="'+s.url+'"'+i()+'><img src="img/'+s.img+'.webp" alt=""><span><b>'+s.t+"</b><small>"+s.sub+'</small></span><i class="fl"></i></a>'}).join("")
  +'<a class="t-lien'+(page==="contact"?" ici":"")+'" href="contact.html"'+i()+">"+ico("lieu")+'Contact et communes</a>'
  +'<a class="t-lien'+(page==="realisations"?" ici":"")+'" href="realisations.html"'+i()+">"+ico("photo")+'Réalisations</a>'
  +'<a class="t-lien'+(page==="entreprise"?" ici":"")+'" href="entreprise.html"'+i()+">"+ico("maison")+'L\'entreprise</a>'
  +'<a class="t-lien'+(page==="suivi"?" ici":"")+'" href="suivi.html"'+i()+">"+ico("controle")+'Suivre ma demande</a>'
  +'<div class="t-bas"'+i()+'><span class="ombre bloc"><a class="laiton gd" href="'+lienDemande("")+'">Faire ma demande</a></span><a class="t-lien" href="'+TELH+'" style="justify-content:center;border:0">'+ico("tel")+TEL+"</a></div>";
 function tiroir(on){tir.classList.toggle("on",on);burger.setAttribute("aria-expanded",on);burger.setAttribute("aria-label",on?"Fermer le menu":"Ouvrir le menu");document.body.style.overflow=on?"hidden":"";if(barre)barre.classList.toggle("cache",on)}
 burger.addEventListener("click",function(){tiroir(!tir.classList.contains("on"))});
 tir.addEventListener("click",function(e){if(e.target.closest("a"))tiroir(false)});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&tir.classList.contains("on")){tiroir(false);burger.focus()}});
}

/* ---------- barre du pouce (téléphone) ---------- */
var barre=null;
if(page!=="demande"&&page!=="patron"){
 barre=document.createElement("nav");barre.className="barre";barre.setAttribute("aria-label","Contact rapide");
 barre.innerHTML='<a class="appel" href="'+TELH+'">'+ico("tel")+'Appeler</a><span class="ombre bloc"><a class="laiton" href="'+lienDemande(page==="sdb"||page==="chauffage"?"Devis":page==="entretien"?"Entretien":"")+'">Faire ma demande</a></span>';
 document.body.appendChild(barre);document.body.classList.add("barre-on");
 var cibles=$$("[data-sans-barre]"),vus=new Set();
 function majBarre(){barre.classList.toggle("on",scrollY>260&&vus.size===0&&!(tir&&tir.classList.contains("on")))}
 if("IntersectionObserver" in window){var ob=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)vus.add(e.target);else vus.delete(e.target)});majBarre()});cibles.forEach(function(c){ob.observe(c)})}
 window.addEventListener("scroll",majBarre,{passive:true});majBarre();
}

/* ---------- feuilles (mentions) ---------- */
var feuilleOuverte=null;
function feuille(html){fermerFeuille();var v=document.createElement("div");v.className="voile";v.setAttribute("role","dialog");v.setAttribute("aria-modal","true");
 v.innerHTML='<div class="feuille"><button class="x" type="button" aria-label="Fermer">×</button>'+html+"</div>";document.body.appendChild(v);document.body.style.overflow="hidden";feuilleOuverte=v;
 v.addEventListener("click",function(e){if(e.target===v||e.target.closest(".x"))fermerFeuille()});$(".x",v).focus();return v}
function fermerFeuille(){if(feuilleOuverte){feuilleOuverte.remove();feuilleOuverte=null;document.body.style.overflow=""}}
document.addEventListener("keydown",function(e){if(e.key==="Escape")fermerFeuille()});
var men=$("#mentions");if(men)men.addEventListener("click",function(){feuille('<div class="c" style="padding-top:60px"><h2 style="font-size:32px;color:var(--petrole);margin-bottom:10px">Mentions</h2><p>Ceci est un exemple de site préparé par l\'Agence LDR pour Sanimenou. Rien n\'est envoyé : les demandes restent dans votre navigateur.</p><p style="margin-top:10px">Images d\'illustration (créées par ordinateur et Adobe Stock). Note Google relevée le 26/11/2026. Les communes sont données à titre indicatif.</p></div>')});
window.SANI.feuille=feuille;
/* dans un aperçu encadré (appli, aperçu de fichier), le téléphone ne peut pas composer : on montre le numéro en grand */
var encadre=false;try{encadre=window.top!==window}catch(x){encadre=true}
if(encadre)document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest('a[href^="tel:"]');if(!a)return;ev.preventDefault();
 var v=feuille('<div class="c" style="padding-top:56px;text-align:center"><p style="font-size:15px;color:#56646a">Appeler Sanimenou</p><p style="font-family:var(--titre);font-weight:800;font-size:44px;color:var(--petrole);margin:4px 0 14px">'+TEL+'</p><span class="ombre bloc"><a class="laiton gd" href="'+TELH+'" target="_blank" rel="noopener">Appeler</a></span><button type="button" class="lien" id="copier">Copier le numéro</button><p style="font-size:13px;color:#56646a;margin-top:6px">Dans l\'aperçu, l\'appel peut être bloqué : sur le vrai site, le bouton appelle directement.</p></div>');
 $("#copier",v).addEventListener("click",function(){var b=this;try{navigator.clipboard.writeText(TEL.replace(/ /g,"")).then(function(){b.textContent="Numéro copié ✓"},function(){b.textContent=TEL})}catch(x){b.textContent=TEL}})},true);

/* ---------- « on se déplace chez vous ? » ---------- */
$$("[data-ou]").forEach(function(z){var inp=$("input",z),btn=$("button.ok",z),rep=$(".ou-rep",z);
 function ou(){var t=inp.value.trim();if(!t){rep.hidden=true;return}var c=commune(t);rep.hidden=false;rep.classList.toggle("ok",!!c);rep.textContent=c?"✓ Oui, on se déplace à "+c+".":"À confirmer par téléphone : "+TEL+".";
  $$(".communes button").forEach(function(b){b.classList.toggle("on",b.textContent===c)})}
 btn.addEventListener("click",ou);inp.addEventListener("change",ou);inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();ou()}});
 var lst=$(".communes",z.parentNode);if(lst){lst.innerHTML=COMMUNES.map(function(c){return '<button type="button">'+c+"</button>"}).join("");lst.addEventListener("click",function(e){var b=e.target.closest("button");if(b){inp.value=b.textContent;ou()}})}});

/* ---------- les bons gestes ---------- */
$$(".gestes button").forEach(function(b){b.addEventListener("click",function(){b.classList.toggle("on");b.setAttribute("aria-pressed",b.classList.contains("on"))})});

/* ---------- accueil : le bon d'entrée ---------- */
var entree=$("#entree");
if(entree){var go=$("#entree-go"),er=$("#entree-err");
 $$("[data-pre]").forEach(function(a){a.addEventListener("click",function(e){var b=a.dataset.pre;$$("input",entree).forEach(function(c){c.checked=c.value===b});})});
 go.addEventListener("click",function(){var b=$$("input:checked",entree).map(function(c){return c.value});if(!b.length){er.hidden=false;er.textContent="Choisissez au moins une case : fuite, panne, devis ou entretien.";return}location.href=lienDemande(b.join(","))});
 $$("input",entree).forEach(function(c){c.addEventListener("change",function(){er.hidden=true})});}

/* ---------- réalisations : tri et grand format ---------- */
var gal=$("#galerie");if(gal){
 $("#g-filtres").addEventListener("click",function(e){var b=e.target.closest(".puce");if(!b)return;$$("#g-filtres .puce").forEach(function(x){x.setAttribute("aria-pressed",x===b)});$$("button",gal).forEach(function(x){x.hidden=!!b.dataset.cat&&x.dataset.cat!==b.dataset.cat})});
 gal.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var vis=$$("button:not([hidden])",gal),i=vis.indexOf(b);
  function voir(k){i=(k+vis.length)%vis.length;var x=vis[i];var v=feuille('<div class="im" style="height:auto"><img src="'+$("img",x).src+'" alt="" style="width:100%;height:auto;max-height:70vh;object-fit:contain;background:#172025"></div><div class="c" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><button type="button" class="p-b" data-g="-1">Avant</button><b style="font-family:var(--titre);font-size:22px;color:var(--petrole)">'+esc($("span",x).textContent)+'</b><button type="button" class="p-b" data-g="1">Après</button></div>');
   $$("[data-g]",v).forEach(function(n){n.addEventListener("click",function(){voir(i+ +n.dataset.g)})})}
  voir(i)})}

/* ---------- apparition au défilement ---------- */
function reveler(){var aps=$$(".ap:not(.vu)");
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion:reduce)").matches){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("vu");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px"});aps.forEach(function(a){io.observe(a)})}else aps.forEach(function(a){a.classList.add("vu")})}
/* après les autres scripts (cartes métier, outils) : rien ne reste caché */
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",reveler);else setTimeout(reveler,0);
setTimeout(function(){$$(".ap:not(.vu)").forEach(function(a){if(a.getBoundingClientRect().top<innerHeight)a.classList.add("vu")})},1500);
})();
