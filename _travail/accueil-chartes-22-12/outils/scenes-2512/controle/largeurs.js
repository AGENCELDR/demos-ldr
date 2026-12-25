// node largeurs.js URL PREFIXE 360,412,768 : mesure les deux blocs (débordement, textes qui se touchent ou sortent, tailles) + une capture par largeur
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [,,url,pre,ls]=process.argv;const b=await chromium.launch();
await Promise.all(ls.split(',').map(async L=>{L=+L;const c=await b.newContext({viewport:{width:L,height:L<600?844:L<1100?1024:900},deviceScaleFactor:L<600?2:1,isMobile:L<600,hasTouch:L<1100});const p=await c.newPage();const err=[];
 p.on('pageerror',e=>err.push('JS '+e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&err.push(m.text().slice(0,120)));
 await p.goto(url,{waitUntil:'load',timeout:60000});await p.evaluate(()=>document.fonts.ready);
 await p.evaluate(()=>document.querySelectorAll('.ldr-bloc .s2 img,.ldr-bloc .s4 img').forEach(i=>{i.decoding='sync'}));
 const H=await p.evaluate(()=>document.documentElement.scrollHeight);
 for(let y=0;y<H;y+=700){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(60)}
 await p.evaluate(()=>Promise.all([...document.querySelectorAll('.ldr-bloc .s2 img,.ldr-bloc .s4 img')].map(i=>Promise.race([i.decode().catch(()=>0),new Promise(r=>setTimeout(r,4000))]))));await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{const W=innerWidth,o=[],d=document.querySelector('.ldr-bloc');
  const sec=[...document.querySelectorAll('.ldr-bloc .s2,.ldr-bloc .s4')];
  const t=[];sec.forEach(s=>s.querySelectorAll('h2,b,p,.ag,li').forEach(e=>{if(e.matches('li'))return;const g=document.createRange();g.selectNodeContents(e);const l=[...g.getClientRects()].filter(x=>x.width>1&&x.height>1);if(!l.length)return;const x0=Math.min(...l.map(x=>x.left)),x1=Math.max(...l.map(x=>x.right)),y0=Math.min(...l.map(x=>x.top))+scrollY,y1=Math.max(...l.map(x=>x.bottom))+scrollY;t.push({n:e.tagName+' '+e.textContent.trim().slice(0,22),x0,x1,y0,y1,f:parseFloat(getComputedStyle(e).fontSize),e})}));
  t.forEach(a=>{if(a.x0<8||a.x1>W-8)o.push('BORD '+a.n+' '+Math.round(a.x0)+'-'+Math.round(a.x1))});
  for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++){const a=t[i],b=t[j];if(a.e.contains(b.e)||b.e.contains(a.e))continue;if(Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>2&&Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)>3)o.push('TOUCHE '+a.n+' / '+b.n+' '+Math.round(Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)))}
  const f={};t.forEach(a=>{const k=a.n.slice(0,2)==='P '?'p':a.n.slice(0,2)==='B '?'b':a.n.slice(0,2);(f[k]=f[k]||new Set()).add(Math.round(a.f*10)/10)});
  const im=[...document.querySelectorAll('.ldr-bloc .s2 img,.ldr-bloc .s4 img')].filter(e=>!e.naturalWidth&&e.offsetWidth).map(e=>e.src);
  const q=sec.map(s=>{const r=s.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.height)]});
  return {deborde:document.documentElement.scrollWidth-W,s2:q[0],s4:q[1],tailles:Object.fromEntries(Object.entries(f).map(([k,v])=>[k,[...v]])),defauts:o,imagesVides:im}});
 console.log(L,JSON.stringify(r),err.length?err.join(' | '):'sans erreur');
 const y0=Math.max(0,r.s2[0]-20),y1=r.s4[0]+r.s4[1]+60;
 await p.evaluate(()=>scrollTo(0,0));
 await p.screenshot({path:'cap/'+pre+'-'+L+'.jpg',type:'jpeg',quality:84,fullPage:true,clip:{x:0,y:y0,width:L,height:y1-y0}});
 await p.waitForTimeout(100);await c.close()}));await b.close()})();
