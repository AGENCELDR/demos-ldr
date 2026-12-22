(function () {
  var nav = document.getElementById("ldr-nav");
  if (!nav || nav.getAttribute("data-pret-scene")) return;
  nav.setAttribute("data-pret-scene", "1");

  /* PC : l'offre survolée (ou atteinte au clavier) passe en scène */
  var rangs = nav.querySelectorAll(".lm-2 .lm-rang"), scenes = nav.querySelectorAll(".lm-2 .lm-scene");
  function montre(n) {
    rangs.forEach(function (r) { r.classList.toggle("lm-on", r.getAttribute("data-n") === String(n)); });
    scenes.forEach(function (s) { s.classList.toggle("lm-on", s.getAttribute("data-n") === String(n)); });
  }
  rangs.forEach(function (r) {
    var n = r.getAttribute("data-n");
    r.addEventListener("mouseenter", function () { montre(n); });
    r.addEventListener("focus", function () { montre(n); });
  });
  var ici = nav.querySelector(".lm-2 .lm-rang.ldr-ici");
  var depart = ici ? ici.getAttribute("data-n") : "0";
  montre(depart);
  var b = nav.querySelector(".ldr-c-offres");
  if (b) b.addEventListener("mouseenter", function () { if (!nav.classList.contains("ldr-mega-ouvert")) montre(depart); });

  /* téléphone : les cartes glissent, le compteur et les points suivent */
  var rail = nav.querySelector(".lm-2 .lm-rail");
  if (!rail) return;
  var cartes = rail.querySelectorAll(".lm-carte"), points = nav.querySelectorAll(".lm-2 .lm-points i");
  var compte = nav.querySelector(".lm-2 .lm-compte b"), attente = false;
  function pos(c) { return c.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft - parseFloat(getComputedStyle(rail).paddingLeft); }
  function courante() {
    var best = 0, d = 1e9;
    cartes.forEach(function (c, i) { var e = Math.abs(pos(c) - rail.scrollLeft); if (e < d) { d = e; best = i; } });
    if (rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4) best = cartes.length - 1;
    return best;
  }
  function suivre() {
    attente = false;
    var i = courante();
    points.forEach(function (p, k) { p.classList.toggle("lm-on", k === i); });
    if (compte) compte.textContent = "0" + (i + 1);
  }
  rail.addEventListener("scroll", function () { if (!attente) { attente = true; requestAnimationFrame(suivre); } }, { passive: true });
  /* à l'ouverture : la carte de la page où l'on est vient devant */
  var bouton = nav.querySelector(".ldr-nav-menu");
  function placer() {
    var c = rail.querySelector(".lm-carte.ldr-ici");
    rail.scrollLeft = c ? pos(c) : 0;
    suivre();
  }
  if (bouton) bouton.addEventListener("click", function () { requestAnimationFrame(placer); });
  placer();
})();
