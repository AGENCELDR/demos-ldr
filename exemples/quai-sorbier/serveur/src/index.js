// Réservations LDR : tables, groupes et espace patron, partagés entre tous les téléphones.
// Cloudflare Worker + un objet durable « Salle » par établissement (SQLite).
// Règle d'or : une table, un jour, un service = une seule réservation. Le serveur tranche, jamais le téléphone.
import { DurableObject } from "cloudflare:workers";

const BLOCAGE_MS = 10 * 60e3;          // le temps de saisir ses coordonnées et le code SMS
const ST = ["en_attente", "acceptee", "refusee", "annulee"];
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const err = (code, message, s = 400, plus) => json(Object.assign({ erreur: code, message }, plus || {}), s);
const alea = (n = 16) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, "0")).join("");
const txt = (s, n) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
const jourOk = j => /^\d{4}-\d{2}-\d{2}$/.test(j || "");
const servOk = s => s === "midi" || s === "soir";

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
    const etabs = (env.ETABLISSEMENTS || "").split(",").map(s => s.trim());
    if (!m) r = new Response("Réservations LDR", { status: 200 });
    else if (!etabs.includes(m[1])) r = err("inconnu", "Établissement inconnu.", 404);
    else {
      const stub = env.SALLE.get(env.SALLE.idFromName(m[1]));
      const h0 = new Headers(req.headers);
      h0.set("x-ip", req.headers.get("cf-connecting-ip") || "local");
      h0.set("x-chemin", m[2]);
      r = await stub.fetch(new Request(req, { headers: h0 }));
    }
    const h = new Headers(r.headers); for (const [k, v] of Object.entries(cors)) h.set(k, v);
    return new Response(r.body, { status: r.status, headers: h });
  },
};

export class Salle extends DurableObject {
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
      CREATE TABLE IF NOT EXISTS limites(cle TEXT PRIMARY KEY, n INTEGER, fen INTEGER);`);
  }
  now() { return Date.now() }
  menage() {
    const t = this.now();
    this.sql.exec("DELETE FROM blocage WHERE exp<?", t);
    this.sql.exec("DELETE FROM limites WHERE fen<?", t - 3600e3);
    // au bout de 60 jours, une réservation passée est effacée (données personnelles)
    this.sql.exec("DELETE FROM resa WHERE cree<?", t - 60 * 864e5);
  }
  limite(cle, max) {
    const t = this.now(), fen = Math.floor(t / 3600e3) * 3600e3;
    const r = [...this.sql.exec("SELECT n, fen FROM limites WHERE cle=?", cle)][0];
    if (r && r.fen === fen) { if (r.n >= max) return false; this.sql.exec("UPDATE limites SET n=n+1 WHERE cle=?", cle); }
    else this.sql.exec("INSERT OR REPLACE INTO limites(cle,n,fen) VALUES(?,1,?)", cle, fen);
    return true;
  }
  // tables occupées sur un créneau : réservations actives + blocages en cours + tables fermées par le patron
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
  patronOk(req) {
    const code = this.env.CODE_PATRON;
    const a = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    return !!code && a === code;
  }
  numero() {
    for (let i = 0; i < 20; i++) {
      const n = "QS-" + String(1000 + Math.floor(Math.random() * 9000));
      if (![...this.sql.exec("SELECT 1 FROM resa WHERE num=?", n)].length) return n;
    }
    return "QS-" + alea(3).toUpperCase();
  }
  vue(r, complet) {
    const o = { numero: r.num, genre: r.genre, jour: r.jour, service: r.service, heure: r.heure, table: r.tabl, tables: JSON.parse(r.tables || "[]"),
      personnes: r.pers, statut: r.st, motif: r.motif || "", cree: r.cree, maj: r.maj };
    if (complet) Object.assign(o, { prenom: r.prenom, tel: r.tel, email: r.email, detail: JSON.parse(r.detail || "{}") });
    return o;
  }

  async fetch(req) {
    this.menage();
    const chemin = req.headers.get("x-chemin") || "/";
    const ip = req.headers.get("x-ip") || "?";
    const url = new URL(req.url);
    let b = {};
    if (req.method === "POST") { try { b = await req.json(); } catch (_) { return err("json", "Demande illisible."); } }

    // ---- côté client ----
    if (chemin === "/dispo" && req.method === "GET") {
      const jour = url.searchParams.get("jour"), service = url.searchParams.get("service");
      if (!jourOk(jour) || !servOk(service)) return err("creneau", "Jour ou service invalide.");
      return json(Object.assign({ jour, service }, this.occupees(jour, service, url.searchParams.get("jeton"))));
    }
    if (chemin === "/bloquer" && req.method === "POST") {
      const { jour, service } = b, tabl = +b.table;
      if (!jourOk(jour) || !servOk(service) || !(tabl > 0 && tabl < 500)) return err("creneau", "Jour, service ou table invalide.");
      if (!this.limite("b:" + ip, 40)) return err("trop", "Trop d'essais, réessayez dans un moment.", 429);
      if (b.ancien) this.sql.exec("DELETE FROM blocage WHERE jeton=?", String(b.ancien));
      const o = this.occupees(jour, service);
      if (o.prises.includes(tabl) || o.bloquees.includes(tabl)) return err("prise", "Cette table vient d'être prise.", 409, o);
      const jeton = alea(), exp = this.now() + BLOCAGE_MS;
      this.sql.exec("INSERT INTO blocage(jeton,jour,service,tabl,exp) VALUES(?,?,?,?,?)", jeton, jour, service, tabl, exp);
      return json({ jeton, exp, minutes: BLOCAGE_MS / 60e3 });
    }
    if (chemin === "/liberer" && req.method === "POST") {
      this.sql.exec("DELETE FROM blocage WHERE jeton=?", String(b.jeton || ""));
      return json({ ok: true });
    }
    if (chemin === "/reserver" && req.method === "POST") {
      if (!this.limite("r:" + ip, 12)) return err("trop", "Trop de réservations depuis cet appareil, appelez le restaurant.", 429);
      const bl = [...this.sql.exec("SELECT * FROM blocage WHERE jeton=? AND exp>?", String(b.jeton || ""), this.now())][0];
      if (!bl) return err("expire", "Le temps de réservation est écoulé : la table a été relâchée. Choisissez-la à nouveau.", 410);
      const prenom = txt(b.prenom, 40), tel = txt(b.tel, 20), email = txt(b.email, 80);
      if (!prenom || !/^0[67]\d{8}$/.test(tel.replace(/\s/g, ""))) return err("coord", "Prénom et portable requis.");
      const num = this.numero(), cle = alea(12), t = this.now();
      this.sql.exec(`INSERT INTO resa(num,cle,genre,jour,service,heure,tabl,tables,pers,prenom,tel,email,detail,st,motif,cree,maj)
        VALUES(?,?,'table',?,?,?,?,'[]',?,?,?,?,?,'en_attente','',?,?)`,
        num, cle, bl.jour, bl.service, txt(b.heure, 30), bl.tabl, Math.max(1, Math.min(30, +b.personnes || 2)), prenom, tel, email,
        JSON.stringify({ rythme: txt(b.rythme, 40), offres: !!b.offres }), t, t);
      this.sql.exec("DELETE FROM blocage WHERE jeton=?", bl.jeton);
      return json({ numero: num, cle, statut: "en_attente" });
    }
    if (chemin === "/groupe" && req.method === "POST") {
      if (!this.limite("g:" + ip, 6)) return err("trop", "Trop de demandes depuis cet appareil, appelez le restaurant.", 429);
      const { jour, service } = b;
      if (!jourOk(jour) || !servOk(service)) return err("creneau", "Jour ou service invalide.");
      const tables = (Array.isArray(b.tables) ? b.tables : []).map(Number).filter(n => n > 0 && n < 500).slice(0, 12);
      const o = this.occupees(jour, service);
      const deja = tables.filter(n => o.prises.includes(n) || o.bloquees.includes(n));
      if (deja.length) return err("prise", "Une des tables vient d'être prise.", 409, Object.assign({ deja }, o));
      const prenom = txt(b.prenom, 40), tel = txt(b.tel, 20);
      if (!prenom || !/^0[67]\d{8}$/.test(tel.replace(/\s/g, ""))) return err("coord", "Prénom et portable requis.");
      const num = this.numero(), cle = alea(12), t = this.now();
      this.sql.exec(`INSERT INTO resa(num,cle,genre,jour,service,heure,tabl,tables,pers,prenom,tel,email,detail,st,motif,cree,maj)
        VALUES(?,?,'groupe',?,?,?,0,?,?,?,?,?,?,'en_attente','',?,?)`,
        num, cle, jour, service, txt(b.heure, 30), JSON.stringify(tables), Math.max(1, Math.min(80, +b.personnes || 8)), prenom, tel, txt(b.email, 80),
        JSON.stringify({ formule: txt(b.formule, 80), note: txt(b.note, 300) }), t, t);
      return json({ numero: num, cle, statut: "en_attente" });
    }
    if (chemin === "/suivi" && req.method === "GET") {
      const r = [...this.sql.exec("SELECT * FROM resa WHERE num=? AND cle=?", url.searchParams.get("numero") || "", url.searchParams.get("cle") || "")][0];
      if (!r) return err("introuvable", "Réservation introuvable.", 404);
      return json(this.vue(r));
    }
    if (chemin === "/annuler" && req.method === "POST") {
      const r = [...this.sql.exec("SELECT * FROM resa WHERE num=? AND cle=?", String(b.numero || ""), String(b.cle || ""))][0];
      if (!r) return err("introuvable", "Réservation introuvable.", 404);
      this.sql.exec("UPDATE resa SET st='annulee', motif='Annulée par le client', maj=? WHERE num=?", this.now(), r.num);
      return json({ ok: true, statut: "annulee" });
    }

    // ---- espace patron (code) ----
    if (chemin.startsWith("/patron/")) {
      if (!this.limite("p:" + ip, 120)) return err("trop", "Trop d'essais.", 429);
      if (!this.patronOk(req)) return err("code", "Code incorrect.", 401);
      if (chemin === "/patron/liste" && req.method === "GET") {
        const depuis = url.searchParams.get("depuis") || "0000-00-00";
        const l = [...this.sql.exec("SELECT * FROM resa WHERE jour>=? ORDER BY jour, service DESC, heure, cree", depuis)].map(r => this.vue(r, true));
        const fermees = [...this.sql.exec("SELECT * FROM fermee WHERE jour>=?", depuis)];
        return json({ reservations: l, fermees });
      }
      if (chemin === "/patron/decision" && req.method === "POST") {
        const st = b.decision === "acceptee" ? "acceptee" : b.decision === "refusee" ? "refusee" : null;
        if (!st) return err("decision", "Décision invalide.");
        const r = [...this.sql.exec("SELECT num FROM resa WHERE num=?", String(b.numero || ""))][0];
        if (!r) return err("introuvable", "Réservation introuvable.", 404);
        this.sql.exec("UPDATE resa SET st=?, motif=?, maj=? WHERE num=?", st, txt(b.motif, 160), this.now(), r.num);
        return json({ ok: true });
      }
      if (chemin === "/patron/fermer" && req.method === "POST") {
        const { jour, service } = b, tabl = +b.table;
        if (!jourOk(jour) || !servOk(service) || !(tabl > 0)) return err("creneau", "Créneau invalide.");
        if (b.ouvrir) this.sql.exec("DELETE FROM fermee WHERE jour=? AND service=? AND tabl=?", jour, service, tabl);
        else this.sql.exec("INSERT OR IGNORE INTO fermee(jour,service,tabl) VALUES(?,?,?)", jour, service, tabl);
        return json({ ok: true });
      }
    }
    return err("route", "Adresse inconnue.", 404);
  }
}
