// Contrôle de la page de comparaison : node pres.js URL DOSSIER
const { chromium } = require('playwright');
const fs = require('fs');
const [URL, OUT] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });

const ECRANS = [
  { nom: '390', w: 390, h: 844, dsf: 2, tel: true },
  { nom: '360', w: 360, h: 760, dsf: 2, tel: true },
  { nom: '768', w: 768, h: 1024, dsf: 1, tel: true },
  { nom: '1440', w: 1440, h: 900, dsf: 1, tel: false },
];

(async () => {
  const nav = await chromium.launch();
  const bilan = {};
  for (const e of ECRANS) {
    const ctx = await nav.newContext({ viewport: { width: e.w, height: e.h }, deviceScaleFactor: e.dsf, hasTouch: e.tel, isMobile: e.tel });
    const p = await ctx.newPage();
    const err = [];
    p.on('console', m => { if (m.type() === 'error') err.push('console: ' + m.text()); });
    p.on('pageerror', x => err.push('page: ' + x.message));
    p.on('requestfailed', r => err.push('requête: ' + r.url()));
    await p.goto(URL, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
    // tout décoder
    await p.evaluate(async () => { await Promise.all([...document.images].map(i => i.decode().catch(() => 0))); });

    const b = bilan[e.nom] = {};
    b.polices = await p.evaluate(() => ['800 20px "Inter Tight"', '500 16px Inter', '600 14px "Barlow Semi Condensed"'].map(f => f + ' = ' + document.fonts.check(f)));
    b.debord = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    b.hauteur = await p.evaluate(() => document.documentElement.scrollHeight);
    b.images = await p.evaluate(() => [...document.images].filter(i => i.getAttribute('src') && !i.naturalWidth).map(i => i.getAttribute('src')));
    b.petits = await p.evaluate(() => [...document.querySelectorAll('a,button')].filter(x => {
      const r = x.getBoundingClientRect(); const s = getComputedStyle(x);
      if (!r.width || s.visibility === 'hidden' || x.closest('.vue:not(.ouvert)')) return false;
      return r.height < 44 || r.width < 44;
    }).map(x => (x.textContent.trim().slice(0, 30) || x.getAttribute('aria-label')) + ' ' + Math.round(x.getBoundingClientRect().width) + 'x' + Math.round(x.getBoundingClientRect().height)));
    b.liens = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.textContent.trim() + ' -> ' + a.getAttribute('href') + (a.target ? ' [' + a.target + ']' : '')));

    // écran par écran
    const pas = e.h - (e.tel ? 110 : 80);
    let n = 0;
    for (let y = 0; y < b.hauteur - 40; y += pas) {
      await p.evaluate(yy => window.scrollTo(0, yy), y);
      await p.waitForTimeout(320);
      n++;
      await p.screenshot({ path: `${OUT}/${e.nom}-${String(n).padStart(2, '0')}.png` });
    }
    b.ecrans = n;

    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(400);
    b.choixAuDepart = await p.evaluate(() => document.getElementById('choix').classList.contains('vu'));

    // le choix de version
    await p.evaluate(() => document.querySelector('.partie.tel').scrollIntoView({ block: 'start' }));
    await p.waitForTimeout(500);
    b.choixVisible = await p.evaluate(() => document.getElementById('choix').classList.contains('vu'));
    if (e.tel) {
      const boite = await p.evaluate(() => { const r = document.getElementById('choix').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), innerWidth, innerHeight]; });
      b.choixBoite = boite;
      await p.screenshot({ path: `${OUT}/${e.nom}-choix-apres.png` });
      await p.tap('#choix button[data-v=avant]');
      await p.waitForTimeout(250);
      b.apresAppuiAvant = await p.evaluate(() => [document.documentElement.dataset.v, document.querySelector('#choix button[data-v=avant]').getAttribute('aria-pressed'),
        getComputedStyle(document.querySelector('.partie.tel .v.avant')).visibility, getComputedStyle(document.querySelector('.partie.tel .v.apres')).visibility]);
      await p.screenshot({ path: `${OUT}/${e.nom}-choix-avant.png` });
      await p.tap('#choix button[data-v=apres]');
      await p.waitForTimeout(250);
      b.apresAppuiApres = await p.evaluate(() => document.documentElement.dataset.v);
    }

    // la vue en grand : capture téléphone
    const z1 = e.tel ? '.partie.tel .v.apres .zoom' : '.partie.tel .v.avant .zoom';
    await p.locator(z1).first().click();
    await p.waitForTimeout(500);
    await p.evaluate(async () => { await Promise.all([...document.querySelectorAll('.vue img')].map(i => i.decode().catch(() => 0))); });
    b.vueTel = await p.evaluate(() => ({ ouvert: document.getElementById('vue').classList.contains('ouvert'), leg: document.getElementById('leg').textContent, v: document.documentElement.dataset.v,
      img: Math.round(document.getElementById('vue-apres').getBoundingClientRect().width), choix: document.getElementById('choix').classList.contains('vu'), foyer: document.activeElement.className }));
    await p.screenshot({ path: `${OUT}/${e.nom}-vue-tel.png` });
    await p.click('#choix button[data-v=' + (e.tel ? 'avant' : 'apres') + ']');
    await p.waitForTimeout(250);
    b.vueTelBascule = await p.evaluate(() => document.getElementById('leg').textContent);
    await p.screenshot({ path: `${OUT}/${e.nom}-vue-tel-bascule.png` });
    await p.evaluate(() => { const v = document.getElementById('vue'); v.scrollTop = v.scrollHeight; });
    await p.waitForTimeout(200);
    await p.screenshot({ path: `${OUT}/${e.nom}-vue-tel-bas.png` });
    await p.click('.vue .x');
    await p.waitForTimeout(250);
    b.vueFermee = await p.evaluate(() => [!document.getElementById('vue').classList.contains('ouvert'), document.body.style.overflow, document.activeElement.className]);

    // la vue en grand : capture ordinateur
    await p.evaluate(() => document.querySelector('.partie.pc').scrollIntoView({ block: 'start' }));
    await p.waitForTimeout(400);
    if (e.tel) await p.screenshot({ path: `${OUT}/${e.nom}-pc-partie.png` });
    await p.locator(e.tel ? '.partie.pc .v.' + (await p.evaluate(() => document.documentElement.dataset.v)) + ' .zoom' : '.partie.pc .v.apres .zoom').first().click();
    await p.waitForTimeout(500);
    await p.evaluate(async () => { await Promise.all([...document.querySelectorAll('.vue img')].map(i => i.decode().catch(() => 0))); });
    b.vuePc = await p.evaluate(() => ({ leg: document.getElementById('leg').textContent, img: Math.round(document.getElementById('vue-apres').getBoundingClientRect().width),
      defile: document.getElementById('vue').scrollWidth - document.getElementById('vue').clientWidth, page: document.documentElement.scrollWidth - innerWidth }));
    await p.screenshot({ path: `${OUT}/${e.nom}-vue-pc.png` });
    await p.keyboard.press('Escape');
    await p.waitForTimeout(250);
    b.echap = await p.evaluate(() => !document.getElementById('vue').classList.contains('ouvert'));

    // tout en bas : le choix doit être rangé
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await p.waitForTimeout(500);
    b.choixEnBas = await p.evaluate(() => document.getElementById('choix').classList.contains('vu'));
    b.err = err;
    await ctx.close();
  }
  await nav.close();
  fs.writeFileSync(`${OUT}/bilan.json`, JSON.stringify(bilan, null, 1));
  console.log(JSON.stringify(bilan, null, 1));
})();
