// node geometrie.js URL_A URL_B [largeurs...] -> compare la place de CHAQUE élément du menu et de l'accueil entre deux pages
// (sert à vérifier que la page en ligne est bien celle qui a été validée, au pixel, et pas seulement ses textes)
const { chromium } = require('playwright');
(async () => {
  const [A, B, ...ws] = process.argv.slice(2);
  const widths = ws.length ? ws.map(Number) : [390, 360, 1440, 1024, 1920];
  const browser = await chromium.launch();
  const releve = async (url, w) => {
    const tel = w < 900;
    const ctx = await browser.newContext({ viewport: { width: w, height: tel ? 844 : 900 }, deviceScaleFactor: 1, isMobile: tel, hasTouch: tel });
    const p = await ctx.newPage();
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'g=' + w + '-' + Date.now(), { waitUntil: 'load', timeout: 60000 });
    await p.evaluate(() => document.fonts && document.fonts.ready);
    await p.waitForTimeout(3000);
    const r = await p.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 0);
      const out = [];
      for (const racine of [document.querySelector('#ldr-nav'), document.querySelector('.ldr-bloc')]) {
        if (!racine) continue;
        for (const el of [racine, ...racine.querySelectorAll('*')]) {
          if (/^(STYLE|SCRIPT|LINK|BR|PATH|G|DEFS|CIRCLE|RECT|LINE|POLYLINE|POLYGON|USE|STOP|LINEARGRADIENT)$/i.test(el.tagName)) continue;
          if (el.closest('#realisations')) continue;
          const q = el.getBoundingClientRect(); const cs = getComputedStyle(el);
          if (cs.display === 'none' || (q.width === 0 && q.height === 0)) { out.push(null); continue; }
          // « on » sur [data-r] = marqueur de l'apparition au défilement : sans effet visuel (la charte affiche tout tout de suite) et il dépend de l'instant où les photos arrivent, donc il ne compte pas dans le nom
          const classes = (typeof el.className === 'string' ? el.className.trim().split(/\s+/) : []).filter(c => c && !(c === 'on' && el.hasAttribute('data-r')));
          const nom = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (classes.length ? '.' + classes.slice(0, 2).join('.') : '');
          out.push([nom, Math.round(q.left * 2) / 2, Math.round((q.top + scrollY) * 2) / 2, Math.round(q.width * 2) / 2, Math.round(q.height * 2) / 2, (el.childElementCount === 0 ? (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 28) : '')]);
        }
      }
      return { out, h: document.documentElement.scrollHeight, debord: document.documentElement.scrollWidth - window.innerWidth };
    });
    await ctx.close();
    return r;
  };
  let total = 0;
  for (const w of widths) {
    const a = await releve(A, w), b = await releve(B, w);
    const n = Math.max(a.out.length, b.out.length); const diff = [];
    for (let i = 0; i < n; i++) {
      const x = a.out[i], y = b.out[i];
      if (JSON.stringify(x) !== JSON.stringify(y)) diff.push(`${x ? x[0] + ' «' + x[5] + '» ' + x.slice(1, 5).join(',') : 'absent'}  ≠  ${y ? y.slice(1, 5).join(',') : 'absent'}`);
    }
    total += diff.length;
    console.log(`${w}: ${a.out.filter(Boolean).length} / ${b.out.filter(Boolean).length} éléments visibles, hauteur ${a.h} / ${b.h}, débord ${a.debord} / ${b.debord}, ${diff.length} différence(s) de place`);
    diff.slice(0, 8).forEach(d => console.log('   ' + d));
  }
  console.log(total === 0 ? 'IDENTIQUES au demi-pixel' : 'TOTAL ' + total + ' différences');
  await browser.close();
})();
