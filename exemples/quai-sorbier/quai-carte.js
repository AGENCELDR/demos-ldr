/* Le Quai Sorbier · la page La carte.
   Base = quai-carte-donnees.js ; par-dessus, ce que le patron a changé (serveur commun : GET /api/<etab>/carte). */
(function () {
  var d = document, $ = function (s, r) { return (r || d).querySelector(s) }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)) };
  var B = window.QS_CARTE; if (!B) return;
  var API = (window.LDR_SERVEUR || "") + "/api/" + B.etab;
  var CLE_C = "qs-carte-v1", CLE_G = "qs-carnet-v1";
  function h(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }
  function euros(n) { if (n == null || n === "") return ""; var x = Number(n); return (x % 1 ? x.toFixed(2).replace(".", ",") : String(x)) }
  function plaque(n) { return n == null || n === "" ? "" : '<span class="plaque">' + euros(n) + '<small>€</small></span>' }
  function iso(x) { return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0") }
  var COCHE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var TOQUE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 14a4 4 0 0 1-.6-7.9A5 5 0 0 1 16 5.2a4 4 0 0 1 1 8.8V19H7z"/><path d="M7 16h10"/></svg>';
  var VERRE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10l-.6 6a4.4 4.4 0 0 1-8.8 0z"/><path d="M12 13.5V20"/><path d="M8.5 20.5h7"/></svg>';
  var CLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M11 12l8-8"/><path d="M16 7l2 2"/><path d="M14 9l2 2"/></svg>';

  /* ---------- l'état : base + changements du patron ---------- */
  var S = null; try { S = JSON.parse(sessionStorage.getItem(CLE_C) || "null") } catch (e) { }
  var PLATS = {}, ORDRE = [];
  B.categories.forEach(function (c) { c.plats.forEach(function (p) { PLATS[p.id] = p; ORDRE.push(p.id) }) });
  function photoServeur(u) { return u && u.charAt(0) === "/" ? (window.LDR_SERVEUR || "") + u : u }
  function plat(id) {
    var p = PLATS[id], m = (S && S.plats && S.plats[id]) || {}, o = {};
    for (var k in p) o[k] = p[k];
    if (m.prix != null) o.prix = m.prix;
    if (m.variante != null) o.variante = m.variante;
    o.epuise = !!m.epuise; o.cache = !!m.cache;
    o.img = m.photo ? photoServeur(m.photo) : p.photo + ".webp";
    o.vig = m.photo ? photoServeur(m.photo) : p.photo + "-c.webp";
    return o;
  }

  /* ---------- carnet de dégustation (dans le téléphone, sans compte) ---------- */
  var G = {}; try { G = JSON.parse(localStorage.getItem(CLE_G) || "{}") || {} } catch (e) { G = {} }
  function nbGoutes() { return ORDRE.filter(function (id) { return G[id] }).length }
  function sauverG() { try { localStorage.setItem(CLE_G, JSON.stringify(G)) } catch (e) { } majCompteurs() }
  function majCompteurs() { $$(".cc-n").forEach(function (b) { b.textContent = nbGoutes() + "/" + ORDRE.length }) }

  /* ---------- table du QR : ?table=7 ---------- */
  var T = parseInt(new URLSearchParams(location.search).get("table"), 10);
  if (T && window.PLAN_QUAI_SORBIER) {
    var e = (PLAN_QUAI_SORBIER.elements || []).filter(function (x) { return x.n === T })[0];
    if (e) {
      var at = (e.atouts || []), k = ["baie", "terrasse", "cheminee", "comptoir", "fond"].filter(function (a) { return at.indexOf(a) >= 0 })[0] || "salle";
      var coin = B.coins[k] || B.coins.salle;
      $("#mt-num").textContent = T; $("#mt-n").textContent = T; $("#mt-ou").textContent = coin.ou; $("#mt-hist").textContent = coin.histoire;
      $("#ma-table").hidden = false;
      try { sessionStorage.setItem("qs-table", T) } catch (x) { }
    }
  }

  /* ---------- filtres ---------- */
  var F = { carte: "tout", r: "" };
  $$(".seg button").forEach(function (b) { b.addEventListener("click", function () { F.carte = b.getAttribute("data-c"); $$(".seg button").forEach(function (x) { x.setAttribute("aria-pressed", x === b) }); $("#rapide-note").hidden = F.carte !== "rapide"; filtrer() }) });
  $$(".regs button").forEach(function (b) { b.addEventListener("click", function () { var r = b.getAttribute("data-r"); F.r = F.r === r ? "" : r; $$(".regs button").forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-r") === F.r) }); filtrer() }) });
  function garde(p) { if (p.cache) return false; if (F.carte === "rapide" && !p.rapide) return false; if (F.r === "v" && !p.v) return false; if (F.r === "sg" && !p.sg) return false; return true }
  function filtrer() {
    B.categories.forEach(function (c) {
      var sec = d.getElementById("c-" + c.id); if (!sec) return; var n = 0;
      c.plats.forEach(function (p0) { var p = plat(p0.id), li = $('[data-id="' + p0.id + '"]', sec), ok = garde(p); if (li) li.hidden = !ok; if (ok) n++ });
      $(".vide-f", sec).hidden = n > 0;
    });
    var cave = d.getElementById("c-cave"); if (cave) cave.hidden = F.carte === "rapide" || !!F.r;
    majOnglets();
  }

  /* ---------- rendu ---------- */
  function ligne(p) {
    return '<button type="button" class="pl' + (p.epuise ? " ep" : "") + (G[p.id] ? " goute" : "") + '" data-id="' + p.id + '">' +
      '<span class="vi"><img src="' + h(p.vig) + '" alt="" width="104" height="104" decoding="async"></span>' +
      '<span><span class="nm">' + h(p.nom) + '</span><span class="ds">' + h(p.desc) + '</span>' +
      (p.variante ? '<span class="va">' + h(p.variante) + '</span>' : "") +
      '<span class="bd">' + (p.v ? '<i title="Végétarien">V</i>' : "") + (p.sg ? '<i class="sg" title="Sans gluten">SG</i>' : "") + (p.rapide ? '<i class="r" title="Carte rapide">45 min</i>' : "") + '</span></span>' +
      '<span class="pr">' + plaque(p.prix) + '</span>' +
      (p.epuise ? '<span class="epq">Épuisé</span>' : "") + '<span class="gout" aria-hidden="true">' + COCHE + '</span>' +
      '<span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' + (p.epuise ? "épuisé pour ce service, " : "") + "voir le détail" + '</span></button>';
  }
  function rendre() {
    var out = "";
    B.categories.forEach(function (c) {
      var p0 = plat(c.plats[0].id);
      out += '<section class="cat" id="c-' + c.id + '" aria-labelledby="t-' + c.id + '"><div class="cat-h"><h2 id="t-' + c.id + '">' + h(c.nom) + '</h2></div><div class="cat-g">' +
        '<figure class="cat-ph"><img src="' + h(p0.img) + '" alt="' + h(p0.nom) + '"><figcaption><span>' + h(p0.nom) + '</span></figcaption></figure>' +
        '<div class="liste">' + c.plats.map(function (x) { return ligne(plat(x.id)) }).join("") + '<p class="vide-f" hidden>Rien dans cette rubrique pour ce choix. Touchez « Toute la carte ».</p></div></div></section>';
    });
    var cv = B.cave;
    out += '<section class="cat" id="c-cave" aria-labelledby="t-cave"><div class="cat-h"><h2 id="t-cave">La cave</h2></div><div class="cat-g cave-g">' +
      '<figure class="cat-ph"><img src="' + cv.photo + '.webp" alt="Flûtes de champagne et bouteilles de la cave" decoding="async"><figcaption><span>Champagne et vins de la Marne</span></figcaption></figure>' +
      '<div><div class="cave-ph"><img src="' + cv.photo + '.webp" alt="Flûtes de champagne et bouteilles de la cave" decoding="async"></div><div class="cave-l">' +
      cv.vins.map(function (v) {
        var m = (S && S.plats && S.plats[v.id]) || {}; if (m.cache) return "";
        var pv = m.prix != null ? m.prix : v.verre[1];
        return '<div class="vin"><b>' + h(v.nom) + '</b><span class="dg">' + h(v.deg) + (m.epuise ? " · épuisé pour ce service" : "") + '</span><span class="px"><span>' + h(v.verre[0]) + ' ' + plaque(pv) + '</span>' + (v.bouteille ? '<span>' + h(v.bouteille[0]) + ' ' + plaque(v.bouteille[1]) + '</span>' : "") + '</span></div>';
      }).join("") + '</div></div></div></section>';
    out += '<p class="note-all">Allergènes : touchez un plat pour les voir. Une question, un régime particulier&#8239;? Dites-le-nous, on adapte. L’abus d’alcool est dangereux pour la santé.</p>';
    $("#carte").innerHTML = out;
    $("#ongl").innerHTML = B.categories.map(function (c) { return '<a href="#c-' + c.id + '">' + h(c.nom) + '</a>' }).join("") + '<a href="#c-cave">La cave</a>';
    rendreJour(); filtrer(); majCompteurs();
  }

  /* suggestions du chef + plat du midi */
  function rendreJour() {
    var L = S && S.maj ? (S.suggestions || []) : B.suggestions, now = Date.now();
    L = L.filter(function (s) { return !s.jusqua || s.jusqua > now });
    var sg = $("#sugg");
    if (L.length) {
      var s = L[0], ph = s.photo ? photoServeur(s.photo) : "";
      if (ph && ph.indexOf(".webp") < 0 && ph.indexOf("/api/") < 0) ph += ".webp";
      var fin = s.jusqua ? new Date(s.jusqua) : null;
      sg.classList.toggle("sans", !ph);
      sg.innerHTML = (ph ? '<div class="ph"><img src="' + h(ph) + '" alt="' + h(s.titre) + '" decoding="async"><span class="badge">' + TOQUE + 'Suggestion du chef</span></div>' : "") +
        '<div class="tx">' + (ph ? "" : '<span class="badge">' + TOQUE + 'Suggestion du chef</span>') + '<h3>' + h(s.titre) + '</h3><p>' + h(s.mot || "") + '</p><div class="sbas"><span class="fin">' + (fin ? "Jusqu’à " + fin.getHours() + " h" + (fin.getMinutes() ? " " + String(fin.getMinutes()).padStart(2, "0") : "") + ", dans la limite des assiettes" : "Aujourd’hui seulement, dans la limite des assiettes") + '</span>' + plaque(s.prix) + '</div>' +
        (L.length > 1 ? '<p style="margin-top:10px;font-size:14px;color:var(--gris)">Aussi aujourd’hui : ' + L.slice(1).map(function (x) { return h(x.titre) + (x.prix != null ? " (" + euros(x.prix) + " €)" : "") }).join(", ") + '</p>' : "") + '</div>';
      sg.hidden = false;
    } else sg.hidden = true;
    /* plat du midi : aujourd'hui s'il est encore temps, sinon le prochain jour ouvert */
    var dt = new Date(), hh = dt.getHours() + dt.getMinutes() / 60;
    if (!(dt.getDay() >= 2 && dt.getDay() <= 6) || hh >= 14) { do { dt.setDate(dt.getDate() + 1) } while (!(dt.getDay() >= 2 && dt.getDay() <= 6)) }
    var J = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
    var m = S && S.midi && S.midi[iso(dt)], pl = m ? m.plat : B.midi[dt.getDay()], px = m && m.prix != null ? m.prix : B.midiPrix;
    var auj = iso(dt) === iso(new Date());
    var mc = $("#midi-c");
    if (pl) {
      mc.innerHTML = '<span class="k">' + (auj ? "Ce midi" : "Le plat du midi · " + J[dt.getDay()]) + '</span><h3>' + h(pl) + '</h3><p>Entrée et dessert du jour en plus si vous le souhaitez. Servi de 12 h à 14 h.</p><div class="sbas">' + plaque(px) + '<a href="reserver.html?service=midi">Réserver ce midi <span aria-hidden="true">→</span></a></div>';
      mc.hidden = false;
    } else mc.hidden = true;
  }

  /* ---------- onglets qui suivent le défilement ---------- */
  var top = $("#top");
  function majTop() { d.documentElement.style.setProperty("--haut-top", (top ? top.offsetHeight : 64) + "px") }
  majTop(); addEventListener("resize", majTop);
  function majOnglets() {
    var secs = $$(".cat").filter(function (s) { return !s.hidden }), lim = (top ? top.offsetHeight : 64) + 90, act = secs[0];
    secs.forEach(function (s) { if (s.getBoundingClientRect().top < lim) act = s });
    $$("#ongl a").forEach(function (a) {
      var on = act && a.getAttribute("href") === "#" + act.id; a.hidden = !d.getElementById(a.getAttribute("href").slice(1)) || d.getElementById(a.getAttribute("href").slice(1)).hidden;
      if (on !== a.classList.contains("on")) { a.classList.toggle("on", on); if (on) { var w = $("#ongl"); w.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" }) } }
    });
  }
  addEventListener("scroll", majOnglets, { passive: true });

  /* ---------- barre du bas ---------- */
  var barre = $("#barre-c"), pied = $(".pied2");
  function majBarre() { if (!barre) return; var p = pied ? pied.getBoundingClientRect().top : 9e9; barre.classList.toggle("vue", scrollY > 420 && p > innerHeight - 20) }
  addEventListener("scroll", majBarre, { passive: true }); majBarre();

  /* ---------- fiche d'un plat ---------- */
  var voile = $("#c-voile"), FI = $("#c-fiche"), CA = $("#c-carnet"), ouvert = null, dernier = null;
  function ouvrir(el) { dernier = d.activeElement; if (ouvert) fermer(true); ouvert = el; el.classList.add("on"); el.setAttribute("aria-hidden", "false"); voile.classList.add("on"); d.body.style.overflow = "hidden"; setTimeout(function () { var x = $(".x", el); if (x) x.focus({ preventScroll: true }) }, 60) }
  function fermer(vite) { if (!ouvert) return; ouvert.classList.remove("on"); ouvert.setAttribute("aria-hidden", "true"); ouvert = null; if (!vite) { voile.classList.remove("on"); d.body.style.overflow = ""; if (dernier && dernier.focus) dernier.focus({ preventScroll: true }) } }
  voile.addEventListener("click", function () { fermer() });
  $$(".c-fiche .x").forEach(function (b) { b.addEventListener("click", function () { fermer() }) });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") fermer() });
  var courant = null;
  function fiche(id) {
    var p = plat(id); courant = id;
    $("#cf-img").src = p.img; $("#cf-img").alt = p.nom; $("#cf-img").hidden = false; $("#cf-ep").hidden = !p.epuise;
    $("#cf-t").textContent = p.nom; $("#cf-px").innerHTML = euros(p.prix) + "<small>€</small>";
    $("#cf-va").hidden = !p.variante; $("#cf-va").textContent = p.variante || "";
    $("#cf-ds").textContent = p.desc;
    $("#cf-bd").innerHTML = (p.v ? '<i>V</i> ' : "") + (p.sg ? '<i class="sg">SG</i> ' : "") + (p.rapide ? '<i class="r">Carte rapide · 45 min</i>' : "");
    $("#cf-all").innerHTML = (p.all && p.all.length ? p.all : ["Aucun des 14 allergènes majeurs"]).map(function (a) { return "<span>" + h(a) + "</span>" }).join("");
    var v = p.accord && B.cave.vins.filter(function (x) { return x.id === p.accord })[0];
    $("#cf-accb").hidden = !v;
    if (v) $("#cf-acc").innerHTML = VERRE + '<div><b>' + h(v.nom) + '</b><span>' + h(v.verre[0]) + " · " + euros(v.verre[1]) + " € le verre · " + h(v.deg) + '</span></div>';
    majGout(); ouvrir(FI);
  }
  function majGout() {
    var b = $("#cf-gout"), g = !!G[courant];
    b.setAttribute("aria-pressed", g);
    b.innerHTML = g ? COCHE + "Goûté, dans mon carnet" : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' + "J’ai goûté ce plat";
    $("#cf-sous").textContent = g ? "Touchez à nouveau pour le retirer du carnet." : "Votre carnet reste dans ce téléphone, sans compte ni inscription.";
  }
  $("#cf-gout").addEventListener("click", function () {
    if (G[courant]) delete G[courant]; else G[courant] = Date.now();
    sauverG(); majGout();
    var li = $('.pl[data-id="' + courant + '"]'); if (li) li.classList.toggle("goute", !!G[courant]);
    var n = nbGoutes();
    if (G[courant]) message(n === ORDRE.length ? "Toute la carte goûtée : votre secret est débloqué !" : "Ajouté à votre carnet : " + n + " sur " + ORDRE.length + ".");
  });
  $("#carte").addEventListener("click", function (e) { var b = e.target.closest(".pl"); if (b) fiche(b.getAttribute("data-id")) });
  $("#carte").addEventListener("mouseover", function (e) {
    var b = e.target.closest(".pl"); if (!b) return; var sec = b.closest(".cat"), f = sec && $(".cat-ph img", sec); if (!f) return;
    var p = plat(b.getAttribute("data-id")); if (f.getAttribute("src") === p.img) return; f.src = p.img; f.alt = p.nom; $(".cat-ph figcaption span", sec).textContent = p.nom;
  });

  /* ---------- carnet ---------- */
  function carnet() {
    var n = nbGoutes(), tot = ORDRE.length;
    $("#cc-p").textContent = n === tot ? "Vous avez tout goûté. Bravo !" : n ? "Encore " + (tot - n) + " plat" + (tot - n > 1 ? "s" : "") + " à goûter pour débloquer le secret du chef." : "Goûtez toute la carte, au fil de vos visites : un secret du chef vous attend au bout.";
    $("#cc-j").style.width = (n / tot * 100) + "%";
    $("#cc-tampons").innerHTML = ORDRE.map(function (id) { var p = plat(id); return '<div class="tampon' + (G[id] ? " ok" : "") + '"><span class="r"><img src="' + h(p.vig) + '" alt="" decoding="async"></span>' + h(p.nom.split(",")[0]) + '</div>' }).join("");
    var s = $("#cc-secret");
    if (n === tot) { s.className = "secret ouvert"; s.innerHTML = CLE + '<b>' + h(B.secret.titre) + '</b><span>' + h(B.secret.texte) + '</span>' }
    else { s.className = "secret ferme"; s.innerHTML = '<b>Un secret du chef</b><span>Il se débloque quand les ' + tot + ' plats sont goûtés.</span>' }
    ouvrir(CA);
  }
  $$("[data-carnet]").forEach(function (b) { b.addEventListener("click", carnet) });

  var M = $("#message"), mt;
  function message(t) { if (!M) return; M.textContent = t; M.classList.add("on"); clearTimeout(mt); mt = setTimeout(function () { M.classList.remove("on") }, 3200) }

  /* ---------- lancement : base tout de suite, puis la carte du patron ---------- */
  rendre();
  var PQ = new URLSearchParams(location.search).get("plat");
  if (PQ && PLATS[PQ]) setTimeout(function () { var el = d.querySelector('.pl[data-id="' + PQ + '"]'); if (el) el.scrollIntoView({ block: "center" }); fiche(PQ) }, 250);
  function charger() {
    if (!window.LDR_SERVEUR || !window.fetch) return;
    var ctl = window.AbortController ? new AbortController() : null; if (ctl) setTimeout(function () { ctl.abort() }, 6000);
    fetch(API + "/carte", { cache: "no-store", signal: ctl ? ctl.signal : undefined }).then(function (r) { return r.ok ? r.json() : null }).then(function (x) {
      if (!x) return; if (!S && !x.maj) return; var avant = JSON.stringify(S); S = x; try { sessionStorage.setItem(CLE_C, JSON.stringify(x)) } catch (e) { }
      if (JSON.stringify(S) !== avant) { var y = scrollY; rendre(); scrollTo(0, y) }
    }).catch(function () { });
  }
  charger(); setInterval(function () { if (!d.hidden) charger() }, 30000);

  /* grandes photos préchargées après le chargement (la fiche s'ouvre sans écran vide) */
  addEventListener("load", function () { setTimeout(function () { ORDRE.forEach(function (id) { var i = new Image(); i.src = plat(id).img }) }, 400) });
})();
