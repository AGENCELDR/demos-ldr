// Agent d'accueil de l'Agence LDR. Rien n'est en ligne. Mode d'emploi : LISEZ-MOI.md
import { DurableObject } from "cloudflare:workers";
import { consigne, ETAPES } from "./regles.js";
import { LIMITES, nettoyer, verifier, plat } from "./gardes.js";
import { demander, pireCout } from "./ia.js";
import { pousser, adressePermise } from "./notif.js";

const JOUR = 864e5;
const hasard = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, "0")).join("");
const sha = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, "0")).join("");
const paris = (d = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris", dateStyle: "short", timeStyle: "short" }).format(d); // 2026-12-31 17:05
// En IPv6 un visiteur dispose de milliards d'adresses : on compte par réseau (/64), sinon la limite ne sert à rien.
const reseau = ip => { if (!ip.includes(":")) return ip; const [a, b] = ip.split("::"), g = a.split(":"), d = b === undefined ? [] : b.split(":").filter(Boolean); if (b !== undefined) while (g.length + d.length < 8) g.push("0"); return [...g, ...d].slice(0, 4).map(x => x.replace(/^0+(?=.)/, "") || "0").join(":"); };
const court = (t, n) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, n);

const TEXTES = {
  bonjour: "Bonjour ! Je suis l'assistant de l'Agence LDR, une intelligence artificielle. Racontez-moi votre métier et où vous en êtes, même si vous partez de zéro. Et dès que vous le voulez, une vraie personne de l'agence prend le relais.",
  repli: "Je vous ai bien lu, et je ne veux pas vous répondre à côté. Laissez-nous un mail ou un numéro juste en dessous : une personne de l'agence lit notre échange et vous répond, vous n'aurez rien à répéter.",
  panne: "J'ai un souci technique de mon côté, désolé. Laissez-nous un mail ou un numéro juste en dessous, ou appelez le 07 49 23 26 32 : une vraie personne prend la suite.",
  repete: "Vous me l'avez déjà écrit, et je vois que ma réponse ne vous aide pas. Le mieux, c'est qu'une personne de l'agence prenne la suite : laissez-nous un mail ou un numéro juste en dessous.",
  fini: "On a déjà bien avancé ensemble. Pour la suite, une vraie personne sera plus utile que moi : laissez-nous un mail ou un numéro juste en dessous.",
  secret: "J'ai effacé ce que vous venez d'écrire, par sécurité : ni moi ni l'agence n'avons besoin d'un mot de passe, d'un numéro de carte ou de compte. Gardez-les pour vous. On reprend ?",
  contact: "Gardez votre mail et votre numéro pour le cadre juste en dessous : il arrive directement à l'agence, sans passer par moi.",
  detresse: "Ce que vous venez d'écrire est important, et je suis une machine : vous méritez une vraie voix. Appelez le 3114, c'est gratuit, jour et nuit, et des professionnels vous écoutent. En cas de danger immédiat, le 15. Le reste peut attendre.",
  humain: "Bien sûr. Laissez-nous un mail ou un numéro juste en dessous : une personne de l'agence reçoit notre échange et vous recontacte, comme vous préférez.",
};

export class Discussion extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.occupe = false; }
  async lire() { return await this.ctx.storage.get("d"); }
  async ecrire(d) { await this.ctx.storage.put("d", d); }
  async debut() {
    const d = { ne: Date.now(), messages: [{ qui: "ia", texte: TEXTES.bonjour }], chemin: {}, metier: "", ville: "", resume: "", hors: 0, fermee: false, demande: null };
    await this.ecrire(d); await this.ctx.storage.setAlarm(Date.now() + 30 * JOUR); // conversation effacée au bout de 30 jours
    return this.vue(d);
  }
  vue(d, plus = {}) { return { messages: d.messages.slice(-1), chemin: d.chemin, choix: [], main: false, fermee: d.fermee, laisse: !!d.demande, ...plus }; }
  async alarm() { await this.ctx.storage.deleteAll(); }
  async effacer() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); return { ok: true }; }
  async reprendre() { const d = await this.lire(); return d ? { ...this.vue(d), messages: d.messages } : null; }

  async message(brut) {
    if (this.occupe) return { erreur: "attendez", code: 429 };
    const d = await this.lire(); if (!d) return { erreur: "inconnue", code: 404 };
    this.occupe = true;
    try { return await this.repondre(d, brut); } finally { this.occupe = false; }
  }
  async dire(d, texte, plus) { d.messages.push({ qui: "ia", texte }); await this.ecrire(d); return this.vue(d, plus); }

  async repondre(d, brut) {
    const { texte, secret, contact } = nettoyer(brut);
    if (!texte) return { erreur: "vide", code: 400 };
    if (texte.length > LIMITES.caracteres) return { erreur: "trop long", code: 413 };
    if (d.fermee) return this.vue(d, { main: true });
    const dits = d.messages.filter(m => m.qui === "vous");
    d.messages.push({ qui: "vous", texte });
    if (dits.length >= LIMITES.messages) { d.fermee = true; return this.dire(d, TEXTES.fini, { main: true }); }
    if (/plus envie de vivre|envie de mourir|(?:me|m'|m) ?(?:suicid|tuer\b|foutre en l'air)|en finir avec (?:la|ma) vie|veux mourir|suicid(?:e|er)\b/.test(plat(texte).replace(/’/g, "'"))) return this.dire(d, TEXTES.detresse); // réponse écrite à la main, sans IA ni commerce
    if (secret) return this.dire(d, TEXTES.secret);
    if (contact && plat(texte.replace(/\[(mail|téléphone)\]/g, "")).length < 25) return this.dire(d, TEXTES.contact, { main: true });
    if (dits.filter(m => plat(m.texte) === plat(texte)).length >= LIMITES.repetitions - 1) return this.dire(d, TEXTES.repete, { main: true });
    if (/^(je veux |je voudrais |j'aimerais )?(parler a |avoir )?(un humain|une vraie personne|quelqu'un|une personne)( svp| s'il vous plait)?[ .!]*$/.test(plat(texte))) return this.dire(d, TEXTES.humain, { main: true });

    const agence = this.env.AGENCE.get(this.env.AGENCE.idFromName("agence"));
    const lecons = await agence.lecons();
    const systeme = consigne(lecons, d.chemin);
    // 24 derniers messages : assez pour ne rien faire répéter, et une facture qui ne gonfle pas.
    let suite = d.messages.slice(-24); if (suite[0].qui === "ia") suite = suite.slice(1);
    let bon = null;
    for (let essai = 0; essai < 2 && !bon; essai++) { // jamais plus de 2 appels par message : pas de boucle possible
      const reserve = pireCout(this.env.IA_MODELE, systeme.length + suite.reduce((n, m) => n + m.texte.length, 0) + 1500);
      const ticket = await agence.reserver(reserve);
      if (!ticket) return this.dire(d, TEXTES.panne, { main: true });
      let r;
      try { r = await demander(this.env, systeme, suite); }
      catch (e) { await agence.solder(ticket, e.sansFrais ? 0 : reserve); continue; } // coupure en route : comptée au pire
      await agence.solder(ticket, r.prix);
      const fautes = r.sortie ? verifier(r.sortie.reponse, lecons, dits.map(m => m.texte).join(" ") + " " + texte) : ["illisible"];
      if (!fautes.length) bon = r.sortie;
      else { await agence.noterFaute(fautes); suite = [...d.messages.slice(-24).filter((m, i) => i || m.qui !== "ia").slice(0, -1), { qui: "vous", texte: `${texte}\n\n(Relecture de l'agence : ta réponse précédente a été refusée pour « ${fautes.join(", ").slice(0, 200)} ». Réponds autrement, sans cette faute et sans parler de cette relecture.)` }]; }
    }
    if (!bon) return this.dire(d, TEXTES.repli, { main: true });

    for (const c of Array.isArray(bon.chemin) ? bon.chemin : []) if (ETAPES.includes(c.etape) && ["ok", "a_revoir", "a_faire"].includes(c.etat)) d.chemin[c.etape] = c.etat;
    d.metier = court(bon.metier, 60) || d.metier; d.ville = court(bon.ville, 60) || d.ville; d.resume = court(bon.resume, 500) || d.resume;
    if (bon.ne_sait_pas && bon.question_sans_reponse) await agence.apprendreQuestion(court(nettoyer(bon.question_sans_reponse).texte, 200));
    if (bon.hors_sujet && ++d.hors >= LIMITES.horsSujet) { d.fermee = true; return this.dire(d, TEXTES.fini, { main: true }); }
    const main = !!bon.passer_la_main;
    return this.dire(d, bon.reponse.trim(), { main, choix: main ? [] : (bon.choix || []).map(c => court(c, 40)).filter(c => c && !verifier(c, lecons).length).slice(0, 3) });
  }

  async coordonnees(c) {
    const d = await this.lire(); if (!d) return { erreur: "inconnue", code: 404 };
    if (d.demande) return { erreur: "déjà reçu", code: 409 };
    const moyen = c.moyen === "tel" ? "tel" : "mail";
    let valeur = String(c.valeur ?? "").trim();
    if (moyen === "tel") { valeur = valeur.replace(/[\s.()-]/g, "").replace(/^(\+33|0033)/, "0"); if (!/^0[1-9]\d{8}$/.test(valeur)) return { erreur: "Ce numéro n'a pas l'air complet.", code: 400 }; }
    else if (valeur.length > 120 || !/^[\w.+-]+@[\w-]+(\.[\w-]+)*\.[a-z]{2,}$/i.test(valeur)) return { erreur: "Cette adresse mail n'a pas l'air complète.", code: 400 };
    d.demande = hasard(8);
    await this.env.AGENCE.get(this.env.AGENCE.idFromName("agence")).nouvelleDemande({
      id: d.demande, quand: Date.now(), moyen, valeur, prenom: court(c.prenom, 40), moment: ["Le matin", "Le midi", "L'après-midi", "Le soir"].includes(c.moment) ? c.moment : "",
      metier: d.metier, ville: d.ville, resume: d.resume, chemin: d.chemin, messages: d.messages, vu: false, fait: false, rappele: false,
    });
    return this.dire(d, `C'est noté${c.prenom ? ", " + court(c.prenom, 40) : ""}. Votre demande est arrivée à l'agence avec tout notre échange. Une vraie personne vous ${moyen === "tel" ? "appelle" : "écrit"}, et vous n'aurez rien à répéter.`, { laisse: true });
  }
}

export class Agence extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS compte(cle TEXT PRIMARY KEY, n REAL, fin INTEGER);
      CREATE TABLE IF NOT EXISTS demande(id TEXT PRIMARY KEY, quand INTEGER, j TEXT);
      CREATE TABLE IF NOT EXISTS question(id INTEGER PRIMARY KEY, texte TEXT UNIQUE, n INTEGER, reponse TEXT);
      CREATE TABLE IF NOT EXISTS session(id TEXT PRIMARY KEY, fin INTEGER);
      CREATE TABLE IF NOT EXISTS abo(endpoint TEXT PRIMARY KEY, j TEXT);
      CREATE TABLE IF NOT EXISTS reglage(cle TEXT PRIMARY KEY, v TEXT)`);
  }
  un(q, ...a) { return this.sql.exec(q, ...a).toArray()[0]; }
  lireN(cle) { return this.un("SELECT n FROM compte WHERE cle=? AND fin>?", cle, Date.now())?.n || 0; }
  plus(cle, n, duree) { this.sql.exec("INSERT INTO compte VALUES(?,?,?) ON CONFLICT(cle) DO UPDATE SET n=CASE WHEN fin>? THEN n+excluded.n ELSE excluded.n END, fin=CASE WHEN fin>? THEN fin ELSE excluded.fin END", cle, n, Date.now() + duree, Date.now(), Date.now()); }
  enPause() { return this.un("SELECT v FROM reglage WHERE cle='pause'")?.v === "1"; }

  // Un visiteur n'est connu que par une empreinte qui change chaque jour, jamais par son adresse.
  async entree(ip, quoi) {
    const j = paris().slice(0, 10), v = (await sha(this.env.SEL + j + ip)).slice(0, 24);
    const [cle, max] = quoi === "debut" ? ["c:" + v, LIMITES.conversationsParJour] : ["m:" + v, LIMITES.messagesParJour];
    if (quoi === "debut" && this.lireN("tous:" + j) >= +this.env.CONVERSATIONS_JOUR) return false;
    if (this.lireN(cle) >= max) return false;
    this.plus(cle, 1, JOUR); if (quoi === "debut") this.plus("tous:" + j, 1, JOUR);
    if (!await this.ctx.storage.getAlarm()) await this.ctx.storage.setAlarm(Date.now() + 36e5);
    return true;
  }
  // On met l'argent de côté AVANT l'appel, au pire prix : même 100 messages en même temps ne passent pas le plafond.
  reserver(prix) {
    if (this.enPause()) return null;
    const p = paris(), j = "$j:" + p.slice(0, 10), m = "$m:" + p.slice(0, 7);
    if (this.lireN(j) + prix > +this.env.PLAFOND_JOUR || this.lireN(m) + prix > +this.env.PLAFOND_MOIS) { this.alerter("plafond", "L'assistant s'est arrêté : plafond de dépense atteint", "Les visiteurs voient le mail et le téléphone à la place."); return null; }
    this.plus(j, prix, 2 * JOUR); this.plus(m, prix, 40 * JOUR); this.plus("appels:" + p.slice(0, 10), 1, 8 * JOUR);
    return { j, m, prix };
  }
  solder(t, vrai) { this.plus(t.j, vrai - t.prix, 2 * JOUR); this.plus(t.m, vrai - t.prix, 40 * JOUR); }
  noterFaute(f) { this.plus("fautes:" + paris().slice(0, 10), 1, 8 * JOUR); console.log("réponse jetée :", f.join(" ; ")); }

  lecons() { return this.sql.exec("SELECT texte AS question, reponse FROM question WHERE reponse IS NOT NULL ORDER BY id DESC LIMIT 60").toArray(); }
  apprendreQuestion(t) { if (!t || this.un("SELECT COUNT(*) n FROM question WHERE reponse IS NULL").n >= 200) return; this.sql.exec("INSERT INTO question(texte,n) VALUES(?,1) ON CONFLICT(texte) DO UPDATE SET n=n+1", t); }

  async nouvelleDemande(d) {
    this.sql.exec("INSERT OR IGNORE INTO demande VALUES(?,?,?)", d.id, d.quand, JSON.stringify(d));
    const n = "notif:" + paris().slice(0, 13); this.plus(n, 1, 36e5);
    if (this.lireN(n) <= 10) await this.prevenir({ titre: d.moyen === "tel" ? "Quelqu'un attend votre appel" : "Quelqu'un attend votre mail", texte: [d.metier || "Nouveau visiteur", d.ville].filter(Boolean).join(", ") + ". Ouvrez pour lire l'échange.", id: d.id });
    await this.ctx.storage.setAlarm(Date.now() + 36e5);
  }
  alerter(type, titre, texte) { const c = "alerte:" + type + paris().slice(0, 10); if (this.lireN(c)) return; this.plus(c, 1, JOUR); this.ctx.waitUntil(this.prevenir({ titre, texte })); }
  async prevenir(m) {
    this.sql.exec("INSERT INTO reglage VALUES('dernier',?) ON CONFLICT(cle) DO UPDATE SET v=excluded.v", JSON.stringify({ ...m, quand: Date.now() }));
    if (!this.env.NOTIF_PRIVEE) return;
    await Promise.all(this.sql.exec("SELECT * FROM abo").toArray().map(async a => { try { const s = await pousser(this.env, JSON.parse(a.j), m); if (s === 404 || s === 410) this.sql.exec("DELETE FROM abo WHERE endpoint=?", a.endpoint); } catch (e) { console.log("notification", e.message); } }));
  }
  async alarm() {
    const t = Date.now(); this.sql.exec("DELETE FROM compte WHERE fin<?", t); this.sql.exec("DELETE FROM session WHERE fin<?", t); this.sql.exec("DELETE FROM demande WHERE quand<?", t - 90 * JOUR);
    const h = +paris().slice(11, 13);
    for (const r of this.sql.exec("SELECT j FROM demande WHERE quand<?", t - 2 * 36e5).toArray()) { const d = JSON.parse(r.j);
      if (!d.vu && !d.rappele && h >= 8 && h < 20) { d.rappele = true; this.garder(d); await this.prevenir({ titre: "Quelqu'un attend toujours", texte: `${d.metier || "Un visiteur"} n'a pas encore eu de réponse.`, id: d.id }); } }
    if (this.un("SELECT (SELECT COUNT(*) FROM compte)+(SELECT COUNT(*) FROM demande) n").n) await this.ctx.storage.setAlarm(t + 36e5);
  }
  garder(d) { this.sql.exec("UPDATE demande SET j=? WHERE id=?", JSON.stringify(d), d.id); }

  // --- côté agence ---
  async entrer(code, ip) {
    const c = "code:" + (await sha(this.env.SEL + ip)).slice(0, 24);
    if (this.lireN(c) >= 5) return null;
    if (!this.env.CODE_AGENCE || await sha(this.env.SEL + String(code)) !== await sha(this.env.SEL + this.env.CODE_AGENCE)) { this.plus(c, 1, 9e5); return null; }
    const s = hasard(32); this.sql.exec("INSERT INTO session VALUES(?,?)", await sha(s), Date.now() + 30 * JOUR); return s;
  }
  async agence(session, quoi, c) {
    if (!session || !this.un("SELECT 1 o FROM session WHERE id=? AND fin>?", await sha(session), Date.now())) return null;
    const lire = id => { const r = this.un("SELECT j FROM demande WHERE id=?", String(id)); return r && JSON.parse(r.j); };
    if (quoi === "vu" || quoi === "fait") { const d = lire(c.id); if (d) { d.vu = true; if (quoi === "fait") d.fait = !d.fait; this.garder(d); } }
    if (quoi === "effacer") this.sql.exec("DELETE FROM demande WHERE id=?", String(c.id));
    if (quoi === "lecon") { const r = court(c.reponse, 500); if (r) this.sql.exec("UPDATE question SET reponse=? WHERE id=?", r, +c.id); else this.sql.exec("DELETE FROM question WHERE id=?", +c.id); }
    if (quoi === "pause") this.sql.exec("INSERT INTO reglage VALUES('pause',?) ON CONFLICT(cle) DO UPDATE SET v=excluded.v", c.oui ? "1" : "0");
    if (quoi === "abonner" && adressePermise(c.endpoint) && c.p256dh && c.auth) this.sql.exec("INSERT OR REPLACE INTO abo VALUES(?,?)", c.endpoint, JSON.stringify({ endpoint: c.endpoint, p256dh: String(c.p256dh), auth: String(c.auth) }));
    if (quoi === "sortir") this.sql.exec("DELETE FROM session WHERE id=?", await sha(session));
    const p = paris(), J = p.slice(0, 10);
    return { demandes: this.sql.exec("SELECT j FROM demande ORDER BY quand DESC LIMIT 100").toArray().map(r => JSON.parse(r.j)),
      questions: this.sql.exec("SELECT id,texte,n,reponse FROM question ORDER BY reponse IS NOT NULL, n DESC, id DESC LIMIT 100").toArray(),
      pause: this.enPause(), jour: this.lireN("$j:" + J), mois: this.lireN("$m:" + p.slice(0, 7)), plafondJour: +this.env.PLAFOND_JOUR, plafondMois: +this.env.PLAFOND_MOIS,
      conversations: this.lireN("tous:" + J), jetees: this.lireN("fautes:" + J), notif: this.env.NOTIF_PUBLIQUE || "", dernier: JSON.parse(this.un("SELECT v FROM reglage WHERE cle='dernier'")?.v || "null") };
  }
}

const SECURITE = {
  "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "strict-transport-security": "max-age=31536000", "cache-control": "no-store",
};
const csp = env => `default-src 'none'; script-src 'self' https://challenges.cloudflare.com; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; frame-src https://challenges.cloudflare.com; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors ${env.SITES}`;
const json = (o, code = 200, plus = {}) => new Response(JSON.stringify(o), { status: code, headers: { "content-type": "application/json; charset=utf-8", ...SECURITE, ...plus } });

async function humain(env, reponse, ip) { // anti-robot Cloudflare Turnstile
  if (!env.TURNSTILE_SECRET) return env.ESSAI === "1"; // hors essai, pas de clé = porte fermée
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: String(reponse || ""), remoteip: ip }) });
  return (await r.json()).success === true;
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith("/api/")) {
      const r = await env.ASSETS.fetch(req), h = new Headers(r.headers);
      for (const [k, v] of Object.entries(SECURITE)) if (k !== "cache-control") h.set(k, v);
      h.set("content-security-policy", u.pathname.startsWith("/agence") ? csp({ SITES: "'none'" }) : csp(env));
      return new Response(r.body, { status: r.status, headers: h });
    }
    try {
      if (req.method !== "POST") return json({ erreur: "non" }, 405);
      if (req.headers.get("origin") !== u.origin) return json({ erreur: "non" }, 403); // la page et le serveur ont la même adresse
      if (!(req.headers.get("content-type") || "").startsWith("application/json")) return json({ erreur: "non" }, 415);
      if (+(req.headers.get("content-length") || 9e9) > 6000) return json({ erreur: "trop long" }, 413);
      let c; try { c = await req.json(); } catch { return json({ erreur: "illisible" }, 400); }
      if (!c || typeof c !== "object") return json({ erreur: "illisible" }, 400);
      const ip = reseau((env.ESSAI === "1" && req.headers.get("x-essai-ip")) || req.headers.get("cf-connecting-ip") || "?");
      const agence = env.AGENCE.get(env.AGENCE.idFromName("agence")), quoi = u.pathname.slice(5);

      if (quoi === "reglages") return json({ robot: env.TURNSTILE_PUBLIQUE || "" });
      if (quoi === "agence/entrer") { const s = await agence.entrer(c.code, ip); return s ? json({ ok: true }, 200, { "set-cookie": `__Host-ldr=${s}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000` }) : json({ erreur: "Code refusé." }, 401); }
      if (quoi.startsWith("agence/")) { const s = /(?:^|; )__Host-ldr=([0-9a-f]{64})/.exec(req.headers.get("cookie") || "")?.[1]; const r = await agence.agence(s, quoi.slice(7), c); return r ? json(r) : json({ erreur: "non" }, 401); }

      const boite = j => env.DISCUSSION.get(env.DISCUSSION.idFromName(j));
      if (quoi === "debut") {
        if (!await humain(env, c.preuve, ip)) return json({ erreur: "robot" }, 403);
        if (!await agence.entree(ip, "debut")) return json({ erreur: "limite" }, 429);
        const jeton = hasard(32); return json({ jeton, ...await boite(jeton).debut() });
      }
      if (!/^[0-9a-f]{64}$/.test(c.jeton || "")) return json({ erreur: "inconnue" }, 404);
      const b = boite(c.jeton); let r;
      if (quoi === "message") { if (typeof c.texte !== "string") return json({ erreur: "vide" }, 400); if (!await agence.entree(ip, "message")) return json({ erreur: "limite" }, 429); r = await b.message(c.texte); }
      else if (quoi === "coordonnees") r = await b.coordonnees(c);
      else if (quoi === "reprendre") r = await b.reprendre() || { erreur: "inconnue", code: 404 };
      else if (quoi === "effacer") r = await b.effacer();
      else return json({ erreur: "non" }, 404);
      const { code = 200, ...o } = r; return json(o, code);
    } catch (e) { console.log("panne", e.message); return json({ erreur: "panne" }, 500); } // jamais le détail au visiteur
  },
};
