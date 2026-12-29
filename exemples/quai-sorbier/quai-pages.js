/* Le Quai Sorbier · comportements communs à toutes les pages (version A, 04/12/2026) */
(function () {
  var d = document, $ = function (s) { return d.querySelector(s) }, $$ = function (s) { return [].slice.call(d.querySelectorAll(s)) };
  d.documentElement.classList.add("js");

  /* le calendrier du restaurant : ouvert du mardi au samedi, midi (12 h à 14 h) et soir (19 h à 22 h) */
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"], now = new Date();
  function ouvert(dt) { var j = dt.getDay(); return j >= 2 && j <= 6 }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1) }
  function iso(x) { return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0") }
  var hNow = now.getHours() + now.getMinutes() / 60, soirPasse = hNow >= 20.5, midiPasse = hNow >= 13.5;
  var prochains = [], dt = new Date(now); if (!ouvert(now) || soirPasse) dt.setDate(dt.getDate() + 1);
  while (prochains.length < 3) { if (ouvert(dt)) prochains.push(new Date(dt)); dt.setDate(dt.getDate() + 1) }
  var auj = prochains[0].toDateString() === now.toDateString();
  var quand = auj ? "ce soir" : JOURS[prochains[0].getDay()] + " soir";
  $$("[data-quand]").forEach(function (el) { el.textContent = el.getAttribute("data-quand") === "cap" ? cap(quand) : quand });

  /* plan de salle : seulement sur les pages qui l'affichent */
  var plan = null;
  if ($("#plan") && window.PlanResa && window.PLAN_QUAI_SORBIER) {
    var MO = PLAN_QUAI_SORBIER.mots; MO.listeLibres = "Tables libres " + quand; MO.libreBulle = "Libre " + quand;
    /* groupes : les 3 prochains jours d'ouverture après aujourd'hui */
    var gj = [], gi = [], gd = new Date(now); while (gj.length < 3) { gd.setDate(gd.getDate() + 1); if (ouvert(gd)) { gj.push(cap(JOURS[gd.getDay()]) + " " + gd.getDate()); gi.push(iso(gd)) } }
    if (PLAN_QUAI_SORBIER.groupe) { PLAN_QUAI_SORBIER.groupe.jours = gj; PLAN_QUAI_SORBIER.groupe.joursIso = gi }
    plan = PlanResa(PLAN_QUAI_SORBIER);
  }

  /* fiche de réservation : les 3 prochains jours d'ouverture, midi ou soir, puis l'heure. Le rythme « Pressé » n'existe que le midi. */
  var RJ = $("#r-jours"), RS = $("#r-service"), RH = $("#r-heures"), CR = $("#c-rythme");
  if (RJ && RS && RH) {
    RJ.innerHTML = prochains.map(function (p, i) { var a = p.toDateString() === now.toDateString(); return '<button type="button" aria-pressed="' + (i === 0) + '" data-iso="' + iso(p) + '" data-auj="' + (a ? 1 : 0) + '" data-v="' + (a ? "Aujourd’hui" : cap(JOURS[p.getDay()]) + " " + p.getDate()) + '">' + (a ? "Aujourd’hui" : cap(JOURS[p.getDay()]) + " " + p.getDate()) + '</button>' }).join("");
    var H = { midi: [["12 h"], ["12 h 30"], ["13 h"], ["13 h 30"]], soir: [["19 h", "apéritif offert"], ["19 h 30"], ["20 h"], ["20 h 30"]] };
    var majFiche = function () {
      var jAuj = (RJ.querySelector("[aria-pressed=true]") || {}).getAttribute && RJ.querySelector("[aria-pressed=true]").getAttribute("data-auj") === "1";
      var bm = RS.querySelector('[data-v="midi"]'), bs = RS.querySelector('[data-v="soir"]');
      bm.disabled = jAuj && midiPasse; bm.style.opacity = bm.disabled ? .4 : "";
      if (bm.disabled && bm.getAttribute("aria-pressed") === "true") { bm.setAttribute("aria-pressed", "false"); bs.setAttribute("aria-pressed", "true") }
      var s = bm.getAttribute("aria-pressed") === "true" ? "midi" : "soir";
      if (RH.getAttribute("data-s") !== s) {
        RH.setAttribute("data-s", s);
        RH.innerHTML = H[s].map(function (h, i) { return '<button type="button" aria-pressed="' + (i === 1) + '"' + (h[1] ? ' data-v="' + h[0] + " (" + h[1] + ')"' : "") + '>' + h[0] + (h[1] ? "<small>" + h[1] + "</small>" : "") + '</button>' }).join("");
      }
      if (CR) CR.hidden = s !== "midi";
      /* le plan montre les tables libres du jour et du service choisis (serveur commun) */
      var bj = RJ.querySelector("[aria-pressed=true]"); if (plan && bj) plan.creneau(bj.getAttribute("data-iso"), s);
    };
    RJ.addEventListener("click", function () { setTimeout(majFiche, 0) }); RS.addEventListener("click", function () { setTimeout(majFiche, 0) });
    majFiche();
  }
  $$("[data-groupe]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (plan) { var s = $("#salle") || $("#plan"); if (s) s.scrollIntoView({ behavior: "smooth", block: "start" }); setTimeout(function () { plan.groupe() }, 450) }
      else location.href = "reserver.html#groupe";
    });
  });
  if (plan && location.hash === "#groupe") setTimeout(function () { plan.groupe() }, 600);

  /* compteur « tables libres ce soir », lu sur le plan en direct */
  var nb = $("#nb-libres");
  if (nb && plan) {
    var E = PLAN_QUAI_SORBIER.elements;
    var maj = function () {
      var libres = E.filter(function (e) { return e.g && e.g.classList.contains("pr-libre") });
      var baie = libres.filter(function (e) { return (e.atouts || []).some(function (a) { return a === "baie" || a === "terrasse" }) }).length;
      nb.textContent = libres.length + (libres.length > 1 ? " tables libres " : " table libre ") + quand;
      var nbb = $("#nb-baie"); if (nbb) nbb.textContent = baie ? "dont " + baie + " face à l’eau" : "la terrasse est complète";
      var p = $$("#pastilles i"), n = Math.round(libres.length / E.length * p.length * 1.6);
      p.forEach(function (i, k) { i.classList.toggle("p", k >= Math.max(1, Math.min(p.length, n))) });
    };
    maj(); setInterval(maj, 1200);
  }

  /* jour de l'ardoise et horaires du jour */
  var pm = ouvert(now) && !midiPasse ? now : (function () { var x = new Date(now); do { x.setDate(x.getDate() + 1) } while (!ouvert(x)); return x })();
  $$("#jour,.jour-auj").forEach(function (el) { el.textContent = JOURS[pm.getDay()] + " " + pm.getDate() });
  var aq = $("#ardoise-quand"); if (aq) aq.textContent = pm === now ? "Aujourd’hui" : "Prochain menu";
  $$("#horaires li[data-j]").forEach(function (li) { if (("," + li.getAttribute("data-j") + ",").indexOf("," + now.getDay() + ",") >= 0) li.classList.add("auj") });

  /* menu téléphone */
  var mb = $(".menu"), ti = $("#tiroir"), top = $("#top");
  if (mb && ti) {
    mb.addEventListener("click", function () { var o = ti.classList.toggle("ouvert"); mb.setAttribute("aria-expanded", o); top.classList.toggle("clair", o) });
    $$("#tiroir a").forEach(function (a) { a.addEventListener("click", function () { ti.classList.remove("ouvert"); mb.setAttribute("aria-expanded", "false"); top.classList.remove("clair") }) });
  }

  /* onglets (la carte) */
  var tabs = $$("[role=tab]");
  tabs.forEach(function (t) { t.addEventListener("click", function () { tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); var p = d.getElementById(x.getAttribute("aria-controls")); if (p) p.hidden = !on }) }) });

  /* filtre végétarien / sans gluten */
  $$(".regimes button").forEach(function (b, _, all) {
    b.addEventListener("click", function () {
      all.forEach(function (x) { x.setAttribute("aria-pressed", x === b) }); var r = b.getAttribute("data-reg");
      $$(".plats li[data-reg]").forEach(function (li) { li.classList.toggle("hors", !!r && (" " + (li.getAttribute("data-reg") || "") + " ").indexOf(" " + r + " ") < 0) });
    });
  });

  /* carte rapide / complète */
  $$(".deux-cartes button").forEach(function (b, _, all) {
    b.addEventListener("click", function () {
      all.forEach(function (x) { x.setAttribute("aria-pressed", x === b) }); var r = b.getAttribute("data-carte") === "rapide";
      var cr = $("#carte-rapide"), cc = $("#carte-complete"); if (cr) cr.hidden = !r; if (cc) cc.hidden = r;
    });
  });

  /* « Voir les tables en terrasse » : filtre le plan */
  $$("[data-filtre]").forEach(function (a) {
    a.addEventListener("click", function () {
      if (!plan) return; var f = a.getAttribute("data-filtre");
      var b = $$(".pr-filtres button").filter(function (x) { return x.textContent === PLAN_QUAI_SORBIER.atouts[f] })[0];
      if (b) setTimeout(function () { b.click() }, 450);
    });
  });

  /* boutons d'exemple */
  var m = $("#message"), tt;
  $$("[data-ex]").forEach(function (b) { b.addEventListener("click", function (ev) { if (b.getAttribute("href") === "#") ev.preventDefault(); if (!m) return; m.textContent = b.getAttribute("data-ex"); m.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { m.classList.remove("on") }, 3200) }) });

  /* en-tête plein au défilement ; barre du bas quand le plan n'est plus à l'écran */
  var barre = $("#barre"), cible = $("#reserver"), pied = $(".pied"), clairDuHaut = top && top.hasAttribute("data-clair");
  function f() {
    if (top) top.classList.toggle("plein", clairDuHaut || scrollY > 30);
    if (barre && pied) { var p = pied.getBoundingClientRect(), loin = cible ? cible.getBoundingClientRect().bottom < 60 : scrollY > 500; barre.classList.toggle("vue", loin && p.top > innerHeight) }
  }
  addEventListener("scroll", f, { passive: true }); f();

  /* apparition douce des blocs */
  var mo = $$(".monte");
  if ("IntersectionObserver" in window && mo.length) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vu"); io.unobserve(e.target) } }) }, { rootMargin: "0px 0px -8% 0px" });
    mo.forEach(function (el) { io.observe(el) });
    setTimeout(function () { mo.forEach(function (el) { el.classList.add("vu") }) }, 4000);
  } else mo.forEach(function (el) { el.classList.add("vu") });
})();
