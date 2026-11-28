/* Sanimenou · page Demande : le bon d'intervention en 3 étapes */
(function(){
"use strict";
var S=window.SANI,$=S.$,$$=S.$$,esc=S.esc;
function lire(c,def){try{return JSON.parse(localStorage.getItem(c))||def}catch(e){return def}}
function ecrire(c,x){try{localStorage.setItem(c,JSON.stringify(x))}catch(e){}}
var BES=[["Fuite","goutte","Ça coule, ça goutte"],["Panne","panne","Plus rien ne marche, c'est bouché"],["Devis","devis","Un projet, des travaux"],["Entretien","cle","Chaudière, contrôle"]];
var Q={
 Fuite:[{k:"ou",c:"Où",t:"Où ça fuit ?",o:["Évier ou lavabo","WC","Douche ou baignoire","Chauffe-eau","Tuyau ou mur","Plafond"]},
        {k:"eau",c:"Eau coupée",t:"L'arrivée d'eau est coupée ?",o:["Oui","Non, je n'y arrive pas","Je ne sais pas où couper"]}],
 Panne:[{k:"quoi",c:"En panne",t:"Qu'est-ce qui ne marche plus ?",o:["Chaudière","Chauffe-eau","Radiateurs","Évier ou WC bouché","Chasse d'eau ou robinet"]},
        {k:"depuis",c:"Depuis",t:"Depuis quand ?",o:["Aujourd'hui","Quelques jours","Plus longtemps"]}],
 Devis:[{k:"projet",c:"Projet",t:"Votre projet ?",o:["Salle de bain","Chaudière","Chauffe-eau","Radiateurs","Autre"]},
        {k:"quand",c:"Pour",t:"Pour quand ?",o:["Dès que possible","Dans 1 à 3 mois","Je me renseigne"]}],
 Entretien:[{k:"app",c:"Appareil",t:"Quel appareil ?",o:["Chaudière gaz","Chaudière fioul","Pompe à chaleur","Poêle à granulés"]},
        {k:"der",c:"Dernier entretien",t:"Le dernier entretien ?",o:["Moins d'un an","Plus d'un an","Je ne sais pas"]}]};
var MOMENTS=["Dès que possible","Le matin","Le midi","L'après-midi","En fin de journée"];
var e={etape:1,rep:{},code:"",rappel:"",photos:[]};
var num="S-"+(1000+Math.floor(Math.random()*9000));
$("#num").textContent="n° "+num+" · aujourd'hui";

/* étape 1 : les tuiles */
$("#tuiles").innerHTML=BES.map(function(b){return '<label class="tuile'+(b[0]==="Fuite"?" urg":"")+'"><input type="checkbox" value="'+b[0]+'"><span class="md">'+S.ico(b[1])+"</span><b>"+b[0]+"</b><small>"+b[2]+"</small></label>"}).join("");
var cases=$$("#tuiles input");
function besoins(){return cases.filter(function(c){return c.checked}).map(function(c){return c.value})}
cases.forEach(function(c){c.addEventListener("change",function(){$("#e1-err").hidden=true;majConseil();majPapier()})});
function majConseil(){$("#conseil1").hidden=besoins().indexOf("Fuite")<0}

/* étape 2 : les questions selon le souci */
function construire(){var b=besoins(),h="";
 Object.keys(e.rep).forEach(function(k){if(b.indexOf(k.split(".")[0])<0)delete e.rep[k]});
 if(b.indexOf("Panne")<0||e.rep["Panne.quoi"]!=="Chaudière")e.code="";
 b.forEach(function(n){var bb=BES.filter(function(x){return x[0]===n})[0];
  h+='<div class="grp">'+(b.length>1?"<h3>"+S.ico(bb[1])+n+"</h3>":"")+Q[n].map(function(q){var k=n+"."+q.k;
   return '<span class="lab" id="l-'+n+q.k+'">'+q.t+'</span><div class="puces" role="group" aria-labelledby="l-'+n+q.k+'">'+q.o.map(function(o){return '<button type="button" class="puce" data-k="'+k+'" aria-pressed="'+(e.rep[k]===o)+'">'+esc(o)+"</button>"}).join("")+"</div>"}).join("")
  +'<div class="extra" data-n="'+n+'"></div></div>'});
 $("#questions").innerHTML=h;extras()}
function extras(){
 var f=$('.extra[data-n="Fuite"]');if(f){var v=e.rep["Fuite.eau"];f.innerHTML=v==="Je ne sais pas où couper"?'<p class="astuce rouge apparait"><b>Le robinet d\'arrêt</b> est souvent près du compteur d\'eau : cave, garage, sous l\'évier, ou dans un regard dehors. Tournez-le vers la droite.</p>':v==="Non, je n'y arrive pas"?'<p class="astuce rouge apparait"><b>Pas de panique :</b> mettez une bassine, coupez le courant si l\'eau approche d\'une prise, et appelez le <a href="'+S.TELH+'">'+S.TEL+"</a>.</p>":""}
 var p=$('.extra[data-n="Panne"]');if(p){if(e.rep["Panne.quoi"]==="Chaudière"){if(!$("#f-codech",p)){p.innerHTML='<label class="lab" for="f-codech">Un code s\'affiche sur la chaudière ? <span style="font-weight:400;color:#56646a">(facultatif)</span></label><input class="champ" id="f-codech" maxlength="12" placeholder="ex. F28, E133…" autocomplete="off"><p class="astuce">Prenez aussi en photo la <b style="color:var(--laiton-s)">plaque</b> de la chaudière : on saura quelle pièce apporter.</p>';var c=$("#f-codech");c.value=e.code;c.addEventListener("input",function(){e.code=c.value.trim();majPapier()})}}else p.innerHTML=""}
 var ast=$("#astuce-photo"),b=besoins();ast.textContent=e.rep["Panne.quoi"]==="Chaudière"||e.rep["Entretien.app"]?"le souci, puis la plaque de l'appareil":b.indexOf("Devis")>-1?"la pièce telle qu'elle est aujourd'hui":"le souci, de près et de loin"}
$("#questions").addEventListener("click",function(ev){var p=ev.target.closest(".puce");if(!p)return;var k=p.dataset.k,v=p.textContent;
 e.rep[k]=e.rep[k]===v?undefined:v;if(!e.rep[k])delete e.rep[k];
 $$('.puce[data-k="'+k+'"]').forEach(function(x){x.setAttribute("aria-pressed",e.rep[k]===x.textContent)});extras();majPapier()});

/* photos */
function reduire(f,max){return new Promise(function(res){var im=new Image();im.onload=function(){var k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);res(c.toDataURL("image/jpeg",.72))};im.onerror=function(){res(null)};im.src=URL.createObjectURL(f)})}
function majPhotos(){$("#vignettes").innerHTML=e.photos.map(function(p,i){return '<span><img src="'+p+'" alt="Photo '+(i+1)+'"><button type="button" data-i="'+i+'" aria-label="Retirer la photo '+(i+1)+'">×</button></span>'}).join("");$("#photo-t").textContent=e.photos.length?(e.photos.length>=3?"3 photos ajoutées":"Ajouter une autre photo"):"Ajouter une photo (facultatif)";majPapier()}
$("#f-photo").addEventListener("change",function(){var fs=[].slice.call(this.files||[]).slice(0,3-e.photos.length),inp=this;Promise.all(fs.map(function(f){return reduire(f,900)})).then(function(r){r.forEach(function(x){if(x&&e.photos.length<3)e.photos.push(x)});inp.value="";majPhotos()})});
$("#vignettes").addEventListener("click",function(ev){var b=ev.target.closest("button");if(b){e.photos.splice(+b.dataset.i,1);majPhotos()}});
$("#f-desc").addEventListener("input",majPapier);

/* étape 3 : vous joindre */
var com=$("#f-com"),tel=$("#f-tel"),nom=$("#f-nom");
$("#moments").innerHTML=MOMENTS.map(function(m){return '<button type="button" class="puce" aria-pressed="false">'+m+"</button>"}).join("");
$("#moments").addEventListener("click",function(ev){var p=ev.target.closest(".puce");if(!p)return;e.rappel=e.rappel===p.textContent?"":p.textContent;$$("#moments .puce").forEach(function(x){x.setAttribute("aria-pressed",x.textContent===e.rappel)});majPapier()});
function majZone(){var z=$("#zone-ok"),t=com.value.trim();if(!t){z.hidden=true;return}var ok=S.commune(t);z.hidden=false;z.className="zone-ok"+(ok?"":" q");z.textContent=ok?"✓ Oui, on se déplace à "+ok+".":"Commune à confirmer : on vous le dit au téléphone."}
com.addEventListener("change",function(){majZone();majPapier()});com.addEventListener("blur",majZone);com.addEventListener("input",majPapier);
tel.addEventListener("input",majPapier);nom.addEventListener("input",majPapier);
function telOk(){return /^0[1-9]\d{8}$/.test(tel.value.replace(/\D/g,""))}
function telJoli(){return tel.value.replace(/\D/g,"").replace(/(\d\d)(?=\d)/g,"$1 ")}

/* le papier qui se remplit */
var avant={};
function lignes(){var L=[],b=besoins();if(b.length)L.push(["Besoin",b.join(", ")]);
 b.forEach(function(n){Q[n].forEach(function(q){var v=e.rep[n+"."+q.k];if(v)L.push([q.c,v])})});
 if(e.code)L.push(["Code affiché",e.code]);
 var d=$("#f-desc").value.trim();if(d)L.push(["En bref",d.length>38?d.slice(0,36)+"…":d]);
 if(e.photos.length)L.push(["Photos",e.photos.length+" jointe"+(e.photos.length>1?"s":"")]);
 var c=com.value.trim();if(c.length>1)L.push(["Commune",S.commune(c)||c]);
 if(nom.value.trim())L.push(["Nom",nom.value.trim()]);
 if(telOk())L.push(["Portable",telJoli()]);
 if(e.rappel)L.push(["Rappel",e.rappel]);return L}
function majPapier(){var L=lignes(),z=$("#lignes"),neuf={};
 if(!L.length){z.innerHTML='<span class="vide">Votre bon se remplit au fur et à mesure…</span>';avant={};return}
 z.innerHTML=L.map(function(l){var k=l[0]+"="+l[1];neuf[k]=1;return "<div"+(avant[k]?"":' class="neuf"')+"><dt>"+esc(l[0])+"</dt><dd>"+esc(l[1])+"</dd></div>"}).join("");avant=neuf}

/* les étapes */
var noms=["Le souci","Les détails","Vous joindre"];
function aller(n,sansFocus){
 if(n>1&&!besoins().length){var er=$("#e1-err");er.hidden=false;er.textContent="Choisissez au moins une case : fuite, panne, devis ou entretien.";n=1}
 if(n===2&&e.etape!==2)construire();
 e.etape=n;$$(".etape").forEach(function(x){x.hidden=+x.dataset.e!==n});
 $$(".tuyau-p .v").forEach(function(v,i){v.classList.toggle("fait",i+1<n);v.classList.toggle("ici",i+1===n);v.disabled=!(i+1<n);v.setAttribute("aria-label","Étape "+(i+1)+" : "+noms[i]+(i+1<n?" (faite, revenir)":i+1===n?" (en cours)":""))});
 $(".tuyau-p .eau").style.width=n===1?"0":n===2?"calc(50% - 3px)":"calc(100% - 6px)";
 if(!sansFocus){var a=$(".assist"),r=a.getBoundingClientRect();if(r.top<70||r.top>innerHeight*.5)a.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"});
  setTimeout(function(){var f=$('.etape[data-e="'+n+'"] h2');f.setAttribute("tabindex","-1");f.focus({preventScroll:true})},250)}
 majPapier()}
$$(".tuyau-p .v").forEach(function(v,i){v.addEventListener("click",function(){if(i+1<e.etape)aller(i+1)})});
$$("[data-aller]").forEach(function(b){b.addEventListener("click",function(){aller(+b.dataset.aller)})});

/* arrivée depuis un bouton du site : ?b=Fuite,Devis&d=WC&n=texte */
var P=new URLSearchParams(window.__Q!=null?window.__Q:location.search),pb=(P.get("b")||"").split(",").filter(function(x){return Q[x]});
cases.forEach(function(c){c.checked=pb.indexOf(c.value)>-1});majConseil();
if(pb.length){var d=P.get("d"),d2=P.get("d2");if(d){var q0=Q[pb[0]][0];if(q0.o.indexOf(d)>-1)e.rep[pb[0]+"."+q0.k]=d}if(d2){var q1=Q[pb[0]][1];if(q1&&q1.o.indexOf(d2)>-1)e.rep[pb[0]+"."+q1.k]=d2}
 var nt=P.get("n");if(nt)$("#f-desc").value=nt.slice(0,600);aller(2,true)}else aller(1,true);

/* ---------- envoi : piège à robots, numéro bloqué, 24 h, code SMS ---------- */
var CLE_E="sanimenou-envois",CLE_B="sanimenou-bloques",JOUR=24*3600*1000,err=$("#f-err");
function heure(){var d=new Date();return d.getHours()+" h "+("0"+d.getMinutes()).slice(-2)}
function erreur(t,el){err.hidden=!t;err.textContent=t||"";if(el)el.focus()}
function montrer(id){["bon-form","bon-code","bon-recu"].forEach(function(x){$("#"+x).hidden=x!==id})}
function recu(d,deja){
 $("#lignes").innerHTML=d.lignes.map(function(l){return "<div><dt>"+esc(l[0])+"</dt><dd>"+esc(l[1])+"</dd></div>"}).join("");
 $("#num").textContent="n° "+d.num+" · "+d.jour+" à "+d.h;
 var t=$("#tampon");t.hidden=false;
 $("#bon-recu").innerHTML='<h2 tabindex="-1">'+(deja?"Votre demande est déjà chez nous":"C'est envoyé !")+'</h2><p class="merci">'+(deja?"Vous avez déjà une demande en cours avec ce numéro : pas besoin de la renvoyer. Une info à ajouter ? Appelez le "+S.TEL+".":"Votre demande a bien été transmise. Nous reprendrons contact avec vous.")+"</p>"
  +(S.frise?S.frise(d.num,d,d.t||Date.now()):"")
  +'<p class="petit" style="margin-top:14px">Gardez votre numéro de bon : <b>'+esc(d.num)+"</b>.</p>"
  +'<div class="nav-e"><a class="retour" href="index.html">Accueil</a><span class="ombre bloc"><a class="laiton" href="suivi.html?n='+encodeURIComponent(d.num)+'">Suivre ma demande</a></span></div>';
 montrer("bon-recu");$(".tuyau-p .eau").style.width="calc(100% - 6px)";$$(".tuyau-p .v").forEach(function(v){v.classList.add("fait");v.classList.remove("ici");v.disabled=true});
 $(".assist").scrollIntoView({block:"start"});$("#bon-recu h2").focus({preventScroll:true})}
$("#envoyer").addEventListener("click",function(){
 var b=besoins(),n=tel.value.replace(/\D/g,""),okT=telOk(),okC=com.value.trim().length>1;
 com.classList.toggle("err",!okC);tel.classList.toggle("err",!okT);
 if(!b.length){aller(1);return}
 if(!okC){erreur("Il manque votre commune.",com);return}
 if(!okT){erreur("Il manque votre portable (10 chiffres), pour vous rappeler.",tel);return}
 if(!$("#f-accord").checked){erreur("Cochez la case d'accord, pour que Sanimenou puisse vous rappeler.",$("#f-accord"));return}
 erreur("");
 var d={t:Date.now(),lignes:lignes(),num:num,h:heure(),jour:"aujourd'hui",rappel:e.rappel,desc:$("#f-desc").value.trim(),nb:e.photos.length,photos:e.photos.slice()};
 if($(".miel").value){recu(d);return}                                   /* robot : on fait comme si, rien n'est gardé */
 if(lire(CLE_B,[]).indexOf(n)>-1){erreur("Pour cette demande, merci d'appeler directement le "+S.TEL+".");return}
 var env=lire(CLE_E,{}),anc=env[n];
 if(anc&&Date.now()-anc.t<JOUR){recu(anc.d,true);return}
 var code=String(1000+Math.floor(Math.random()*9000)),essais=0,z=$("#bon-code");
 z.innerHTML='<h2 tabindex="-1">Dernière vérification</h2><p class="sous">On vous envoie un code par SMS au <b>'+esc(telJoli())+'</b>, pour être sûr que c\'est bien votre numéro.</p><p class="sms-ex"><b>Exemple</b> · le SMS dirait : « Sanimenou : votre code est '+code+' »</p><label class="lab" for="f-code">Le code reçu</label><input class="champ code" id="f-code" inputmode="numeric" maxlength="4" autocomplete="one-time-code" placeholder="····"><p class="msg-err" role="alert" hidden></p><div class="nav-e"><button class="retour" type="button">Changer de numéro</button><span class="ombre bloc"><button class="laiton gd" type="button">Valider et envoyer</button></span></div><p class="petit" style="margin-top:10px">Une demande par numéro et par jour.</p>';
 montrer("bon-code");var ic=$(".code",z),me=$(".msg-err",z);$("h2",z).focus({preventScroll:true});
 $(".retour",z).addEventListener("click",function(){montrer("bon-form");tel.focus()});
 function valider(){if(essais>=5)return;if(ic.value.trim()===code){env[n]={t:Date.now(),d:d};ecrire(CLE_E,env);recu(d);return}
  essais++;me.hidden=false;ic.classList.add("err");
  if(essais>=5){me.textContent="Trop d'essais. Appelez-nous au "+S.TEL+".";ic.disabled=true;$("button.laiton",z).disabled=true}else me.textContent="Ce n'est pas le bon code. Regardez le SMS et réessayez."}
 $("button.laiton",z).addEventListener("click",valider);ic.addEventListener("keydown",function(ev){if(ev.key==="Enter")valider()});
});
})();
