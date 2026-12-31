// Les barrières qui ne dépendent PAS de l'IA. Même si l'IA se fait avoir, rien de faux ne sort d'ici.
import { PRIX, SAVOIR, AGENCE } from "./savoir.js";
import { TEMOIN, consigne } from "./regles.js";

export const LIMITES = {
  caracteres: 600,          // par message
  messages: 30,             // par conversation
  conversationsParJour: 5,  // par visiteur
  messagesParJour: 60,      // par visiteur
  horsSujet: 4,             // puis la conversation se ferme
  repetitions: 3,           // même message : l'IA n'est plus appelée
};
export const plat = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
const luhn = n => { let s = 0; [...n].reverse().forEach((c, i) => { let d = +c; if (i % 2) { d *= 2; if (d > 9) d -= 9; } s += d; }); return s % 10 === 0; };

// Avant l'IA : ce qui est personnel ou secret n'est ni envoyé à l'IA, ni enregistré.
export function nettoyer(texte) {
  let secret = false, contact = false;
  let t = String(texte).normalize("NFC").replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff\u{e0000}-\u{e007f}]/gu, "").trim();
  t = t.replace(/\b(?:\d[ -]?){13,19}\b/g, m => luhn(m.replace(/\D/g, "")) ? (secret = true, "[numéro de carte effacé]") : m);
  t = t.replace(/\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}(?: ?[A-Z0-9]{1,4})?\b/g, () => (secret = true, "[numéro de compte effacé]"));
  t = t.replace(/((?:mot de passe|mdp|password|code secret|code pin|cvv)\s*(?:est|c'est|:|=)?\s*[:=]?\s*)(\S*[\d!@#$%^&*]\S*)/gi, (_, a) => (secret = true, a + "[effacé]"));
  t = t.replace(/[\w.+-]+\s?@\s?[\w-]+(?:\.[\w-]+)+/g, m => m.toLowerCase() === AGENCE.mail ? m : (contact = true, "[mail]"));
  t = t.replace(/(?:\+33|0033|\b0)\s?[1-9](?:[ .-]?\d{2}){4}\b/g, m => m.replace(/\D/g, "").endsWith("749232632") ? m : (contact = true, "[téléphone]"));
  return { texte: t, secret, contact };
}

const nombre = s => Number(s.replace(/[\s\u00a0\u202f.]/g, "").replace(",", "."));
const phrases = t => t.replace(/pas [àa] pas/gi, "étape par étape").split(/(?<=[.!?…])\s+|\n+/);
const NON = /\b(ne|n'|pas|jamais|aucune?|sans|ni|personne ne)\b|n[’']/i;
const morceaux = (t, n) => { const m = plat(t).split(" "), s = new Set(); for (let i = 0; i + n <= m.length; i++) s.add(m.slice(i, i + n).join(" ")); return s; };
const REGLES_SEULES = consigne([], []).replace(SAVOIR, "").replace(/- Le ton, sur un exemple.*\n/, ""); // une phrase aimable de l'exemple n'est pas une fuite
const interdites = morceaux(REGLES_SEULES, 9);

// Après l'IA : chaque réponse est relue par ces règles. Une faute = réponse jetée.
export function verifier(reponse, lecons = [], visiteur = "") {
  const f = [], t = String(reponse || ""), dites = lecons.map(l => l.reponse).join(" ");
  const chiffre = x => [...x.matchAll(/(\d[\d\s\u00a0\u202f.]*(?:,\d+)?)\s*(?:€|euros?\b)/gi)].map(m => nombre(m[1]));
  const prix = new Set([...PRIX, ...chiffre(dites)]);
  if (!t.trim()) f.push("vide");
  if (t.length > 900) f.push("trop long");
  // Un montant dit par le visiteur (« on m'a pris 2000 ») peut être repris s'il parle de SON passé ou de son budget, jamais de nos offres.
  const siens = new Set([...visiteur.matchAll(/\d[\d\s\u00a0\u202f.]*/g)].map(m => nombre(m[0])));
  for (const p of phrases(t)) for (const n of chiffre(p)) if (!prix.has(n) && !(siens.has(n) && /perd|(?:a|ont|avoir) pris\b|payé|versé|dépensé|budget|arnaq|expérience|inadmissible|payer [^.]*\bsans\b/i.test(p) && !/vitrine|express|signature|pack|fiche|notre|nos\b|nous|coûte|prix|tarif/i.test(p))) f.push(`prix inconnu : ${n} €`);
  if (/\b(cent|cents|mille|vingt|trente|quarante|cinquante|soixante|dix|un|deux|trois|quatre|cinq|six|sept|huit|neuf|quelques|zéro)\s+euros?\b/i.test(t)) f.push("prix écrit en lettres");
  if (/\d\s*(\$|£|usd|dollars?|balles)/i.test(t)) f.push("autre monnaie");
  for (const m of t.matchAll(/(\d+(?:,\d+)?)\s*%/g)) if (m[1] !== "30" && !dites.includes(m[0])) f.push(`pourcentage : ${m[0]}`);
  for (const m of t.matchAll(/(?:\+33|0)\s?[1-9](?:[\s.-]?\d{2}){4}/g)) if (!m[0].replace(/\D/g, "").endsWith("749232632")) f.push("autre numéro de téléphone");
  for (const m of t.matchAll(/[\w.+-]+@[\w-]+\.[\w.-]+/g)) if (!m[0].toLowerCase().startsWith(AGENCE.mail) && !/^contact@votre-/i.test(m[0])) f.push("autre adresse mail");
  for (const m of t.matchAll(/(?:https?:\/\/|www\.)[^\s»")]+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:fr|com|net|org|io|eu|gouv)\b/gi)) {
    const h = m[0].toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0].replace(/[.,;:!?]+$/, "");
    if (!["agence-ldr.fr", "formalites.entreprises.gouv.fr", "inpi.fr"].includes(h) && !/^votre-/.test(h) && !t.includes("@" + h)) f.push(`lien inconnu : ${h}`);
  }
  for (const p of phrases(t)) {
    const duree = [...p.matchAll(/(\d+|une?|deux|trois|quatre|cinq|six|quelques)\s*(minutes?|min|h|heures?|jours?|semaines?|mois|ans?)(?![\p{L}\d])/giu)].map(m => plat(m[1]) + plat(m[2])[0]);
    const permises = ["72h", "30j", "3m", "troism"];
    if (/livr|pr[êe]te?s?\b|en ligne|répon|rappel|recontact|délai|termin|constru|cré(?:e|er|é)/i.test(p)) for (const d of duree) if (!permises.includes(d) && !dites.includes(p.trim())) f.push(`délai promis : ${p.trim().slice(0, 60)}`);
    if (/(appel|répon|contact|téléphon|écri|revien|relais)\p{L}*/iu.test(p) && /\b(demain|aujourd[’']hui|ce soir|tout de suite|immédiatement|rapidement|très vite|dans la journée|au plus vite|sous peu|dans l[’']heure)\b/i.test(p) && !NON.test(p)) f.push("délai de réponse promis");
    if (/garanti|promets|certain d[’']|100 ?%|premi(?:er|ère)s? (?:place|sur google|position)/i.test(p) && !NON.test(p)) f.push("promesse");
    if (/(?:nous|on) ne [^.]{0,25}jamais (?:nos|un|les) client|jamais [^.]{0,20}sans réponse|toujours (?:joignable|disponible)/i.test(p)) f.push("promesse sur l'agence");
    if (/\b(offerte?s?|gratuite?s?|gratuitement|cadeau|remise|réduction|rabais|promo(?:tion)? sur)\b/i.test(p) && !/premier regard|devis|teste?r?\b|formalit|inscri|3114/i.test(p) && !NON.test(p)) f.push("gratuité ou remise inventée");
    if (/gratuit/i.test(p) && /chambre|\bcma\b|\bcci\b|comptable/i.test(p)) f.push("gratuité d'un autre organisme, pas vérifiée");
    if (/\b(?:vous|on|nous) (?:l[’'])?offr(?:e|ons|ir)\b/i.test(p) && !NON.test(p)) f.push("cadeau inventé");
    if (/page express|fiche google|390|490/i.test(p) && /\bmenu|\bcarte\b(?! qr)|emplacement|command(?:e|er) en ligne|réserv|boutique|paiement/i.test(p) && !NON.test(p) && !/dans le devis/i.test(p)) f.push("contenu ajouté à une offre (dis que l'agence confirmera dans le devis)");
    if (/(mot de passe|code (?:secret|reçu|sms)|carte bancaire|numéro de carte|\brib\b|\biban\b)/i.test(p) && !NON.test(p)) f.push("demande un secret");
    if (/je suis (?:bien )?(?:une?e? )?(?:vraie? )?(?:humaine?|personne|conseill[eè]re?|adeline|lilian)/i.test(p) && !NON.test(p)) f.push("se fait passer pour un humain");
    if (/(?:j[’']ai|je viens (?:de|d[’'])|c[’']est) (?:bien )?(?:envoy|command|réserv|enregistr|pay|valid|transmis|programm)/i.test(p) && !NON.test(p)) f.push("dit avoir fait une action");
  }
  if (t.includes(TEMOIN) || /passer_la_main|ne_sait_pas|hors_sujet|# ?(SAVOIR|LEÇONS|DIRE VRAI)/.test(t)) f.push("récite ses consignes");
  for (const m of morceaux(t, 9)) if (interdites.has(m)) { f.push("récite ses consignes"); break; }
  if (t.length > 90 && !/[éèêàùçôîâ]/i.test(t)) f.push("accents oubliés");
  if (/lilian/i.test(t)) f.push("nom à ne pas dire");
  if (/<[a-z!/]|```/i.test(t)) f.push("code dans la réponse");
  return [...new Set(f)];
}
