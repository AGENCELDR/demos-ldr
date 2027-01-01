// Module « agenda » : un vrai agenda de rendez-vous (coiffeur, institut, toiletteur, garage…).
// Chaque rendez-vous a sa vraie durée (30 min à 9 h) ; une personne ne peut jamais avoir deux clients en même temps.
// C'est le serveur qui calcule la durée et le prix, d'après clients/<id>.json et les prix changés par le patron.
//
// Réglages (clients/<id>.json → agenda) :
//   pas: 30, horizon_jours: 120, feries: ["01-01"], horaires: {"2":[540,1140]}  (0 = dimanche, minutes depuis minuit)
//   qui: {helene:{n:"Hélène", repos:[3], pause:[720,60], fait:["femme","couleur"]}}
//   prestations: {courte:{n:"Court et souple", c:"femme", du:45, px:[46]}}      (px : un prix par longueur)
//   remise: 0.1 (places d'aujourd'hui et de demain, quand le patron l'allume), adresse, tel
//
// Client   GET /agenda  ·  POST /agenda/reserver  ·  GET /agenda/suivi?no=&cle=  ·  POST /agenda/annuler  ·  POST /agenda/demande
// Patron   GET /patron/agenda  ·  POST /patron/agenda/noter | changer | reglages | lien | effacer
// Calendrier du téléphone (Google Agenda, iPhone, Outlook) : GET /agenda/<jeton secret>.ics

const FUSEAU = "Europe/Paris";
const jourOk = j => { if (!/^\d{4}-\d{2}-\d{2}$/.test(j || "")) return false; const d = new Date(j + "T12:00:00Z"); return !isNaN(d) && d.toISOString().slice(0, 10) === j; };
const semaine = j => new Date(j + "T12:00:00Z").getUTCDay();
const plusJours = (j, n) => new Date(Date.parse(j + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
// l'heure du salon, pas celle du serveur
export function ici(ms) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: FUSEAU, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  return { jour: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
export function enUTC(jour, min) {
  const brut = Date.parse(jour + "T00:00:00Z") + min * 60e3;
  let t = brut;
  for (let i = 0; i < 2; i++) { const v = ici(t); t += brut - (Date.parse(v.jour + "T00:00:00Z") + v.min * 60e3); }
  return t;
}
const une = (sql, q, ...a) => [...sql.exec(q, ...a)][0];

export const TABLES_AGENDA = `
  CREATE TABLE IF NOT EXISTS rdv(no TEXT PRIMARY KEY, cle TEXT, jour TEXT, who TEXT, t INTEGER, du INTEGER, items TEXT, nom TEXT, tel TEXT,
    total REAL, test TEXT, main INTEGER, vu INTEGER, ann INTEGER, par TEXT, cree INTEGER, maj INTEGER);
  CREATE INDEX IF NOT EXISTS rdv_jour ON rdv(jour, who);`;

export class Agenda {
  constructor(boutique, outils) { this.b = boutique; this.sql = boutique.sql; Object.assign(this, outils); }   // outils : json, err, txt, alea, telOk
  get A() { return this.b.R.agenda || {} }
  now() { return this.b.now() }
  kv(k, v) {
    if (v === undefined) return une(this.sql, "SELECT v FROM kv WHERE k=?", k)?.v;
    this.sql.exec("INSERT OR REPLACE INTO kv(k,v) VALUES(?,?)", k, String(v));
  }
  version() { return +(this.kv("ag_v") || 0) }
  touche() { this.kv("ag_v", Math.max(this.now(), this.version() + 1)) }
  menage() {
    const auj = ici(this.now()).jour;
    this.sql.exec("DELETE FROM rdv WHERE jour<?", plusJours(auj, -(this.b.R.conservation_jours || 60)));
    if (this.b.R.demo) this.sql.exec("DELETE FROM rdv WHERE cree<?", this.now() - 2 * 864e5);   // démo : tout s'efface au bout de 2 jours
  }

  // ---------- réglages du patron : prix, remise, congés, heures bloquées ----------
  reglages() {
    let r; try { r = JSON.parse(this.kv("ag_reglages") || "{}"); } catch (_) { r = {}; }
    return { prix: r.prix || {}, promo: r.promo ?? !!this.A.promo_depart, abs: r.abs || {}, bloc: r.bloc || [], fait: r.fait || {}, ote: r.ote || {} };
  }
  ecrireReglages(x) {
    const P = this.A.prestations, Q = this.A.qui, auj = ici(this.now()).jour, hier = plusJours(auj, -31);
    const vrais = (o, ok) => Object.fromEntries(Object.entries(o && typeof o === "object" && !Array.isArray(o) ? o : {}).filter(([k, v]) => v && ok(k)).slice(0, 600).map(([k]) => [k, true]));
    const date = k => jourOk(k.slice(0, 10)) && k.slice(0, 10) >= hier && k.length < 40;
    const prix = {};
    for (const [id, l] of Object.entries(x.prix || {})) if (Object.hasOwn(P, id) && Array.isArray(l) && l.length === P[id].px.length && l.every(n => Number.isFinite(n) && n >= 0 && n <= 2000)) prix[id] = l.map(n => Math.round(n * 100) / 100);
    const bloc = (Array.isArray(x.bloc) ? x.bloc : []).filter(b => b && jourOk(b.date) && b.date >= hier && Object.hasOwn(Q, b.w) && Number.isInteger(b.t) && b.t >= 0 && b.du > 0 && b.t + b.du <= 1440).slice(0, 400)
      .map(b => ({ date: b.date, w: b.w, t: b.t, du: Math.round(b.du), bl: 1 }));
    return { prix, promo: !!x.promo, abs: vrais(x.abs, date), bloc, fait: vrais(x.fait, date), ote: vrais(x.ote, date) };
  }

  // ---------- la règle : cette place est-elle libre ? ----------
  items(l) {
    const P = this.A.prestations;
    if (!Array.isArray(l) || !l.length || l.length > 6) return null;
    const out = [];
    for (const i of l) { if (!i || !Object.hasOwn(P, i.id)) return null; out.push({ id: i.id, L: Math.max(0, Math.min(P[i.id].px.length - 1, Math.floor(+i.L || 0))) }); }
    return out;
  }
  duree(items) { return items.reduce((s, i) => s + this.A.prestations[i.id].du, 0) }
  prix(items, jour, patron) {
    const r = this.reglages(), P = this.A.prestations, auj = ici(this.now()).jour;
    const s = items.reduce((a, i) => a + (r.prix[i.id] || P[i.id].px)[i.L], 0);
    return !patron && r.promo && jour <= plusJours(auj, 1) ? s - Math.round(s * (this.A.remise || 0)) : s;
  }
  // rend "" si la place est libre, sinon la raison. « sauf » : rendez-vous qu'on est en train de déplacer
  raison({ jour, who, t, du, sauf = [], patron }) {
    const A = this.A, q = A.qui[who], n = ici(this.now());
    if (!jourOk(jour) || !q || !Number.isInteger(t) || t % (A.pas || 30)) return "creneau";
    if (jour < n.jour || jour > plusJours(n.jour, A.horizon_jours || 120)) return "creneau";
    if (jour === n.jour && t < (patron ? n.min - 30 : n.min)) return "passe";
    const h = A.horaires[semaine(jour)];
    if (!h || (A.feries || []).includes(jour.slice(5)) || (q.repos || []).includes(semaine(jour)) || t < h[0] || t + du > h[1]) return "ferme";
    const r = this.reglages(), touche = (a, d) => t < a + d && t + du > a;
    if (r.abs[jour + who]) return "conge";
    if (q.pause && touche(q.pause[0], q.pause[1])) return "pause";
    if (r.bloc.some(b => b.date === jour && b.w === who && touche(b.t, b.du))) return "prise";
    for (const x of this.sql.exec("SELECT no, t, du FROM rdv WHERE jour=? AND who=? AND ann=0", jour, who)) if (!sauf.includes(x.no) && touche(x.t, x.du)) return "prise";
    return "";
  }
  refus(r) {
    const m = { prise: "Cette place vient d'être prise.", passe: "Cette heure est déjà passée.", ferme: "C'est fermé à cette heure-là.", conge: "Cette personne est en congé ce jour-là.", pause: "C'est l'heure de la pause." };
    return this.err(r === "creneau" ? "creneau" : "prise", m[r] || "Jour ou heure invalide.", r === "creneau" ? 400 : 409, { raison: r });
  }
  vue(r) {
    return { no: r.no, date: r.jour, who: r.who, t: r.t, du: r.du, items: JSON.parse(r.items), nom: r.nom, tel: r.tel, total: r.total, test: r.test || "", main: r.main, vu: r.vu, ann: r.ann, par: r.par || "", cree: r.cree };
  }

  // Tout se passe d'une traite, sans attente au milieu : deux téléphones ne peuvent pas passer en même temps.
  poser(b, patron) {
    const items = this.items(b.items), nom = this.txt(b.nom, 60), tel = this.txt(b.tel, 20), who = String(b.who || ""), t = b.t, jour = String(b.date || "");
    if (!items) return this.err("prestation", "Prestation inconnue. Rechargez la page.");
    if (!Object.hasOwn(this.A.qui, who)) return this.err("creneau", "Personne inconnue.");
    if (items.some(i => !(this.A.qui[who].fait || []).includes(this.A.prestations[i.id].c))) return this.err("prestation", "Cette personne ne fait pas cette prestation.");
    if (nom.length < 2) return this.err("coord", "Il manque le nom.");
    const chiffres = tel.replace(/\D/g, "");
    if (patron ? chiffres && chiffres.length < 10 : chiffres.length < 10 || chiffres.length > 15) return this.err("coord", "Il faut dix chiffres.");
    if (!patron && this.b.bloqueTel(tel)) return this.b.refusBloque();
    // un client qui déplace son rendez-vous donne l'ancien numéro ET sa clé : l'ancien est rendu en même temps
    const vieux = b.dep ? une(this.sql, "SELECT * FROM rdv WHERE no=? AND ann=0", String(b.dep.no || "")) : null;
    if (b.dep && (!vieux || (!patron && vieux.cle !== b.dep.cle))) return this.err("introuvable", "Ce rendez-vous n'existe plus.", 404);
    const du = this.duree(items), r = this.raison({ jour, who, t, du, sauf: vieux ? [vieux.no] : [], patron });
    if (r) return this.refus(r);
    const no = this.b.numero(), cle = this.alea(12), n = this.now(), total = this.prix(items, jour, patron);
    const test = jourOk(b.test) && b.test < jour ? b.test : "";
    if (vieux) this.sql.exec("UPDATE rdv SET ann=1, par=?, maj=? WHERE no=?", patron ? "salon" : "client", n, vieux.no);
    this.sql.exec("INSERT INTO rdv(no,cle,jour,who,t,du,items,nom,tel,total,test,main,vu,ann,par,cree,maj) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,0,'',?,?)",
      no, cle, jour, who, t, du, JSON.stringify(items), nom, tel, total, test, patron ? 1 : 0, patron ? 1 : 0, n, n);
    this.touche();
    return this.json({ no, cle, total, du });
  }

  async client(chemin, req, url, b, ip) {
    const auj = ici(this.now()).jour;
    if (chemin === "/agenda" && req.method === "GET") {
      const v = this.version();
      if (+url.searchParams.get("v") === v && v) return this.json({ v, pareil: true });
      const r = this.reglages();
      // vu de dehors : seulement « pris », jamais un nom ni un numéro
      return this.json({ v, pris: [...this.sql.exec("SELECT jour, who, t, du FROM rdv WHERE jour>=? AND ann=0", auj)].map(x => ({ date: x.jour, who: x.who, t: x.t, du: x.du })),
        reglages: { prix: r.prix, promo: r.promo, abs: r.abs, bloc: r.bloc, ote: r.ote } });
    }
    if (chemin === "/agenda/reserver" && req.method === "POST") {
      if (!this.b.limite("ag:" + ip, 12)) return this.err("trop", "Trop de réservations depuis cet appareil, appelez le salon.", 429);
      return this.poser(b, false);
    }
    if (chemin === "/agenda/suivi" && req.method === "GET") {
      const x = une(this.sql, "SELECT * FROM rdv WHERE no=? AND cle=?", url.searchParams.get("no") || "", url.searchParams.get("cle") || "");
      return x ? this.json(this.vue(x)) : this.err("introuvable", "Introuvable.", 404);
    }
    if (chemin === "/agenda/annuler" && req.method === "POST") {
      const x = une(this.sql, "SELECT * FROM rdv WHERE no=? AND cle=?", String(b.no || ""), String(b.cle || ""));
      if (!x) return this.err("introuvable", "Introuvable.", 404);
      if (!x.ann) { this.sql.exec("UPDATE rdv SET ann=1, par='client', maj=? WHERE no=?", this.now(), x.no); this.touche(); }
      return this.json({ ok: true });
    }
    const f = chemin.match(/^\/agenda\/([0-9a-f]{32})\.ics$/);
    if (f && req.method === "GET") {
      if (f[1] !== this.kv("ag_jeton")) return this.err("introuvable", "Ce lien n'existe plus.", 404);
      const qui = url.searchParams.get("qui");
      return new Response(this.ics(qui && Object.hasOwn(this.A.qui, qui) ? qui : ""), { headers: { "content-type": "text/calendar; charset=utf-8", "cache-control": "private, max-age=60", "content-disposition": 'inline; filename="agenda.ics"' } });
    }
    return null;
  }

  async patron(chemin, req, url, b) {
    if (chemin === "/patron/agenda" && req.method === "GET") {
      const v = this.version();
      if (+url.searchParams.get("v") === v && v) return this.json({ v, pareil: true });
      return this.json({ v, rdv: [...this.sql.exec("SELECT * FROM rdv WHERE jour>=? ORDER BY jour, t", plusJours(ici(this.now()).jour, -31))].map(x => this.vue(x)), reglages: this.reglages() });
    }
    if (chemin === "/patron/agenda/noter" && req.method === "POST") return this.poser(b, true);
    if (chemin === "/patron/agenda/changer" && req.method === "POST") {
      const x = une(this.sql, "SELECT * FROM rdv WHERE no=?", String(b.no || "")), q = b.quoi || {};
      if (!x) return this.err("introuvable", "Ce rendez-vous n'existe plus.", 404);
      if (q.ann) this.sql.exec("UPDATE rdv SET ann=1, par='salon', vu=1, maj=? WHERE no=?", this.now(), x.no);
      else if (q.date != null || q.t != null || q.who != null) {
        const jour = String(q.date ?? x.jour), t = q.t ?? x.t, who = String(q.who ?? x.who);
        if (x.ann) return this.err("introuvable", "Ce rendez-vous a été annulé.", 404);
        if (!Object.hasOwn(this.A.qui, who) || JSON.parse(x.items).some(i => !(this.A.qui[who].fait || []).includes(this.A.prestations[i.id]?.c))) return this.err("prestation", "Cette personne ne fait pas cette prestation.");
        const r = this.raison({ jour, who, t, du: x.du, sauf: [x.no], patron: true });
        if (r) return this.refus(r);
        this.sql.exec("UPDATE rdv SET jour=?, t=?, who=?, vu=1, maj=? WHERE no=?", jour, t, who, this.now(), x.no);
      } else if (q.vu) this.sql.exec("UPDATE rdv SET vu=1, maj=? WHERE no=?", this.now(), x.no);
      else return this.err("quoi", "Rien à changer.");
      this.touche();
      return this.json({ ok: true });
    }
    if (chemin === "/patron/agenda/reglages" && req.method === "POST") {
      const t = JSON.stringify(this.ecrireReglages(b));
      if (t.length > 96 * 1024) return this.err("trop", "Trop de réglages.");
      this.kv("ag_reglages", t); this.touche();
      return this.json({ ok: true });
    }
    // l'adresse secrète à donner à Google Agenda, à l'iPhone ou à Outlook ; « nouveau » coupe l'ancienne
    if (chemin === "/patron/agenda/lien" && req.method === "POST") {
      let j = this.kv("ag_jeton");
      if (!j || b.nouveau) { j = this.alea(16); this.kv("ag_jeton", j); }
      return this.json({ chemin: `/api/${this.b.etab}/agenda/${j}.ics` });
    }
    if (chemin === "/patron/agenda/effacer" && req.method === "POST" && this.b.R.demo) {
      this.sql.exec("DELETE FROM rdv"); this.sql.exec("DELETE FROM kv WHERE k='ag_reglages'"); this.touche();
      return this.json({ ok: true });
    }
    return null;
  }

  // ---------- le calendrier, au format que lisent Google, Apple et Outlook ----------
  ics(qui) {
    const R = this.b.R, P = this.A.prestations, Q = this.A.qui;
    const z = ms => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const e = s => String(s ?? "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    // une ligne fait 75 octets au plus, sans couper une lettre accentuée
    const plie = l => { const out = []; let c = "", n = 0; for (const x of l) { const k = new TextEncoder().encode(x).length; if (n + k > 73) { out.push(c); c = " "; n = 1; } c += x; n += k; } out.push(c); return out.join("\r\n"); };
    const l = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Agence LDR//Agenda//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + e(R.nom + (qui ? " · " + Q[qui].n : "")), "X-WR-TIMEZONE:" + FUSEAU, "REFRESH-INTERVAL;VALUE=DURATION:PT15M", "X-PUBLISHED-TTL:PT15M"];
    for (const r of this.sql.exec("SELECT * FROM rdv WHERE ann=0 ORDER BY jour, t")) {
      if (qui && r.who !== qui) continue;
      const t = enUTC(r.jour, r.t), s = JSON.parse(r.items).map(i => P[i.id]?.n || i.id).join(" + ");
      l.push("BEGIN:VEVENT", `UID:${r.no}@${this.b.etab}.agence-ldr.fr`, "DTSTAMP:" + z(r.maj), "LAST-MODIFIED:" + z(r.maj), "DTSTART:" + z(t), "DTEND:" + z(t + r.du * 60e3),
        "SUMMARY:" + e(`${r.nom}, ${s}` + (qui ? "" : ` (${Q[r.who]?.n || r.who})`)), "DESCRIPTION:" + e([r.tel && "Téléphone : " + r.tel, r.total + " €", r.test && "Test d'allergie avant le " + r.test.split("-").reverse().join("/")].filter(Boolean).join("\n")), "LOCATION:" + e(this.A.adresse || R.nom), "END:VEVENT");
    }
    l.push("END:VCALENDAR");
    return l.map(plie).join("\r\n") + "\r\n";
  }
}
