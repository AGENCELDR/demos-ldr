/* Le Quai Sorbier · comportements communs à toutes les pages (version A, 04/12/2026) */
(function () {
  var d = document, $ = function (s) { return d.querySelector(s) }, $$ = function (s) { return [].slice.call(d.querySelectorAll(s)) };
  d.documentElement.classList.add("js");

  /* plan de salle : seulement sur les pages qui l'affichent */
  var plan = null;
  if ($("#plan") && window.PlanResa && window.PLAN_QUAI_SORBIER) plan = PlanResa(PLAN_QUAI_SORBIER);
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
      nb.textContent = libres.length + (libres.length > 1 ? " tables libres ce soir" : " table libre ce soir");
      var nbb = $("#nb-baie"); if (nbb) nbb.textContent = baie ? "dont " + baie + " face à l’eau" : "la terrasse est complète";
      var p = $$("#pastilles i"), n = Math.round(libres.length / E.length * p.length * 1.6);
      p.forEach(function (i, k) { i.classList.toggle("p", k >= Math.max(1, Math.min(p.length, n))) });
    };
    maj(); setInterval(maj, 1200);
  }

  /* jour de l'ardoise et horaires du jour */
  var jours = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"], now = new Date();
  $$("#jour,.jour-auj").forEach(function (el) { el.textContent = jours[now.getDay()] + " " + now.getDate() });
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
