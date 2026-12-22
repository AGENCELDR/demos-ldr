// Contrôle bouton par bouton du thème « Le fournil » (téléphone 390, 360, écran court 411×700 et PC ; avec et sans la commande). node test.js [dossier des captures]
const {chromium}=require('playwright');const OUT=process.argv[2]||'/tmp/p/c';
(async()=>{const b=await chromium.launch();let ok=0,ko=0;const T=(c,m)=>{c?ok++:(ko++,console.log('KO',m))};
for(const [n,w,h] of [['tel',390,760],['t360',360,740],['court',411,700],['pc',1440,900]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:(w<900?2:1),hasTouch:w<900});
 const shot=x=>p.screenshot({path:`${OUT}/${n}-${x}.jpg`,type:'jpeg',quality:82});
 p.on('pageerror',e=>{ko++;console.log('ERR',e.message)});p.on('requestfailed',r=>{ko++;console.log('FAIL',r.url())});
 await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(1200);await shot('1haut');
 T(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=0,n+' débordement');
 const petit=()=>p.evaluate(()=>[...document.querySelectorAll('button,a')].filter(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width&&c.display!='none'&&c.visibility!='hidden'&&!e.closest('[hidden]')&&(r.height<40||r.width<40)}).map(e=>e.className+'|'+e.textContent.trim().slice(0,20)+'|'+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)));
 let s=await petit();if(s.length)console.log(n,'petites cibles',s);
 await p.click('.btn:visible');await p.waitForTimeout(900);T(await p.evaluate(()=>scrollY)>300,n+' réserver défile');await shot('2fournee');
 T(await p.locator('#rang .niche').count()==7,n+' 7 pains');await p.click('.n-boule .voute');
 for(const c of ['vienn','patis','snack']){await p.click(`[data-cat=${c}]`);await p.waitForTimeout(350);await p.locator('#cats').scrollIntoViewIfNeeded();await shot('2'+c);T(await p.evaluate(()=>[...document.querySelectorAll('#rang img')].every(i=>i.complete&&i.naturalWidth>0)),n+' photos '+c);T(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=0,n+' débordement '+c)}
 await p.click('[data-cat=vienn]');await p.click('.n-croissant .plus');await p.click('.n-croissant .plus');await p.waitForTimeout(400);
 T(await p.textContent('[data-nc=vienn]')=='2'&&await p.textContent('[data-nc=pains]')=='1',n+' compte par rayon');
 T(await p.textContent('#sb-n')=='3 pièces',n+' compteur');T(await p.textContent('#sb-t')=='6,70 €',n+' total');
 await p.click('.n-croissant .moins');T(await p.textContent('#sb-t')=='5,60 €',n+' moins');
 await p.click('.retrait .h button:nth-child(2)');T((await p.textContent('#sb-go')).includes('8 h'),n+' heure');await p.waitForTimeout(300);await shot('3sac');
 await p.click('#sacbar');await p.waitForTimeout(300);
 await shot('3bsac-ouvert');await p.click('#ticket [data-add=boule]');T((await p.textContent('#ticket .tt b')).trim()=='10,10 €',n+' ticket +');
 await p.fill('#nom','Camille');await shot('4ticket');await p.click('#valider');await p.waitForTimeout(300);await shot('5ok');
 T((await p.textContent('#ticket')).includes('044'),n+' numéro 044');
 await p.click('#fini');await p.waitForTimeout(400);T(!(await p.evaluate(()=>document.querySelector('#sacbar').classList.contains('on'))),n+' sac vidé');
 T((await p.textContent('#suivi')).includes('En préparation'),n+' suivi');T(await p.textContent('#e-nom')=='Camille',n+' étiquette prénom');
 await p.locator('.emb').scrollIntoViewIfNeeded();await p.waitForTimeout(300);await shot('6emballage');
 await p.click('[data-cat=patis]');await p.click('.n-tourte .plus');await p.click('#sacbar');await p.click('#vider');await p.waitForTimeout(300);
 T(!(await p.evaluate(()=>document.querySelector('#voile').classList.contains('on'))),n+' vider ferme');
 const long=async()=>{await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);const r=await p.locator('#blason').boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.waitForTimeout(500);await shot('7rond');await p.waitForTimeout(650);await p.mouse.up()};
 const code=async c=>{for(const k of c)await p.click(`#code [data-c="${k}"]`)};
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(200);await shot('1bsuivi');
 await long();T(await p.isVisible('#code'),n+' appui long ouvre le code');await code('1111');T((await p.textContent('.c-p')).includes('incorrect'),n+' mauvais code');await shot('8code');
 await code('15');await p.click('#code [data-c="x"]');await code('590');await p.waitForTimeout(300);T(await p.isVisible('#patron'),n+' 1590 ouvre');
 T(await p.evaluate(()=>{const e=document.querySelector('#patron');return e.scrollWidth<=e.clientWidth}),n+' patron débordement');
 s=await petit();if(s.length)console.log(n,'patron petites cibles',s);
 T(await p.textContent('.p-3 div:first-child b')=='4',n+' 4 sacs');
 const H=await p.evaluate(()=>document.querySelector('#patron').scrollHeight);for(let i=0,y=0;y<H;i++,y+=h-80){await p.evaluate(y=>document.querySelector('#patron').scrollTop=y,y);await p.waitForTimeout(150);await shot('9patron'+i)}
 await p.click('[data-st="044"]');T((await p.textContent('[data-st="044"]')).trim()=='Sac remis',n+' prête');
 await p.click('[data-out=boule]');await p.click('[data-pr=baguette][data-d="1"]');await p.click('[data-hf="7 h"]');await p.fill('#p-mot','Demain, pain aux noix');
 await p.click('[data-ag]');T(await p.isVisible('#ag-ok'),n+' demande agence');
 await p.locator('.p-v').first().scrollIntoViewIfNeeded();await shot('9patron-apres');
 await p.click('#p-site');await p.waitForTimeout(300);T(!(await p.isVisible('#patron')),n+' retour au site');
 T((await p.textContent('#suivi')).includes('Prêt'),n+' client voit prêt');T((await p.textContent('#mot')).includes('noix'),n+' mot affiché');await shot('10pret');
 await p.click('#suivi');T((await p.textContent('#ticket')).includes('PRÊT'),n+' reçu prêt');await shot('11recu');await p.click('#fini');
 await p.click('[data-cat=pains]');T(await p.textContent('.n-boule .prix')=='Épuisé',n+' épuisé');T(await p.textContent('.n-baguette .prix')=='1,40 €',n+' prix changé');
 T(await p.isDisabled('.retrait .h button:first-child'),n+' créneau fermé');
 await p.locator('#fournee').scrollIntoViewIfNeeded();await p.waitForTimeout(300);await shot('12fournee-apres');
 await long();await code('1590');for(const x of ['8 h','9 h','12 h','17 h'])await p.click(`[data-hf="${x}"]`);
 T(await p.evaluate(()=>[...document.querySelectorAll('.p-h.f')].length)==4,n+' garde un créneau');
 await p.click('#p-zero');await p.click('#p-site');T(await p.textContent('.n-boule .prix')=='4,50 €',n+' remise à zéro');T(!(await p.isVisible('#suivi')),n+' suivi retiré');
 // ---- version sans commande
 await p.locator('#mode').scrollIntoViewIfNeeded();await shot('13pied');await p.click('#mode');await p.waitForTimeout(500);await shot('20sans-haut');
 T(await p.evaluate(()=>document.body.classList.contains('sans')),n+' sans : activé');
 T(await p.evaluate(()=>!document.querySelector('.pm,.plus,.moins,[data-add]')),n+' sans : plus de + ni de −');
 T(!(await p.isVisible('#sacbar'))&&!(await p.isVisible('#retrait'))&&!(await p.isVisible('.etq')),n+' sans : ni sac ni retrait');
 T((await p.textContent('.btn:visible')).trim()=='Voir la carte',n+' sans : bouton carte');
 const morts=await p.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].filter(a=>a.getBoundingClientRect().width&&(!document.querySelector(a.getAttribute('href'))||!document.querySelector(a.getAttribute('href')).getBoundingClientRect().height)).map(a=>a.textContent+a.getAttribute('href')));T(!morts.length,n+' sans : liens morts '+morts);
 await p.click('.btn:visible');await p.waitForTimeout(800);await shot('21sans-carte');await p.click('.n-boule .voute');T(!(await p.isVisible('#sacbar')),n+' sans : la photo ne commande pas');
 for(const c of ['vienn','patis','snack']){await p.click(`[data-cat=${c}]`);await p.waitForTimeout(300)}await shot('22sans-snack');
 T(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=0,n+' sans : débordement');
 await p.locator('.emb').scrollIntoViewIfNeeded();await p.waitForTimeout(300);await shot('23sans-kraft');
 await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${OUT}/${n}-sans-full.jpg`,type:'jpeg',quality:70,fullPage:true});
 await long();await code('1590');await p.waitForTimeout(300);T(!(await p.isVisible('.p-3'))&&!(await p.isVisible('.p-h')),n+' sans : patron sans sacs');await shot('24sans-patron');
 T((await p.textContent('.p-t')).replace(/\s/g,' ').includes('25 produits'),n+' sans : patron 25 produits');
 await p.click('[data-out=flan]');await p.locator('[data-cmdt]').scrollIntoViewIfNeeded();await shot('25sans-patron-cmd');await p.click('[data-cmdt]');await p.waitForTimeout(300);T(await p.isVisible('.p-3'),n+' patron réactive la commande');
 await p.click('[data-cmdt]');await p.click('#p-site');await p.click('[data-cat=patis]');T(await p.textContent('.n-flan .prix')=='Épuisé',n+' sans : épuisé visible');await p.locator('#cats').scrollIntoViewIfNeeded();await shot('26sans-epuise');
 await p.locator('#mode').scrollIntoViewIfNeeded();await p.click('#mode');await p.waitForTimeout(400);T(await p.isVisible('.n-baguette .plus')||await p.isVisible('.n-flan .voute'),n+' retour avec commande');
 await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()});await p.reload();await p.waitForTimeout(600);
 if(w<900){await p.click('.menu');await p.waitForTimeout(700);T(await p.evaluate(()=>scrollY)>300,n+' menu');}
 await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${OUT}/${n}-full.jpg`,type:'jpeg',quality:70,fullPage:true});
 await p.close();}
console.log('OK',ok,'KO',ko);await b.close()})();
