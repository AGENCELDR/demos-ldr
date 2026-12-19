const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let ok=0,ko=0;const T=(c,m)=>{c?ok++:(ko++,console.log('KO',m))};
for(const [n,w,h,s] of [['tel',390,760,2],['t360',360,740,2],['pc',1440,900,1]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:(w<900?3:1),hasTouch:w<900});
 p.on('pageerror',e=>{ko++;console.log('ERR',e.message)});p.on('requestfailed',r=>{ko++;console.log('FAIL',r.url())});
 await p.goto('file:///tmp/j/site/index.html');await p.waitForTimeout(1200);
 await p.screenshot({path:`/tmp/j/f-${n}-1haut.png`});
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);T(ov<=0,n+' débordement '+ov);
 // petites cibles
 const small=await p.evaluate(()=>[...document.querySelectorAll('button,a')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&getComputedStyle(e).display!='none'&&getComputedStyle(e).visibility!='hidden'&&(r.height<34||r.width<28)}).map(e=>e.className+'|'+e.textContent.trim().slice(0,20)+'|'+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)));
 if(small.length)console.log(n,'petites cibles',small);
 await p.click('.btn:visible');await p.waitForTimeout(900);
 const y=await p.evaluate(()=>scrollY);T(y>300,n+' bouton réserver défile');
 await p.screenshot({path:`/tmp/j/f-${n}-2fournee.png`});
 await p.click('.n-boule .voute');await p.click('.n-croissant .plus');await p.click('.n-croissant .plus');await p.waitForTimeout(500);
 T(await p.textContent('#sb-n')=='3 pièces',n+' compteur');T(await p.textContent('#sb-t')=='6,70 €',n+' total '+await p.textContent('#sb-t'));
 await p.click('.n-croissant .moins');T(await p.textContent('#sb-t')=='5,60 €',n+' moins');
 await p.click('.retrait .h button:nth-child(2)');T((await p.textContent('#sb-go')).includes('8 h'),n+' heure');
 await p.waitForTimeout(400);await p.screenshot({path:`/tmp/j/f-${n}-3sac.png`});
 await p.click('#sacbar');await p.waitForTimeout(400);await p.screenshot({path:`/tmp/j/f-${n}-4ticket.png`});
 await p.click('#ticket [data-add=boule]');T((await p.textContent('#ticket .tt b')).trim()=='10,10 €',n+' ticket + '+await p.textContent('#ticket .tt b'));
 await p.fill('#nom','Camille');await p.click('#valider');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/j/f-${n}-5ok.png`});
 T((await p.textContent('#ticket')).includes('8 h'),n+' confirmation heure');
 await p.click('#fini');await p.waitForTimeout(500);T(!(await p.evaluate(()=>document.querySelector('#sacbar').classList.contains('on'))),n+' sac vidé');
 // vider
 await p.click('.n-tourte .plus');await p.click('#sacbar');await p.click('#vider');await p.waitForTimeout(300);
 T(!(await p.evaluate(()=>document.querySelector('#voile').classList.contains('on'))),n+' vider ferme');
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);
 if(w<900){await p.click('.menu');await p.waitForTimeout(800);T(await p.evaluate(()=>scrollY)>300,n+' menu');}
 await p.screenshot({path:`/tmp/j/f-${n}-full.png`,fullPage:true});
 await p.close();}
console.log('OK',ok,'KO',ko);await b.close()})();
