{
const ET=['Chiens','Chiots','Élevage','Lieu','Envoyer'];
const COL={violet:'#7b4bb0',rose:'#e07aa5',rouge:'#c0322b',orange:'#e07b28',jaune:'#e8c32f',vert:'#3f8a4a',bleu:'#2f6fb5',gris:'#8d8d8d',blanc:'#ffffff',noir:'#1c1c1c'};
let E={etape:0,elevage:{},chiens:[{id:'c1'}],portee:{},chiots:[],lieu:{},n:1},P={}; // P : photos {id:{blob,url,nom}}
const uid=()=>'i'+(E.n++)+'_'+Math.random().toString(36).slice(2,7);
// --- rangement sur le téléphone
let db=null;
const ouvrir=()=>new Promise(r=>{try{const q=indexedDB.open('loups-questionnaire',1);q.onupgradeneeded=()=>{q.result.createObjectStore('etat');q.result.createObjectStore('photos')};q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const met=(s,k,v)=>new Promise(r=>{if(!db)return r(false);try{const t=db.transaction(s,'readwrite');v===undefined?t.objectStore(s).delete(k):t.objectStore(s).put(v,k);t.oncomplete=()=>r(true);t.onerror=t.onabort=()=>r(false)}catch{r(false)}});
const lire=(s)=>new Promise(r=>{if(!db)return r([]);const o=[],q=db.transaction(s).objectStore(s).openCursor();q.onsuccess=()=>{const c=q.result;if(c){o.push([c.key,c.value]);c.continue()}else r(o)};q.onerror=()=>r([])});
let tm;const garder=()=>{clearTimeout(tm);tm=setTimeout(()=>met('etat','e',JSON.parse(JSON.stringify(E))),250)};
addEventListener('pagehide',()=>{clearTimeout(tm);met('etat','e',JSON.parse(JSON.stringify(E)))});
// --- petits morceaux
const h=(t,a={},...e)=>{const n=document.createElement(t);for(const k in a)k.startsWith('on')?n.addEventListener(k.slice(2),a[k]):a[k]!=null&&n.setAttribute(k,a[k]);n.append(...e.filter(x=>x!=null));return n};
const champ=(o,k,t,x={})=>{const i=h(x.long?'textarea':'input',{type:x.long?null:x.type||'text',rows:x.long?3:null,inputmode:x.mode,autocomplete:'off',oninput:()=>{o[k]=i.value;garder();x.fait?.()}});i.value=o[k]||'';return h('label',{class:'c'},t,x.aide?h('small',{},x.aide):null,i)};
const choix=(o,k,t,l,coul,fait)=>{const d=h('div');const f=()=>d.replaceChildren(...l.map(v=>h('button',{type:'button',class:coul?'co':null,'aria-pressed':o[k]===v,onclick:()=>{o[k]=o[k]===v?'':v;garder();f();fait?.()}},coul?h('i',{style:'background:'+COL[v]}):null,v)));f();return h('fieldset',{class:'ch'},h('legend',{},t),d)};
const reduire=async f=>{try{const b=await createImageBitmap(f,{imageOrientation:'from-image'}),m=Math.min(1,2600/Math.max(b.width,b.height));const c=h('canvas');c.width=Math.round(b.width*m);c.height=Math.round(b.height*m);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close();
 const r=await new Promise(s=>c.toBlob(s,'image/jpeg',.86));c.width=c.height=0;return r||f}catch{return f}};
const photos=(o,k,t,aide)=>{o[k]??=[];const g=h('div',{class:'gr'}),inf=h('small',{role:'status'});
 const inp=h('input',{type:'file',accept:'image/*',multiple:'',onchange:async()=>{const l=[...inp.files];inp.value='';let i=0,raté=0;for(const f of l){inf.textContent=`Photo ${++i} sur ${l.length}…`;const b=await reduire(f),id=uid();P[id]={blob:b,url:URL.createObjectURL(b)};if(!await met('photos',id,b)&&db)raté++;o[k].push(id);garder();f2()}inf.textContent=raté?'Le téléphone manque de place : envoie ton dossier avant de fermer cette page.':''}});
 const plus=h('label',{class:'plus'},'Ajouter une photo',inp);
 const f2=()=>g.replaceChildren(...o[k].filter(id=>P[id]).map(id=>h('figure',{},h('img',{src:P[id].url,alt:t}),h('button',{type:'button',onclick:()=>{o[k]=o[k].filter(x=>x!==id);URL.revokeObjectURL(P[id].url);delete P[id];met('photos',id);garder();f2()}},'Retirer'))),plus);
 f2();return h('div',{class:'ph'},h('b',{},t),aide?h('small',{},aide):null,g,inf)};
const collier=(txt)=>{const b=h('b',{},txt);return [h('div',{class:'collier'},b,h('img',{src:'img/anneau.webp',alt:''})),b]};
const oterPhotos=o=>{for(const k in o)if(Array.isArray(o[k]))o[k].forEach(id=>{if(P[id]){URL.revokeObjectURL(P[id].url);delete P[id];met('photos',id)}})};
const retirer=(l,o,t)=>{let sûr=false;const b=h('button',{type:'button',class:'ret',onclick:()=>{if(!sûr){sûr=true;b.textContent='Appuie encore pour confirmer';setTimeout(()=>{sûr=false;b.textContent=t},4000);return}oterPhotos(o);l.splice(l.indexOf(o),1);garder();dessine()}},t);return b};
// --- les étapes
const V=[
()=>[h('h2',{},'Tes chiens'),h('p',{},'Un collier par chien, avec son nom dessus.'),...E.chiens.map(o=>{const[c,b]=collier(o.nom||'Son nom');return h('article',{class:'fiche'},c,champ(o,'nom','Son nom',{fait:()=>b.textContent=o.nom||'Son nom'}),h('div',{class:'d'},photos(o,'profil','De profil','Debout, le chien en entier.'),photos(o,'face','De face','Assis, la tête et les oreilles bien visibles.')),h('div',{class:'d'},champ(o,'ne','Date de naissance',{type:'date'}),champ(o,'caractere','Son caractère, en une phrase')),
 h('div',{class:'d'},choix(o,'sexe','C’est',['un mâle','une femelle']),choix(o,'lof','Inscrit au LOF',['Oui','Non'])),
 photos(o,'autres','Au travail, en balade, à la maison'),retirer(E.chiens,o,'Retirer ce chien'))}),
 h('button',{type:'button',class:'b v',onclick:()=>{E.chiens.push({id:uid()});garder();dessine();dernier()}},E.chiens.length?'Ajouter un autre chien':'Ajouter un chien')],
()=>{const o=E.portee,f=E.chiens.filter(c=>c.nom&&c.sexe!=='un mâle').map(c=>c.nom),m=E.chiens.filter(c=>c.nom&&c.sexe!=='une femelle').map(c=>c.nom);
 return[h('h2',{},'Tes chiots'),choix(o,'etat','En ce moment',['Une portée est là','Une portée est prévue','Rien pour l’instant'],0,()=>dessine()),
 ...(o.etat&&o.etat!=='Rien pour l’instant'?[h('div',{class:'d'},f.length?choix(o,'mere','La mère',f):champ(o,'mere','La mère'),m.length?choix(o,'pere','Le père',[...m,'Un autre mâle']):champ(o,'pere','Le père')),champ(o,'date',o.etat==='Une portée est là'?'Nés le':'Attendus vers le',{type:'date'}),choix(o,'lof','Chiots LOF',['Oui','Non'])]:[]),
 champ(o,'prix','Le prix d’un chiot',{aide:'Comme tu le dis au téléphone.'}),choix(o,'affiche','Ce prix, on l’affiche sur le site',['Oui','Non']),
 photos(o,'semaines','Un même chiot, semaine après semaine','Pour la laisse qui le fait grandir : une photo par semaine, de la naissance à 8 semaines.'),
 ...(o.etat==='Une portée est là'?[h('h3',{},'Chaque chiot'),...E.chiots.map(c=>{const t=()=>c.nom||(c.collier?'Collier '+c.collier:'Le chiot'),[a,b]=collier(t()),maj=()=>b.textContent=t();return h('article',{class:'fiche'},a,choix(c,'collier','Son collier',Object.keys(COL),1,maj),champ(c,'nom','Son nom, s’il en a un',{fait:maj}),h('div',{class:'d'},choix(c,'sexe','C’est',['un mâle','une femelle']),choix(c,'etat','Il est',['Disponible','Réservé','Déjà parti'])),photos(c,'photos','Ses photos'),retirer(E.chiots,c,'Retirer ce chiot'))}),
 h('button',{type:'button',class:'b v',onclick:()=>{E.chiots.push({id:uid()});garder();dessine();dernier()}},E.chiots.length?'Ajouter un autre chiot':'Ajouter un chiot')]:[])]},
()=>{const o=E.elevage;return[h('h2',{},'Ton élevage'),h('div',{class:'d'},champ(o,'telephone','Téléphone à afficher sur le site',{type:'tel',aide:'Laisse vide si tu préfères ne pas l’afficher.'}),champ(o,'mail','Mail qui reçoit les demandes',{type:'email'})),
 choix(o,'adresse','Ce qu’on affiche comme lieu',['Mon adresse complète','Seulement la commune','Rien du tout']),
 champ(o,'histoire','Comment l’élevage a commencé',{long:1,aide:'Trois phrases, comme tu le raconterais à un visiteur.'}),
 champ(o,'plus','Ce que tu fais et que d’autres ne font pas',{long:1}),
 photos(o,'logo','Ton logo','Le fichier d’origine si tu l’as.')]},
()=>{const o=E.lieu;return[h('h2',{},'Là où ils vivent'),photos(o,'dehors','Dehors','Le terrain, la forêt, la rivière.'),photos(o,'dedans','La maison et le coin des chiots'),photos(o,'toi','Toi avec tes chiens','Seulement si tu veux apparaître sur le site.'),champ(o,'visite','Quand peut-on venir les voir ?',{aide:'Par exemple : le samedi, en appelant avant.'}),champ(o,'mot','Autre chose à nous dire',{long:1})]},
()=>{const nb=Object.keys(P).length,man=[];const x=(t,i)=>man.push([t,i]);
 if(!E.chiens.length)x('Aucun chien ajouté',0);E.chiens.forEach((c,i)=>{const n=c.nom||'Chien '+(i+1);if(!c.nom)x(n+' : son nom',0);if(!c.profil?.length&&!c.face?.length)x(n+' : une photo',0)});
 if(!E.elevage.mail&&!E.elevage.telephone)x('Un téléphone ou un mail',2);if(!E.portee.prix)x('Le prix d’un chiot',1);if(!E.lieu.dehors?.length)x('Une photo du lieu',3);
 const inf=h('p',{class:'info',role:'status'},'Je rassemble tes réponses…'),z=h('div');
 fabrique().then(f=>{const mo=(f.size/1048576);inf.textContent=`Ton dossier est prêt : ${nb} photo${nb>1?'s':''}, ${mo<1?'moins de 1':Math.round(mo)} Mo.`+(mo>18?' C’est trop lourd pour un mail, choisis WhatsApp.':'');
  if(self!==top){inf.textContent+=' Ici c’est un aperçu : l’envoi se fait sur la vraie page.';return}
  const peut=(()=>{try{return navigator.canShare?.({files:[f]})}catch{return false}})();
  const sauve=()=>{const a=h('a',{href:URL.createObjectURL(f),download:f.name});document.body.append(a);a.click();a.remove();inf.textContent=`Regarde dans tes téléchargements : « ${f.name} ». Il ne reste qu’à l’envoyer par WhatsApp ou par mail.`};
  z.append(...[peut?h('button',{type:'button',class:'b',onclick:async()=>{try{await navigator.share({files:[f],title:'Mon dossier'});inf.textContent='C’est parti. Tu peux revenir ici pour compléter et renvoyer.'}catch(e){if(e.name!=='AbortError')sauve()}}},'Envoyer mon dossier'):null,h('button',{type:'button',class:peut?'ret':'b',style:peut?'display:block':null,onclick:sauve},peut?'Ou l’enregistrer sur mon téléphone':'Enregistrer mon dossier')].filter(Boolean))},()=>{inf.textContent='Le dossier est trop lourd pour ce téléphone. Retire quelques photos et reviens ici.'});
 return[h('h2',{},'Envoie ton dossier'),h('p',{},'Un seul fichier, avec tes réponses et tes photos rangées au nom de chaque chien. Choisis WhatsApp ou ton mail.'),inf,z,...(man.length?[h('h3',{},'Ce qui peut encore être ajouté'),h('p',{},'Tu peux envoyer sans, et compléter plus tard.'),h('ul',{class:'liste'},...man.map(([t,i])=>h('li',{},t,h('button',{type:'button',onclick:()=>va(i)},'Ajouter'))))]:[])]}
];
// --- le fichier que l'agence reçoit : une page lisible, photos dedans
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'photo';
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=j;f.readAsDataURL(b)});
async function fabrique(){const S=JSON.parse(JSON.stringify(E)),o=[];const dt=v=>/^\d{4}-\d\d-\d\d$/.test(v||'')?v.split('-').reverse().join('/'):v;
 const L=(t,v)=>v&&o.push(`<p><b>${esc(t)} :</b> ${esc(dt(v)).replace(/\n/g,'<br>')}</p>`);
 const I=async(l,qui,quoi)=>{let i=0;const g=[];for(const id of l||[])if(P[id]){const n=slug(qui)+'-'+slug(quoi)+'-'+(++i)+'.jpg';g.push(`<figure><img data-nom="${n}" alt="${esc(qui+', '+quoi)}" src="`,await b64(P[id].blob),`"><figcaption>${esc(qui)}, ${esc(quoi)} ${i}</figcaption></figure>`)}if(g.length)o.push('<div class="g">',...g,'</div>')};
 const T=t=>o.push(`<h2>${esc(t)}</h2>`),e=S.elevage,p=S.portee,l=S.lieu;
 T('L’élevage');L('Téléphone à afficher',e.telephone||'ne pas afficher ou pas répondu');L('Mail des demandes',e.mail);L('Lieu affiché',e.adresse);L('Le début',e.histoire);L('Sa différence',e.plus);await I(e.logo,'Élevage','logo');
 for(const[i,c]of S.chiens.entries()){if(!Object.keys(c).some(k=>k!=='id'&&c[k]?.length))continue;const n=c.nom||'Chien '+(i+1);T(n);L('Sexe',c.sexe);L('Naissance',c.ne);L('LOF',c.lof);L('Caractère',c.caractere);await I(c.profil,n,'de profil');await I(c.face,n,'de face');await I(c.autres,n,'autres')}
 T('Les chiots');L('En ce moment',p.etat);if(p.etat&&p.etat!=='Rien pour l’instant'){L('Mère',p.mere);L('Père',p.pere);L('Date',p.date);L('LOF',p.lof)}L('Prix',p.prix);L('Afficher le prix',p.affiche);await I(p.semaines,'Chiot','semaine après semaine');
 if(p.etat==='Une portée est là')for(const[i,c]of S.chiots.entries()){const n=c.nom||(c.collier?'Collier '+c.collier:'Chiot '+(i+1));T(n);if(c.nom)L('Collier',c.collier);L('Sexe',c.sexe);L('État',c.etat);await I(c.photos,n,'photo')}
 T('Le lieu');L('Visites',l.visite);L('Autre chose',l.mot);await I(l.dehors,'Lieu','dehors');await I(l.dedans,'Lieu','dedans');await I(l.toi,'Éleveuse','avec ses chiens');
 const css='body{margin:0;background:#F6EFE2;color:#2b1a0f;font:17px/1.5 system-ui,sans-serif;padding:20px;max-width:900px;margin:auto}h1,h2{font-family:Georgia,serif;font-weight:500}h2{background:#96592D;color:#fff6e8;padding:12px 18px;border-radius:16px 10px 17px 9px;margin:38px 0 12px;font-size:26px}p{margin:8px 0}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin-top:14px}figure{margin:0}img{width:100%;border-radius:12px;display:block}figcaption{font-size:14px;margin-top:4px}';
 const j=JSON.stringify(S).replace(/</g,'\\u003c'),d=new Date();
 return new File([`<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dossier de l’élevage</title><style>${css}</style><h1>Des Loups de la Vallée de la Biesme</h1><p>Dossier préparé le ${d.toLocaleDateString('fr-FR')}</p>`,...o,`<script type="application/json" id="donnees">${j}<\/script></html>`],'dossier-loups-de-la-biesme.html',{type:'text/html'})}
// --- affichage
const M=document.querySelector('main'),OL=document.querySelector('ol'),an=document.querySelector('.laisse i');
const dernier=()=>{const a=[...M.querySelectorAll('.fiche')].pop();a?.scrollIntoView({block:'start'});scrollBy(0,-130);a?.querySelector('input')?.focus({preventScroll:true})};
const va=i=>{E.etape=i;garder();dessine();document.querySelector('nav').scrollIntoView()};
const dessine=()=>{const y=scrollY;an.style.left=(10+E.etape*20)+'%';OL.replaceChildren(...ET.map((t,i)=>h('li',{},h('button',{type:'button','aria-current':i===E.etape?'step':null,onclick:()=>va(i)},t))));
 M.replaceChildren(h('section',{},...V[E.etape](),h('div',{class:'nav'},E.etape?h('button',{type:'button',class:'b v',onclick:()=>va(E.etape-1)},'Revenir'):null,E.etape<4?h('button',{type:'button',class:'b',onclick:()=>va(E.etape+1)},E.etape===3?'Voir mon dossier':'Continuer'):null)));scrollTo(0,y)};
(async()=>{db=await Promise.race([ouvrir(),new Promise(r=>setTimeout(r,3000,null))]);const e=(await lire('etat'))[0]?.[1];if(e)E=Object.assign(E,e);for(const[k,b]of await lire('photos'))P[k]={blob:b,url:URL.createObjectURL(b)};if(!db)document.querySelector('header p').textContent='Réponds à ce que tu veux, dans l’ordre que tu veux. Garde cette page ouverte jusqu’à l’envoi.';dessine()})();
}
