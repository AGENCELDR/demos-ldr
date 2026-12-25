// Échantillons de la charte, pris sur la vraie nouvelle version : node echant.js DOSSIER
const { chromium } = require('playwright');
const OUT = process.argv[2];
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const nav = await chromium.launch();
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  await p.goto('http://localhost:8719/site/c22/apercu/nuit/index.html', { waitUntil: 'load', timeout: 45000 });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => { document.documentElement.style.setProperty('scroll-behavior', 'auto', 'important'); });
  // jouer toute la page une fois
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(120); }
  await p.evaluate(async () => { await Promise.all([...document.images].filter(i => i.complete && i.naturalWidth).map(i => Promise.race([i.decode().catch(() => 0), new Promise(r => setTimeout(r, 1500))]))); });
  const prises = [
    // nom, sélecteur, marges [haut, droite, bas, gauche], hauteur max (0 = tout)
    ['lettres', '.v3 h1', [7, 10, 14, 14], 0],
    ['chiffres', '.s2 ol li:nth-child(1)', [6, 8, 6, 8], 0],
    ['matiere', '.s4 .pro', [24, 8, 0, 8], 128],
    ['bouton', '.v3 .act', [10, 10, 12, 10], 0],
    ['prix', '.v3 .grille a.tu:nth-child(1)', [10, 8, 10, 8], 0],
    ['photos', '.s2 .ph', [0, 0, 0, 0], 0],
  ];
  for (const [nom, sel, m, hmax] of prises) {
    await p.evaluate(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); scrollTo(0, scrollY + r.top - 230); }, sel);
    await p.waitForTimeout(900);
    const r = await p.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }, sel);
    const x = Math.max(0, r.x - m[3]), y = r.y - m[0];
    const w = Math.min(390 - x, r.w + m[1] + m[3]);
    let h = r.h + m[0] + m[2];
    if (hmax) h = Math.min(h, hmax);
    await p.screenshot({ path: `${OUT}/c-${nom}.png`, clip: { x, y, width: w, height: h } });
    console.log(nom, Math.round(r.x), Math.round(r.y), Math.round(r.w), Math.round(r.h), '->', Math.round(w), Math.round(h));
  }
  await nav.close();
})();
