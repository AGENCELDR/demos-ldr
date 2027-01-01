// node pixels.js URL_A URL_B dossier [largeurs…] -> captures écran par écran des deux pages, puis comparaison des pixels
// (dernier contrôle avant de coller un bloc réordonné : la page finale doit être la même au pixel près).
// Attente de 6 s avant la première capture : la bande du haut du site change toute seule environ 3 s après le chargement
// (fin de l'animation du logo). Photographiées de part et d'autre de cet instant, deux pages identiques paraissent différentes.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [A, B, dossier, ...ws] = process.argv.slice(2); fs.mkdirSync(dossier, { recursive: true });
  const b = await chromium.launch(); let ecarts = 0, total = 0;
  for (const w of (ws.length ? ws.map(Number) : [390, 360, 1440, 1024, 1920])) {
    const tel = w < 900, h = tel ? 844 : 900; const prises = {};
    for (const [nom, url] of [['a', A], ['b', B]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: tel, hasTouch: tel });
      const p = await ctx.newPage();
      await p.goto(url + (url.includes('?') ? '&' : '?') + 'p=' + w + nom + Date.now(), { waitUntil: 'load', timeout: 60000 });
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(6000);
      const haut = await p.evaluate(async () => {
        document.documentElement.style.scrollBehavior = 'auto'; document.body.style.scrollBehavior = 'auto';
        for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); }
        await Promise.all([...document.images].filter(i => i.complete && i.naturalWidth).map(i => i.decode().catch(() => {})));
        scrollTo(0, 0); return document.documentElement.scrollHeight;
      });
      prises[nom] = [];
      for (let y = 0, k = 0; y < haut; y += h, k++) {
        await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(350);
        const f = `${dossier}/${w}-${nom}-${String(k).padStart(2, '0')}.png`;
        prises[nom].push(await p.screenshot({ path: f, animations: 'disabled', caret: 'hide' }));
      }
      await ctx.close();
    }
    const n = Math.max(prises.a.length, prises.b.length); let diff = 0;
    for (let k = 0; k < n; k++) if (!prises.a[k] || !prises.b[k] || !prises.a[k].equals(prises.b[k])) diff++;
    total += n; ecarts += diff;
    console.log(`${w}: ${prises.a.length} / ${prises.b.length} écrans, ${diff} écran(s) différent(s)`);
  }
  console.log(ecarts === 0 ? `IDENTIQUES au pixel près (${total} écrans)` : `${ecarts} écran(s) différent(s) sur ${total} : ouvrir les deux captures du dossier pour voir où`);
  await b.close(); process.exit(ecarts === 0 ? 0 : 1);
})();
