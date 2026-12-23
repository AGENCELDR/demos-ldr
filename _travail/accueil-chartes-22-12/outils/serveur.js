// node serveur.js dossier port : sert un dossier comme le fait le site (pages compressées, envoyées par petits paquets)
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const [racine, port] = [process.argv[2], Number(process.argv[3] || 8719)];
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(racine, p);
  if (!f.startsWith(racine)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, data) => {
    if (e) { res.writeHead(404); return res.end('absent'); }
    const ext = path.extname(f).toLowerCase(); const h = { 'Content-Type': types[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' };
    if (/\.(html|css|js|svg|json)$/.test(ext) && /gzip/.test(req.headers['accept-encoding'] || '')) { h['Content-Encoding'] = 'gzip'; data = zlib.gzipSync(data, { level: 6 }); }
    h['Content-Length'] = data.length; res.writeHead(200, h);
    let i = 0; const pas = 4096; (function envoie() { if (i >= data.length) return res.end(); res.write(data.subarray(i, i + pas)); i += pas; setImmediate(envoie); })();
  });
}).listen(port, '127.0.0.1', () => console.log('serveur', racine, port));
