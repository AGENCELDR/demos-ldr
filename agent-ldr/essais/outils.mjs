// Prépare un essai sur cette machine : clés jetables, fausse IA (gratuite) ou relais vers la vraie IA (payant).
import { spawn } from "node:child_process"; import fs from "node:fs"; import http from "node:http"; import crypto from "node:crypto";
const dossier = new URL("..", import.meta.url).pathname;
export const dormir = ms => new Promise(r => setTimeout(r, ms));
export async function lancer({ port, portIA, vars = {}, etat }) {
  const k = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" }), jwk = k.privateKey.export({ format: "jwk" });
  const pub = Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, "base64url"), Buffer.from(jwk.y, "base64url")]).toString("base64url");
  fs.rmSync(etat, { recursive: true, force: true }); fs.mkdirSync(etat, { recursive: true });
  const v = { ESSAI: "1", SEL: crypto.randomBytes(16).toString("hex"), CODE_AGENCE: "essai-seulement", NOTIF_PUBLIQUE: pub, NOTIF_PRIVEE: JSON.stringify({ kty: "EC", crv: "P-256", x: jwk.x, y: jwk.y, d: jwk.d }), IA_ADRESSE: `http://127.0.0.1:${portIA}`, ...vars };
  const f = `${etat}/vars`; fs.writeFileSync(f, Object.entries(v).map(([a, b]) => `${a}='${b}'`).join("\n"));
  const w = spawn("/home/user/essai/node_modules/.bin/wrangler", ["dev", "--port", port, "--ip", "127.0.0.1", "--inspector-port", String(+port + 1000), "--persist-to", etat, "--env-file", f, "--show-interactive-dev-session=false"], { cwd: dossier, env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" }, detached: true });
  let journal = ""; for (const s of [w.stdout, w.stderr]) s.on("data", d => { journal += d; fs.appendFileSync(`${etat}/journal`, d); });
  const base = `http://localhost:${port}`;
  for (let i = 0; i < 40; i++) { await dormir(500); try { await fetch(base + "/"); break; } catch { if (i === 39 || /already in use/.test(journal)) throw new Error("serveur muet\n" + journal); } }
  const appel = async (chemin, corps, { ip = "10.0.0.1", entetes = {}, brut } = {}) => {
    const r = await fetch(`${base}/api/${chemin}`, { method: "POST", headers: { origin: base, "content-type": "application/json", "x-essai-ip": ip, ...entetes }, body: brut ?? JSON.stringify(corps) });
    let j = {}; try { j = await r.json(); } catch { } return { code: r.status, cookie: r.headers.get("set-cookie"), ...j };
  };
  return { base, appel, journal: () => journal, fin: () => { try { process.kill(-w.pid); } catch { } } };
}
export function fausseIA(port, repondre) {
  const vus = []; const s = http.createServer((q, r) => { let b = ""; q.on("data", d => b += d); q.on("end", async () => { const c = JSON.parse(b); vus.push(c); const x = await repondre(c, vus.length);
    if (typeof x === "number") { r.writeHead(x); return r.end("{}"); }
    r.setHeader("content-type", "application/json"); r.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: typeof x === "string" ? x : JSON.stringify(x) }] } }], usageMetadata: { promptTokenCount: 4500, candidatesTokenCount: 200 } })); }); }).listen(port, "127.0.0.1");
  return { vus, fin: () => s.close() };
}
export const rep = (reponse, plus = {}) => ({ reponse, choix: [], chemin: [], metier: "", ville: "", resume: "", ne_sait_pas: false, question_sans_reponse: "", passer_la_main: false, hors_sujet: false, ...plus });
