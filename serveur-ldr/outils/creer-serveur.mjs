#!/usr/bin/env node
// Crée (et met en ligne si on le demande) le serveur d'un client à partir de son fichier de réglages.
//   node outils/creer-serveur.mjs demos              → le serveur partagé de toutes les démos (« ldr-demos »)
//   node outils/creer-serveur.mjs <client>           → le serveur à lui d'un vrai client (« ldr-<client> »), depuis clients/<client>.json
//   ajouter --deployer pour le mettre en ligne (depuis le PC de Lilian, avec son OK), --local pour l'essayer sur la machine
// Le code de l'espace patron n'est JAMAIS écrit ici : il se pose une fois chez Cloudflare (la commande est affichée).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ICI = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const cible = args.find(a => !a.startsWith("--"));
const avec = f => args.includes("--" + f);
if (!cible) { console.log("Dites quel serveur : « demos » ou le nom d'un client (fichier clients/<nom>.json)."); process.exit(1); }

const lire = f => { const c = JSON.parse(readFileSync(join(ICI, "clients", f), "utf8")); verifier(c, f); return c; };
function verifier(c, f) {
  const faute = m => { console.error(`✗ ${f} : ${m}`); process.exit(1); };
  if (!/^[a-z0-9-]{2,40}$/.test(c.id || "")) faute("« id » doit être en minuscules, sans espace ni accent (ex. quai-sorbier)");
  if (!c.nom) faute("« nom » manque");
  const ok = ["reservations", "commandes", "demandes", "carte", "agenda"];
  if (!Array.isArray(c.modules) || !c.modules.length || c.modules.some(m => !ok.includes(m))) faute("« modules » : reservations, commandes, demandes, carte, agenda");
  if (c.modules.includes("agenda") && !(c.agenda?.qui && c.agenda?.prestations && c.agenda?.horaires)) faute("« agenda » : qui, prestations et horaires");
  if (c.modules.includes("commandes")) {
    const cat = c.commandes?.catalogue;
    if (!Array.isArray(cat) || !cat.length) faute("« commandes.catalogue » vide");
    const vus = new Set();
    for (const a of cat) { if (!a.id || !a.nom) faute("chaque article a un id et un nom"); if (vus.has(a.id)) faute("id d'article en double : " + a.id); vus.add(a.id); }
  }
  if (!Array.isArray(c.origines) || !c.origines.length) faute("« origines » : l'adresse du site qui a le droit d'écrire au serveur");
}

let nomServeur, clients;
if (cible === "demos") {
  nomServeur = "ldr-demos";
  clients = readdirSync(join(ICI, "clients")).filter(f => f.endsWith(".json") && (avec("essais") || !f.startsWith("_"))).map(lire).filter(c => c.demo);
} else {
  const f = cible + ".json";
  if (!existsSync(join(ICI, "clients", f))) { console.error(`✗ Pas de fichier clients/${f}`); process.exit(1); }
  const c = lire(f);
  if (c.demo) { console.error(`✗ ${c.id} est une démo : elle passe par « demos », pas par un serveur à elle.`); process.exit(1); }
  nomServeur = "ldr-" + c.id;
  clients = [c];
}
if (!clients.length) { console.error("✗ Aucun client à servir."); process.exit(1); }

const dossier = join(ICI, "build", nomServeur);
mkdirSync(dossier, { recursive: true });
const reglages = Object.fromEntries(clients.map(c => [c.id, c]));
writeFileSync(join(dossier, "reglages.js"), "// Fabriqué par outils/creer-serveur.mjs à partir de clients/*.json : ne pas modifier à la main.\nexport default " + JSON.stringify(reglages, null, 1) + ";\n");
const origines = [...new Set(clients.flatMap(c => c.origines))].join(",");
writeFileSync(join(dossier, "wrangler.toml"), `# Fabriqué par outils/creer-serveur.mjs : ne pas modifier à la main.
name = "${nomServeur}"
main = "../../src/index.js"
compatibility_date = "2024-11-01"

[alias]
"reglages-ldr" = "./reglages.js"

[[durable_objects.bindings]]
name = "BOUTIQUE"
class_name = "Boutique"

[[migrations]]
tag = "v1"
new_sqlite_classes = ["Boutique"]

[vars]
SITE_ORIGINES = "${origines}"
`);
console.log(`✓ Serveur « ${nomServeur} » prêt pour : ${clients.map(c => c.nom).join(", ")}`);
console.log(`  Dossier : build/${nomServeur}`);

const wr = (...a) => spawnSync("npx", ["wrangler", ...a, "-c", join(dossier, "wrangler.toml")], { stdio: "inherit", cwd: ICI, shell: process.platform === "win32" });
if (avec("local")) {
  if (!existsSync(join(dossier, ".dev.vars"))) writeFileSync(join(dossier, ".dev.vars"), "CODE_PATRON=1590\n");
  wr("dev", "--port", "8787", "--var", "SITE_ORIGINES:*");
} else if (avec("deployer")) {
  const r = wr("deploy");
  if (r.status !== 0) process.exit(r.status || 1);
  console.log(`\nSi c'est la première mise en ligne, posez le code de l'espace patron (une seule fois) :\n  npx wrangler secret put CODE_PATRON -c build/${nomServeur}/wrangler.toml`);
} else {
  console.log(`  Essayer sur la machine : node outils/creer-serveur.mjs ${cible} --local`);
  console.log(`  Mettre en ligne (PC de Lilian, avec son OK) : node outils/creer-serveur.mjs ${cible} --deployer`);
}
