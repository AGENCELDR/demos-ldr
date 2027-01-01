// photographie les deux blocs (étapes + promesses), écran par écran : node zone.js URL dossier prefixe '[[390,844,2,true],[1440,900,1,false]]'
const { chromium } = require('playwright');
(async () => {
  const [url, dossier, pre, tailles] = process.argv.slice(2);
  const b = await chromium.launch();
  await Promise.all(JSON.parse(tailles).map(async ([w, h, dpr, tel, reduit]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: !!tel, hasTouch: !!tel, reducedMotion: reduit ? 'reduce' : 'no-preference' });
    const p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message)); p.on('requestfailed', r => err.push('raté ' + r.url().slice(0, 100)));
    await p.goto(url, { waitUntil: 'load', timeout: 60000 }).catch(e => console.log('attente', e.message.slice(0, 80)));
    await p.waitForTimeout(2500);
    const z = await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; const r = s => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return [Math.round(q.top + scrollY), Math.round(q.height)]; };
      return { H: document.documentElement.scrollHeight, L: document.documentElement.scrollWidth, s2: r('.ldr-bloc .s2'), s4: r('.ldr-bloc .s4'), fin: r('.ldr-bloc #fin'), police: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + f.weight).join(',') }; });
    console.log(w, JSON.stringify(z), err.length ? 'ERREURS ' + err.join(' | ') : 'sans erreur');
    let n = 0; for (let y = z.s2[0] - (tel ? 60 : 70); y < z.fin[0]; y += h - (tel ? 60 : 70)) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(2300); await p.screenshot({ path: `${dossier}/${pre}-${w}-${n}.jpg`, quality: 90, type: 'jpeg' }); n++; }
    console.log(w, n, 'écrans'); await c.close();
  }));
  await b.close();
})();
