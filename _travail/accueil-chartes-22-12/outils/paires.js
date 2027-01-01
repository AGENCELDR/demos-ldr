// node nuit/paires.js : mêmes parties de la page, en ligne (avant) et nouvelle charte (nuit), téléphone 390 et PC 1440
const { chromium } = require('playwright');
(async () => {
  const base = 'http://localhost:8719/site/c22/apercu';
  const b = await chromium.launch();
  const parts = {
    tel: [['1', null, 0], ['2', '.v3 .grille', 100], ['3', '.s2', 84], ['4', '.s4', 84], ['5', 'bas', 0]],
    pc: [['1', null, 0], ['2', '.v3 .grille', 190], ['3', '.s2 .cadre', 190], ['4', '.s4', 96], ['5', 'bas', 0]],
  };
  for (const nom of ['avant', 'nuit']) {
    for (const [ecran, w, h, d] of [['tel', 390, 844, 2], ['pc', 1440, 900, 1]]) {
      const tel = ecran === 'tel';
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, isMobile: tel, hasTouch: tel });
      const p = await ctx.newPage();
      await p.goto(`${base}/${nom}/index.html`, { waitUntil: 'networkidle', timeout: 60000 });
      await p.evaluate(() => document.fonts && document.fonts.ready);
      await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
      // un premier passage du haut en bas : toutes les apparitions douces du site en ligne sont jouées
      const H = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += Math.round(h * 0.7)) { await p.evaluate(v => window.scrollTo(0, v), y); await p.waitForTimeout(260); }
      await p.waitForTimeout(700);
      for (const [n, sel, haut] of parts[ecran]) {
        await p.evaluate(([s, t]) => {
          if (!s) return window.scrollTo(0, 0);
          if (s === 'bas') return window.scrollTo(0, document.documentElement.scrollHeight);
          const e = document.querySelector(s); window.scrollTo(0, window.scrollY + e.getBoundingClientRect().top - t);
        }, [sel, haut]);
        await p.waitForTimeout(1300);
        await p.screenshot({ path: `nuit/paires/${ecran}-${n}-${nom === 'avant' ? 'avant' : 'apres'}.png` });
      }
      console.log(nom, ecran, 'ok', H);
      await ctx.close();
    }
  }
  await b.close();
})();
