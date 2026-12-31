// Relais vers la vraie IA Google. Compte chaque centime et refuse d'aller plus loin que l'accord de Lilian (1 $).
import http from "node:http"; import fs from "node:fs"; import { TARIFS, cout } from "../src/ia.js";
const D = "/mnt/project-files/agent-ia-clients/depenses/", MAX = 0.95, PART = +(process.env.PART || 0.15);
fs.mkdirSync(D, { recursive: true }); const F = `${D}${Date.now()}-${process.pid}.json`;
export const deja = () => fs.readdirSync(D).reduce((n, f) => n + JSON.parse(fs.readFileSync(D + f)).total, 0);
if (deja() + PART > MAX) throw new Error("accord de 1 $ presque atteint : " + deja());
export const compte = { total: 0, appels: 0 }; let pris = 0;
export function relais(port) { const s = http.createServer((q, r) => { let b = ""; q.on("data", d => b += d); q.on("end", async () => {
    const m = q.url.slice(1).split(":")[0]; if (!TARIFS[m] || compte.total + pris + 0.025 > PART) { r.writeHead(402); return r.end("{}"); }
    pris += 0.025; try { const x = await fetch("https://aiplatform.googleapis.com/v1/publishers/google/models" + q.url, { method: "POST", headers: { "content-type": "application/json" }, body: b }); const t = await x.text();
      if (x.ok) { fs.appendFileSync("/tmp/brut.jsonl", JSON.stringify({ dit: JSON.parse(b).contents.at(-1).parts[0].text, sortie: JSON.parse(t).candidates?.[0]?.content?.parts?.map(p => p.text).join("") }) + "\n"); const j = JSON.parse(t), u = j.usageMetadata; compte.total += cout(m, u); (compte.detail ??= []).push([m, u.promptTokenCount, u.cachedContentTokenCount || 0, u.candidatesTokenCount || 0, u.thoughtsTokenCount || 0]); } else console.log("IA", x.status, t.slice(0, 200));
      compte.appels++; fs.writeFileSync(F, JSON.stringify(compte)); r.writeHead(x.status, { "content-type": "application/json" }); r.end(t);
    } catch (e) { console.log("relais", e.message); r.writeHead(502); r.end("{}"); } finally { pris -= 0.025; } }); }).listen(port, "127.0.0.1"); return { fin: () => s.close() }; }
