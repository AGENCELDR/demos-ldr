// node film.js URL DOSSIER 'JSON des étapes' : filme le téléphone image par image (25 images/s). Étape = [où, secondes de trajet, secondes d'arrêt] ; où = "sélecteur|décalage"
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [url,dos,js,mode]=process.argv.slice(2);const E=JSON.parse(js);fs.mkdirSync(dos,{recursive:true});
const pc=mode==='pc';const b=await chromium.launch();const c=await b.newContext(pc?{viewport:{width:1440,height:810},deviceScaleFactor:1}:{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await c.newPage();
await p.clock.install();await p.goto(url,{waitUntil:'load',timeout:60000});await p.evaluate(()=>document.fonts.ready);
await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelectorAll('img').forEach(i=>{i.decoding='sync'})});
await p.waitForTimeout(2500);
const y=async q=>{const [s,d]=q.split('|');return p.evaluate(([s,d])=>{const r=document.querySelector(s).getBoundingClientRect();return Math.max(0,Math.round(r.top+scrollY+Number(d||0)))},[s,d])};
let cur=await y(E[0][0]);await p.evaluate(v=>scrollTo(0,v),cur);await p.waitForTimeout(700);
await p.clock.pauseAt(new Date(Date.now()+3600e3));
let n=0;const P=40;
const image=async v=>{await p.evaluate(v=>scrollTo(0,v),v);await p.clock.runFor(P);
 await p.evaluate(P=>{for(const a of document.getAnimations()){if(!a.__t){a.pause();a.__t=1;a.currentTime=0;continue}const f=a.effect.getComputedTiming().endTime,t=(Number(a.currentTime)||0)+P;if(isFinite(f)&&t>=f)a.finish();else a.currentTime=t}},P);
 await p.screenshot({path:`${dos}/f${String(n++).padStart(4,'0')}.jpg`,type:'jpeg',quality:92})};
for(const [q,s,h] of E){const but=await y(q),d=cur,k=Math.round(s*25);for(let i=1;i<=k;i++){const u=i/k,e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;await image(Math.round((d+(but-d)*e)*2)/2)}cur=but;for(let i=0;i<Math.round(h*25);i++)await image(cur)}
console.log('images',n);await b.close()})();
