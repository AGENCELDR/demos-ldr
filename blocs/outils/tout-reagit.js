// Contrôle « tout ce qui se touche réagit » — usage : node tout-reagit.js fichier.html [largeur]
// 1) chaque bouton / lien visible est touché : il doit se passer quelque chose (défilement, changement dans la page, fenêtre, nouvel onglet)
// 2) liste les éléments qui RESSEMBLENT à un bouton (fond, arrondi, texte court, prix, +) sans réagir
// 3) liste les cibles trop petites (< 44 px) et ce qu'une barre fixe en bas recouvre
const {chromium}=require('playwright');
const file=process.argv[2], W=+process.argv[3]||390;
(async()=>{
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:W,height:844}});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const url=file.startsWith('http')?file:'file://'+require('path').resolve(file);
 await p.goto(url);await p.waitForTimeout(700);
 const cibles=await p.evaluate(()=>{const L=[];document.querySelectorAll('a,button,[role=button]').forEach((el,i)=>{
   const r=el.getBoundingClientRect(),cs=getComputedStyle(el);
   if(!r.width||!r.height||cs.visibility=='hidden'||cs.display=='none'||el.closest('[hidden],dialog:not([open])'))return;
   if(el.closest('#ep,.patron-ecran'))return; el.dataset.tr='t'+i;
   L.push({id:'t'+i,txt:(el.innerText||el.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,32),w:Math.round(r.width),h:Math.round(r.height)});});return L;});
 const mortes=[],petites=cibles.filter(c=>c.h<44||c.w<44).map(c=>`«${c.txt}» ${c.w}x${c.h}`);
 for(const c of cibles){
  await p.goto(url);await p.waitForTimeout(400);
  await p.evaluate(()=>{document.querySelectorAll('a,button,[role=button]').forEach((el,i)=>el.dataset.tr='t'+i)});
  const el=await p.$(`[data-tr="${c.id}"]`);if(!el||!(await el.isVisible()))continue;
  await el.scrollIntoViewIfNeeded().catch(()=>{});await p.waitForTimeout(150);
  const avant=await p.evaluate(()=>[scrollY,document.body.innerHTML.length,document.body.innerHTML.slice(0,2e5)].join('|'));
  let onglet=false;const h=pg=>{onglet=true};ctx.once('page',h);
  try{await el.click({timeout:1500});}catch(e){mortes.push(`«${c.txt}» (impossible à toucher : caché ou recouvert)`);ctx.off('page',h);continue;}
  await p.waitForTimeout(700);ctx.off('page',h);
  const apres=await p.evaluate(()=>[scrollY,document.body.innerHTML.length,document.body.innerHTML.slice(0,2e5)].join('|')).catch(()=>'nav');
  const href=await el.getAttribute('href').catch(()=>null);
  if(avant===apres&&!onglet&&!(href&&/^(tel:|mailto:|http)/.test(href)))mortes.push(`«${c.txt}»`);
 }
 const faux=await (async()=>{await p.goto(url);await p.waitForTimeout(500);return p.evaluate(()=>{const out=[];
  const inter=el=>!!el.closest('a,button,input,textarea,select,label,[role=button],[tabindex],summary')||getComputedStyle(el).cursor=='pointer';
  document.querySelectorAll('body *').forEach(el=>{if(el.closest('#ep,.patron-ecran,dialog,[hidden]'))return;
   const cs=getComputedStyle(el),r=el.getBoundingClientRect();if(!r.width||cs.visibility=='hidden')return;
   const t=(el.innerText||'').trim();const fond=cs.backgroundColor!='rgba(0, 0, 0, 0)'||(cs.borderStyle!='none'&&parseFloat(cs.borderWidth)>0);
   const look=(fond&&parseFloat(cs.borderRadius)>=6&&r.width<320&&r.height<90&&t&&t.length<40&&el.children.length<4)||/^[+−-]$/.test(t)||/\d,\d\d\s?€/.test(t)&&t.length<12;
   if(look&&!inter(el))out.push(`${el.tagName.toLowerCase()}.${el.className||''} «${t.slice(0,28)}»`);});return [...new Set(out)];});})();
 console.log(`\n== ${file} @${W}px : ${cibles.length} éléments touchables testés`);
 console.log(mortes.length?'❌ NE RÉAGISSENT PAS :\n  '+mortes.join('\n  '):'✅ tout ce qui se touche réagit');
 console.log(faux.length?'⚠️ RESSEMBLENT À UN BOUTON SANS EN ÊTRE (vérifier à l\'œil) :\n  '+faux.join('\n  '):'✅ aucun faux bouton');
 console.log(petites.length?'⚠️ CIBLES < 44 px :\n  '+petites.join('\n  '):'✅ cibles ≥ 44 px');
 console.log(errs.length?'❌ erreurs JS : '+errs.join(' / '):'✅ pas d\'erreur JS');
 await b.close();})();
