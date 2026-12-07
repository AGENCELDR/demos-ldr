// Essai « 10 téléphones en même temps » contre le serveur lancé en local (node outils/creer-serveur.mjs demos --essais --local)
const B = process.env.SERVEUR || "http://127.0.0.1:8787";
const CODE = process.env.CODE || "1590";
let ok = 0, ko = 0;
const vrai = (c, m) => { if (c) { ok++; console.log("  ✓ " + m); } else { ko++; console.log("  ✗ " + m); } };
const api = async (etab, ch, corps, code) => {
  const r = await fetch(`${B}/api/${etab}${ch}`, corps ? { method: "POST", headers: { "content-type": "application/json", ...(code ? { authorization: "Bearer " + code } : {}) }, body: JSON.stringify(corps) }
    : { headers: code ? { authorization: "Bearer " + code } : {} });
  return { s: r.status, j: await r.json() };
};
const E = "essai-boutique";
await api(E, "/patron/remise-a-zero", {}, CODE);
await api("quai-sorbier", "/patron/remise-a-zero", {}, CODE);

console.log("1. Dix téléphones veulent la table 4 le même soir");
const essais = await Promise.all(Array.from({ length: 10 }, () => api(E, "/bloquer", { jour: "2026-12-12", service: "soir", table: 4 })));
vrai(essais.filter(e => e.s === 200).length === 1, "un seul l'obtient");
vrai(essais.filter(e => e.s === 409).length === 9, "les 9 autres voient « vient d'être prise »");
const gagnant = essais.find(e => e.s === 200).j;
let d = await api(E, "/dispo?jour=2026-12-12&service=soir");
vrai(d.j.bloquees.includes(4), "les autres téléphones la voient gardée pendant la saisie");
const resa = await api(E, "/reserver", { jeton: gagnant.jeton, heure: "20:00", personnes: 4, prenom: "Julie", tel: "06 12 34 56 78" });
vrai(resa.s === 200 && resa.j.statut === "en_attente", "réservation enregistrée, en attente du patron");
vrai(!!resa.j.sms?.texte, "le texte du SMS est rendu au site (aperçu)");
d = await api(E, "/dispo?jour=2026-12-12&service=soir");
vrai(d.j.prises.includes(4), "la table 4 est « prise » pour tout le monde");
vrai((await api(E, "/reserver", { jeton: gagnant.jeton, prenom: "Julie", tel: "0612345678" })).s === 410, "le même jeton ne resservira pas");

console.log("2. Le patron accepte, le client le voit");
vrai((await api(E, "/patron/liste", undefined, "0000")).s === 401, "mauvais code refusé");
await api(E, "/patron/decision", { numero: resa.j.numero, decision: "acceptee" }, CODE);
let s = await api(E, `/suivi?numero=${resa.j.numero}&cle=${resa.j.cle}`);
vrai(s.j.statut === "acceptee", "le téléphone du client affiche « acceptée »");
vrai((await api(E, `/suivi?numero=${resa.j.numero}&cle=faux`)).s === 404, "sans sa clé, personne ne voit la réservation");

console.log("3. Le stock : 3 tartes, 10 téléphones commandent en même temps");
const cmds = await Promise.all(Array.from({ length: 10 }, (_, i) => api(E, "/commander", { articles: [{ id: "tarte", qte: 1 }, { id: "pain", qte: 2 }], prenom: "Client" + i, tel: "0700000000" })));
vrai(cmds.filter(c => c.s === 200).length === 3, "exactement 3 commandes passent");
vrai(cmds.filter(c => c.s === 409 && c.j.erreur === "epuise").length === 7, "les 7 autres voient « épuisé »");
let cat = await api(E, "/catalogue");
vrai(cat.j.articles.find(a => a.id === "tarte").epuise === true, "la tarte est « épuisée » pour tout le monde");
vrai(cmds.find(c => c.s === 200).j.total === 6.9, "le total est juste (4,50 + 2 × 1,20)");

console.log("4. Statuts de commande et stock rendu");
const c0 = cmds.find(c => c.s === 200).j, c1 = cmds.filter(c => c.s === 200)[1].j;
await api(E, "/patron/statut", { numero: c0.numero, statut: "acceptee" }, CODE);
await api(E, "/patron/statut", { numero: c0.numero, statut: "prete" }, CODE);
s = await api(E, `/suivi?numero=${c0.numero}&cle=${c0.cle}`);
vrai(s.j.statut === "prete" && s.j.etapes.length === 4, "le client voit « prête » et les étapes");
vrai((await api(E, "/annuler", { numero: c0.numero, cle: c0.cle })).s === 409, "une commande en préparation ne s'annule plus en ligne");
await api(E, "/annuler", { numero: c1.numero, cle: c1.cle });
cat = await api(E, "/catalogue");
vrai(cat.j.articles.find(a => a.id === "tarte").reste === 1 && !cat.j.articles.find(a => a.id === "tarte").epuise, "annulation : la tarte revient en vente pour tous");
await api(E, "/patron/stock", { id: "pain", epuise: true }, CODE);
cat = await api(E, "/catalogue");
vrai(cat.j.articles.find(a => a.id === "pain").epuise === true, "le patron met le pain en rupture d'un geste");

console.log("5. Quai Sorbier (routes inchangées) et séparation des clients");
const q = await api("quai-sorbier", "/bloquer", { jour: "2026-12-12", service: "soir", table: 4 });
vrai(q.s === 200, "table 4 libre au Quai Sorbier : chaque client a sa propre boîte");
vrai((await api("quai-sorbier", "/catalogue")).s === 404, "pas de module commandes au Quai Sorbier");
vrai((await api("inconnu", "/dispo?jour=2026-12-12&service=soir")).s === 404, "établissement inconnu refusé");
console.log("6. Demandes (devis, reprise) et détail libre");
const dm = await api(E, "/demande", { genre: "reprise", prenom: "Marc", tel: "0611223344", detail: { voiture: "Clio 4", km: 82000 } });
vrai(dm.s === 200 && dm.j.statut === "recue", "demande de reprise reçue");
vrai((await api(E, "/demande", { genre: "inconnu", prenom: "Marc", tel: "0611223344" })).s === 400, "type de demande inconnu refusé");
const pd = await api(E, "/patron/demande-statut", { numero: dm.j.numero, statut: "rappele" }, CODE);
vrai(pd.j.sms.texte.includes("nous vous avons rappelé"), "SMS du patron avec le mot réglé");
s = await api(E, `/suivi?numero=${dm.j.numero}&cle=${dm.j.cle}`);
vrai(s.j.statut === "rappele" && s.j.etapes.includes("devis_envoye"), "le client voit l'étape de sa demande");
const b2 = await api(E, "/bloquer", { jour: "2026-12-13", service: "midi", table: 1 });
const r2 = await api(E, "/reserver", { jeton: b2.j.jeton, prenom: "Léa", tel: "0612121212", detail: { permis: "oui" } });
vrai(r2.j.sms.texte.includes("Renault Clio, dim. 13 déc. midi"), "SMS en français avec le nom : " + r2.j.sms.texte);
const li = await api(E, "/patron/liste", undefined, CODE);
vrai(li.j.reservations.some(r => r.detail.permis === "oui"), "le détail libre arrive chez le patron");
vrai((await api(E, "/infos")).j.noms["1"] === "Renault Clio", "les noms des « tables » sont donnés au site");
console.log(`\n${ok} bons, ${ko} faux`);
process.exit(ko ? 1 : 0);
