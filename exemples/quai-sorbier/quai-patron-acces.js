/* Espace patron caché (méthode LDR 07/12) : appui long sur le logo, un rond se remplit, puis le code.
   Rien n'est visible pour les clients. Mêmes réglages que Grand Est Automobile (200 ms puis 800 ms, annulé si le doigt bouge de plus de 12 px). */
(function () {
  var st = document.createElement("style");
  st.textContent = '.logo,.marque .nm{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}' +
    '#lpbox{position:fixed;z-index:9999;left:50%;top:50%;transform:translate(-50%,-50%) scale(.85);opacity:0;pointer-events:none;transition:opacity .15s,transform .15s;display:flex;flex-direction:column;align-items:center;gap:8px;padding:22px 28px;border-radius:16px;background:#FFFBF3 url(' + (document.currentScript ? document.currentScript.src.replace(/[^/]*$/, '') : '') + 'matiere/papier.webp) 30% 40%/520px auto;box-shadow:0 24px 60px -18px rgba(40,28,14,.55),inset 0 0 0 1px rgba(185,85,47,.3),inset 0 0 0 6px #FFFBF3,inset 0 0 0 7px rgba(185,85,47,.45);color:#1F2A2D;font:600 15px/1.2 "dm-sans","DM Sans",system-ui,sans-serif;text-align:center}' +
    '#lpbox.on{opacity:1;transform:translate(-50%,-50%) scale(1)}' +
    '#lpbox svg{width:84px;height:84px}#lpbox .bg{stroke:rgba(29,78,99,.15)}#lpbox .fg{stroke:#B9552F;stroke-linecap:round;stroke-dasharray:226;stroke-dashoffset:226;transform:rotate(-90deg);transform-origin:50% 50%}' +
    '#lpbox.on .fg{transition:stroke-dashoffset .8s linear;stroke-dashoffset:0}#lpbox b{font:400 22px/1 "instrument-serif","Instrument Serif",Georgia,serif}#lpbox small{font-weight:400;color:#6B6A62;font-size:13px}';
  document.head.appendChild(st);
  var box = document.createElement("div"); box.id = "lpbox"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36" fill="none" stroke-width="6"/><circle class="fg" cx="42" cy="42" r="36" fill="none" stroke-width="6"/><path d="M34 40v-5a8 8 0 0 1 16 0v5m-19 0h22v14H31z" fill="none" stroke="#1D4E63" stroke-width="2.4" stroke-linejoin="round"/></svg><b>Espace patron</b><small>Gardez le doigt appuyé</small>';
  function pret() { document.body.appendChild(box) }
  if (document.body) pret(); else document.addEventListener("DOMContentLoaded", pret);
  function cible() { return (window.LDR_PATRON && window.LDR_PATRON.cible) || ".logo" }
  var tm = null, t0 = null, x0 = 0, y0 = 0, cur = null, fired = false;
  function stop() { if (t0) { clearTimeout(t0); t0 = null } if (tm) { clearTimeout(tm); tm = null } box.classList.remove("on"); cur = null }
  document.addEventListener("pointerdown", function (ev) {
    var l = ev.target.closest && ev.target.closest(cible()); if (!l || ev.button > 0) return; stop(); fired = false; cur = l; x0 = ev.clientX; y0 = ev.clientY;
    t0 = setTimeout(function () { t0 = null; void box.offsetWidth; box.classList.add("on");
      tm = setTimeout(function () { tm = null; fired = true; box.classList.remove("on"); cur = null; if (navigator.vibrate) try { navigator.vibrate(30) } catch (e) {} if (window.LDR_PATRON && window.LDR_PATRON.ouvrir) window.LDR_PATRON.ouvrir(); else location.href = "patron.html" }, 800) }, 200);
  }, true);
  document.addEventListener("pointermove", function (ev) { if (cur && (Math.abs(ev.clientX - x0) > 12 || Math.abs(ev.clientY - y0) > 12)) stop() }, true);
  ["pointerup", "pointercancel"].forEach(function (n) { document.addEventListener(n, stop, true) });
  window.addEventListener("blur", stop);
  document.addEventListener("click", function (ev) { if (fired && ev.target.closest && ev.target.closest(cible())) { ev.stopPropagation(); ev.preventDefault(); fired = false } }, true);
  document.addEventListener("contextmenu", function (ev) { if (ev.target.closest && ev.target.closest(cible())) ev.preventDefault() }, true);
})();
