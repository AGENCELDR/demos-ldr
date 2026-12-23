// node charge.js URL dossier [largeur] [debitKo] [cpu]  -> film du chargement sur un téléphone lent : premier affichage, arrivée de la charte, sauts
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [url, dir, wArg, debitArg, cpuArg] = process.argv.slice(2);
  const w = Number(wArg || 390), debit = Number(debitArg || 200), cpu = Number(cpuArg || 4);
  fs.mkdirSync(dir, { recursive: true });
  const tel = w < 900;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: w, height: tel ? 844 : 900 }, deviceScaleFactor: 1, isMobile: tel, hasTouch: tel });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: debit * 1024, uploadThroughput: 90 * 1024 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  await p.addInitScript(() => {
    window.__m = { sauts: [], peint: {}, lcp: null, jalons: {} };
    const t = () => Math.round(performance.now());
    const d = n => { if (!n || !n.tagName) return '?'; return n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (typeof n.className === 'string' && n.className.trim() ? '.' + n.className.trim().split(/\s+/).slice(0, 2).join('.') : ''); };
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.sauts.push({ t: Math.round(e.startTime), v: +e.value.toFixed(4), qui: (e.sources || []).slice(0, 4).map(s => d(s.node) + ' ' + Math.round(s.previousRect.x) + ',' + Math.round(s.previousRect.y) + ' ' + Math.round(s.previousRect.width) + 'x' + Math.round(s.previousRect.height) + ' -> ' + Math.round(s.currentRect.x) + ',' + Math.round(s.currentRect.y) + ' ' + Math.round(s.currentRect.width) + 'x' + Math.round(s.currentRect.height)) }); }).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.peint[e.name] = Math.round(e.startTime); }).observe({ type: 'paint', buffered: true }); } catch (e) {}
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.lcp = { t: Math.round(e.startTime), quoi: d(e.element), src: (e.url || '').split('/').pop().slice(0, 40) }; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {}
    const guette = () => {
      const j = window.__m.jalons;
      if (!j.menu && document.querySelector('#ldr-nav')) j.menu = t();
      if (!j.bloc && document.querySelector('.ldr-bloc')) j.bloc = t();
      if (!j.titre && document.querySelector('.ldr-bloc h1')) j.titre = t();
      if (!j.charte && document.querySelector('#ldr-charte-nuit-2212')) j.charte = t();
      if (!j.fin && document.readyState !== 'loading') j.fin = t();
    };
    new MutationObserver(guette).observe(document, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', guette);
  });
  // la file des fichiers : qui part quand, avec quelle priorité, et quand il est arrivé
  const file = new Map(); let tDoc = null;
  cdp.on('Network.requestWillBeSent', e => { if (tDoc === null) tDoc = e.timestamp; file.set(e.requestId, { url: e.request.url, type: e.type, prio: e.request.initialPriority, depart: Math.round((e.timestamp - tDoc) * 1000) }); });
  cdp.on('Network.resourceChangedPriority', e => { const f = file.get(e.requestId); if (f) f.prio += '>' + e.newPriority; });
  cdp.on('Network.loadingFinished', e => { const f = file.get(e.requestId); if (f) { f.fin = Math.round((e.timestamp - tDoc) * 1000); f.ko = +(e.encodedDataLength / 1024).toFixed(1); } });
  cdp.on('Network.loadingFailed', e => { const f = file.get(e.requestId); if (f) { f.fin = Math.round((e.timestamp - tDoc) * 1000); f.rate = e.errorText || 'raté'; } });
  const images = [];
  cdp.on('Page.screencastFrame', async f => { images.push({ ts: f.metadata.timestamp, data: f.data }); try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) {} });
  await cdp.send('Page.enable');
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: w, maxHeight: tel ? 844 : 900, everyNthFrame: 1 });
  const t0 = Date.now() / 1000;
  await p.goto(url, { waitUntil: 'load', timeout: 120000 }).catch(e => console.log('goto', e.message.slice(0, 100)));
  await p.waitForTimeout(4000);
  await cdp.send('Page.stopScreencast');
  const m = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { ...window.__m, nav: n ? { reponse: Math.round(n.responseStart), finDoc: Math.round(n.responseEnd), dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), octets: n.transferSize, taille: n.decodedBodySize } : null, polices: document.fonts.status }; });
  const cls = m.sauts.reduce((a, s) => a + s.v, 0);
  console.log(`${w}px, ${debit} Ko/s, processeur /${cpu} : document reçu de ${m.nav.reponse} à ${m.nav.finDoc} ms (${Math.round(m.nav.octets / 1024)} Ko transférés, ${Math.round(m.nav.taille / 1024)} Ko)`);
  console.log(`  premier affichage ${m.peint['first-contentful-paint']} ms | menu dans la page ${m.jalons.menu} | bloc ${m.jalons.bloc} | titre ${m.jalons.titre} | charte ${m.jalons.charte} | page lue ${m.jalons.fin} | chargée ${m.nav.load} | plus gros élément ${m.lcp ? m.lcp.t + ' ms ' + m.lcp.quoi + ' ' + m.lcp.src : '?'}`);
  console.log(`  sauts : ${m.sauts.length}, total ${cls.toFixed(3)}`);
  for (const s of m.sauts.sort((a, b) => b.v - a.v).slice(0, 7)) console.log(`    ${s.t} ms  ${s.v}  ${s.qui.join(' | ').slice(0, 300)}`);
  const fichiers = [...file.values()].filter(f => !f.url.startsWith('data:')).sort((x, y) => (x.fin ?? 1e9) - (y.fin ?? 1e9));
  console.log(`  fichiers : ${fichiers.length}, ${Math.round(fichiers.reduce((a, f) => a + (f.ko || 0), 0))} Ko. Ordre d'arrivée :`);
  for (const f of fichiers.slice(0, 34)) console.log(`    ${String(f.depart).padStart(5)} -> ${String(f.fin ?? '?').padStart(5)} ms  ${String(f.ko ?? (f.rate || '?')).padStart(7)} Ko  ${(f.type || '').padEnd(10)} ${String(f.prio).padEnd(16)} ${f.url.split('?')[0].split('/').slice(-1)[0].slice(0, 44) || f.url.slice(0, 44)}`);
  images.forEach((im, i) => { im.ms = Math.round((im.ts - t0) * 1000); });
  fs.writeFileSync(dir + '/mesure.json', JSON.stringify({ m, fichiers, images: images.map(i => i.ms) }, null, 1));
  images.forEach((im, i) => fs.writeFileSync(`${dir}/im-${String(i).padStart(3, '0')}-${String(Math.max(0, im.ms)).padStart(5, '0')}.jpg`, Buffer.from(im.data, 'base64')));
  console.log(`  ${images.length} images du film dans ${dir} : ` + images.map(i => i.ms).slice(0, 40).join(' '));
  await browser.close();
})().catch(e => { console.error('PANNE', e.message); process.exit(3); });
