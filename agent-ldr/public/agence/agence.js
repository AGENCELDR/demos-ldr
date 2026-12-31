const $ = i => document.getElementById(i), page = $("page");
const E = (nom, classe, ...dedans) => { const e = document.createElement(nom); if (classe) e.className = classe; e.append(...dedans.filter(x => x != null)); return e; };
const B = (classe, texte, geste) => { const b = E("button", classe, texte); b.onclick = geste; return b; };
const NOMS = { entreprise: "Entreprise", nom: "Nom", adresse: "Adresse internet", hebergement: "Hébergement", mail: "Mail pro", logo: "Logo", photos: "Photos", site: "Site", google: "Fiche Google", reseaux: "Réseaux" }, ETATS = { ok: "déjà bon", a_revoir: "à retravailler", a_faire: "à faire" };
let D = null, vue = "demandes", ouvert = new Set();
const appel = async (quoi, corps = {}) => { const r = await fetch("/api/agence/" + quoi, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corps) }); if (r.status === 401 && quoi !== "entrer") { D = null; porte(); throw 0; } return r; };
const faire = async (quoi, corps) => { D = await (await appel(quoi, corps)).json(); dessiner(); };
const porte = () => { page.textContent = ""; $("nav").hidden = true; $("porte").hidden = false; $("code").focus(); };
const quand = t => { const m = Math.round((Date.now() - t) / 6e4), h = Math.round(m / 60); return m < 1 ? "À l'instant" : m < 60 ? `Il y a ${m} min` : h < 24 ? `Il y a ${h} h` : new Date(t).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); };
const euros = n => n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " $";

function demandes() {
  const attente = D.demandes.filter(d => !d.fait).length;
  page.append(E("h1", "tete", attente ? (attente > 1 ? `${attente} personnes vous attendent` : "Une personne vous attend") : "Personne n'attend"), E("p", "dessous", attente ? "Tout est résumé, vous pouvez appeler sans faire répéter." : "Votre téléphone sonnera à la prochaine demande."));
  for (const d of D.demandes) {
    const tel = d.moyen === "tel", num = tel ? d.valeur.replace(/(\d\d)(?=\d)/g, "$1 ") : d.valeur;
    const a = E("a", "plein", tel ? "Appeler" : "Écrire", d.prenom ? " " + d.prenom : ""); a.href = tel ? "tel:" + d.valeur : "mailto:" + encodeURIComponent(d.valeur).replace("%40", "@"); if (!d.vu) a.addEventListener("click", () => appel("vu", { id: d.id }).catch(() => { }));
    const etapes = E("p", "etapes"); for (const [k, v] of Object.entries(d.chemin)) if (NOMS[k]) etapes.append(E("span", "", E("b", "", NOMS[k]), " " + ETATS[v]));
    const s = E("section", "demande" + (d.vu ? "" : " neuf") + (d.fait ? " fait" : ""), E("p", "quand", [quand(d.quand), d.fait ? "répondu" : null, tel && d.moment ? "plutôt " + d.moment.toLowerCase() : null].filter(Boolean).join(" · ")), E("h2", "", [d.prenom, d.metier].filter(Boolean).join(", ") || "Un visiteur"), E("p", "", [d.ville, num].filter(Boolean).join(" · ")), E("p", "resume", d.resume || "Pas de résumé : la personne a laissé ses coordonnées tout de suite."), etapes);
    s.id = "d" + d.id; s.append(E("div", "gestes", a, B("creux", d.fait ? "Remettre" : "C'est fait", () => faire("fait", { id: d.id }))));
    s.append(E("div", "suite", B("", ouvert.has(d.id) ? "Fermer l'échange" : "Lire l'échange", () => { ouvert.has(d.id) ? ouvert.delete(d.id) : ouvert.add(d.id); d.vu ? dessiner() : faire("vu", { id: d.id }); }), B("", "Effacer", e => { if (e.target.dataset.sur) return faire("effacer", { id: d.id }); e.target.dataset.sur = 1; e.target.textContent = "Appuyez encore pour effacer"; })));
    if (ouvert.has(d.id)) s.append(E("div", "echange", ...d.messages.slice(1).map(m => E("p", m.qui === "vous" ? "v" : "", m.texte))));
    page.append(s);
  }
}
function lecons() {
  const n = D.questions.filter(q => !q.reponse).length;
  page.append(E("h1", "tete", n ? (n > 1 ? `Il ne sait pas répondre à ${n} questions` : "Il ne sait pas répondre à une question") : "Il a réponse à tout, pour l'instant"), E("p", "dessous", "Vous répondez une fois, il le sait pour tous les suivants. Ce que vous écrivez ici sera dit aux visiteurs."));
  for (const q of D.questions) { const t = E("textarea"); t.value = q.reponse || ""; t.placeholder = "Votre réponse, avec vos mots"; t.maxLength = 500; t.setAttribute("aria-label", "Réponse à : " + q.texte);
    page.append(E("section", "question", E("p", "quand", q.reponse ? "Il le sait" : q.n > 1 ? `Demandé ${q.n} fois` : "Demandé une fois"), E("h2", "", q.texte), t, E("div", "gestes", B(q.reponse ? "creux" : "plein", q.reponse ? "Changer" : "Lui apprendre", () => t.value.trim() ? faire("lecon", { id: q.id, reponse: t.value }) : t.focus()), B("creux", "Supprimer", () => faire("lecon", { id: q.id, reponse: "" }))))); }
}
function reglages() {
  page.append(E("h1", "tete", D.pause ? "L'assistant est en pause" : "L'assistant répond"), E("p", "dessous", `${D.conversations} conversation${D.conversations > 1 ? "s" : ""} aujourd'hui.${D.jetees ? ` Nos contrôles ont bloqué ${D.jetees} de ses réponses avant qu'on les voie.` : ""}`));
  const jauge = (nom, n, max) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), r = document.createElementNS("http://www.w3.org/2000/svg", "rect"); s.setAttribute("preserveAspectRatio", "none"); s.setAttribute("viewBox", "0 0 100 9"); for (const [k, v] of [["width", Math.min(100, n / max * 100)], ["height", 9], ["fill", "#ffb24a"]]) r.setAttribute(k, v); s.append(r); return E("div", "jauge", E("p", "", E("b", "", nom), `${euros(n)} sur ${euros(max)}`), E("i", "", s)); };
  page.append(jauge("Dépensé aujourd'hui", D.jour, D.plafondJour), jauge("Dépensé ce mois-ci", D.mois, D.plafondMois), E("p", "dessous", "Au plafond, il s'arrête tout seul. Les visiteurs gardent le mail et le téléphone."));
  const etat = E("p", "", "Votre téléphone sonne à chaque demande, même PC éteint. Rien de personnel ne s'affiche sur l'écran verrouillé.");
  page.append(E("section", "reglage", E("h2", "", "Notifications"), etat, B("plein", "Activer sur ce téléphone", () => activer(etat))), E("section", "reglage", E("h2", "", D.pause ? "Le remettre en route" : "Le mettre en pause"), E("p", "", "En pause, il ne répond plus. Le cadre pour laisser un mail ou un numéro reste."), B("creux", D.pause ? "Remettre en route" : "Mettre en pause", () => faire("pause", { oui: !D.pause }))), E("section", "reglage", B("lien", "Me déconnecter de ce téléphone", () => appel("sortir").then(() => porte(), porte))));
}
async function activer(etat) {
  try { if (!("PushManager" in window)) return etat.textContent = "Ce navigateur ne sait pas le faire. Ouvrez cette page dans Chrome, sur le téléphone de l'agence."; if (await Notification.requestPermission() !== "granted") return etat.textContent = "Le téléphone a dit non. Appuyez sur le cadenas à côté de l'adresse, puis autorisez les notifications.";
    const r = await navigator.serviceWorker.register("/agence/sw.js", { scope: "/agence/" }); await navigator.serviceWorker.ready; const a = (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: D.notif })).toJSON(); await appel("abonner", { endpoint: a.endpoint, ...a.keys }); etat.textContent = "C'est activé sur ce téléphone.";
  } catch { etat.textContent = "Ça n'a pas marché. Réessayez dans un instant."; }
}
function dessiner() {
  $("porte").hidden = true; $("nav").hidden = false; page.textContent = ""; ({ demandes, lecons, reglages })[vue](); const n = [D.demandes.filter(d => !d.fait).length, D.questions.filter(q => !q.reponse).length];
  for (const [i, b] of [...$("nav").children].entries()) { b.toggleAttribute("aria-current", b.dataset.v === vue); if (b.lastElementChild) b.lastElementChild.textContent = n[i] || ""; }
}
$("nav").onclick = e => { const b = e.target.closest("button"); if (b) { vue = b.dataset.v; dessiner(); scrollTo(0, 0); } };
$("porte").onsubmit = async e => { e.preventDefault(); const r = await appel("entrer", { code: $("code").value }); $("code").value = ""; if (r.ok) { $("non").hidden = true; ouvrir(); } else { $("non").hidden = false; $("non").textContent = "Ce code ne va pas. Au bout de 5 essais, la porte se ferme 15 minutes."; } };
const ouvrir = async () => { try { await faire("lire"); const id = location.hash.slice(1); if (/^[0-9a-f]+$/.test(id)) { ouvert.add(id); await faire("vu", { id }); $("d" + id)?.scrollIntoView(); } } catch { } };
document.addEventListener("visibilitychange", () => { if (!document.hidden && D && !page.contains(document.activeElement)) faire("lire").catch(() => { }); }); addEventListener("hashchange", ouvrir); ouvrir();
