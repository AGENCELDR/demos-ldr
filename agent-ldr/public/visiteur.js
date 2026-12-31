const $ = i => document.getElementById(i), fil = $("fil"), champ = $("texte"), bouton = document.querySelector(".envoyer");
const E = (nom, classe, texte) => { const e = document.createElement(nom); if (classe) e.className = classe; if (texte) e.textContent = texte; return e; }; // textContent partout : rien de ce qui est écrit ne peut devenir du code
const ETAPES = [["entreprise", "Votre entreprise"], ["nom", "Votre nom"], ["adresse", "L'adresse internet"], ["hebergement", "L'hébergement"], ["mail", "Le mail pro"], ["logo", "Votre logo"], ["photos", "Vos photos"], ["site", "Votre site"], ["google", "Votre fiche Google"], ["reseaux", "Vos réseaux"]];
const ETAT = { ok: "C'est bon", a_revoir: "À retravailler", a_faire: "À faire ensemble" };
const BONJOUR = "Bonjour ! Je suis l'assistant de l'Agence LDR, une intelligence artificielle. Racontez-moi votre métier et où vous en êtes, même si vous partez de zéro. Et dès que vous le voulez, une vraie personne de l'agence prend le relais.";
const coffre = { lire: () => { try { return sessionStorage.getItem("ldr"); } catch { } }, mettre: v => { try { v ? sessionStorage.setItem("ldr", v) : sessionStorage.removeItem("ldr"); } catch { } } };
const NOS_PRIX = [490, 1990, 2190, 2380, 3490, 290, 590, 390, 299, 499, 599, 150];
let jeton = coffre.lire(), occupe = false, carte = null, reglages = {};
const appel = async (quoi, corps = {}) => { const r = await fetch("/api/" + quoi, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corps), signal: AbortSignal.timeout(50000) }); return { code: r.status, ...await r.json().catch(() => ({})) }; };
// On descend en bas, mais jamais au point de cacher le début de la dernière réponse
const bas = () => requestAnimationFrame(() => { const e = [...fil.querySelectorAll(".ia")].at(-1), haut = e ? e.getBoundingClientRect().top - fil.getBoundingClientRect().top + fil.scrollTop - 14 : 1e9; fil.scrollTop = document.body.classList.contains("parle") ? Math.min(haut, fil.scrollHeight) : 0; });
const bulle = (qui, texte, vif = true) => { texte = texte.replace(/ ([?!:;»€])/g, "\u00a0$1").replace(/« /g, "«\u00a0"); const e = E("div", (qui === "ia" ? "ia" : "vous") + (vif ? " arrive" : "")); // les prix ressortent sur leur plaque
  if (qui === "ia") for (const [i, t] of texte.split(/((?:dès )?\d[\d \u00a0\u202f]*(?:€|euros?)(?:\/mois| par mois| par an|\/an)?)/).entries()) e.append(i % 2 && NOS_PRIX.includes(+t.replace(/\D/g, "")) ? E("span", "prix", t) : t); else e.textContent = texte; fil.append(e); return e; };

function chemin(c = {}) {
  const liste = $("chemin"), rang = $("lampes"); liste.textContent = rang.textContent = "";
  for (const [k, nom] of ETAPES) { const li = E("li", c[k]), mot = E("span"); mot.append(E("b", "", nom)); if (c[k]) mot.append(E("small", "", ETAT[c[k]])); li.append(E("i", "lampe"), mot); liste.append(li); const l = E("span", c[k]); l.append(E("i", "lampe")); rang.append(l); }
  const n = Object.keys(c).length; $("ou").textContent = "Voir mon chemin";
  $("rue").style.setProperty("--jour", Math.min(1.12, .62 + n * .06)); // la rue s'éclaire à mesure que le projet avance
}
function choix(liste) { document.querySelector(".choix")?.remove(); if (!liste?.length) return; const d = E("div", "choix arrive"); for (const t of liste) { const b = E("button", "", t); b.type = "button"; b.onclick = () => envoyer(t); d.append(b); } fil.append(d); }

function cadre(secours) {
  if (carte) { fil.append(carte); return; }
  let moyen = "tel", moment = ""; carte = E("form", "carte arrive"); carte.noValidate = true;
  const deux = E("div", "deux"), lignes = E("div", "lignes"), quand = E("div", "quand"), faute = E("p", "faute"), go = E("button", "plein"); faute.hidden = true; faute.setAttribute("role", "alert");
  const cases = (nom, type, auto) => { const l = E("label", "", nom), i = E("input"); i.type = type; i.autocomplete = auto; i.maxLength = 120; l.append(i); lignes.append(l); return [l, i]; };
  const [lv, v] = cases("Votre numéro", "tel", "tel"), [, p] = cases("Votre prénom", "text", "given-name");
  const regler = () => { for (const b of deux.children) b.setAttribute("aria-pressed", b.dataset.m === moyen); lv.firstChild.data = moyen === "tel" ? "Votre numéro" : "Votre mail"; v.type = moyen === "tel" ? "tel" : "email"; v.inputMode = v.type; v.autocomplete = moyen === "tel" ? "tel" : "email"; v.placeholder = moyen === "tel" ? "06 …" : "vous@exemple.fr"; quand.hidden = moyen !== "tel"; go.textContent = moyen === "tel" ? "Appelez-moi" : "Écrivez-moi"; };
  for (const [m, t] of [["tel", "Par téléphone"], ["mail", "Par mail"]]) { const b = E("button", "", t); b.type = "button"; b.dataset.m = m; b.onclick = () => { moyen = m; v.value = ""; faute.hidden = true; regler(); v.focus(); }; deux.append(b); }
  quand.append(E("span", "", "Plutôt")); for (const t of ["Le matin", "Le midi", "L'après-midi", "Le soir"]) { const b = E("button", "", t.toLowerCase()); b.type = "button"; b.setAttribute("aria-pressed", false); b.onclick = () => { moment = moment === t ? "" : t; for (const x of quand.querySelectorAll("button")) x.setAttribute("aria-pressed", x === b && !!moment); }; quand.append(b); }
  carte.append(E("h2", "", "Une vraie personne prend la suite"), E("p", "", "Elle reçoit notre échange, vous n'aurez rien à répéter."), deux, lignes, quand, faute, go, E("p", "vie", "Votre numéro et votre mail vont seulement à l'agence, jamais à l'intelligence artificielle."));
  v.oninput = () => { faute.hidden = true; };
  carte.onsubmit = async e => { e.preventDefault(); if (occupe) return; const dire = t => { faute.textContent = t; faute.hidden = false; go.disabled = false; };
    if (!v.value.trim()) { v.focus(); return dire(moyen === "tel" ? "Il nous faut votre numéro pour vous appeler." : "Il nous faut votre mail pour vous écrire."); }
    faute.hidden = true; go.disabled = true; try { if (!jeton && !await ouvrir()) return dire("Ça ne passe pas. Appelez-nous au 07 49 23 26 32."); const r = await appel("coordonnees", { jeton, moyen, valeur: v.value, prenom: p.value, moment });
      if (r.code === 200) { carte.remove(); carte = null; laisse(); bulle("ia", r.messages[0].texte); fil.scrollTop = fil.scrollHeight; } else dire(r.code === 400 ? r.erreur : "Ça ne passe pas. Appelez-nous au 07 49 23 26 32."); } catch { dire("La connexion a coupé. Réessayez, ou appelez le 07 49 23 26 32."); } };
  regler(); fil.append(carte);
}
const laisse = () => { $("humain").disabled = true; $("humain").textContent = "Demande bien reçue"; $("humain").style.textDecoration = "none"; };

async function preuve() { // anti-robot : invisible pour presque tout le monde
  if (!reglages.robot) return ""; if (!window.turnstile) await new Promise((o, n) => { const s = E("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.onload = o; s.onerror = n; document.head.append(s); });
  return new Promise((o, n) => { $("robot").textContent = ""; window.turnstile.render("#robot", { sitekey: reglages.robot, appearance: "interaction-only", callback: o, "error-callback": () => n(new Error("robot")) }); });
}
async function ouvrir() { const r = await appel("debut", { preuve: await preuve() }); if (r.code !== 200) return false; jeton = r.jeton; coffre.mettre(jeton); return true; }

async function envoyer(texte) {
  texte = texte.trim(); if (!texte || occupe) return; occupe = true; bouton.disabled = true; document.body.classList.add("parle"); choix(); carte?.remove();
  bulle("vous", texte); champ.value = ""; champ.style.height = ""; const attente = E("div", "ecoute"); attente.append(E("i"), E("i"), E("i"), "Je vous lis"); fil.append(attente); fil.scrollTop = fil.scrollHeight;
  const secours = t => { bulle("ia", t); cadre(); bas(); };
  try {
    if (!jeton) { const o = await ouvrir(); if (!o) { attente.remove(); return secours("Je ne peux pas vous répondre d'ici aujourd'hui. Appelez le 07 49 23 26 32, une vraie personne vous écoute."); } }
    const r = await appel("message", { jeton, texte }); attente.remove();
    if (r.code === 404) { jeton = null; coffre.mettre(); return secours("Notre conversation s'est effacée. Réécrivez-moi votre message, ou laissez vos coordonnées juste en dessous."); }
    if (r.code !== 200) return secours("On s'est beaucoup parlé aujourd'hui. Pour la suite, une vraie personne sera plus utile que moi.");
    const e = bulle("ia", r.messages[0].texte); chemin(r.chemin); choix(r.choix); if (r.main && !r.laisse && !$("humain").disabled) cadre(); bas(); if (r.fermee) $("ecrire").hidden = true;
  } catch { attente.remove(); secours("La connexion a coupé. Réessayez dans un instant, ou appelez le 07 49 23 26 32."); }
  finally { occupe = false; bouton.disabled = false; if (matchMedia("(hover:hover)").matches) champ.focus(); }
}
$("ecrire").onsubmit = e => { e.preventDefault(); envoyer(champ.value); };
champ.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(hover:hover)").matches) { e.preventDefault(); envoyer(champ.value); } };
champ.oninput = () => { champ.style.height = "auto"; champ.style.height = champ.scrollHeight + "px"; };
$("humain").onclick = () => { document.body.classList.add("parle"); cadre(); requestAnimationFrame(() => fil.scrollTop = fil.scrollHeight); };
$("ouvrir").onclick = () => $("ouvrir").setAttribute("aria-expanded", $("chemin").classList.toggle("ouvert"));
document.addEventListener("click", e => { if (!e.target.closest(".cote")) { $("chemin").classList.remove("ouvert"); $("ouvrir").setAttribute("aria-expanded", false); } });
$("donnees").onclick = () => $("infos").showModal(); $("fermer").onclick = () => $("infos").close();
$("effacer").onclick = async () => { if (jeton) await appel("effacer", { jeton }).catch(() => { }); coffre.mettre(); location.reload(); };

chemin(); reglages = await appel("reglages").catch(() => ({}));
const avant = jeton && await appel("reprendre", { jeton }).catch(() => null);
if (avant?.code === 200 && avant.messages.length > 1) { document.body.classList.add("parle"); for (const m of avant.messages) bulle(m.qui, m.texte, false); chemin(avant.chemin); if (avant.laisse) laisse(); if (avant.fermee) $("ecrire").hidden = true; bas(); }
else { if (avant?.code === 404) { jeton = null; coffre.mettre(); } bulle("ia", BONJOUR, false); choix(["Je pars de zéro", "J'ai déjà un nom ou un logo", "J'ai une question"]); }
