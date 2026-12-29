/* VERIF-TEL · contre les fausses réservations et commandes, pour tous les métiers.
   Avant de confirmer : prénom + portable, puis un code reçu par SMS (une seule fois par numéro sur ce téléphone).
   Exemple : aucun SMS ne part, la page affiche le code. Version livrée : brancher envoyer()/verifier() sur le serveur (SMS via Brevo, comme Uno Pizza).
   Usage : VerifTel.demander(zoneHTML, { titre, bouton }, function (u) { u.prenom, u.tel, u.deja }) */
(function (w) {
  var CLE = "verif-tel-ok";
  function lire() { try { return JSON.parse(localStorage.getItem(CLE) || "[]") } catch (e) { return [] } }
  function noter(t) { try { var l = lire(); if (l.indexOf(t) < 0) l.push(t); localStorage.setItem(CLE, JSON.stringify(l)) } catch (e) {} }
  function net(t) { return String(t || "").replace(/[\s.\-]/g, "").replace(/^\+33/, "0") }
  function bon(t) { return /^0[67]\d{8}$/.test(t) }
  function beau(t) { return t.replace(/(\d\d)(?=\d)/g, "$1 ") }
  function h(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }
  var memo = { prenom: "", tel: "", email: "", offres: false };

  function demander(Z, o, fini) {
    o = o || {}; var code = "", tel = "", prenom = memo.prenom;
    function etape1(err) {
      Z.innerHTML = '<div class="vt"><p class="vt-t">' + h(o.titre || "Pour confirmer, votre portable") + '</p>' +
        '<p class="vt-s">Pour éviter les fausses réservations, on vérifie votre numéro par un code SMS. Une seule fois sur ce téléphone.</p>' +
        '<label class="vt-c"><span>Prénom</span><input type="text" autocomplete="given-name" value="' + h(prenom) + '"></label>' +
        '<label class="vt-c"><span>Portable</span><input type="tel" inputmode="tel" autocomplete="tel" placeholder="06 12 34 56 78" value="' + h(memo.tel) + '"></label>' +
        '<label class="vt-c"><span>E-mail</span><input type="email" inputmode="email" autocomplete="email" placeholder="prenom@exemple.fr" value="' + h(memo.email) + '"></label>' +
        '<p class="vt-conf">Vous recevrez une confirmation par SMS et par e-mail.</p>' +
        '<label class="vt-case"><input type="checkbox"' + (memo.offres ? " checked" : "") + '><span>J’accepte de recevoir les nouveautés et offres' + (o.commerce ? (" de " + h(o.commerce)).replace(/^ de Le /, " du ") : "") + '. Facultatif.</span></label>' +
        '<p class="vt-err" role="alert">' + h(err || "") + '</p><button type="button" class="vt-go">Recevoir mon code</button>' +
        '<p class="vt-rgpd">Vos coordonnées servent seulement à cette réservation. Vous pouvez les faire effacer à tout moment.</p></div>';
      var I = Z.querySelectorAll("input"), B = Z.querySelector(".vt-go");
      B.addEventListener("click", function () {
        prenom = I[0].value.trim(); tel = net(I[1].value); memo.prenom = prenom; memo.tel = I[1].value; memo.email = I[2].value.trim(); memo.offres = I[3].checked;
        if (!prenom) return etape1("Votre prénom, pour que le restaurant sache qui vient.");
        if (!bon(tel)) return etape1("Un numéro de portable : 10 chiffres, qui commence par 06 ou 07.");
        if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(memo.email)) return etape1("Une adresse e-mail valide, pour recevoir la confirmation.");
        if (lire().indexOf(tel) >= 0) return fini({ prenom: prenom, tel: beau(tel), email: memo.email, offres: memo.offres, deja: true });
        envoyer(); etape2("");
      });
      try { I[prenom ? 1 : 0].focus({ preventScroll: true }) } catch (e) {}
    }
    function envoyer() { code = String(1000 + Math.floor(Math.random() * 9000)) }
    function etape2(err, info) {
      Z.innerHTML = '<div class="vt"><p class="vt-t">Code envoyé au ' + h(beau(tel)) + '</p>' +
        '<p class="vt-ex">Exemple : aucun SMS ne part. Votre code est <b>' + code + '</b>.</p>' +
        '<label class="vt-c"><span>Code à 4 chiffres</span><input class="vt-code" inputmode="numeric" maxlength="4" autocomplete="one-time-code"></label>' +
        '<p class="vt-err" role="alert">' + h(err || "") + '</p><p class="vt-info" aria-live="polite">' + h(info || "") + '</p>' +
        '<button type="button" class="vt-go">' + h(o.bouton || "Valider et confirmer") + '</button>' +
        '<div class="vt-liens"><button type="button" class="vt-re">Renvoyer le code</button><button type="button" class="vt-ch">Changer de numéro</button></div></div>';
      var C = Z.querySelector(".vt-code");
      Z.querySelector(".vt-go").addEventListener("click", function () {
        var v = C.value.trim();
        if (!/^\d{4}$/.test(v)) return etape2("Le code fait 4 chiffres.");
        if (v !== code) return etape2("Ce n'est pas le bon code. Vérifiez le SMS, ou renvoyez le code.");
        noter(tel); fini({ prenom: prenom, tel: beau(tel), email: memo.email, offres: memo.offres, deja: false });
      });
      Z.querySelector(".vt-re").addEventListener("click", function () { envoyer(); etape2("", "Nouveau code envoyé.") });
      Z.querySelector(".vt-ch").addEventListener("click", function () { etape1("") });
      try { C.focus({ preventScroll: true }) } catch (e) {}
    }
    etape1("");
  }
  /* écran de confirmation, comme dans la vraie vie : numéro, statut, aperçu du SMS et de l'e-mail reçus, modifier/annuler, rappel la veille */
  function confirmation(Z, o, fermer) {
    var u = o.u || {};
    Z.innerHTML = '<div class="vt vt-fin"><p class="vt-t">' + h(o.titreNum || "Demande n°") + ' ' + h(o.numero) + '</p>' +
      '<p class="vt-statut"><i></i>' + h(o.statut || "Envoyée, en attente de confirmation") + '</p>' +
      '<p class="vt-s">' + h(o.resume || "") + '</p>' +
      '<ul class="vt-mentions"><li>Confirmation envoyée par SMS au ' + h(u.tel || "") + ' et par e-mail à ' + h(u.email || "") + '.</li>' +
      '<li>Rappel par SMS avant votre venue.</li><li>Un lien dans le SMS et l’e-mail pour modifier ou annuler, jusqu’à ' + h(o.annulation || "[à confirmer]") + '.</li></ul>' +
      '<div class="vt-apercus"><button type="button" class="vt-ap" aria-expanded="false" data-k="sms">Voir le SMS reçu</button><button type="button" class="vt-ap" aria-expanded="false" data-k="mail">Voir l’e-mail reçu</button></div>' +
      '<div class="vt-sms" hidden><p class="vt-de">' + h(o.commerce || "") + '</p><p></p></div>' +
      '<div class="vt-mail" hidden><p class="vt-de">De : ' + h(o.commerce || "") + ' · Objet : votre demande n° ' + h(o.numero) + '</p><p class="vt-mail-c"></p></div>' +
      '<p class="vt-demo">Exemple : aucun SMS ni e-mail n’est envoyé.</p><button type="button" class="vt-go vt-ok">C’est noté</button></div>';
    Z.querySelector(".vt-sms p:last-child").textContent = (o.commerce ? o.commerce + " : " : "") + "Bonjour " + (u.prenom || "") + ", demande n° " + o.numero + " bien reçue. " + (o.court || "") + " Modifier ou annuler : lien.exemple/" + o.numero;
    Z.querySelector(".vt-mail-c").textContent = "Bonjour " + (u.prenom || "") + ",\n\nNous avons bien reçu votre demande n° " + o.numero + ".\n" + (o.resume || "") + "\n\nVous recevrez un rappel avant votre venue. Pour modifier ou annuler, utilisez le lien de ce message.\n\n" + (o.commerce || "");
    Z.querySelectorAll(".vt-ap").forEach(function (b) { b.addEventListener("click", function () { var p = Z.querySelector(".vt-" + b.getAttribute("data-k")), o2 = p.hidden; p.hidden = !o2; b.setAttribute("aria-expanded", o2 ? "true" : "false") }) });
    Z.querySelector(".vt-ok").addEventListener("click", fermer);
  }
  /* numéro de demande lisible : préfixe + 4 chiffres */
  function numero(p) { return (p || "N") + "-" + String(1000 + Math.floor(Math.random() * 9000)) }
  w.VerifTel = { demander: demander, numero: numero, confirmation: confirmation };
})(window);

/* PLAN-RESA · composant générique Agence LDR (16/11/2026)
   Un plan vu de dessus, des éléments réservables (table, fauteuil, pont, salle…), des atouts filtrables,
   un état libre / pris, et une fiche de réservation. Tout vient de l'objet de données passé à PlanResa(config).
   Marche pour tous les métiers : seuls les données et les mots changent. Voir NOTICE.md. */
(function (w) {
  var NS = "http://www.w3.org/2000/svg";
  /* encart « vue 3D » : pousse vers l'Atelier 3D. Tout vient des données du métier (image, lignes, bouton). */
  function vue3dHtml(V) {
    function h(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }
    return '<button type="button" class="pr-3d-lien" aria-expanded="false" aria-controls="pr-3d">' + h(V.lien || "Voir en 3D") + '<span aria-hidden="true">→</span></button>' +
      '<div class="pr-3d" id="pr-3d" hidden><button type="button" class="pr-3d-fermer" aria-label="Fermer">×</button>' +
      '<figure><img src="' + h(V.image) + '" alt="' + h(V.alt || "") + '" loading="lazy"><figcaption>' + h(V.badge || "Exemple · données fictives") + '</figcaption></figure>' +
      '<div class="pr-3d-t"><small>' + h(V.sur || "") + '</small><b>' + h(V.titre || "") + '</b><ul>' + (V.lignes || []).map(function (l) { return "<li>" + h(l) + "</li>" }).join("") + '</ul>' +
      '<button type="button" class="pr-3d-btn"' + (V.data ? ' data-ex="' + h(V.data) + '"' : "") + '>' + h(V.bouton || "Demander mon devis") + '</button><em>' + h(V.mention || "") + '</em></div></div>';
  }
  function PlanResa(C) {
    var root = document.querySelector(C.cible), S = C.echelle || 26, OX = C.origine ? C.origine[0] : 0, OY = C.origine ? C.origine[1] : 0;
    var M = C.mots || {};
    function X(v) { return (v + OX) * S } function Y(v) { return (v + OY) * S }
    function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e }
    function txt(x, y, t, cls, rot) { var e = el("text", { x: x, y: y, "class": cls || "pr-lab" }); if (rot) e.setAttribute("transform", "rotate(" + rot + " " + x + " " + y + ")"); e.textContent = t; return e }
    /* squelette */
    var ET = M.etapes || ["Le jour", "La place", "Je confirme"];
    root.innerHTML = '<p class="pr-consigne"><b>' + (M.consigne || "Touchez une place libre pour la réserver") + '</b></p>' +
      '<ol class="pr-etapes">' + ET.map(function (t, i) { return '<li' + (i === 0 ? ' class="pr-ici"' : '') + '><i>' + (i + 1) + '</i>' + t + '</li>' }).join("") + '</ol>' +
      '<div class="pr-filtres" role="group" aria-label="' + (M.filtrer || "Filtrer") + '"></div><button type="button" class="pr-bulle" hidden></button><div class="pr-zone-plan"><svg class="pr-svg" role="img"></svg></div>' +
      '<div class="pr-libres"><p>' + (M.listeLibres || "Libres maintenant") + '</p><div class="pr-libres-l"></div></div>' +
      '<button type="button" class="pr-auto">' + (M.peuImporte || "Peu importe la place : choisissez pour moi") + '</button>' +
      '<div class="pr-leg"><span class="pr-l"><i></i>' + (M.libre || "Libre") + '</span><span class="pr-p"><i></i>' + (M.pris || "Pris") + '</span>' + (C.legende || "") + '<em>' + (M.mention || "") + '</em></div>' + (C.groupe ? '<button type="button" class="pr-gr-lien">' + (C.groupe.bouton || "Vous êtes un groupe ?") + '</button>' : "") + (C.vue3d ? vue3dHtml(C.vue3d) : "");
    if (C.vue3d) { var b3 = root.querySelector(".pr-3d-lien"), p3 = root.querySelector(".pr-3d");
      b3.addEventListener("click", function () { var o = p3.hidden; p3.hidden = !o; b3.setAttribute("aria-expanded", o ? "true" : "false"); if (o) p3.scrollIntoView({ behavior: "smooth", block: "nearest" }) });
      root.querySelector(".pr-3d-fermer").addEventListener("click", function () { p3.hidden = true; b3.setAttribute("aria-expanded", "false"); b3.focus() }) }
    var svg = root.querySelector("svg"); svg.setAttribute("viewBox", "0 0 " + C.taille[0] * S + " " + C.taille[1] * S); svg.setAttribute("aria-label", M.plan || "Plan");
    /* décor */
    (C.decor || []).forEach(function (d) {
      var t = d.type;
      if (t === "eau" || t === "zone" || t === "piece") el("rect", { x: X(d.x), y: Y(d.y), width: d.l * S, height: d.h * S, rx: d.arrondi || 3, "class": "pr-" + t });
      else if (t === "mur" || t === "comptoir") el("path", { d: "M" + d.points.map(function (p) { return X(p[0]) + " " + Y(p[1]) }).join(" L") + (d.ferme ? " Z" : ""), "class": "pr-" + t });
      else if (t === "baie" || t === "demimur" || t === "cloison" || t === "ouverture") el("line", { x1: X(d.de[0]), y1: Y(d.de[1]), x2: X(d.a[0]), y2: Y(d.a[1]), "class": "pr-" + t });
      else if (t === "marche") { el("rect", { x: X(d.x), y: Y(d.y), width: d.l * S, height: d.h * S, "class": "pr-marche" }) }
      else if (t === "bloc") el("rect", { x: X(d.x), y: Y(d.y), width: d.l * S, height: d.h * S, rx: 2, "class": "pr-bloc" });
      else if (t === "porte") { var r = d.r * S, x = X(d.x), y = Y(d.y); el("path", { d: "M" + x + " " + y + " a" + r + " " + r + " 0 0 " + (d.sens || 0) + " " + d.dx * S + " " + d.dy * S, "class": "pr-porte" }) }
      /* type "texte" : une étiquette seule */
      if (d.label) txt(X(d.lx != null ? d.lx : d.x), Y(d.ly != null ? d.ly : d.y), d.label, d.classe || "pr-lab", d.rot);
    });
    /* hachures de la marche */
    var defs = el("defs", {}), pt = el("pattern", { id: "pr-hach", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs); el("line", { x1: 0, y1: 0, x2: 0, y2: 6, "class": "pr-hachure" }, pt);
    /* éléments réservables */
    var E = C.elements, pris = {}, filtre = "", choisi = null;
    (C.prisAuDepart || []).forEach(function (n) { pris[n] = 1 });
    E.forEach(function (e) {
      var g = el("g", { "class": "pr-e", tabindex: 0, role: "button" }); e.g = g;
      var cx = X(e.x), cy = Y(e.y), f = e.forme;
      var rx = (f === "rond" ? e.r : e.l / 2) * S, ry = (f === "rond" ? e.r : e.h / 2) * S;
      el("rect", { x: cx - Math.max(rx + 10, 22), y: cy - Math.max(ry + 10, 22), width: 2 * Math.max(rx + 10, 22), height: 2 * Math.max(ry + 10, 22), fill: "transparent" }, g);
      if (C.sieges && e.places) sieges(g, e, cx, cy, rx, ry);
      if (f === "rond") el("circle", { cx: cx, cy: cy, r: rx, "class": "pr-forme" }, g);
      else if (f === "ovale") el("ellipse", { cx: cx, cy: cy, rx: rx, ry: ry, "class": "pr-forme" }, g);
      else el("rect", { x: cx - rx, y: cy - ry, width: 2 * rx, height: 2 * ry, rx: 3, "class": "pr-forme" }, g);
      var t = el("text", { x: cx, y: cy, "class": "pr-num" }, g); t.textContent = e.n;
      var px = f === "rond" ? cx + (rx + 4) * .72 : cx + rx + 2, py = f === "rond" ? cy - (ry + 4) * .72 : cy - ry - 2;
      el("circle", { cx: px, cy: py, r: 5.5, "class": "pr-plus-o" }, g); el("path", { d: "M" + (px - 2.5) + " " + py + "h5M" + px + " " + (py - 2.5) + "v5", "class": "pr-plus" }, g);
      g.addEventListener("click", function () { ouvrir(e) });
      g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ouvrir(e) } });
    });
    function sieges(g, e, cx, cy, rx, ry) {
      var d = 0.32 * S, p = e.places, i;
      function s(x, y) { el("circle", { cx: x, cy: y, r: 3.4, "class": "pr-siege" }, g) }
      if (e.forme === "rond" || e.forme === "ovale") { for (i = 0; i < p; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / p; s(cx + (rx + d) * Math.cos(a), cy + (ry + d) * Math.sin(a)) } return }
      var long = rx >= ry, n = p, bouts = 0;
      if (p % 2 === 1 || (p >= 4 && p <= 4 && !long && rx === ry)) bouts = 0;
      if (rx === ry && p === 4) { s(cx - rx - d, cy); s(cx + rx + d, cy); s(cx, cy - ry - d); s(cx, cy + ry + d); return }
      if (rx === ry && p === 2) { s(cx - rx - d, cy); s(cx + rx + d, cy); return }
      if (p > 4 && (p % 2 === 1)) bouts = 1;
      var parCote = Math.floor((n - bouts) / 2);
      for (i = 0; i < parCote; i++) {
        var k = (i + .5) / parCote;
        if (long) { s(cx - rx + k * 2 * rx, cy - ry - d); s(cx - rx + k * 2 * rx, cy + ry + d) } else { s(cx - rx - d, cy - ry + k * 2 * ry); s(cx + rx + d, cy - ry + k * 2 * ry) }
      }
      if (bouts) { if (long) s(cx + rx + d, cy); else s(cx, cy + ry + d) }
    }
    /* filtres */
    var fz = root.querySelector(".pr-filtres");
    [["", M.tous || "Tous"]].concat(Object.keys(C.atouts).map(function (k) { return [k, C.atouts[k]] })).forEach(function (a, i) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = a[1]; b.setAttribute("aria-pressed", i ? "false" : "true");
      b.addEventListener("click", function () { fz.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false") }); filtre = a[0]; maj() });
      fz.appendChild(b);
    });
    function zone(e) { return e.atouts && e.atouts.length ? C.atouts[e.atouts[0]] : (M.sansAtout || "") }
    var HA = null, BU = root.querySelector(".pr-bulle"), LL = root.querySelector(".pr-libres-l"), montre = null, touche = false;
    function bulle() {
      if (touche || choisi) { BU.hidden = true; if (HA) HA.style.display = "none"; return }
      if ((!montre || pris[montre.n]) && C.montrer) montre = E.filter(function (e) { return e.n === C.montrer && !pris[e.n] })[0];
      if (!montre || pris[montre.n]) montre = E.filter(function (e) { return !pris[e.n] && !(GR && GR.mode) }).sort(function (a, b) { return ((b.atouts || []).length - (a.atouts || []).length) || (Math.abs(a.places - 4) - Math.abs(b.places - 4)) })[0];
      if (!montre) { BU.hidden = true; if (HA) HA.style.display = "none"; return }
      if (HA) HA.style.display = "";
      BU.innerHTML = '<i aria-hidden="true"></i><b>' + (M.suggestion || "Par exemple") + ' : ' + (M.element || "") + ' ' + montre.n + '</b><span>' + (M.libreBulle || M.libre || "Libre") + (montre.places ? ' · ' + montre.places + ' ' + (M.places || "places") : '') + '</span><em>' + (M.reserver || "Réserver") + ' →</em>';
      if (!HA) HA = el("circle", { "class": "pr-halo", "aria-hidden": "true" });
      var f = montre.forme, rr = (f === "rond" ? montre.r : Math.max(montre.l, montre.h) / 2) * S + 14;
      HA.setAttribute("cx", X(montre.x)); HA.setAttribute("cy", Y(montre.y)); HA.setAttribute("r", rr);
      BU.setAttribute("aria-label", (M.element || "") + " " + montre.n + ", " + (M.libre || "libre") + ", " + (M.reserver || "réserver")); BU.hidden = false;
    }
    BU.addEventListener("click", function () { if (montre) ouvrir(montre) });
    function liste() {
      if (!LL) return; var L = E.filter(function (e) { return !pris[e.n] && (!filtre || (e.atouts || []).indexOf(filtre) >= 0) });
      LL.innerHTML = ""; L.forEach(function (e) { var b = document.createElement("button"); b.type = "button"; b.innerHTML = '<b>' + e.n + '</b>' + (e.places ? e.places + ' pl.' : '') + '<small>' + zone(e) + '</small>'; b.setAttribute("aria-label", (M.element || "") + " " + e.n + ", " + (e.places || "") + " " + (M.places || "") + ", " + zone(e)); b.addEventListener("click", function () { ouvrir(e) }); LL.appendChild(b) });
    }
    function maj() {
      bulle(); liste();
      E.forEach(function (e) {
        var p = !!pris[e.n];
        e.g.setAttribute("class", "pr-e " + (p ? "pr-pris" : "pr-libre") + (choisi === e ? " pr-choisi" : "") + (GR && GR.sel[e.n] ? " pr-groupe" : "") +  (filtre && (e.atouts || []).indexOf(filtre) < 0 ? " pr-estompe" : ""));
        e.g.setAttribute("aria-label", (M.element || "Élément") + " " + e.n + (e.places ? ", " + e.places + " " + (M.places || "places") : "") + ", " + zone(e) + ", " + (p ? M.pris || "pris" : M.libre || "libre"));
      });
    }
    /* fiche */
    var F = document.querySelector(C.fiche), V = document.querySelector(C.voile);
    function q(s) { return F.querySelector(s) }
    function ouvrir(e) {
      if (pris[e.n]) return; if (GR && GR.mode === "tables") { GR.basculer(e); return }
      touche = true; AUTO = false; q(".pr-f-a").hidden = false;
      choisi = e; maj(); q(".pr-msg").textContent = ""; razVerif();
      q(".pr-f-t").textContent = (M.element || "") + " " + e.n;
      q(".pr-f-z").textContent = zone(e) + (e.places ? " · " + e.places + " " + (M.places || "places") : "");
      var A = q(".pr-f-a"); A.innerHTML = ""; (e.atouts && e.atouts.length ? e.atouts : [null]).forEach(function (a) { var s = document.createElement("span"); s.textContent = a ? C.atouts[a] : (M.sansAtout || ""); A.appendChild(s) });
      /* nombre de personnes : jamais plus que les places */
      var R = q(".pr-r-p"); if (R) { R.innerHTML = ""; var max = e.places || 1, opts = []; for (var i = 1; i <= Math.min(max, 4); i++) opts.push(String(i)); if (max > 4) opts.push("5 à " + max);
        opts.forEach(function (o, i) { var b = document.createElement("button"); b.type = "button"; b.textContent = o; b.setAttribute("aria-pressed", i === Math.min(1, opts.length - 1) ? "true" : "false"); R.appendChild(b) }) }
      F.classList.add("pr-ouverte"); F.setAttribute("aria-hidden", "false"); if (V) V.classList.add("pr-on");
      setTimeout(function () { try { q(".pr-fermer").focus({ preventScroll: true }) } catch (x) {} }, 60);
    }
    var AUTO = false;
    root.querySelector(".pr-auto").addEventListener("click", function () {
      var big = E.filter(function (e) { return !pris[e.n] }).sort(function (a, b) { return b.places - a.places })[0]; if (!big) return;
      ouvrir(big); AUTO = true; choisi = null; maj();
      q(".pr-f-t").textContent = M.peuImporteTitre || "Peu importe la place"; q(".pr-f-z").textContent = M.peuImporteSous || "On vous propose la meilleure, surlignée sur le plan."; q(".pr-f-a").hidden = true;
      var R = q(".pr-r-p"); if (R) { R.innerHTML = ""; var mx = Math.min(big.places || 2, 6); for (var i = 1; i <= mx; i++) { var b = document.createElement("button"); b.type = "button"; b.textContent = i; b.setAttribute("aria-pressed", i === 2 ? "true" : "false"); R.appendChild(b) } }
    });
    function razVerif() { F.classList.remove("pr-verif-on"); var VZ = F.querySelector(".pr-verif"); if (VZ) VZ.innerHTML = "" }
    function fermer() { razVerif(); F.classList.remove("pr-ouverte"); F.setAttribute("aria-hidden", "true"); if (V) V.classList.remove("pr-on"); choisi = null; maj() }
    q(".pr-fermer").addEventListener("click", fermer); if (V) V.addEventListener("click", fermer);
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && F.classList.contains("pr-ouverte")) fermer() });
    F.querySelectorAll(".pr-rang").forEach(function (r) { r.addEventListener("click", function (ev) { var b = ev.target.closest("button"); if (!b) return; r.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false") }); q(".pr-msg").textContent = "" }) });
    q(".pr-valider").addEventListener("click", function () {
      if (AUTO) { var nb = parseInt((F.querySelector(".pr-r-p [aria-pressed=true]") || {}).textContent, 10) || 2;
        var best = E.filter(function (e) { return !pris[e.n] && e.places >= nb }).sort(function (a, b) { return (a.places - b.places) || ((b.atouts || []).length - (a.atouts || []).length) })[0];
        if (best) { choisi = best; maj(); q(".pr-f-t").textContent = (M.element || "") + " " + best.n; q(".pr-f-z").textContent = zone(best) + " · " + best.places + " " + (M.places || "places"); AUTO = false } }
      function v(s) { var b = F.querySelector(s + " [aria-pressed=true]"); return b ? (b.getAttribute("data-v") || b.textContent) : "" }
      /* rangées en plus, propres au métier : <div class="pr-rang" data-nom="..."> */
      var x = {}; F.querySelectorAll(".pr-rang[data-nom]").forEach(function (r) { x[r.getAttribute("data-nom")] = v('.pr-rang[data-nom="' + r.getAttribute("data-nom") + '"]') });
      var txt = (C.message || function () { return "" })(choisi, v(".pr-r-j"), v(".pr-r-h"), v(".pr-r-p"), x);
      /* vérification du portable avant de confirmer (verif-tel.js), sauf si verif: false */
      if (w.VerifTel && C.verif !== false) {
        var VZ = F.querySelector(".pr-verif"); if (!VZ) { VZ = document.createElement("div"); VZ.className = "pr-verif"; q(".pr-msg").before(VZ) }
        F.classList.add("pr-verif-on"); q(".pr-msg").textContent = "";
        w.VerifTel.demander(VZ, { titre: M.verifTitre || "Pour confirmer, vos coordonnées", bouton: M.verifBouton || "Valider et réserver", commerce: C.commerce }, function (u) {
          w.VerifTel.confirmation(VZ, { u: u, numero: w.VerifTel.numero(C.prefixe), commerce: C.commerce, statut: M.statut, annulation: C.annulation, resume: txt, court: (C.court || function () { return "" })(choisi, v(".pr-r-j"), v(".pr-r-h"), v(".pr-r-p"), x) }, fermer);
        });
        return;
      }
      q(".pr-msg").textContent = txt;
    });
    /* disponibilités qui bougent doucement (exemple) */
    if (C.direct) setInterval(function () {
      if (document.hidden) return; var c = E.filter(function (e) { return e !== choisi && !(GR && GR.sel[e.n]) }), e = c[Math.floor(Math.random() * c.length)], nb = Object.keys(pris).length;
      if (pris[e.n]) { if (nb > C.direct.min) delete pris[e.n] } else if (nb < C.direct.max) pris[e.n] = 1; maj();
    }, C.direct.ms || 5000);
    var GR = C.groupe ? groupe(C.groupe) : null;
    /* ---------- réservation de groupe (option, générique) ----------
       nombre + date -> éléments proposés sur le plan (ajustables) -> formules au choix -> demande écrite avec suivi */
    function groupe(G) {
      var T = { sel: {}, mode: "", nb: G.defaut || 10 }, J = G.jours || ["Demain"], P = document.createElement("div");
      P.className = "pr-gr"; P.setAttribute("role", "dialog"); P.setAttribute("aria-modal", "false"); P.setAttribute("aria-label", G.titre || "Groupe"); P.setAttribute("aria-hidden", "true");
      document.body.appendChild(P);
      function h(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }
      function places() { var n = 0; E.forEach(function (e) { if (T.sel[e.n]) n += e.places || 0 }); return n }
      function liste() { return E.filter(function (e) { return T.sel[e.n] }).map(function (e) { return e.n }) }
      function proposer() {
        T.sel = {}; var libres = E.filter(function (e) { return !pris[e.n] }), pref = G.prefere || [], tot = 0, pris1 = [];
        function bon(e) { return (e.atouts || []).some(function (a) { return pref.indexOf(a) >= 0 }) }
        /* d'abord une seule table assez grande dans la zone préférée, sinon on rapproche les tables */
        var une = libres.filter(function (e) { return bon(e) && e.places >= T.nb }).sort(function (a, b) { return a.places - b.places })[0];
        if (une) { T.sel[une.n] = 1; return }
        var depart = libres.filter(bon).sort(function (a, b) { return b.places - a.places })[0] || libres.sort(function (a, b) { return b.places - a.places })[0];
        if (!depart) return; T.sel[depart.n] = 1; tot = depart.places || 0; pris1.push(depart);
        while (tot < T.nb) {
          var reste = libres.filter(function (e) { return !T.sel[e.n] }); if (!reste.length) break;
          reste.sort(function (a, b) { function d(e) { return Math.min.apply(null, pris1.map(function (p) { return Math.hypot(p.x - e.x, p.y - e.y) })) - (bon(e) ? 2 : 0) } return d(a) - d(b) });
          T.sel[reste[0].n] = 1; tot += reste[0].places || 0; pris1.push(reste[0]);
        }
      }
      function stepper(cls, val, lab) { return '<div class="pr-gr-pas ' + cls + '"><button type="button" class="pr-gr-m" aria-label="Moins' + (lab ? " : " + h(lab) : "") + '">−</button><output>' + val + '</output><button type="button" class="pr-gr-p" aria-label="Plus' + (lab ? " : " + h(lab) : "") + '">+</button></div>' }
      function tete(t) { return '<div class="pr-gr-h"><b>' + h(t) + '</b><button type="button" class="pr-gr-x" aria-label="Fermer">×</button></div>' }
      function montrer(mode) {
        T.mode = mode; P.className = "pr-gr pr-gr-" + mode + " pr-gr-on"; P.setAttribute("aria-hidden", "false"); var html = "";
        if (mode === "debut") {
          html = tete(G.titre || "Réservation de groupe") + '<p class="pr-gr-s">' + h(G.intro || "") + '</p>' +
            '<p class="pr-gr-l">' + h(G.motNb || "Combien êtes-vous ?") + '</p>' + stepper("pr-gr-nb", T.nb, "personnes") +
            '<p class="pr-gr-l">' + h(G.motJour || "Quand ?") + '</p><div class="pr-gr-j">' + J.map(function (j, i) { return '<button type="button" aria-pressed="' + (j === T.jour || (!T.jour && !i)) + '">' + h(j) + '</button>' }).join("") + '</div>' +
            '<button type="button" class="pr-gr-go">' + h(G.motProposer || "Voir les places proposées") + '</button>';
        } else if (mode === "tables") {
          var pl = places(), l = liste(), manque = T.nb - pl;
          html = '<div class="pr-gr-barre"><div><b>' + (l.length ? h((M.elements || "Éléments") + " " + l.join(" + ")) : h(G.motAucune || "Touchez le plan")) + '</b><span>' + pl + ' ' + h(M.places || "places") + ' pour ' + T.nb + (manque > 0 ? ' · il manque ' + manque : '') + '</span><small>' + h(G.motAjuster || "Touchez le plan pour ajouter ou retirer.") + '</small></div>' +
            '<button type="button" class="pr-gr-go"' + (manque > 0 ? ' aria-disabled="true"' : '') + '>' + h(G.motSuite || "Continuer") + '</button></div>';
        } else if (mode === "formules") {
          var f = G.formules || [], rep = T.rep || f.map(function (x, i) { return i ? 0 : T.nb }); T.rep = rep; var tot = rep.reduce(function (a, b) { return a + b }, 0);
          html = tete(G.motFormules || "Vos menus") + '<p class="pr-gr-s">' + h(G.motRepartir || "Combien de personnes pour chaque formule ?") + '</p><ul class="pr-gr-f">' +
            f.map(function (x, i) { return '<li><div><b>' + h(x.nom) + '</b><small>' + h(x.detail || "") + '</small><em>' + h(G.prix || "") + '</em></div>' + stepper("pr-gr-fx", rep[i], x.nom) + '</li>' }).join("") + '</ul>' +
            '<p class="pr-gr-reste' + (tot === T.nb ? ' ok' : '') + '">' + (tot === T.nb ? h(G.motReparti || "Tout le monde a sa formule.") : (T.nb - tot > 0 ? "Encore " + (T.nb - tot) + " à placer" : (tot - T.nb) + " de trop")) + '</p>' +
            '<div class="pr-gr-tarif"><b>' + h(G.tarif || "") + '</b><span>' + h(G.pourquoi || "") + '</span></div>' +
            '<button type="button" class="pr-gr-go"' + (tot !== T.nb ? ' aria-disabled="true"' : '') + '>' + h(G.motEnvoyer || "Envoyer ma demande") + '</button><button type="button" class="pr-gr-ret">' + h(G.motRetour || "Revoir les places") + '</button>';
        } else if (mode === "verif") {
          html = tete(G.motVerif || "Dernière étape") + '<div class="pr-gr-v"></div>';
        } else if (mode === "fin") {
          var f2 = G.formules || [], num = T.num = (G.prefixe || "N") + "-" + String(Math.floor(1000 + Math.random() * 9000));
          html = tete((G.motNumero || "Votre demande n°") + " " + num) +
            '<ul class="pr-gr-recap"><li><span>' + h(G.motQui || "Groupe") + '</span><b>' + T.nb + ' personnes · ' + h(T.jour || J[0]) + '</b></li>' + (T.u ? '<li><span>Contact</span><b>' + h(T.u.prenom) + ' · ' + h(T.u.tel) + '</b></li>' : '') + '<li><span>' + h(M.elements || "Places") + '</span><b>' + liste().join(" + ") + ' (' + places() + ' ' + h(M.places || "places") + ')</b></li>' +
            f2.map(function (x, i) { return T.rep[i] ? '<li><span>' + h(x.nom) + '</span><b>' + T.rep[i] + '</b></li>' : "" }).join("") + '</ul>' +
            '<ol class="pr-gr-suivi">' + (G.suivi || []).map(function (s, i) { return '<li class="' + (i ? "" : "fait") + '"><i></i>' + h(s) + '</li>' }).join("") + '</ol>' +
            '<p class="pr-gr-ecrit">' + h(G.ecrit || "") + '</p><p class="pr-gr-demo">' + h(G.demo || "") + '</p><button type="button" class="pr-gr-go pr-gr-fin-btn">' + h(G.motFin || "C'est noté") + '</button>';
        }
        P.innerHTML = html; lier();
        if (mode === "verif") w.VerifTel.demander(P.querySelector(".pr-gr-v"), { titre: "Vos coordonnées", bouton: G.motEnvoyer || "Valider et envoyer", commerce: C.commerce }, function (u) { T.u = u; montrer("fin") });
        if (mode === "fin" && w.VerifTel && T.u) { var Z2 = document.createElement("div"); P.querySelector(".pr-gr-ecrit").after(Z2);
          w.VerifTel.confirmation(Z2, { u: T.u, numero: T.num, commerce: C.commerce, annulation: G.annulation || C.annulation, statut: "Envoyée au " + (G.qui || "commerçant") + ", en attente de confirmation", resume: "Groupe de " + T.nb + " personnes, " + (T.jour || J[0]).toLowerCase() + ".", court: "Groupe de " + T.nb + ", " + (T.jour || J[0]).toLowerCase() + "." }, fermerG);
          Z2.querySelector(".vt-t").remove(); Z2.querySelector(".vt-statut").remove(); Z2.querySelector(".vt-s").remove(); var dup = P.querySelectorAll(".pr-gr-demo, .pr-gr-fin-btn"); dup.forEach(function (d) { d.remove() }) }
        if (mode !== "tables") setTimeout(function () { try { P.querySelector("button").focus({ preventScroll: true }) } catch (x) {} }, 60);
      }
      function fermerG() { T.mode = ""; T.sel = {}; T.rep = null; P.className = "pr-gr"; P.setAttribute("aria-hidden", "true"); P.innerHTML = ""; root.classList.remove("pr-en-groupe"); maj() }
      function lier() {
        P.querySelectorAll(".pr-gr-x").forEach(function (b) { b.addEventListener("click", fermerG) });
        var nb = P.querySelector(".pr-gr-nb"); if (nb) { nb.querySelector(".pr-gr-m").addEventListener("click", function () { T.nb = Math.max(G.min || 2, T.nb - 1); nb.querySelector("output").textContent = T.nb }); nb.querySelector(".pr-gr-p").addEventListener("click", function () { T.nb = Math.min(G.max || 60, T.nb + 1); nb.querySelector("output").textContent = T.nb }) }
        P.querySelectorAll(".pr-gr-j button").forEach(function (b, _, all) { b.addEventListener("click", function () { all.forEach(function (x) { x.setAttribute("aria-pressed", x === b) }); T.jour = b.textContent }) });
        P.querySelectorAll(".pr-gr-fx").forEach(function (st, i) { function m(d) { T.rep[i] = Math.max(0, T.rep[i] + d); montrer("formules") } st.querySelector(".pr-gr-m").addEventListener("click", function () { m(-1) }); st.querySelector(".pr-gr-p").addEventListener("click", function () { m(1) }) });
        var r = P.querySelector(".pr-gr-ret"); if (r) r.addEventListener("click", function () { versTables(false) });
        var go = P.querySelector(".pr-gr-go"); if (go) go.addEventListener("click", function () {
          if (go.getAttribute("aria-disabled") === "true") return;
          if (T.mode === "debut") { if (!T.jour) T.jour = J[0]; T.rep = null; versTables(true) }
          else if (T.mode === "tables") montrer("formules");
          else if (T.mode === "formules") { if (w.VerifTel && C.verif !== false) montrer("verif"); else montrer("fin") }
          else fermerG();
        });
      }
      function versTables(prop) { if (prop) proposer(); root.classList.add("pr-en-groupe"); maj(); montrer("tables"); root.scrollIntoView({ behavior: "smooth", block: "center" }) }
      T.basculer = function (e) { if (T.sel[e.n]) delete T.sel[e.n]; else T.sel[e.n] = 1; maj(); montrer("tables") };
      T.ouvrir = function () { if (F.classList.contains("pr-ouverte")) fermer(); montrer("debut") };
      root.querySelector(".pr-gr-lien").addEventListener("click", T.ouvrir);
      document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && T.mode) fermerG() });
      return T;
    }
    maj();
    return { ouvrir: ouvrir, fermer: fermer, groupe: function () { if (GR) GR.ouvrir() } };
  }
  w.PlanResa = PlanResa;
})(window);

/* Données du plan · Le Quai Sorbier (restaurant fictif). Unité = mètre. Salle 9 × 13,5 m, environ 60 couverts + terrasse. */
var PLAN_QUAI_SORBIER = {
  cible: "#plan", fiche: "#fiche", voile: "#voile",
  echelle: 25, origine: [0.4, 0.4], taille: [13.6, 14.4],
  sieges: true,
  atouts: { baie: "Baie sur l'eau", terrasse: "Terrasse", cheminee: "Coin cheminée", alcove: "L'alcôve", groupe: "Grande tablée", calme: "Côté calme", comptoir: "Près du comptoir" },
  mots: { consigne: "Touchez une table libre pour la réserver.", etapes: ["La table", "Jour et heure", "Je confirme"], peuImporte: "Peu importe la table : choisissez pour moi", peuImporteTitre: "Peu importe la table", peuImporteSous: "On vous propose la meilleure, surlignée sur le plan.", listeLibres: "Tables libres ce soir", libreBulle: "Libre ce soir", reserver: "Réserver", tous: "Toutes", elements: "Tables", element: "Table", places: "places", libre: "Libre", pris: "Prise", plan: "Plan de la salle et de la terrasse", filtrer: "Filtrer les tables", sansAtout: "Au cœur de la salle",
          mention: "Exemple · disponibilités fictives · réservation en direct en option, sur devis" },
  legende: '<span class="pr-b"><i></i>Baie vitrée</span>',
  decor: [
    { type: "eau", x: 12.1, y: -0.2, l: 1.1, h: 13.9, arrondi: 6, label: "LA MARNE", lx: 12.75, ly: 6.8, rot: 90, classe: "pr-lab pr-lab-eau" },
    { type: "zone", x: 9.5, y: 0.2, l: 2.3, h: 12.6, label: "TERRASSE", lx: 10.65, ly: 13.3, classe: "pr-lab pr-c" },
    { type: "mur", points: [[0, 1.8], [5, 1.8], [5, 0], [9, 0], [9, 13.5], [0, 13.5]], ferme: true },
    { type: "baie", de: [9, 0.2], a: [9, 12.9] },
    { type: "marche", x: 0, y: 2.2, l: 0.6, h: 2.8 },
    { type: "demimur", de: [0, 5.3], a: [2.5, 5.3] }, { type: "demimur", de: [6.5, 5.3], a: [9, 5.3] },
    { type: "marche", x: 2.7, y: 5.1, l: 3.6, h: 0.4, label: "MARCHE", lx: 3.6, ly: 4.85, classe: "pr-lab pr-c" },
    { type: "bloc", x: 0, y: 8.2, l: 0.3, h: 1.2, label: "CHEMINÉE", lx: 0.62, ly: 8.5, rot: -90, classe: "pr-lab pr-c" },
    { type: "porte", x: 0, y: 9.8, r: 0.9, sens: 1, dx: 0.9, dy: 0.9, label: "CUISINE", lx: 0.62, ly: 11.3, rot: -90, classe: "pr-lab pr-c" },
    { type: "porte", x: 0.3, y: 13.5, r: 0.9, sens: 1, dx: 0.9, dy: -0.9 },
    { type: "comptoir", points: [[2.9, 11.9], [6.6, 11.9], [6.6, 13.5]], label: "COMPTOIR", lx: 4.7, ly: 11.55, classe: "pr-lab pr-c" },
    { type: "ouverture", de: [7.2, 13.5], a: [8.8, 13.5], label: "ENTRÉE", lx: 8.0, ly: 13.25, classe: "pr-lab pr-c" },
    { type: "cloison", de: [6.6, 0], a: [6.6, 1.5] }
  ],
  elements: [
    /* devant : 24 couverts */
    { n: 1, forme: "rect", x: 8.2, y: 8.3, l: 0.8, h: 0.8, places: 2, atouts: ["baie"] },
    { n: 2, forme: "rect", x: 8.2, y: 9.9, l: 0.8, h: 0.8, places: 2, atouts: ["baie"] },
    { n: 3, forme: "rond", x: 7.6, y: 6.5, r: 0.55, places: 4, atouts: ["baie"] },
    { n: 4, forme: "rond", x: 1.9, y: 6.6, r: 0.7, places: 6, atouts: ["cheminee"] },
    { n: 5, forme: "rect", x: 4.1, y: 7.5, l: 0.8, h: 0.8, places: 2, atouts: [] },
    { n: 6, forme: "rect", x: 1.7, y: 8.8, l: 0.8, h: 0.8, places: 2, atouts: ["cheminee"] },
    { n: 7, forme: "rect", x: 4.6, y: 9.6, l: 0.8, h: 0.8, places: 2, atouts: ["comptoir"] },
    { n: 8, forme: "rond", x: 2.0, y: 10.7, r: 0.55, places: 4, atouts: ["cheminee"] },
    /* le fond, surélevé : 34 couverts, pour les groupes */
    { n: 9, forme: "rond", x: 7.8, y: 1.1, r: 0.7, places: 6, atouts: ["alcove", "calme"] },
    { n: 10, forme: "rect", x: 7.5, y: 3.7, l: 0.9, h: 2.6, places: 12, atouts: ["groupe", "baie"] },
    { n: 11, forme: "ovale", x: 2.9, y: 3.5, l: 3.0, h: 1.1, places: 10, atouts: ["groupe", "calme"] },
    { n: 12, forme: "rect", x: 5.7, y: 1.0, l: 1.2, h: 0.8, places: 4, atouts: ["calme"] },
    { n: 13, forme: "rect", x: 5.6, y: 4.3, l: 0.8, h: 0.8, places: 2, atouts: ["calme"] },
    /* terrasse */
    { n: 14, forme: "rond", x: 10.65, y: 1.8, r: 0.45, places: 2, atouts: ["terrasse"] },
    { n: 15, forme: "rond", x: 10.65, y: 5.0, r: 0.45, places: 2, atouts: ["terrasse"] },
    { n: 16, forme: "rond", x: 10.65, y: 8.2, r: 0.45, places: 2, atouts: ["terrasse"] },
    { n: 17, forme: "rond", x: 10.65, y: 11.2, r: 0.45, places: 2, atouts: ["terrasse"] }
  ],
  groupe: {
    bouton: "Vous êtes un groupe ?", titre: "Réservation de groupe", intro: "Dites-nous combien vous êtes : on vous propose les tables, rapprochées pour vous.",
    min: 7, max: 60, defaut: 14, jours: ["Demain", "Vendredi", "Samedi"], prefere: ["groupe"],
    motProposer: "Voir les tables proposées", motAjuster: "Le restaurant les rapproche. Touchez le plan pour changer.",
    motFormules: "Vos menus de groupe", motRepartir: "Deux ou trois menus au choix : combien de personnes pour chacun ?",
    formules: [{ nom: "Menu du marché", detail: "Entrée, plat et dessert de saison" }, { nom: "Menu de la rivière", detail: "Poisson du jour, fromage, dessert" }, { nom: "Menu des enfants", detail: "Plat et dessert, jusqu'à 10 ans" }],
    prix: "", tarif: "Tarif groupe, moins cher que la carte",
    pourquoi: "Moins de choix, donc le restaurant prévoit et achète mieux. Tout le monde y gagne.",
    suivi: ["Demande envoyée", "Confirmée par le restaurant", "Modifiable jusqu'à la veille"],
    ecrit: "Pas besoin d'appeler. Tout est écrit : en cas de souci, on retrouve votre demande.",
    demo: "Exemple : rien n'est envoyé.", annulation: "la veille", qui: "restaurant", prefixe: "QS", motQui: "Groupe", motFin: "C'est noté"
  },
  vue3d: {
    lien: "Voir la salle en 3D", image: "photos/salle-3d.webp", alt: "Plan en 3D d'un restaurant d'exemple : la salle, la cuisine et la réserve.",
    sur: "Atelier 3D · Agence LDR", titre: "Et tout le restaurant, en 3D.",
    lignes: ["La salle et ses tables, telles qu'elles sont", "La cuisine et la réserve", "Le stock bas signalé avant qu'il manque", "Qui est de service ce soir"],
    bouton: "Demander mon devis", mention: "Atelier 3D, sur devis. Option proposée par l'Agence LDR.",
    data: "Exemple : ici, le bouton mène à la demande de devis de l'Agence LDR pour l'Atelier 3D."
  },
  montrer: 3, commerce: "Le Quai Sorbier", prefixe: "QS", annulation: "2 heures avant",
  court: function (e, jour, heure, pers) { return "Table " + e.n + ", " + jour.toLowerCase() + " à " + heure.replace(/ \(.*/, "") + ", " + pers + " pers." },
  prisAuDepart: [2, 5, 11, 15, 8],
  direct: { min: 3, max: 8, ms: 5000 },
  message: function (e, jour, heure, pers, x) {
    var r = x && x.service === "midi" && x.rythme === "Pressé" ? ", servi en 45 minutes" : "";
    return "Table " + e.n + ", " + jour.toLowerCase() + " à " + heure + ", " + pers + (pers === "1" ? " personne" : " personnes") + r + ".";
  }
};
