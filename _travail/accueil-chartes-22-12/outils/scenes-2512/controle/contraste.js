// contraste réel des petits textes : on photographie le fond sans le texte, on compare avec la couleur du texte (WCAG)
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs');
(async () => {
  const [, , idees, largeurs] = process.argv; const b = await chromium.launch();
  await Promise.all(idees.split(',').flatMap(id => largeurs.split(',').map(async L => { L = +L;
    const c = await b.newContext({ viewport: { width: L, height: L < 600 ? 844 : 900 }, deviceScaleFactor: 1, isMobile: L < 600, hasTouch: L < 600 }); const p = await c.newPage();
    await p.goto('http://127.0.0.1:8725/apercu/blocs-' + id + '/', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelectorAll('.ldr-bloc .s2 img,.ldr-bloc .s4 img').forEach(i => { i.decoding = 'sync' }) });
    const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(90) } await p.waitForTimeout(1500);
    const T = await p.evaluate(() => [...document.querySelectorAll('.ldr-bloc .s2 ol li b,.ldr-bloc .s2 ol li p,.ldr-bloc .s4 .ag,.ldr-bloc .s4 h2,.ldr-bloc .s4 b,.ldr-bloc .s4 p')].map(e => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 26), x: q.left, y: q.top + scrollY, w: q.width, h: q.height, c: getComputedStyle(e).color, f: parseFloat(getComputedStyle(e).fontSize) } }).filter(t => t.w > 4));
    await p.evaluate(() => document.querySelectorAll('.ldr-bloc .s2 ol li,.ldr-bloc .s2 ol li *,.ldr-bloc .s4 .ag,.ldr-bloc .s4 h2,.ldr-bloc .s4 h2 *,.ldr-bloc .s4 b,.ldr-bloc .s4 b *,.ldr-bloc .s4 p,.ldr-bloc .s4 p *').forEach(e => { e.style.setProperty('color', 'transparent', 'important'); e.style.setProperty('-webkit-text-fill-color', 'transparent', 'important') }));
    await p.waitForTimeout(150); const f = '/tmp/ldr/blocs2512/cap/fond-' + id + '-' + L + '.png'; const y0 = Math.min(...T.map(t => t.y)) - 40, y1 = Math.max(...T.map(t => t.y + t.h)) + 40;
    await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: f, fullPage: true, clip: { x: 0, y: y0, width: L, height: y1 - y0 } });
    fs.writeFileSync(f + '.json', JSON.stringify({ y0, T })); await c.close();
  }))); await b.close();
  console.log(execFileSync('python3', ['/tmp/ldr/blocs2512/scripts/contraste.py', idees, largeurs]).toString());
})();
