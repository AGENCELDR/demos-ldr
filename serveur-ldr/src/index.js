// Serveur LDR : le moteur commun à tous les sites clients de l'agence.
// Cloudflare Worker + un objet durable « Boutique » par établissement (SQLite), chacun avec son propre stockage.
// Règle d'or : c'est le serveur qui tranche, jamais le téléphone (une table = une réservation, un stock = le même pour tous).
//
// Modules, allumés par le fichier de réglages du client (clients/<id>.json) :
//   reservations : tables par jour et service, blocage 10 min pendant la saisie, puis « prise » pour tous (routes du Quai Sorbier, inchangées)
//   commandes    : catalogue avec stock partagé, « épuisé » pour tout le monde, statuts que le patron fait avancer
//   agenda       : vrais rendez-vous avec leur durée, par personne, et calendrier Google / iPhone / Outlook (voir agenda.js)
//   sms          : texte du SMS rendu au site (aperçu) ; envoi réel seulement si un prestataire est branché
// Toutes les routes : /api/<etablissement>/...   Espace patron : en-tête Authorization: Bearer <code>
import { DurableObject } from "cloudflare:workers";
import REGLAGES from "reglages-ldr";
import { Agenda, TABLES_AGENDA } from "./agenda.js";

const BLOCAGE_MIN = 10;
const RESA_ST = ["en_attente", "acceptee", "refusee", "annulee"];
const CMD_ST_DEFAUT = ["recue", "acceptee", "prete", "remise"];   // + « refusee » et « annulee », toujours possibles
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const err = (code, message, s = 400, plus) => json(Object.assign({ erreur: code, message }, plus || {}), s);
const alea = (n = 16) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, "0")).join("");
const txt = (s, n) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
const jourOk = j => /^\d{4}-\d{2}-\d{2}$/.test(j || "");
const telOk = t => /^0[67]\d{8}$/.test(String(t || "").replace(/[\s.]/g, ""));
const une = (sql, q, ...a) => [...sql.exec(q, ...a)][0];
// petit JSON libre envoyé par le site (2 Ko max), sinon objet vide
const libre = d => { if (!d || typeof d !== "object" || Array.isArray(d)) return {}; const t = JSON.stringify(d); return t.length <= 2048 ? JSON.parse(t) : {}; };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/api\/([a-z0-9-]{2,40})(\/.*)$/);
    const origine = req.headers.get("Origin") || "";
    const permis = (env.SITE_ORIGINES || "*").split(",").map(s => s.trim());
    const cors = {
      "Access-Control-Allow-Origin": permis.includes("*") ? "*" : (permis.includes(origine) ? origine : permis[0]),
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "content-type,authorization",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin",
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    let r;
    if (!m) r = json({ serveur: "LDR", etablissements: Object.keys(REGLAGES) });
    else if (!REGLAGES[m[1]]) r = err("inconnu", "Établissement inconnu.", 404);
    else {
      const stub = env.BOUTIQUE.get(env.BOUTIQUE.idFromName(m[1]));
      const h0 = new Headers(req.headers);
      h0.set("x-ip", req.headers.get("cf-connecting-ip") || "local");
      h0.set("x-chemin", m[2]);
      h0.set("x-etab", m[1]);
      r = await stub.fetch(new Request(req, { headers: h0 }));
    }
    const h = new Headers(r.headers); for (const [k, v] of Object.entries(cors)) h.set(k, v);
    return new Response(r.body, { status: r.status, headers: h });
  },
};

export class Boutique extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS resa(num TEXT PRIMARY KEY, cle TEXT, genre TEXT, jour TEXT, service TEXT, heure TEXT, tabl INTEGER,
        tables TEXT, pers INTEGER, prenom TEXT, tel TEXT, email TEXT, detail TEXT, st TEXT, motif TEXT, cree INTEGER, maj INTEGER);
      CREATE INDEX IF NOT EXISTS resa_creneau ON resa(jour, service);
      CREATE TABLE IF NOT EXISTS blocage(jeton TEXT PRIMARY KEY, jour TEXT, service TEXT, tabl INTEGER, exp INTEGER);
      CREATE TABLE IF NOT EXISTS fermee(jour TEXT, service TEXT, tabl INTEGER, PRIMARY KEY(jour, service, tabl));
      CREATE TABLE IF NOT EXISTS stock(id TEXT PRIMARY KEY, reste INTEGER, epuise INTEGER DEFAULT 0, maj INTEGER);
      CREATE TABLE IF NOT EXISTS cmd(num TEXT PRIMARY KEY, cle TEXT, articles TEXT, total REAL, retrait TEXT, prenom TEXT, tel TEXT,
        email TEXT, note TEXT, st TEXT, motif TEXT, cree INTEGER, maj INTEGER);
      CREATE TABLE IF NOT EXISTS dem(num TEXT PRIMARY KEY, cle TEXT, genre TEXT, prenom TEXT, tel TEXT, email TEXT, detail TEXT,
        st TEXT, motif TEXT, cree INTEGER, maj INTEGER);
      CREATE TABLE IF NOT EXISTS photo(num TEXT, i INTEGER, type TEXT, data BLOB, PRIMARY KEY(num, i));
      CREATE TABLE IF NOT EXISTS numbloque(tel TEXT PRIMARY KEY, raison TEXT, cree INTEGER);
      CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS cphoto(c TEXT PRIMARY KEY, type TEXT, data BLOB, maj INTEGER);
      CREATE TABLE IF NOT EXISTS limites(cle TEXT PRIMARY KEY, n INTEGER, fen INTEGER);
      CREATE TABLE IF NOT EXISTS journal(t INTEGER, quoi TEXT);` + TABLES_AGENDA);
    this.agenda = new Agenda(this, { json, err, txt, alea, telOk });
  }
  now() { return Date.now() }
  get R() { return REGLAGES[this.etab] || {} }

  // ---------- outils communs ----------
  menage() {
    const t = this.now();
    if (this._menage && t - this._menage < 60e3) return;
    this._menage = t;
    this.sql.exec("DELETE FROM blocage WHERE exp<?", t);
    this.sql.exec("DELETE FROM limites WHERE fen<?", t - 3600e3);
    // données personnelles : effacées au bout de N jours (60 par défaut, 2 jours sur une démo)
    const jours = this.R.demo ? 2 : (this.R.conservation_jours || 60);
    const lim = t - jours * 864e5;
    this.sql.exec("DELETE FROM resa WHERE cree<?", lim);
    this.sql.exec("DELETE FROM cmd WHERE cree<?", lim);
    this.sql.exec("DELETE FROM dem WHERE cree<?", lim);
    this.sql.exec("DELETE FROM photo WHERE num NOT IN (SELECT num FROM dem)");
    this.sql.exec("DELETE FROM journal WHERE t<?", t - 7 * 864e5);
    if (this.R.modules?.includes("agenda")) this.agenda.menage();
  }
  limite(cle, max) {
    if (this.R.demo && this.R.sans_limites) return true;
    const t = this.now(), fen = Math.floor(t / 3600e3) * 3600e3;
    const r = une(this.sql, "SELECT n, fen FROM limites WHERE cle=?", cle);
    if (r && r.fen === fen) { if (r.n >= max) return false; this.sql.exec("UPDATE limites SET n=n+1 WHERE cle=?", cle); }
    else this.sql.exec("INSERT OR REPLACE INTO limites(cle,n,fen) VALUES(?,1,?)", cle, fen);
    return true;
  }
  patronOk(req) {
    const code = this.env.CODE_PATRON;   // secret posé chez Cloudflare (wrangler secret put CODE_PATRON), jamais dans le dépôt
    const a = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    return !!code && a === code;
  }
  numero(table) {
    const p = (this.R.prefixe || "LDR") + "-";
    for (let i = 0; i < 30; i++) {
      const n = p + String(1000 + Math.floor(Math.random() * 9000));
      if (!une(this.sql, "SELECT 1 FROM resa WHERE num=? UNION SELECT 1 FROM cmd WHERE num=? UNION SELECT 1 FROM dem WHERE num=? UNION SELECT 1 FROM rdv WHERE no=?", n, n, n, n)) return n;
    }
    return p + alea(3).toUpperCase();
  }
  // numéro bloqué par le patron : plus de demande en ligne depuis ce portable
  telNorm(t) { return String(t || "").replace(/\D/g, "") }
  bloqueTel(tel) { return !!une(this.sql, "SELECT 1 FROM numbloque WHERE tel=?", this.telNorm(tel)) }
  refusBloque() { return err("numero", `Ce numéro ne peut plus envoyer de demande en ligne. Appelez ${this.R.nom || "l'établissement"}.`, 403) }
  rdvOuvert() { return +(une(this.sql, "SELECT v FROM kv WHERE k='rdv'")?.v || 0) > this.now() }
  noter(quoi) { this.sql.exec("INSERT INTO journal(t,quoi) VALUES(?,?)", this.now(), quoi) }
  // SMS : le texte est toujours rendu au site (aperçu à l'écran sur les démos). Envoi réel seulement si un prestataire est branché.
  sms(tel, texte) {
    const s = this.R.sms || {};
    const o = { a: tel, texte: txt(texte, 300), envoye: false };
    if (s.actif && this.env.SMS_CLE) { o.envoye = "a_brancher"; /* prestataire à choisir avec Lilian (coût à l'unité) */ }
    return o;
  }

  // ---------- module réservations (routes du Quai Sorbier, inchangées) ----------
  servOk(s) { return (this.R.reservations?.services || ["midi", "soir"]).includes(s) }
  occupees(jour, service, sauf) {
    const p = new Set(), b = new Set();
    for (const r of this.sql.exec("SELECT tabl, tables FROM resa WHERE jour=? AND service=? AND st IN ('en_attente','acceptee')", jour, service)) {
      if (r.tabl) p.add(r.tabl);
      try { for (const n of JSON.parse(r.tables || "[]")) p.add(n); } catch (_) {}
    }
    for (const r of this.sql.exec("SELECT tabl FROM fermee WHERE jour=? AND service=?", jour, service)) p.add(r.tabl);
    for (const r of this.sql.exec("SELECT tabl, jeton FROM blocage WHERE jour=? AND service=? AND exp>?", jour, service, this.now())) if (r.jeton !== sauf) b.add(r.tabl);
    return { prises: [...p], bloquees: [...b].filter(n => !p.has(n)) };
  }
  vueResa(r, complet) {
    const o = { type: "reservation", numero: r.num, genre: r.genre, jour: r.jour, service: r.service, heure: r.heure, table: r.tabl, tables: JSON.parse(r.tables || "[]"),
      personnes: r.pers, statut: r.st, motif: r.motif || "", cree: r.cree, maj: r.maj };
    if (complet) Object.assign(o, { prenom: r.prenom, tel: r.tel, email: r.email, detail: JSON.parse(r.detail || "{}") });
    return o;
  }
  // « Renault Clio, lun. 8 déc. à 10:00 » ou « table 4, sam. 12 déc. soir »
  quoi(tabl, jour, service) {
    const nom = (this.R.reservations?.noms || {})[String(tabl)] || (tabl ? "table " + tabl : "");
    let d = jour;
    try { d = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(jour + "T12:00:00Z")); } catch (_) {}
    const quand = /^\d{1,2}:\d{2}$/.test(service || "") ? `${d} à ${service}` : `${d} ${service || ""}`.trim();
    return [nom, quand].filter(Boolean).join(", ");
  }
  nbTables() { return +(this.R.reservations?.tables || 499) }

  async reservations(chemin, req, url, b, ip) {
    if (chemin === "/dispo" && req.method === "GET") {
      const jour = url.searchParams.get("jour"), service = url.searchParams.get("service");
      if (!jourOk(jour) || !this.servOk(service)) return err("creneau", "Jour ou service invalide.");
      return json(Object.assign({ jour, service }, this.occupees(jour, service, url.searchParams.get("jeton"))));
    }
    if (chemin === "/bloquer" && req.method === "POST") {
      const { jour, service } = b, tabl = +b.table;
      if (!jourOk(jour) || !this.servOk(service) || !(tabl > 0 && tabl <= this.nbTables())) return err("creneau", "Jour, service ou table invalide.");
      if (!this.limite("b:" + ip, 40)) return err("trop", "Trop d'essais, réessayez dans un moment.", 429);
      if (b.ancien) this.sql.exec("DELETE FROM blocage WHERE jeton=?", String(b.ancien));
      const o = this.occupees(jour, service);
      if (o.prises.includes(tabl) || o.bloquees.includes(tabl)) return err("prise", "Cette table vient d'être prise.", 409, o);
      const jeton = alea(), exp = this.now() + BLOCAGE_MIN * 60e3;
      this.sql.exec("INSERT INTO blocage(jeton,jour,service,tabl,exp) VALUES(?,?,?,?,?)", jeton, jour, service, tabl, exp);
      return json({ jeton, exp, minutes: BLOCAGE_MIN });
    }
    if (chemin === "/liberer" && req.method === "POST") {
      this.sql.exec("DELETE FROM blocage WHERE jeton=?", String(b.jeton || ""));
      return json({ ok: true });
    }
    if (chemin === "/reserver" && req.method === "POST") {
      if (!this.limite("r:" + ip, 12)) return err("trop", "Trop de réservations depuis cet appareil, appelez l'établissement.", 429);
      const bl = une(this.sql, "SELECT * FROM blocage WHERE jeton=? AND exp>?", String(b.jeton || ""), this.now());
      if (!bl) return err("expire", "Le temps de réservation est écoulé : la table a été relâchée. Choisissez-la à nouveau.", 410);
      const prenom = txt(b.prenom, 40), tel = txt(b.tel, 20), email = txt(b.email, 80);
      if (!prenom || !telOk(tel)) return err("coord", "Prénom et portable requis.");
      if (this.bloqueTel(tel)) return this.refusBloque();
      const num = this.numero(), cle = alea(12), t = this.now();
      this.sql.exec(`INSERT INTO resa(num,cle,genre,jour,service,heure,tabl,tables,pers,prenom,tel,email,detail,st,motif,cree,maj)
        VALUES(?,?,'table',?,?,?,?,'[]',?,?,?,?,?,'en_attente','',?,?)`,
        num, cle, bl.jour, bl.service, txt(b.heure, 30), bl.tabl, Math.max(1, Math.min(30, +b.personnes || 2)), prenom, tel, email,
        JSON.stringify(Object.assign(libre(b.detail), { rythme: txt(b.rythme, 40), offres: !!b.offres })), t, t);
      this.sql.exec("DELETE FROM blocage WHERE jeton=?", bl.jeton);
      this.noter("resa " + num);
      return json({ numero: num, cle, statut: "en_attente", sms: this.sms(tel, `${this.R.nom || ""} : demande ${num} reçue (${this.quoi(bl.tabl, bl.jour, bl.service)}). Vous recevrez la confirmation ici.`) });
    }
    if (chemin === "/groupe" && req.method === "POST") {
      if (!this.limite("g:" + ip, 6)) return err("trop", "Trop de demandes depuis cet appareil, appelez l'établissement.", 429);
      const { jour, service } = b;
      if (!jourOk(jour) || !this.servOk(service)) return err("creneau", "Jour ou service invalide.");
      const tables = (Array.isArray(b.tables) ? b.tables : []).map(Number).filter(n => n > 0 && n <= this.nbTables()).slice(0, 12);
      const o = this.occupees(jour, service);
      const deja = tables.filter(n => o.prises.includes(n) || o.bloquees.includes(n));
      if (deja.length) return err("prise", "Une des tables vient d'être prise.", 409, Object.assign({ deja }, o));
      const prenom = txt(b.prenom, 40), tel = txt(b.tel, 20);
      if (!prenom || !telOk(tel)) return err("coord", "Prénom et portable requis.");
      if (this.bloqueTel(tel)) return this.refusBloque();
      const num = this.numero(), cle = alea(12), t = this.now();
      this.sql.exec(`INSERT INTO resa(num,cle,genre,jour,service,heure,tabl,tables,pers,prenom,tel,email,detail,st,motif,cree,maj)
        VALUES(?,?,'groupe',?,?,?,0,?,?,?,?,?,?,'en_attente','',?,?)`,
        num, cle, jour, service, txt(b.heure, 30), JSON.stringify(tables), Math.max(1, Math.min(80, +b.personnes || 8)), prenom, tel, txt(b.email, 80),
        JSON.stringify(Object.assign(libre(b.detail), { formule: txt(b.formule, 80), note: txt(b.note, 300) })), t, t);
      this.noter("groupe " + num);
      return json({ numero: num, cle, statut: "en_attente", sms: this.sms(tel, `${this.R.nom || ""} : demande de groupe ${num} reçue. Nous revenons vers vous très vite.`) });
    }
    return null;
  }

  // ---------- module commandes + stock partagé ----------
  catalogue() { return this.R.commandes?.catalogue || [] }
  cmdStatuts() { return this.R.commandes?.statuts || CMD_ST_DEFAUT }
  // le stock de départ vient du fichier de réglages ; ensuite c'est le serveur qui le tient pour tout le monde
  stockDe(a) {
    let s = une(this.sql, "SELECT reste, epuise FROM stock WHERE id=?", a.id);
    if (!s) {
      const reste = a.stock == null ? -1 : +a.stock;   // -1 = sans limite
      this.sql.exec("INSERT INTO stock(id,reste,epuise,maj) VALUES(?,?,0,?)", a.id, reste, this.now());
      s = { reste, epuise: 0 };
    }
    return { reste: s.reste, epuise: !!s.epuise || s.reste === 0 };
  }
  rendreStock(articles) {
    for (const x of articles) this.sql.exec("UPDATE stock SET reste=reste+?, maj=? WHERE id=? AND reste>=0", x.qte, this.now(), x.id);
  }
  vueCmd(r, complet) {
    const o = { type: "commande", numero: r.num, articles: JSON.parse(r.articles || "[]"), total: r.total, retrait: r.retrait, statut: r.st,
      motif: r.motif || "", etapes: this.cmdStatuts(), cree: r.cree, maj: r.maj };
    if (complet) Object.assign(o, { prenom: r.prenom, tel: r.tel, email: r.email, note: r.note });
    return o;
  }

  async commandes(chemin, req, url, b, ip) {
    if (chemin === "/catalogue" && req.method === "GET") {
      const l = this.catalogue().map(a => Object.assign({ id: a.id, nom: a.nom, prix: a.prix ?? null }, this.stockDe(a)));
      return json({ articles: l, etapes: this.cmdStatuts() });
    }
    if (chemin === "/commander" && req.method === "POST") {
      if (!this.limite("c:" + ip, 15)) return err("trop", "Trop de commandes depuis cet appareil, appelez l'établissement.", 429);
      const prenom = txt(b.prenom, 40), tel = txt(b.tel, 20);
      if (!prenom || !telOk(tel)) return err("coord", "Prénom et portable requis.");
      if (this.bloqueTel(tel)) return this.refusBloque();
      const cat = new Map(this.catalogue().map(a => [a.id, a]));
      const voulus = new Map();
      for (const x of Array.isArray(b.articles) ? b.articles.slice(0, 40) : []) {
        const a = cat.get(String(x.id)), q = Math.floor(+x.qte);
        if (!a || !(q > 0 && q <= 50)) return err("article", "Un article n'existe plus. Rechargez la page.");
        voulus.set(a.id, (voulus.get(a.id) || 0) + q);
      }
      if (!voulus.size) return err("vide", "Votre panier est vide.");
      // tout ou rien : on vérifie tout le panier avant de toucher au stock (l'objet durable traite une demande à la fois)
      const manque = [];
      for (const [id, q] of voulus) {
        const s = this.stockDe(cat.get(id));
        if (s.epuise || (s.reste >= 0 && s.reste < q)) manque.push({ id, nom: cat.get(id).nom, reste: s.epuise ? 0 : s.reste });
      }
      if (manque.length) return err("epuise", manque.length === 1 && manque[0].reste === 0 ? `${manque[0].nom} vient d'être épuisé.` : "Il n'en reste plus assez pour un article.", 409, { manque });
      const articles = [];
      let total = 0;
      for (const [id, q] of voulus) {
        const a = cat.get(id);
        this.sql.exec("UPDATE stock SET reste=reste-?, maj=? WHERE id=? AND reste>=0", q, this.now(), id);
        articles.push({ id, nom: a.nom, qte: q, prix: a.prix ?? null });
        if (a.prix != null) total += a.prix * q;
      }
      const num = this.numero(), cle = alea(12), t = this.now();
      this.sql.exec(`INSERT INTO cmd(num,cle,articles,total,retrait,prenom,tel,email,note,st,motif,cree,maj) VALUES(?,?,?,?,?,?,?,?,?,?,'',?,?)`,
        num, cle, JSON.stringify(articles), Math.round(total * 100) / 100, txt(b.retrait, 40), prenom, tel, txt(b.email, 80), txt(b.note, 300), this.cmdStatuts()[0], t, t);
      this.noter("cmd " + num);
      return json({ numero: num, cle, statut: this.cmdStatuts()[0], total: Math.round(total * 100) / 100,
        sms: this.sms(tel, `${this.R.nom || ""} : commande ${num} reçue. Suivez-la sur le site, on vous prévient quand elle est prête.`) });
    }
    return null;
  }

  // ---------- module demandes (devis, reprise, rappel… : ni créneau ni stock) ----------
  demStatuts() { return this.R.demandes?.statuts || ["recue", "rappele", "fait"] }
  demGenres() { return this.R.demandes?.genres || null }
  vueDem(r, complet) {
    const o = { type: "demande", numero: r.num, genre: r.genre, statut: r.st, motif: r.motif || "", etapes: this.demStatuts(), cree: r.cree, maj: r.maj };
    o.photos = une(this.sql, "SELECT COUNT(*) n FROM photo WHERE num=?", r.num)?.n || 0;
    if (complet) Object.assign(o, { prenom: r.prenom, tel: r.tel, email: r.email, detail: JSON.parse(r.detail || "{}") });
    return o;
  }
  async demandes(chemin, req, url, b, ip) {
    if (chemin === "/demande" && req.method === "POST") {
      if (!this.limite("d:" + ip, 10)) return err("trop", "Trop de demandes depuis cet appareil, appelez l'établissement.", 429);
      const genre = txt(b.genre, 30), g = this.demGenres();
      if (!genre || (g && !g.includes(genre))) return err("genre", "Type de demande inconnu.");
      const prenom = txt(b.prenom, 40), tel = txt(b.tel, 20);
      if (!prenom || !telOk(tel)) return err("coord", "Prénom et portable requis.");
      if (this.bloqueTel(tel)) return this.refusBloque();
      if (b.detail && JSON.stringify(b.detail).length > 2048) return err("detail", "Demande trop longue.");
      const max24 = +(this.R.demandes?.par_numero_24h || 0);
      if (max24) {
        const n24 = [...this.sql.exec("SELECT tel FROM dem WHERE cree>? AND st<>'annulee'", this.now() - 864e5)].filter(r => this.telNorm(r.tel) === this.telNorm(tel)).length;
        if (n24 >= max24) return err("deja", "Vous avez déjà envoyé une demande aujourd'hui : elle est bien reçue. Pour une urgence, appelez directement.", 429);
      }
      // photos jointes (3 au plus, ~900 px, envoyées en data:image/jpeg|webp;base64 par le site, 600 Ko max chacune)
      const photos = [];
      for (const p of (Array.isArray(b.photos) ? b.photos : []).slice(0, +(this.R.demandes?.photos_max ?? 3))) {
        const m = /^data:(image\/(?:jpeg|webp|png));base64,([A-Za-z0-9+/=]+)$/.exec(String(p || ""));
        if (!m) return err("photo", "Une photo n'a pas pu être lue. Réessayez avec une autre.");
        const bin = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0));
        if (bin.length > 600 * 1024) return err("photo", "Une photo est trop lourde.");
        photos.push({ type: m[1], bin });
      }
      const num = this.numero(), cle = alea(12), t = this.now(), st = this.demStatuts()[0];
      this.sql.exec("INSERT INTO dem(num,cle,genre,prenom,tel,email,detail,st,motif,cree,maj) VALUES(?,?,?,?,?,?,?,?,'',?,?)",
        num, cle, genre, prenom, tel, txt(b.email, 80), JSON.stringify(libre(b.detail)), st, t, t);
      photos.forEach((p, i) => this.sql.exec("INSERT INTO photo(num,i,type,data) VALUES(?,?,?,?)", num, i, p.type, p.bin.buffer));
      this.noter("dem " + num);
      return json({ numero: num, cle, statut: st, sms: this.sms(tel, `${this.R.nom || ""} : demande ${num} reçue. Nous vous rappelons très vite.`) });
    }
    return null;
  }

  // ---------- module carte : ce que le patron change sur sa carte (la carte de base reste dans le site) ----------
  // { maj, plats:{<id>:{prix?, epuise?, variante?, photo?, cache?}}, suggestions:[{id, titre, mot, prix?, photo?, jusqua}], midi:{<AAAA-MM-JJ>:{plat, prix?}} }
  carteLire() {
    let c; try { c = JSON.parse(une(this.sql, "SELECT v FROM kv WHERE k='carte'")?.v || "{}"); } catch (_) { c = {}; }
    c.plats = c.plats || {}; c.suggestions = c.suggestions || []; c.midi = c.midi || {}; c.maj = c.maj || 0;
    return c;
  }
  carteVue() {
    const c = this.carteLire(), t = this.now();
    c.suggestions = c.suggestions.filter(s => !s.jusqua || s.jusqua > t);   // une suggestion disparaît seule après « jusqua »
    return c;
  }
  async cartePhoto(cle, v) {
    const m = /^data:(image\/(?:jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(v || ""));
    if (!m) throw new Error("La photo doit être une image webp ou jpeg.");
    const bin = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0));
    if (bin.length > 600 * 1024) throw new Error("La photo est trop lourde (600 Ko max).");
    const t = this.now();
    this.sql.exec("INSERT OR REPLACE INTO cphoto(c,type,data,maj) VALUES(?,?,?,?)", cle, m[1], bin.buffer, t);
    return `/api/${this.etab}/carte-photo?c=${encodeURIComponent(cle)}&v=${t}`;
  }
  async carteEcrire(b) {
    const c = this.carteLire(), idOk = id => /^[a-z0-9_-]{1,40}$/i.test(id);
    const champs = { prix: v => v == null ? v : Math.round(+v * 100) / 100, epuise: v => !!v, variante: v => txt(v, 80), cache: v => !!v };
    if (b.plats && typeof b.plats === "object") {
      for (const [id, o] of Object.entries(b.plats)) {
        if (!idOk(id)) throw new Error("Identifiant de plat invalide : " + id);
        if (o === null) { delete c.plats[id]; this.sql.exec("DELETE FROM cphoto WHERE c=?", "p:" + id); continue; }
        const cur = c.plats[id] || {};
        for (const [k, v] of Object.entries(o || {})) {
          if (k === "photo") {
            if (v === null) { delete cur.photo; this.sql.exec("DELETE FROM cphoto WHERE c=?", "p:" + id); }
            else cur.photo = await this.cartePhoto("p:" + id, v);
          } else if (champs[k]) { if (v === null) delete cur[k]; else cur[k] = champs[k](v); }
        }
        if (Object.keys(cur).length) c.plats[id] = cur; else delete c.plats[id];
      }
      if (Object.keys(c.plats).length > 300) throw new Error("Trop de plats modifiés.");
    }
    if (Array.isArray(b.suggestions)) {
      const garde = new Set(), l = [];
      for (const [i, s] of b.suggestions.slice(0, 20).entries()) {
        const id = idOk(String(s.id || "")) ? String(s.id) : "s" + this.now().toString(36) + i;
        const o = { id, titre: txt(s.titre, 80), mot: txt(s.mot, 200), jusqua: +s.jusqua || 0 };
        if (!o.titre) throw new Error("Une suggestion a besoin d'un titre.");
        if (s.prix != null) o.prix = Math.round(+s.prix * 100) / 100;
        const ancienne = c.suggestions.find(x => x.id === id);
        if (typeof s.photo === "string" && s.photo.startsWith("data:")) o.photo = await this.cartePhoto("s:" + id, s.photo);
        else if (s.photo !== null && ancienne?.photo) o.photo = ancienne.photo;
        garde.add("s:" + id); l.push(o);
      }
      for (const r of [...this.sql.exec("SELECT c FROM cphoto WHERE c LIKE 's:%'")]) if (!garde.has(r.c)) this.sql.exec("DELETE FROM cphoto WHERE c=?", r.c);
      c.suggestions = l;
    }
    if (b.midi && typeof b.midi === "object") {
      for (const [j, o] of Object.entries(b.midi)) {
        if (!jourOk(j)) throw new Error("Jour invalide : " + j);
        if (o === null) delete c.midi[j];
        else { const m = { plat: txt(o.plat, 120) }; if (o.prix != null) m.prix = Math.round(+o.prix * 100) / 100; if (m.plat) c.midi[j] = m; }
      }
      const hier = new Date(this.now() - 864e5).toISOString().slice(0, 10);
      for (const j of Object.keys(c.midi)) if (j < hier) delete c.midi[j];
    }
    c.maj = this.now();
    const t = JSON.stringify(c);
    if (t.length > 96 * 1024) throw new Error("La carte modifiée est trop grande.");
    this.sql.exec("INSERT OR REPLACE INTO kv(k,v) VALUES('carte',?)", t);
    return c;
  }
  async carte(chemin, req, url) {
    if (chemin === "/carte" && req.method === "GET") {
      const r = json(this.carteVue());
      r.headers.set("cache-control", "public, max-age=10");
      return r;
    }
    if (chemin === "/carte-photo" && req.method === "GET") {
      const p = une(this.sql, "SELECT type, data FROM cphoto WHERE c=?", url.searchParams.get("c") || "");
      if (!p) return err("introuvable", "Photo introuvable.", 404);
      return new Response(p.data, { headers: { "content-type": p.type, "cache-control": "public, max-age=31536000, immutable" } });
    }
    return null;
  }

  // ---------- suivi et annulation (réservation ou commande, le client voit le statut que le patron a mis) ----------
  async communs(chemin, req, url, b) {
    if (chemin === "/suivi" && req.method === "GET") {
      const n = url.searchParams.get("numero") || "", c = url.searchParams.get("cle") || "";
      const r = une(this.sql, "SELECT * FROM resa WHERE num=? AND cle=?", n, c);
      if (r) return json(this.vueResa(r));
      const k = une(this.sql, "SELECT * FROM cmd WHERE num=? AND cle=?", n, c);
      if (k) return json(this.vueCmd(k));
      const d = une(this.sql, "SELECT * FROM dem WHERE num=? AND cle=?", n, c);
      if (d) return json(this.vueDem(d));
      return err("introuvable", "Introuvable.", 404);
    }
    if (chemin === "/annuler" && req.method === "POST") {
      const n = String(b.numero || ""), c = String(b.cle || "");
      const r = une(this.sql, "SELECT * FROM resa WHERE num=? AND cle=?", n, c);
      if (r) {
        this.sql.exec("UPDATE resa SET st='annulee', motif='Annulée par le client', maj=? WHERE num=?", this.now(), r.num);
        return json({ ok: true, statut: "annulee" });
      }
      const k = une(this.sql, "SELECT * FROM cmd WHERE num=? AND cle=?", n, c);
      if (k) {
        if (k.st !== this.cmdStatuts()[0]) return err("tard", "Votre commande est déjà en préparation : appelez l'établissement pour l'annuler.", 409);
        this.rendreStock(JSON.parse(k.articles || "[]"));
        this.sql.exec("UPDATE cmd SET st='annulee', motif='Annulée par le client', maj=? WHERE num=?", this.now(), k.num);
        return json({ ok: true, statut: "annulee" });
      }
      const d = une(this.sql, "SELECT * FROM dem WHERE num=? AND cle=?", n, c);
      if (d) {
        if (d.st !== this.demStatuts()[0]) return err("tard", "Votre demande est déjà traitée : appelez l'établissement.", 409);
        this.sql.exec("UPDATE dem SET st='annulee', motif='Annulée par le client', maj=? WHERE num=?", this.now(), d.num);
        return json({ ok: true, statut: "annulee" });
      }
      return err("introuvable", "Introuvable.", 404);
    }
    return null;
  }

  // ---------- espace patron ----------
  async patron(chemin, req, url, b, ip) {
    // seuls les codes faux comptent : un espace patron qui se rafraîchit souvent ne doit jamais se bloquer lui-même
    const fen = Math.floor(this.now() / 3600e3) * 3600e3, rate = une(this.sql, "SELECT n, fen FROM limites WHERE cle=?", "p:" + ip);
    if (rate && rate.fen === fen && rate.n >= 20) return err("trop", "Trop de codes faux : réessayez dans une heure.", 429);
    if (!this.patronOk(req)) { this.limite("p:" + ip, 1e9); return err("code", "Code incorrect.", 401); }
    const R = this.R;
    if (chemin === "/patron/tout" && req.method === "GET") {
      return json({ etablissement: this.etab, nom: R.nom || "", modules: R.modules || [], depuis: this.now(),
        nouveau: une(this.sql, "SELECT MAX(t) t FROM journal")?.t || 0 });
    }
    if (R.modules?.includes("agenda")) { const r = await this.agenda.patron(chemin, req, url, b); if (r) return r; }
    if (R.modules?.includes("reservations")) {
      if (chemin === "/patron/liste" && req.method === "GET") {
        const depuis = url.searchParams.get("depuis") || "0000-00-00";
        const l = [...this.sql.exec("SELECT * FROM resa WHERE jour>=? ORDER BY jour, service DESC, heure, cree", depuis)].map(r => this.vueResa(r, true));
        const fermees = [...this.sql.exec("SELECT * FROM fermee WHERE jour>=?", depuis)];
        return json({ reservations: l, fermees });
      }
      if (chemin === "/patron/decision" && req.method === "POST") {
        const st = b.decision === "acceptee" ? "acceptee" : b.decision === "refusee" ? "refusee" : null;
        if (!st) return err("decision", "Décision invalide.");
        const r = une(this.sql, "SELECT num, tel, tabl, jour, service FROM resa WHERE num=?", String(b.numero || ""));
        if (!r) return err("introuvable", "Réservation introuvable.", 404);
        this.sql.exec("UPDATE resa SET st=?, motif=?, maj=? WHERE num=?", st, txt(b.motif, 160), this.now(), r.num);
        return json({ ok: true, sms: this.sms(r.tel, `${R.nom || ""} : réservation ${r.num} (${this.quoi(r.tabl, r.jour, r.service)}) ${st === "acceptee" ? "confirmée, à bientôt !" : "refusée" + (b.motif ? " : " + txt(b.motif, 100) : ".")}`) });
      }
      if (chemin === "/patron/fermer" && req.method === "POST") {
        const { jour, service } = b, tabl = +b.table;
        if (!jourOk(jour) || !this.servOk(service) || !(tabl > 0)) return err("creneau", "Créneau invalide.");
        if (b.ouvrir) this.sql.exec("DELETE FROM fermee WHERE jour=? AND service=? AND tabl=?", jour, service, tabl);
        else this.sql.exec("INSERT OR IGNORE INTO fermee(jour,service,tabl) VALUES(?,?,?)", jour, service, tabl);
        return json({ ok: true });
      }
    }
    if (R.modules?.includes("commandes")) {
      if (chemin === "/patron/commandes" && req.method === "GET") {
        const l = [...this.sql.exec("SELECT * FROM cmd ORDER BY cree DESC LIMIT 200")].map(r => this.vueCmd(r, true));
        const stock = this.catalogue().map(a => Object.assign({ id: a.id, nom: a.nom }, this.stockDe(a)));
        return json({ commandes: l, stock });
      }
      if (chemin === "/patron/statut" && req.method === "POST") {
        const etapes = this.cmdStatuts(), st = String(b.statut || "");
        if (!etapes.includes(st) && st !== "refusee") return err("statut", "Statut invalide.");
        const k = une(this.sql, "SELECT * FROM cmd WHERE num=?", String(b.numero || ""));
        if (!k) return err("introuvable", "Commande introuvable.", 404);
        if (k.st === "annulee" || k.st === "refusee") return err("close", "Cette commande est déjà fermée.", 409);
        if (st === "refusee") this.rendreStock(JSON.parse(k.articles || "[]"));
        this.sql.exec("UPDATE cmd SET st=?, motif=?, maj=? WHERE num=?", st, txt(b.motif, 160), this.now(), k.num);
        const mots = { acceptee: "acceptée, on la prépare", prete: "prête, vous pouvez venir la chercher", remise: "remise, merci !", refusee: "refusée" + (b.motif ? " : " + txt(b.motif, 100) : "") };
        return json({ ok: true, sms: this.sms(k.tel, `${R.nom || ""} : commande ${k.num} ${mots[st] || st}.`) });
      }
      if (chemin === "/patron/stock" && req.method === "POST") {
        const a = this.catalogue().find(x => x.id === String(b.id || ""));
        if (!a) return err("article", "Article inconnu.", 404);
        this.stockDe(a);
        if (b.reste != null) this.sql.exec("UPDATE stock SET reste=?, epuise=0, maj=? WHERE id=?", Math.max(-1, Math.floor(+b.reste)), this.now(), a.id);
        if (b.epuise != null) this.sql.exec("UPDATE stock SET epuise=?, maj=? WHERE id=?", b.epuise ? 1 : 0, this.now(), a.id);
        return json(Object.assign({ ok: true, id: a.id }, this.stockDe(a)));
      }
    }
    if (chemin === "/patron/rendez-vous" && req.method === "POST") {
      const min = Math.max(0, Math.min(120, Math.floor(+b.minutes || 0)));
      this.sql.exec("INSERT OR REPLACE INTO kv(k,v) VALUES('rdv',?)", String(min ? this.now() + min * 60e3 : 0));
      return json({ ok: true, ouverte: !!min, jusqua: min ? this.now() + min * 60e3 : 0 });
    }
    if (chemin === "/patron/numeros" && req.method === "GET") return json({ bloques: [...this.sql.exec("SELECT * FROM numbloque ORDER BY cree DESC")] });
    if (chemin === "/patron/bloquer-numero" && req.method === "POST") {
      const tel = this.telNorm(b.tel);
      if (!/^0\d{9}$/.test(tel)) return err("tel", "Numéro invalide.");
      if (b.debloquer) this.sql.exec("DELETE FROM numbloque WHERE tel=?", tel);
      else this.sql.exec("INSERT OR REPLACE INTO numbloque(tel,raison,cree) VALUES(?,?,?)", tel, txt(b.raison, 120), this.now());
      return json({ ok: true, tel, bloque: !b.debloquer });
    }
    if (R.modules?.includes("carte") && chemin === "/patron/carte" && req.method === "POST") {
      try { return json(Object.assign({ ok: true }, await this.carteEcrire(b))); }
      catch (e) { return err("carte", e.message || "Carte invalide."); }
    }
    if (R.modules?.includes("demandes")) {
      if (chemin === "/patron/photo" && req.method === "GET") {
        const p = une(this.sql, "SELECT type, data FROM photo WHERE num=? AND i=?", url.searchParams.get("numero") || "", +url.searchParams.get("i") || 0);
        if (!p) return err("introuvable", "Photo introuvable.", 404);
        return new Response(p.data, { headers: { "content-type": p.type, "cache-control": "private, no-store" } });
      }
      if (chemin === "/patron/demandes" && req.method === "GET") {
        return json({ demandes: [...this.sql.exec("SELECT * FROM dem ORDER BY cree DESC LIMIT 200")].map(r => this.vueDem(r, true)) });
      }
      if (chemin === "/patron/demande-statut" && req.method === "POST") {
        const st = String(b.statut || "");
        if (!this.demStatuts().includes(st) && st !== "refusee") return err("statut", "Statut invalide.");
        const d = une(this.sql, "SELECT * FROM dem WHERE num=?", String(b.numero || ""));
        if (!d) return err("introuvable", "Demande introuvable.", 404);
        if (d.st === "annulee") return err("close", "Cette demande a été annulée par le client.", 409);
        this.sql.exec("UPDATE dem SET st=?, motif=?, maj=? WHERE num=?", st, txt(b.motif, 160), this.now(), d.num);
        const mot = (R.demandes?.mots || {})[st] || (st === "refusee" ? "refusée" + (b.motif ? " : " + txt(b.motif, 100) : "") : st.replace(/_/g, " "));
        return json({ ok: true, sms: this.sms(d.tel, `${R.nom || ""} : demande ${d.num} ${mot}.`) });
      }
    }
    // démo seulement : tout remettre à zéro avant un rendez-vous
    if (chemin === "/patron/remise-a-zero" && req.method === "POST" && R.demo) {
      for (const t of ["resa", "blocage", "fermee", "stock", "cmd", "dem", "photo", "numbloque", "kv", "cphoto", "limites", "journal", "rdv"]) this.sql.exec("DELETE FROM " + t);
      return json({ ok: true });
    }
    return err("route", "Adresse inconnue.", 404);
  }

  async fetch(req) {
    this.etab = req.headers.get("x-etab") || "";
    this.menage();
    const chemin = req.headers.get("x-chemin") || "/";
    const ip = req.headers.get("x-ip") || "?";
    const url = new URL(req.url);
    let b = {};
    if (req.method === "POST") { try { b = await req.json(); } catch (_) { return err("json", "Demande illisible."); } }
    const mods = this.R.modules || [];
    // démo au nom d'un vrai commerce : fermée par défaut, pour qu'aucune vraie demande d'un vrai client n'arrive chez nous.
    // Lilian l'ouvre seulement en rendez-vous (espace patron → patron/rendez-vous), pour 2 h au plus.
    const ecrit = req.method === "POST" && ["/bloquer", "/reserver", "/groupe", "/commander", "/demande", "/agenda/reserver"].includes(chemin);
    if (ecrit && this.R.vrai_commerce && !this.rdvOuvert())
      return err("demo_fermee", `Ceci est une démonstration préparée par Agence LDR, ce n'est pas le site officiel de ${this.R.nom || "ce commerce"}. Rien ne lui est envoyé : pour le joindre, contactez-le directement.`, 423);
    if (chemin === "/infos" && req.method === "GET") return json({ nom: this.R.nom || "", modules: mods, demo: !!this.R.demo,
      vrai_commerce: !!this.R.vrai_commerce, ouverte: !this.R.vrai_commerce || this.rdvOuvert(),
      services: this.R.reservations?.services, noms: this.R.reservations?.noms || {}, etapes: { commandes: mods.includes("commandes") ? this.cmdStatuts() : undefined, demandes: mods.includes("demandes") ? this.demStatuts() : undefined } });
    if (chemin.startsWith("/patron/")) return this.patron(chemin, req, url, b, ip);
    let r = null;
    if (mods.includes("agenda")) r = await this.agenda.client(chemin, req, url, b, ip);
    if (!r && mods.includes("reservations")) r = await this.reservations(chemin, req, url, b, ip);
    if (!r && mods.includes("commandes")) r = await this.commandes(chemin, req, url, b, ip);
    if (!r && mods.includes("carte")) r = await this.carte(chemin, req, url);
    if (!r && mods.includes("demandes")) r = await this.demandes(chemin, req, url, b, ip);
    if (!r) r = await this.communs(chemin, req, url, b);
    return r || err("route", "Adresse inconnue.", 404);
  }
}
