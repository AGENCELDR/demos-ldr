/* Accueil · état du jour (ouvert / fermé) et extrait de la carte (base + changements du patron). */
(function () {
  var d = document, $ = function (s) { return d.querySelector(s) };
  /* ouvert maintenant ? mardi-samedi, 12-14 h et 19-22 h */
  var E = $("#auj-e"), H = $("#auj-h");
  if (E) {
    var n = new Date(), j = n.getDay(), m = n.getHours() * 60 + n.getMinutes(), ouv = j >= 2 && j <= 6, J = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
    var t, hh, ferme = false;
    if (ouv && m < 14 * 60) { t = m >= 12 * 60 ? "Ouvert en ce moment" : "Ouvert ce midi"; hh = "12 h à 14 h, puis 19 h à 22 h" }
    else if (ouv && m < 22 * 60) { t = m >= 19 * 60 ? "Ouvert en ce moment" : "Ouvert ce soir"; hh = "19 h à 22 h" }
    else { ferme = true; var x = new Date(n); do { x.setDate(x.getDate() + 1) } while (!(x.getDay() >= 2 && x.getDay() <= 6)); t = "Fermé pour l’instant"; hh = "On rouvre " + (x.getDay() === (j + 1) % 7 ? "demain" : J[x.getDay()]) + " à 12 h" }
    E.textContent = t; H.textContent = hh; if (ferme) E.parentNode.classList.add("ferme");
  }
  /* extrait de la carte */
  var B = window.QS_CARTE, R = $("#rail-a"); if (!B || !R) return;
  var CHOIX = ["courge", "poisson", "magret", "risotto", "foiegras", "tatin", "brulee"];
  var P = {}; B.categories.forEach(function (c) { c.plats.forEach(function (p) { P[p.id] = { p: p, cat: c.titre || c.nom || "" } }) });
  function h(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }
  function eu(n) { var x = Number(n); return x % 1 ? x.toFixed(2).replace(".", ",") : String(x) }
  function plaque(n) { return n == null || n === "" ? "" : '<span class="plaque">' + eu(n) + '<small>€</small></span>' }
  var SRV = window.LDR_SERVEUR || "";
  function ph(u) { return u && u.charAt(0) === "/" ? SRV + u : u }
  function rendre(S) {
    var out = [];
    CHOIX.forEach(function (id) {
      var x = P[id]; if (!x) return; var m = (S && S.plats && S.plats[id]) || {}; if (m.cache) return;
      var prix = m.prix != null ? m.prix : x.p.prix, img = m.photo ? ph(m.photo) : x.p.photo + "-c.webp", ep = !!m.epuise, va = m.variante != null ? m.variante : x.p.variante;
      out.push('<a role="listitem" class="pa' + (ep ? " ep" : "") + '" href="la-carte.html?plat=' + id + '"><span class="ph"><img src="' + h(img) + '" alt="" width="360" height="360">' + (ep ? '<em>Épuisé ce service</em>' : '') + '</span><span class="tx"><small>' + h(x.cat) + '</small><b>' + h(x.p.nom) + '</b>' + (va ? '<i>' + h(va) + '</i>' : '') + '</span>' + plaque(prix) + '</a>');
    });
    R.innerHTML = out.join("");
    var now = Date.now(), L = (S && S.suggestions) ? S.suggestions.filter(function (s) { return !s.jusqua || s.jusqua > now }) : B.suggestions;
    var sg = $("#sugg-a"), s = L && L[0];
    if (sg) {
      if (s) { sg.hidden = false; sg.innerHTML = (s.photo ? '<img src="' + h(ph(s.photo.indexOf(".") > 0 || s.photo.charAt(0) === "/" ? s.photo : s.photo + "-c.webp")) + '" alt="" width="360" height="360">' : '') + '<span class="tx"><small>Suggestion du chef</small><b>' + h(s.titre) + '</b><span>' + h(s.mot || "") + '</span></span>' + plaque(s.prix) }
      else sg.hidden = true;
    }
  }
  var S0 = null; try { S0 = JSON.parse(sessionStorage.getItem("qs-carte-v1") || "null") } catch (e) { }
  rendre(S0);
  if (SRV && window.fetch) fetch(SRV + "/api/" + B.etab + "/carte", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null }).then(function (c) { if (c && c.maj) { try { sessionStorage.setItem("qs-carte-v1", JSON.stringify(c)) } catch (e) { } rendre(c) } }).catch(function () { });
})();
