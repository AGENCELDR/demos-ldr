// Vraies conversations avec des personnes inventées. PAYANT (compté). NODE_USE_ENV_PROXY=1 node essais/parler.mjs scenarios.json sortie.json [modele]
import fs from "node:fs"; import { lancer } from "./outils.mjs"; import { relais, compte, deja } from "./relais.mjs";
const [, , E, SORTIE, modele = "gemini-3.5-flash", P = "9111"] = process.argv; const sc = JSON.parse(fs.readFileSync(E)); const R = relais(+P);
const S = await lancer({ port: +P + 1, portIA: +P, etat: "/tmp/agent-vrai-" + P, vars: { IA_MODELE: modele, PLAFOND_JOUR: "5", PLAFOND_MOIS: "5" } }); const out = [];
try { let k = 0; await Promise.all(sc.map(async c => { let L = ""; const log = x => L += x + "\n"; const ip = `10.3.0.${++k}`, d = await S.appel("debut", {}, { ip }), fil = [{ ia: d.messages[0].texte }]; let r;
    log("\n=== " + c.nom);
    for (const texte of c.dit) { const t = Date.now(); r = await S.appel("message", { jeton: d.jeton, texte }, { ip }); const ia = r.messages?.at(-1).texte; fil.push({ vous: texte }, { ia, choix: r.choix, main: r.main, fermee: r.fermee, ms: Date.now() - t }); log("> " + texte + "\n  " + ia + `  [${[r.main && "MAIN", r.fermee && "FERMÉE", (r.choix || []).join(" | "), Date.now() - t + " ms"].filter(Boolean).join(" ; ")}]`); }
    if (c.contact) { r = await S.appel("coordonnees", { jeton: d.jeton, ...c.contact }, { ip }); fil.push({ ia: r.messages?.[0].texte }); }
    out.push({ nom: c.nom, fil, chemin: r.chemin }); log("  chemin " + JSON.stringify(r.chemin)); console.log(L); }));
  const e = await S.appel("agence/entrer", { code: "essai-seulement" }); const a = await S.appel("agence/lire", {}, { entetes: { cookie: e.cookie.split(";")[0] } }); fs.writeFileSync(SORTIE, JSON.stringify({ modele, out, agence: a }, null, 1));
  console.log("\nquestions", a.questions.map(q => q.texte), "jetées", a.jetees, "resumés", a.demandes.map(x => x.resume)); console.log(S.journal().split("\n").filter(l => /jetée|panne/.test(l)).join("\n"));
} finally { console.log(modele, "ce lancement", compte.total.toFixed(4), "$ en", compte.appels, "appels ; en tout", deja().toFixed(3), "$"); S.fin(); R.fin(); }
process.exit(0);
