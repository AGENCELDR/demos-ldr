{
const ET=['Photos','Réponses','Envoyer'];
const CHIENS=['Pearl','Top Gun','Patriote','Sky','Thunder','Blue']; // déjà connus : on ne demande que leurs photos
let E={etape:0,chiens:CHIENS.map(n=>({id:slugId(n),nom:n,fixe:1})),autres:{},rep:{},n:1},P={}; // P : photos {id:{blob,url,nom}}
function slugId(n){return 'c-'+n.toLowerCase().replace(/[^a-z]+/g,'-')}
const uid=()=>'i'+(E.n++)+'_'+Math.random().toString(36).slice(2,7);
// --- rangement sur le téléphone
let db=null;
const ouvrir=()=>new Promise(r=>{try{const q=indexedDB.open('loups-photos',1);q.onupgradeneeded=()=>{q.result.createObjectStore('etat');q.result.createObjectStore('photos')};q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const met=(s,k,v)=>new Promise(r=>{if(!db)return r(false);try{const t=db.transaction(s,'readwrite');v===undefined?t.objectStore(s).delete(k):t.objectStore(s).put(v,k);t.oncomplete=()=>r(true);t.onerror=t.onabort=()=>r(false)}catch{r(false)}});
const lire=(s)=>new Promise(r=>{if(!db)return r([]);const o=[],q=db.transaction(s).objectStore(s).openCursor();q.onsuccess=()=>{const c=q.result;if(c){o.push([c.key,c.value]);c.continue()}else r(o)};q.onerror=()=>r([])});
let tm;const garder=()=>{clearTimeout(tm);tm=setTimeout(()=>met('etat','e',JSON.parse(JSON.stringify(E))),250)};
addEventListener('pagehide',()=>{clearTimeout(tm);met('etat','e',JSON.parse(JSON.stringify(E)))});
// --- petits morceaux
const h=(t,a={},...e)=>{const n=document.createElement(t);for(const k in a)k.startsWith('on')?n.addEventListener(k.slice(2),a[k]):a[k]!=null&&n.setAttribute(k,a[k]);n.append(...e.filter(x=>x!=null));return n};
const champ=(o,k,t,x={})=>{const i=h(x.long?'textarea':'input',{type:x.long?null:x.type||'text',rows:x.long?3:null,inputmode:x.mode,autocomplete:'off',oninput:()=>{o[k]=i.value;garder();x.fait?.()}});i.value=o[k]||'';return h('label',{class:'c'},t,x.aide?h('small',{},x.aide):null,i)};
const choix=(o,k,t,l)=>{const d=h('div');const f=()=>d.replaceChildren(...l.map(v=>h('button',{type:'button','aria-pressed':o[k]===v,onclick:()=>{o[k]=o[k]===v?'':v;garder();f()}},v)));f();return h('fieldset',{class:'ch'},h('legend',{},t),d)};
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
()=>[h('h2',{},'Les photos'),h('p',{},'Mets-en autant que tu veux sous chaque nom. Les noms, les dates et les parents, on les a déjà.'),
 ...E.chiens.map(o=>{const[c,b]=collier(o.nom||'Son nom');return h('article',{class:'fiche'},c,o.fixe?null:champ(o,'nom','Son nom',{fait:()=>b.textContent=o.nom||'Son nom'}),photos(o,'photos',o.nom?'Photos de '+o.nom:'Ses photos','Une debout de profil, une assise de face, et celles que tu aimes.'),o.fixe?null:retirer(E.chiens,o,'Retirer ce chien'))}),
 h('button',{type:'button',class:'b v',onclick:()=>{E.chiens.push({id:uid()});garder();dessine();dernier()}},'Ajouter un autre chien'),
 h('h3',{},'Le reste'),photos(E.autres,'chiots','Les chiots','Le même chiot, semaine après semaine, si tu en as.'),photos(E.autres,'lieu','La maison et le terrain'),photos(E.autres,'logo','Ton logo','Le fichier d’origine si tu l’as.')],
()=>{const o=E.rep;return[h('h2',{},'Quelques réponses'),h('p',{},'Ce que tu ne remplis pas ne sera pas affiché.'),
 choix(o,'telephone','Ton téléphone sur le site',['Oui','Non']),
 choix(o,'adresse','Le lieu sur le site',['Mon adresse complète','Seulement la commune','Rien du tout']),
 champ(o,'mail','Ton mail, pour recevoir les demandes',{type:'email'}),
 champ(o,'prix','Le prix d’un chiot'),
 choix(o,'affiche','On affiche ce prix sur le site',['Oui','Non']),
 choix(o,'chiots','Des chiots à réserver en ce moment',['Oui','Non']),
 champ(o,'mot','Autre chose à nous dire',{long:1})]},
()=>{const nb=Object.keys(P).length,man=[];const x=(t,i)=>man.push([t,i]);
 E.chiens.forEach((c,i)=>{if(!c.photos?.length)x('Une photo de '+(c.nom||'ton autre chien'),0)});if(!E.rep.mail)x('Ton mail',1);if(!E.rep.prix)x('Le prix d’un chiot',1);
 const inf=h('p',{class:'info',role:'status'},'Je rassemble tes réponses…'),z=h('div');
 fabrique().then(f=>{const mo=(f.size/1048576);inf.textContent=`Ton dossier est prêt : ${nb} photo${nb>1?'s':''}, ${mo<1?'moins de 1':Math.round(mo)} Mo.`+(mo>18?' C’est trop lourd pour un mail, choisis WhatsApp.':'');
  if(self!==top){inf.textContent+=' Ici c’est un aperçu : l’envoi se fait sur la vraie page.';return}
  const peut=(()=>{try{return navigator.canShare?.({files:[f]})}catch{return false}})();
  const sauve=()=>{const a=h('a',{href:URL.createObjectURL(f),download:f.name});document.body.append(a);a.click();a.remove();inf.textContent=`Regarde dans tes téléchargements : « ${f.name} ». Il ne reste qu’à l’envoyer par WhatsApp ou par mail.`};
  z.append(...[peut?h('button',{type:'button',class:'b',onclick:async()=>{try{await navigator.share({files:[f],title:'Mon dossier'});inf.textContent='C’est parti. Tu peux revenir ici pour compléter et renvoyer.'}catch(e){if(e.name!=='AbortError')sauve()}}},'Envoyer mon dossier'):null,h('button',{type:'button',class:peut?'ret':'b',style:peut?'display:block':null,onclick:sauve},peut?'Ou l’enregistrer sur mon téléphone':'Enregistrer mon dossier')].filter(Boolean))},()=>{inf.textContent='Le dossier est trop lourd pour ce téléphone. Retire quelques photos et reviens ici.'});
 return[h('h2',{},'Envoie ton dossier'),h('p',{},'Un seul fichier, avec tes photos rangées au nom de chaque chien. Choisis WhatsApp ou ton mail.'),inf,z,...(man.length?[h('h3',{},'Il manque encore'),h('p',{},'Tu peux envoyer sans, et compléter plus tard.'),h('ul',{class:'liste'},...man.map(([t,i])=>h('li',{},t,h('button',{type:'button',onclick:()=>va(i)},'Ajouter'))))]:[])]}
];
// --- le fichier que l'agence reçoit : une page lisible, photos dedans
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'photo';
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=j;f.readAsDataURL(b)});
async function fabrique(){const S=JSON.parse(JSON.stringify(E)),o=[];const dt=v=>/^\d{4}-\d\d-\d\d$/.test(v||'')?v.split('-').reverse().join('/'):v;
 const L=(t,v)=>v&&o.push(`<p><b>${esc(t)} :</b> ${esc(dt(v)).replace(/\n/g,'<br>')}</p>`);
 const I=async(l,qui,quoi)=>{let i=0;const g=[];for(const id of l||[])if(P[id]){const n=slug(qui)+'-'+slug(quoi)+'-'+(++i)+'.jpg';g.push(`<figure><img data-nom="${n}" alt="${esc(qui+', '+quoi)}" src="`,await b64(P[id].blob),`"><figcaption>${esc(qui)}, ${esc(quoi)} ${i}</figcaption></figure>`)}if(g.length)o.push('<div class="g">',...g,'</div>')};
 const T=t=>o.push(`<h2>${esc(t)}</h2>`),r=S.rep;
 T('Réponses');L('Téléphone sur le site',r.telephone);L('Lieu affiché',r.adresse);L('Mail des demandes',r.mail);L('Prix d’un chiot',r.prix);L('Afficher le prix',r.affiche);L('Chiots à réserver',r.chiots);L('Autre chose',r.mot);
 for(const[i,c]of S.chiens.entries()){if(!c.photos?.length)continue;const n=c.nom||'Autre chien '+(i+1);T(n);await I(c.photos,n,'photo')}
 for(const[k,t]of[['chiots','Les chiots'],['lieu','Le lieu'],['logo','Le logo']])if(S.autres[k]?.length){T(t);await I(S.autres[k],t,'photo')}
 const css='body{margin:0;background:#F6EFE2;color:#2b1a0f;font:17px/1.5 system-ui,sans-serif;padding:20px;max-width:900px;margin:auto}h1,h2{font-family:Georgia,serif;font-weight:500}h2{background:#96592D;color:#fff6e8;padding:12px 18px;border-radius:16px 10px 17px 9px;margin:38px 0 12px;font-size:26px}p{margin:8px 0}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin-top:14px}figure{margin:0}img{width:100%;border-radius:12px;display:block}figcaption{font-size:14px;margin-top:4px}';
 const j=JSON.stringify(S).replace(/</g,'\\u003c'),d=new Date();
 return new File([`<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dossier de l’élevage</title><style>${css}</style><h1>Des Loups de la Vallée de la Biesme</h1><p>Dossier préparé le ${d.toLocaleDateString('fr-FR')}</p>`,...o,`<script type="application/json" id="donnees">${j}<\/script></html>`],'dossier-loups-de-la-biesme.html',{type:'text/html'})}
// --- affichage
const M=document.querySelector('main'),OL=document.querySelector('ol'),an=document.querySelector('.laisse i');
const dernier=()=>{const a=[...M.querySelectorAll('.fiche')].pop();a?.scrollIntoView({block:'start'});scrollBy(0,-130);a?.querySelector('input')?.focus({preventScroll:true})};
const va=i=>{E.etape=i;garder();dessine();document.querySelector('nav').scrollIntoView()};
const dessine=()=>{const y=scrollY;an.style.left=(E.etape+.5)*100/ET.length+'%';OL.replaceChildren(...ET.map((t,i)=>h('li',{},h('button',{type:'button','aria-current':i===E.etape?'step':null,onclick:()=>va(i)},t))));
 M.replaceChildren(h('section',{},...V[E.etape](),h('div',{class:'nav'},E.etape?h('button',{type:'button',class:'b v',onclick:()=>va(E.etape-1)},'Revenir'):null,E.etape<ET.length-1?h('button',{type:'button',class:'b',onclick:()=>va(E.etape+1)},E.etape===ET.length-2?'Voir mon dossier':'Continuer'):null)));scrollTo(0,y)};
(async()=>{db=await Promise.race([ouvrir(),new Promise(r=>setTimeout(r,3000,null))]);const e=(await lire('etat'))[0]?.[1];if(e)E=Object.assign(E,e);for(const[k,b]of await lire('photos'))P[k]={blob:b,url:URL.createObjectURL(b)};if(!db)document.querySelector('header p').textContent='Tes photos, quelques réponses, et tu envoies. Garde cette page ouverte jusqu’à l’envoi.';dessine()})();
}
