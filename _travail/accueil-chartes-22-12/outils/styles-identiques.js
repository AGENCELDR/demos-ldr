// node styles-identiques.js URL_A URL_B [largeurs...]
// Compare le style calculé de CHAQUE élément du menu et de l'accueil (et de leurs ::before / ::after) entre deux pages,
// puis, sur ordinateur, ce que change le survol, le clavier et l'appui sur chaque lien et bouton.
// Sert quand on déplace des feuilles de style sans vouloir changer un seul pixel.
// Témoin à faire d'abord : une page contre elle-même doit sortir « aucune différence ».
const { chromium } = require('playwright');

// Deux valeurs sont tenues pour égales si elles sont les mêmes, ou si seules des longueurs en px (et les décalages d'une
// matrice) diffèrent de moins d'un huitième de pixel : d'un chargement à l'autre, le navigateur mesure la largeur d'un
// même mot à 1/32 px près. Une couleur, une opacité, une échelle, un mot-clé doivent être strictement identiques.
const PROCHE = `(u, v) => {
  if (u === v) return true;
  const re = /-?\\d*\\.?\\d+(?:e[-+]?\\d+)?(px)?/g;
  const squelette = s => s.replace(re, m => m.endsWith('px') ? '#px' : '#');
  if (squelette(u) !== squelette(v)) return false;
  const a = u.match(re) || [], b = v.match(re) || [];
  if (a.length !== b.length) return false;
  const matrice = /^matrix(3d)?\\(/.test(u), decalages = /^matrix3d\\(/.test(u) ? [12, 13, 14] : [4, 5];
  return a.every((x, i) => {
    const d = Math.abs(parseFloat(x) - parseFloat(b[i]));
    if (d === 0) return true;
    if (x.endsWith('px')) return d <= 0.125;
    if (matrice && decalages.includes(i)) return d <= 0.125;
    return false;
  });
}`;
const proche = eval(PROCHE);

const OUTILS = `
  window.__proche = ${PROCHE};
  // l'état posé : toute transition encore en route est menée à son terme (plusieurs tours, l'une peut en lancer une autre), toute animation figée à son début
  window.__pose = () => { for (let n = 0; n < 8; n++) { void document.body.offsetWidth; void getComputedStyle(document.body).opacity; const enRoute = document.getAnimations().filter(a => a.playState === 'running' || a.pending); if (!enRoute.length) break; for (const a of enRoute) { try { if (typeof CSSTransition !== 'undefined' && a instanceof CSSTransition) a.finish(); else { a.pause(); a.currentTime = 0; } } catch (e) {} } } };
  window.__carte = el => { window.__pose(); const out = {}; [el, ...el.querySelectorAll('*')].forEach((e, i) => { for (const ps of [null, '::before', '::after']) { const cs = getComputedStyle(e, ps); if (ps && (!cs.content || cs.content === 'none')) continue; const nom = i + ' ' + e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/).join('.') : '') + (ps || ''); for (let k = 0; k < cs.length; k++) out[nom + ' { ' + cs[k] + ' }'] = cs.getPropertyValue(cs[k]); } }); return out; };
`;

const RELEVE = () => {
  document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 0);
  // transitions menées à leur terme, animations figées à leur début : la comparaison ne dépend pas de l'instant où on regarde
  for (const a of document.getAnimations()) { try { if (typeof CSSTransition !== 'undefined' && a instanceof CSSTransition) a.finish(); else { a.pause(); a.currentTime = 0; } } catch (e) {} }
  const lis = (el, pseudo) => { const cs = getComputedStyle(el, pseudo); const o = {}; for (let i = 0; i < cs.length; i++) o[cs[i]] = cs.getPropertyValue(cs[i]); return o; };
  const nom = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '');
  const els = [document.documentElement, document.body, document.querySelector('#section-cf230edb'), document.querySelector('#row-52498b73')].filter(Boolean);
  for (const r of [document.querySelector('#rawhtml-51017432'), document.querySelector('#rawhtml-90dd7356')]) if (r) { els.push(r); for (const el of r.querySelectorAll('*')) els.push(el); }
  const out = [];
  for (const el of els) {
    if (/^(STYLE|SCRIPT|LINK)$/.test(el.tagName)) continue;
    const b = lis(el, '::before'), a = lis(el, '::after');
    out.push({ nom: nom(el), s: lis(el), b: b.content && b.content !== 'none' ? b : null, a: a.content && a.content !== 'none' ? a : null });
  }
  return { out, h: document.documentElement.scrollHeight, polices: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight).sort().join(', ') };
};

(async () => {
  const [A, B, ...ws] = process.argv.slice(2);
  const widths = ws.length ? ws.map(Number) : [390, 360, 1440, 1024, 1920];
  const browser = await chromium.launch();
  const ouvre = async (url, w) => {
    const tel = w < 900;
    const ctx = await browser.newContext({ viewport: { width: w, height: tel ? 844 : 900 }, deviceScaleFactor: 1, isMobile: tel, hasTouch: tel });
    const p = await ctx.newPage();
    // l'horloge de la page est tenue par le test : les minuteries du menu (reflet du logo, clin d'œil) tombent au même instant des deux côtés
    await p.clock.install({ time: new Date('2026-12-23T12:00:00Z') });
    await p.goto(url + (url.includes('?') ? '&' : '?') + 's=' + w, { waitUntil: 'load', timeout: 90000 });
    await p.evaluate(() => document.fonts && document.fonts.ready);
    await p.waitForTimeout(1500);
    await p.clock.runFor(4000);
    await p.waitForTimeout(500);
    return { ctx, p };
  };
  const etats = async p => {
    // Ce que change chaque état (survol, clavier, appui) sur chaque lien et bouton visible, par rapport au repos.
    // On lit l'état posé, pas un entre-deux : transitions et animations coupées des deux côtés (une transition en entraîne
    // d'autres par la couleur héritée, et elles avancent pendant qu'on lit), celles que le site impose quand même menées à
    // leur terme avant chaque lecture, et toutes les graisses de police chargées d'avance (un survol peut en demander une
    // nouvelle). Les réglages de transition eux-mêmes sont comparés au repos, dans le relevé.
    await p.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load().catch(() => {}))); });
    await p.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
    await p.evaluate(OUTILS);
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '#rawhtml-51017432 a, #rawhtml-51017432 button, #rawhtml-51017432 summary, #rawhtml-90dd7356 a, #rawhtml-90dd7356 button' });
    const res = [];
    for (const nodeId of nodeIds) {
      const { object } = await cdp.send('DOM.resolveNode', { nodeId });
      const vu = await cdp.send('Runtime.callFunctionOn', { objectId: object.objectId, functionDeclaration: 'function(){const q=this.getBoundingClientRect();if(getComputedStyle(this).display==="none"||q.width===0||q.height===0||this.closest("#realisations"))return "";window.__cible=this;window.__repos=window.__carte(this);return this.tagName.toLowerCase()+"."+String(this.className).trim().split(/\\s+/).join(".")+" «"+(this.textContent||"").replace(/\\s+/g," ").trim().slice(0,24)+"»"}', returnByValue: true });
      if (!vu.result.value) continue;
      const ligne = { nom: vu.result.value };
      for (const [cle, forces] of [['survol', ['hover']], ['clavier', ['focus', 'focus-visible']], ['appui', ['hover', 'active']]]) {
        await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: forces });
        ligne[cle] = await p.evaluate(() => { const c = window.__carte(window.__cible), r = window.__repos, d = {}; for (const k of new Set([...Object.keys(c), ...Object.keys(r)])) if (!(k in c) || !(k in r) || !window.__proche(c[k], r[k])) d[k] = (k in c) ? c[k] : '(absent)'; return d; });
      }
      await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
      res.push(ligne);
    }
    return res;
  };
  let total = 0;
  for (const w of widths) {
    // chaque page est ouverte, relevée puis fermée à son tour : il s'écoule le même temps pour les deux
    const passe = async url => { const o = await ouvre(url, w); const r = await o.p.evaluate(RELEVE); const e = w >= 900 ? await etats(o.p) : null; await o.ctx.close(); return { r, e }; };
    const pa = await passe(A), pb = await passe(B);
    const ra = pa.r, rb = pb.r;
    const diff = [];
    if (ra.out.length !== rb.out.length) diff.push(`nombre d'éléments : ${ra.out.length} ≠ ${rb.out.length}`);
    let valeurs = 0, aPeuPres = 0;
    for (let i = 0; i < Math.min(ra.out.length, rb.out.length); i++) {
      const x = ra.out[i], y = rb.out[i];
      if (x.nom !== y.nom) { diff.push(`élément ${i} : ${x.nom} ≠ ${y.nom}`); continue; }
      for (const [cle, quoi] of [['s', ''], ['b', '::before'], ['a', '::after']]) {
        const u = x[cle], v = y[cle];
        if (!u && !v) continue;
        if (!u || !v) { diff.push(`${x.nom}${quoi} : présent d'un seul côté`); continue; }
        for (const k of Object.keys(u)) { valeurs++; if (u[k] !== v[k]) { if (proche(u[k], String(v[k]))) aPeuPres++; else diff.push(`${x.nom}${quoi} { ${k}: ${String(u[k]).slice(0, 70)} ≠ ${String(v[k]).slice(0, 70)} }`); } }
      }
    }
    let ligneEtats = '';
    if (w >= 900) {
      const ea = pa.e, eb = pb.e; let changes = 0;
      if (ea.length !== eb.length) diff.push(`liens et boutons : ${ea.length} ≠ ${eb.length}`);
      for (let i = 0; i < Math.min(ea.length, eb.length); i++) for (const cle of ['survol', 'clavier', 'appui']) {
        const u = ea[i][cle], v = eb[i][cle];
        for (const k of new Set([...Object.keys(u), ...Object.keys(v)])) { changes++; if (!(k in u) || !(k in v) || !proche(u[k], v[k])) diff.push(`${ea[i].nom} ${cle} : ${k} = ${String(u[k]).slice(0, 50)} ≠ ${String(v[k]).slice(0, 50)}`); }
      }
      ligneEtats = ` | ${ea.length} liens et boutons au survol, au clavier, à l'appui : ${changes} changements comparés`;
    }
    total += diff.length;
    console.log(`${w}px : ${ra.out.length} éléments, ${valeurs} valeurs comparées (${aPeuPres} à moins de 1/8 px près)${ligneEtats} | hauteur ${ra.h} / ${rb.h} | ${diff.length ? diff.length + ' DIFFÉRENCE(S)' : 'IDENTIQUES'}`);
    for (const d of diff.slice(0, 25)) console.log('    ' + d);
    if (ra.polices !== rb.polices) console.log('    polices chargées : ' + ra.polices + '  ≠  ' + rb.polices);
  }
  await browser.close();
  console.log(total ? `TOTAL : ${total} différence(s)` : 'TOTAL : aucune différence');
  process.exit(total ? 1 : 0);
})().catch(e => { console.error('PANNE', e.message); process.exit(3); });
