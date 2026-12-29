/* Le Quai Sorbier · espace patron, onglet « Ma carte ».
   Le patron change sa carte depuis son téléphone : prix, épuisé, variante du jour, photo, plat masqué,
   suggestions du chef (elles s'effacent seules à la fin du service) et plat du midi jour par jour.
   Tout passe par le serveur commun (POST /api/<etab>/patron/carte) et se voit tout de suite sur la-carte.html. */
(function () {
  var d = document, $ = function (s, r) { return (r || d).querySelector(s) }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)) };
  var B = window.QS_CARTE; if (!B) return;
  var API = (window.LDR_SERVEUR || "") + "/api/" + B.etab, CODE = "", C = null, pret = false;
  var JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."], MOIS = ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  var COCHE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var ATT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>';
  function h(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }
  function iso(x) { return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0") }
  function num(v) { var x = parseFloat(String(v).replace(",", ".")); return isNaN(x) ? null : Math.round(x * 100) / 100 }
  function euros(n) { return n == null ? "" : (n % 1 ? Number(n).toFixed(2).replace(".", ",") : String(n)) }
  function ph(u) { return u && u.charAt(0) === "/" ? (window.LDR_SERVEUR || "") + u : u }
  var PL = []; B.categories.forEach(function (c) { c.plats.forEach(function (p) { PL.push(p) }) });

  /* message en bas : enregistré / erreur */
  var OK = d.createElement("p"); OK.className = "pc-ok"; OK.setAttribute("role", "status"); d.body.appendChild(OK); var okt;
  function dire(t, err) { OK.className = "pc-ok on" + (err ? " err" : ""); OK.innerHTML = (err ? ATT : COCHE) + "<span>" + h(t) + "</span>"; clearTimeout(okt); okt = setTimeout(function () { OK.className = "pc-ok" + (err ? " err" : "") }, err ? 4200 : 2400) }

  function envoyer(corps, mot) {
    return fetch(API + "/patron/carte", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + CODE }, body: JSON.stringify(corps) })
      .then(function (r) { return r.json().then(function (x) { if (!r.ok || x.ok === false) throw new Error(x.message || x.erreur || "Refusé"); return x }) })
      .then(function (x) { C = x; dire(mot || "Enregistré. C'est déjà sur votre carte."); return x })
      .catch(function (e) { dire(e && e.message && e.message !== "Failed to fetch" ? e.message : "Pas de connexion, rien n'a été changé.", true); throw e });
  }

  /* photo prise au téléphone : réduite en webp (1200 px, 600 Ko max) avant l'envoi */
  function photo(cb) {
    var i = d.createElement("input"); i.type = "file"; i.accept = "image/*";
    i.onchange = function () {
      var f = i.files && i.files[0]; if (!f) return; var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var k = Math.min(1, 1200 / Math.max(im.width, im.height)), c = d.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        var q = .82, s = c.toDataURL("image/webp", q); if (s.indexOf("data:image/webp") !== 0) s = c.toDataURL("image/jpeg", q);
        while (s.length * .75 > 590 * 1024 && q > .4) { q -= .1; s = c.toDataURL(s.indexOf("webp") > 0 ? "image/webp" : "image/jpeg", q) }
        cb(s);
      };
      im.src = u;
    };
    i.click();
  }

  /* fin du service en cours : 14 h 30 le midi, 23 h le soir */
  function finService(quand) {
    var t = new Date(), m = new Date(t); m.setHours(14, 30, 0, 0); var s = new Date(t); s.setHours(23, 0, 0, 0);
    if (quand === "midi") return m.getTime() > t ? m.getTime() : null;
    if (quand === "soir") return s.getTime();
    var dm = new Date(t); dm.setDate(dm.getDate() + 1); dm.setHours(23, 0, 0, 0); return dm.getTime();
  }

  var V = null, choixFin = null, nouvellePhoto = null;
  function rendre() {
    if (!V) return; var P = (C && C.plats) || {}, S = (C && C.suggestions) || [], M = (C && C.midi) || {};
    var midiOk = !!finService("midi");
    choixFin = choixFin || (midiOk ? "midi" : "soir");
    var o = '<p class="pc-int">Ce que vous changez ici apparaît tout de suite sur <a href="la-carte.html" target="_blank" rel="noopener">votre carte</a>, sur les téléphones de vos clients et sur les QR des tables.</p>';

    /* suggestions du chef */
    o += '<section class="pc-bloc chef"><h2 style="margin:0 0 4px">Suggestion du chef</h2><p class="pc-int" style="margin:0">Mise en avant en haut de la carte. Elle s’efface toute seule à la fin du service.</p>';
    o += S.length ? S.map(function (s, i) {
      var f = s.jusqua ? new Date(s.jusqua) : null;
      return '<div class="pc-sugg">' + (s.photo ? '<img src="' + h(ph(s.photo)) + '" alt="">' : '<span class="pc-sansph">Sans photo</span>') + '<div><b>' + h(s.titre) + (s.prix != null ? " · " + euros(s.prix) + " €" : "") + '</b><span>' + (f ? "jusqu’à " + JOURS[f.getDay()] + " " + f.getHours() + " h" + (f.getMinutes() ? " " + String(f.getMinutes()).padStart(2, "0") : "") : "sans fin") + '</span></div><button type="button" class="pc-btn rouge" data-retire="' + i + '">Retirer</button></div>';
    }).join("") : '<p class="pc-int" style="margin:10px 0 0">Aucune suggestion en ce moment' + (C && C.maj ? "." : " : la carte montre l’exemple du site.") + '</p>';
    o += '<label class="pc-lab" for="sg-t">Nouvelle suggestion</label><input class="pc-in" id="sg-t" maxlength="80" placeholder="Ex. : Joue de bœuf braisée">' +
      '<label class="pc-lab" for="sg-m">Un petit mot pour donner envie</label><textarea class="pc-in" id="sg-m" maxlength="200" placeholder="Ex. : Braisée sept heures, purée de butternut. Une quinzaine d’assiettes."></textarea>' +
      '<div class="pc-l2"><div><label class="pc-lab" for="sg-p">Prix</label><div class="pc-prix"><input class="pc-in" id="sg-p" inputmode="decimal" placeholder="22"></div></div>' +
      '<div><span class="pc-lab">Jusqu’à</span><div class="pc-pills" id="sg-fin">' + (midiOk ? '<button type="button" data-fin="midi" aria-pressed="' + (choixFin === "midi") + '">Fin du midi</button>' : "") + '<button type="button" data-fin="soir" aria-pressed="' + (choixFin === "soir") + '">Fin du soir</button><button type="button" data-fin="demain" aria-pressed="' + (choixFin === "demain") + '">Demain soir</button></div></div></div>' +
      '<div class="pc-photo"><img id="sg-img" src="' + (nouvellePhoto || "") + '" alt=""' + (nouvellePhoto ? "" : " hidden") + '><button type="button" class="pc-btn" id="sg-photo">' + (nouvellePhoto ? "Changer la photo" : "Prendre une photo du plat") + '</button></div>' +
      '<button type="button" class="pc-go" id="sg-go">Mettre en avant sur la carte</button></section>';

    /* plat du midi jour par jour */
    var J = [], t = new Date(); if (t.getHours() >= 15) t.setDate(t.getDate() + 1);
    while (J.length < 5) { if (t.getDay() >= 2 && t.getDay() <= 6) J.push(new Date(t)); t.setDate(t.getDate() + 1) }
    o += '<section class="pc-bloc"><h2 style="margin:0 0 4px">Plat du midi</h2><p class="pc-int" style="margin:0 0 6px">Il s’affiche sur l’accueil et sur la carte, le bon jour.</p>' +
      J.map(function (x) { var k = iso(x), m = M[k] || {}; return '<div class="pc-midi"><b>' + (k === iso(new Date()) ? "Aujourd’hui" : JOURS[x.getDay()] + " " + x.getDate()) + '<small>' + MOIS[x.getMonth()] + '</small></b><input class="pc-in" data-midi="' + k + '" maxlength="120" value="' + h(m.plat || "") + '" placeholder="' + h(B.midi[x.getDay()] || "") + '"><div class="pc-prix"><input class="pc-in" data-midip="' + k + '" inputmode="decimal" value="' + h(euros(m.prix)) + '" placeholder="' + euros(B.midiPrix) + '"></div></div>' }).join("") +
      '<button type="button" class="pc-go bleu" id="midi-go">Enregistrer les plats du midi</button></section>';

    /* les plats */
    B.categories.forEach(function (c) {
      o += '<h3 class="pc-cat">' + h(c.nom) + '</h3>';
      c.plats.forEach(function (p) {
        var m = P[p.id] || {}, prix = m.prix != null ? m.prix : p.prix;
        o += '<div class="pc-plat' + (m.epuise ? " ep" : "") + (m.cache ? " cache" : "") + '" data-plat="' + p.id + '"><img src="' + h(ph(m.photo) || p.photo + "-c.webp") + '" alt=""><div><span class="nm">' + h(p.nom) + '</span>' +
          '<div class="r1"><div class="pc-prix"><input class="pc-in" data-prix inputmode="decimal" aria-label="Prix de ' + h(p.nom) + '" value="' + euros(prix) + '"></div>' +
          '<button type="button" class="bascule" data-ep aria-pressed="' + !!m.epuise + '">' + (m.epuise ? "Épuisé" : "Disponible") + '<i></i></button>' +
          '<input class="pc-in" data-var style="grid-column:1/3" maxlength="80" aria-label="Variante du jour" value="' + h(m.variante != null ? m.variante : (p.variante || "")) + '" placeholder="Variante du jour (ex. : bar de ligne)">' +
          '<div class="r2"><button type="button" class="pc-btn" data-ph>Nouvelle photo</button><button type="button" class="pc-btn" data-cache aria-pressed="' + !!m.cache + '">' + (m.cache ? "Remettre" : "Retirer") + '</button>' + (P[p.id] ? '<button type="button" class="pc-btn rouge" data-raz>Annuler mes changements</button>' : "") + '</div></div></div></div>';
      });
    });
    var y = scrollY; V.innerHTML = o; scrollTo(0, y);
  }

  function charger() {
    return fetch(API + "/carte", { cache: "no-store" }).then(function (r) { return r.json() }).then(function (x) { C = x; rendre() }).catch(function () { if (V) V.innerHTML = '<p class="vide">Pas de connexion pour l’instant. Réessayez dans un instant.</p>' });
  }

  function plat(el) { return el.closest("[data-plat]") && el.closest("[data-plat]").getAttribute("data-plat") }
  function brancher() {
    V.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; var id = plat(b), o = {};
      if (b.hasAttribute("data-ep")) { var ep = b.getAttribute("aria-pressed") !== "true"; o[id] = { epuise: ep ? true : null }; envoyer({ plats: o }, ep ? "Épuisé : vos clients le voient déjà." : "De nouveau disponible sur la carte.").then(rendre) }
      else if (b.hasAttribute("data-cache")) { var ca = b.getAttribute("aria-pressed") !== "true"; o[id] = { cache: ca ? true : null }; envoyer({ plats: o }, ca ? "Retiré de la carte." : "Remis sur la carte.").then(rendre) }
      else if (b.hasAttribute("data-raz")) { o[id] = null; envoyer({ plats: o }, "Revenu comme à l’origine.").then(rendre) }
      else if (b.hasAttribute("data-ph")) photo(function (s) { o[id] = { photo: s }; dire("Envoi de la photo…"); envoyer({ plats: o }, "Nouvelle photo en ligne.").then(rendre) });
      else if (b.hasAttribute("data-fin")) { choixFin = b.getAttribute("data-fin"); $$("#sg-fin button").forEach(function (x) { x.setAttribute("aria-pressed", x === b) }) }
      else if (b.id === "sg-photo") photo(function (s) { nouvellePhoto = s; $("#sg-img").src = s; $("#sg-img").hidden = false; b.textContent = "Changer la photo" });
      else if (b.id === "sg-go") {
        var ti = $("#sg-t").value.trim(); if (!ti) { $("#sg-t").focus(); dire("Écrivez le nom du plat.", true); return }
        var L = ((C && C.suggestions) || []).map(function (s) { return { id: s.id, titre: s.titre, mot: s.mot, prix: s.prix, jusqua: s.jusqua } });
        var n = { titre: ti, mot: $("#sg-m").value.trim(), jusqua: finService(choixFin) }, px = num($("#sg-p").value); if (px != null) n.prix = px; if (nouvellePhoto) n.photo = nouvellePhoto;
        L.unshift(n); b.disabled = true;
        envoyer({ suggestions: L }, "Suggestion en ligne, en haut de votre carte.").then(function () { nouvellePhoto = null; choixFin = null; rendre() }).catch(function () { b.disabled = false });
      }
      else if (b.hasAttribute("data-retire")) {
        var i = +b.getAttribute("data-retire"), L2 = ((C && C.suggestions) || []).filter(function (_, k) { return k !== i }).map(function (s) { return { id: s.id, titre: s.titre, mot: s.mot, prix: s.prix, jusqua: s.jusqua } });
        envoyer({ suggestions: L2 }, "Suggestion retirée.").then(rendre);
      }
      else if (b.id === "midi-go") {
        var M = {}; $$("[data-midi]").forEach(function (inp) { var k = inp.getAttribute("data-midi"), v = inp.value.trim(), p = num($('[data-midip="' + k + '"]').value); M[k] = v ? (p != null ? { plat: v, prix: p } : { plat: v }) : null });
        envoyer({ midi: M }, "Plats du midi enregistrés.").then(rendre);
      }
    });
    /* prix et variante : enregistrés quand on quitte la case */
    V.addEventListener("change", function (e) {
      var i = e.target, id = plat(i), o = {}; if (!id) return; var base = PL.filter(function (p) { return p.id === id })[0];
      if (i.hasAttribute("data-prix")) { var px = num(i.value); if (px == null || px <= 0) { dire("Prix non compris : écrivez par exemple 18,50.", true); return } o[id] = { prix: px === base.prix ? null : px }; envoyer({ plats: o }, "Nouveau prix : " + euros(px) + " €, déjà sur la carte.") }
      else if (i.hasAttribute("data-var")) { var v = i.value.trim(); if (v && !/^aujourd/i.test(v)) { v = "Aujourd’hui : " + v; i.value = v } o[id] = { variante: v === (base.variante || "") ? null : v }; envoyer({ plats: o }, v ? "Variante du jour affichée." : "Variante retirée.") }
    });
  }

  function ouvrir(code) {
    CODE = code; V = $("#v-carte"); if (!V || pret) return; pret = true; brancher();
    $$(".vues button").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-vue"); $$(".vues button").forEach(function (x) { x.setAttribute("aria-pressed", x === b) });
        $("#v-resa").hidden = v !== "resa"; V.hidden = v !== "carte"; if (v === "carte") { V.innerHTML = V.innerHTML || '<p class="vide">Un instant…</p>'; charger() }
        try { sessionStorage.setItem("qs-patron-vue", v) } catch (e) { }
      });
    });
    if (sessionStorage.getItem("qs-patron-vue") === "carte" || location.hash === "#carte") { var b = $('.vues [data-vue="carte"]'); if (b) b.click() }
  }
  d.addEventListener("qs-patron", function (e) { ouvrir(e.detail) });
})();
