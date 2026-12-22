// Contrôle bouton par bouton du thème « Le fournil » (téléphone 390, 360 et PC). node test.js [dossier des captures]
const {chromium}=require('playwright');const OUT=process.argv[2]||'/tmp/p/c';
(async()=>{const b=await chromium.launch();let ok=0,ko=0;const T=(c,m)=>{c?ok++:(ko++,console.log('KO',m))};
for(const [n,w,h] of [['tel',390,760],['t360',360,740],['pc',1440,900]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:(w<900?2:1),hasTouch:w<900});
 const shot=x=>p.screenshot({path:`${OUT}/${n}-${x}.jpg`,type:'jpeg',quality:82});
 p.on('pageerror',e=>{ko++;console.log('ERR',e.message)});p.on('requestfailed',r=>{ko++;console.log('FAIL',r.url())});
 await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(1200);await shot('1haut');
 T(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=0,n+' débordement');
 const petit=()=>p.evaluate(()=>[...document.querySelectorAll('button,a')].filter(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width&&c.display!='none'&&c.visibility!='hidden'&&!e.closest('[hidden]')&&(r.height<40||r.width<40)}).map(e=>e.className+'|'+e.textContent.trim().slice(0,20)+'|'+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)));
 let s=await petit();if(s.length)console.log(n,'petites cibles',s);
 await p.click('.btn:visible');await p.waitForTimeout(900);T(await p.evaluate(()=>scrollY)>300,n+' réserver défile');await shot('2fournee');
 await p.click('.n-boule .voute');await p.click('.n-croissant .plus');await p.click('.n-croissant .plus');await p.waitForTimeout(400);
 T(await p.textContent('#sb-n')=='3 pièces',n+' compteur');T(await p.textContent('#sb-t')=='6,70 €',n+' total');
 await p.click('.n-croissant .moins');T(await p.textContent('#sb-t')=='5,60 €',n+' moins');
 await p.click('.retrait .h button:nth-child(2)');T((await p.textContent('#sb-go')).includes('8 h'),n+' heure');await p.waitForTimeout(300);await shot('3sac');
 await p.click('#sacbar');await p.waitForTimeout(300);
 await p.click('#ticket [data-add=boule]');T((await p.textContent('#ticket .tt b')).trim()=='10,10 €',n+' ticket +');
 await p.fill('#nom','Camille');await shot('4ticket');await p.click('#valider');await p.waitForTimeout(300);await shot('5ok');
 T((await p.textContent('#ticket')).includes('044'),n+' numéro 044');
 await p.click('#fini');await p.waitForTimeout(400);T(!(await p.evaluate(()=>document.querySelector('#sacbar').classList.contains('on'))),n+' sac vidé');
 T((await p.textContent('#suivi')).includes('En préparation'),n+' suivi');T(await p.textContent('#e-nom')=='Camille',n+' étiquette prénom');
 await p.locator('.emb').scrollIntoViewIfNeeded();await p.waitForTimeout(300);await shot('6emballage');
 await p.click('.n-tourte .plus');await p.click('#sacbar');await p.click('#vider');await p.waitForTimeout(300);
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
 T(await p.textContent('.n-boule .prix')=='Épuisé',n+' épuisé');T(await p.textContent('.n-baguette .prix')=='1,40 €',n+' prix changé');
 T(await p.isDisabled('.retrait .h button:first-child'),n+' créneau fermé');
 await p.locator('#fournee').scrollIntoViewIfNeeded();await p.waitForTimeout(300);await shot('12fournee-apres');
 await long();await code('1590');for(const x of ['8 h','9 h','12 h','17 h'])await p.click(`[data-hf="${x}"]`);
 T(await p.evaluate(()=>[...document.querySelectorAll('.p-h.f')].length)==4,n+' garde un créneau');
 await p.click('#p-zero');await p.click('#p-site');T(await p.textContent('.n-boule .prix')=='4,50 €',n+' remise à zéro');T(!(await p.isVisible('#suivi')),n+' suivi retiré');
 if(w<900){await p.click('.menu');await p.waitForTimeout(700);T(await p.evaluate(()=>scrollY)>300,n+' menu');}
 await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${OUT}/${n}-full.jpg`,type:'jpeg',quality:70,fullPage:true});
 await p.close();}
console.log('OK',ok,'KO',ko);await b.close()})();
