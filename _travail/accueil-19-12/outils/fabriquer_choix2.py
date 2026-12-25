# -*- coding: utf-8 -*-
"""Fabrique le haut d'accueil « choix 2 : le devis qui s'écrit » à partir du choix 1.

On garde du choix 1 tout ce qui est commun (charte, plaques, boutons, tête, menu,
bande des 4 offres, menu téléphone) et on remplace la scène : un porte-documents
en cuir sur un bureau, le devis s'écrit quand on coche (vrais prix du site).

    python3 outils/fabriquer_choix2.py      (depuis _travail/accueil-19-12/)
"""
import pathlib, re

ICI = pathlib.Path(__file__).resolve().parent.parent
src = (ICI / 'choix-1' / 'index.html').read_text(encoding='utf-8')


def entre(s, a, b, avec_a=True):
    i = s.index(a)
    j = s.index(b, i + len(a))
    return s[i:j] if avec_a else s[i + len(a):j]


# ---------------------------------------------------------------- CSS commun
css = entre(src, '<style>', '</style>', avec_a=False)
css_base = css[:css.index('/* ---------- la scène')]           # charte, plaques, boutons, tête, haut, textes
css_offres = entre(css, '/* ---------- les 4 offres', "/* ---------- le site d'exemple en grand")
css_menu = entre(css, '/* ---------- menu téléphone', '/* ---------- ordinateur étroit')

FLECHE = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>'

css_devis = r"""
/* ---------- choix 2 : le bureau de l'agence, la nuit ---------- */
:root{--encre:#18213f;--encre2:#41475e;--plume:#1f2f73}
.haut{grid-template-columns:minmax(360px,36%) minmax(0,1fr)}
.fond{background:#120b06}
.fond img{object-position:50% 50%}
.voile{background:
  linear-gradient(180deg,rgba(3,7,18,.8) 0,rgba(3,7,18,.4) 100px,rgba(3,7,18,.16) 220px),
  linear-gradient(90deg,rgba(3,7,18,.86) 0,rgba(3,7,18,.66) 24%,rgba(3,7,18,.3) 46%,rgba(3,7,18,.22) 100%),
  linear-gradient(0deg,var(--nuit) 0,rgba(3,7,18,.6) 90px,rgba(3,7,18,0) 280px)}

/* ---------- la scène : le porte-documents, le devis qui s'écrit ---------- */
.scene{grid-column:2;grid-row:1;align-self:center;display:flex;justify-content:center;min-height:0;padding:6px 0 4px}
.bureau{position:relative;margin:0;width:min(100%,max(calc((100svh - 312px)*.8047),418px),740px);aspect-ratio:1240/1541}
.bureau picture,.bureau .photo{display:block;width:100%;height:100%}
.bureau .photo{object-fit:cover;
  -webkit-mask-image:linear-gradient(90deg,transparent 0,#000 3%,#000 97%,transparent 100%),linear-gradient(180deg,transparent 0,#000 2.5%,#000 95%,transparent 100%);
  -webkit-mask-composite:source-in;
  mask-image:linear-gradient(90deg,transparent 0,#000 3%,#000 97%,transparent 100%),linear-gradient(180deg,transparent 0,#000 2.5%,#000 95%,transparent 100%);
  mask-composite:intersect}

/* la feuille : posée exactement sur le papier de la photo (photo redressée, papier = rectangle) */
h1 em .apo{margin-right:.09em}
.nw{white-space:nowrap}
.souris{display:none}
@media(hover:hover) and (pointer:fine){.doigt{display:none}.souris{display:inline}}
.devis{position:absolute;left:11.977%;top:4%;width:81.638%;height:88.727%;container-type:inline-size;color:var(--encre);font-family:var(--x)}
.papier{position:absolute;left:0;top:0;width:calc(100% / var(--k,1));height:calc(100% / var(--k,1));transform:scale(var(--k,1));transform-origin:0 0;
  display:flex;flex-direction:column;padding:5.4cqi 6.2cqi 4.6cqi}
.en-tete{display:flex;align-items:center;justify-content:space-between;gap:3cqi;padding-bottom:2.4cqi;border-bottom:1.5px solid rgba(24,33,63,.78)}
.mq-d{display:flex;align-items:center;gap:2.2cqi}
.mq-d img{width:clamp(30px,9.4cqi,46px);height:auto}
.mq-d span{display:grid;justify-items:start;line-height:1}
.mq-d i{font-style:normal;font-weight:500;font-size:clamp(9.5px,2.2cqi,11px);letter-spacing:.42em;color:var(--encre)}
.mq-d b{font-family:var(--e);font-weight:700;font-size:clamp(20px,6.2cqi,31px);letter-spacing:.04em;margin-top:.1em;color:#8a6a2f;
  background:url(../img/m-or-brosse.webp) center/240% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:brightness(.5) saturate(1.4)}
.num{text-align:right;font-size:clamp(12px,2.9cqi,14px);line-height:1.35;color:var(--encre2)}
.num b{display:block;font-family:var(--t);font-weight:700;word-spacing:.07em;font-size:clamp(13px,3.4cqi,16.5px);color:var(--encre)}
.pour{margin-top:2cqi;font-size:clamp(12.5px,3.3cqi,16px);color:var(--encre2)}
.pour b{color:var(--encre);font-weight:700}
.lignes{margin-top:1cqi;display:grid}
.ligne{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:0 2.6cqi;min-height:44px;padding:2cqi 0;
  text-align:left;border-bottom:1px dashed rgba(24,33,63,.3);color:inherit;-webkit-tap-highlight-color:transparent;cursor:pointer}
.case{display:block;width:clamp(23px,6.2cqi,30px);height:clamp(23px,6.2cqi,30px)}
.case svg{display:block;width:100%;height:100%;overflow:visible}
.case .bord{fill:rgba(255,255,255,.4);stroke:var(--encre);stroke-width:1.6;transition:fill .2s}
.case .coche{fill:none;stroke:var(--plume);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:30;stroke-dashoffset:30;transition:stroke-dashoffset .34s cubic-bezier(.45,.05,.3,1)}
.ligne[aria-pressed=true] .coche{stroke-dashoffset:0}
.ligne:hover .bord{fill:rgba(255,255,255,.85)}
.ligne:focus-visible{outline:2px solid var(--plume);outline-offset:2px}
.lx{display:grid;gap:.2em;min-width:0}
.lx b{font-family:var(--t);font-weight:700;font-size:clamp(13.5px,4cqi,19px);line-height:1.18;letter-spacing:0;word-spacing:.07em;color:var(--encre);text-wrap:balance}
.lx small{font-size:clamp(12px,3.05cqi,15px);line-height:1.25;color:var(--encre2)}
.lp{position:relative;font-family:var(--t);font-weight:700;font-size:clamp(14px,4.3cqi,20.5px);line-height:1.1;white-space:nowrap;text-align:right;
  font-variant-numeric:lining-nums tabular-nums;word-spacing:.1em;color:var(--encre)}
.lp small{font-family:var(--x);font-weight:500;font-size:max(11.5px,.64em);color:var(--encre2)}
.lp::after{content:"";position:absolute;left:0;right:0;bottom:-.22em;height:2px;border-radius:2px;background:var(--plume);transform:scaleX(0);transform-origin:right;transition:transform .36s .1s cubic-bezier(.45,.05,.3,1)}
.ligne[aria-pressed=true] .lp::after{transform:scaleX(1)}
.note-qr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}
.ligne.lie .case{animation:lie .9s ease-out}
@keyframes lie{0%,100%{filter:none;transform:none}30%{filter:drop-shadow(0 0 5px rgba(31,47,115,.55));transform:scale(1.14)}}

/* le total imprimé, comme sur un vrai devis */
.total{margin-top:auto;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:.3cqi 3cqi;padding-top:2.4cqi;
  border-top:3px double rgba(24,33,63,.82)}
.total .tl{font-weight:700;word-spacing:.04em;font-size:clamp(12.5px,3.4cqi,16px);color:var(--encre)}
.total b{grid-column:2;grid-row:1/span 2;align-self:center;font-family:var(--t);font-weight:700;font-size:clamp(27px,9.2cqi,44px);line-height:1;letter-spacing:-.02em;
  color:var(--encre);font-variant-numeric:lining-nums tabular-nums;white-space:nowrap;word-spacing:.14em}
.total .ens{font-size:clamp(12.5px,2.9cqi,14px);line-height:1.32;color:var(--encre);white-space:pre-line;min-height:1.32em}
.tva{margin-top:1.8cqi;font-size:clamp(10.5px,2.5cqi,12px);color:var(--encre2)}

/* le pied : la mention TVA et le cachet de l'agence, qui tombe quand le devis a une ligne */
.pied{display:flex;align-items:flex-end;justify-content:space-between;gap:3cqi;margin-top:1.2cqi}
.tva{margin:0 0 .2em;font-size:clamp(11px,2.5cqi,12.5px);line-height:1.3;color:var(--encre2)}
.cachet{position:relative;flex:none;width:clamp(58px,14.6cqi,74px);aspect-ratio:1;margin:0 .5cqi 0 0;color:#22337a;opacity:0;transform:rotate(-9deg);
  mix-blend-mode:multiply;pointer-events:none}
.cachet svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.cachet text{fill:currentColor;font-family:var(--x);font-weight:700}
.cachet .ldr{font-family:var(--e);font-weight:700}
.devis.signe .cachet{animation:tampon .42s cubic-bezier(.2,.9,.3,1.25) forwards}
@keyframes tampon{0%{opacity:0;transform:scale(1.6) rotate(-24deg)}68%{opacity:.95;transform:scale(.94) rotate(-8deg)}100%{opacity:.9;transform:scale(1) rotate(-9deg)}}
@container (max-width:340px){.pour{display:none}}
@container (max-width:319px){.cachet{display:none}}
@container (max-width:400px){
  .pour{margin-top:1.6cqi}
  .cachet{width:clamp(46px,15cqi,56px);margin-right:0}
  .en-tete{padding-bottom:2.2cqi}
  .mq-d{gap:1.8cqi}.mq-d img{width:27px}
  .mq-d i{font-size:9px}.mq-d b{font-size:18.5px}
  .num{font-size:12px;line-height:1.3}.num b{font-size:13px}
  .lignes{margin-top:.6cqi}
  .ligne{padding:1cqi 0}
  .lx{gap:.12em}
  .total{grid-template-columns:minmax(0,1fr) auto;gap:.2em 3cqi;padding-top:2cqi}
  .total .tl{align-self:center}
  .total b{grid-row:1;align-self:center}
  .total .ens{grid-column:1/-1;line-height:1.3}
  .pied{margin-top:1.2cqi}
}

/* la note d'essai arrive en fondu (pas de trait dur entre le haut et la note) */
.note-essai{-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 44px);mask-image:linear-gradient(180deg,transparent 0,#000 44px);padding-top:46px}

/* la feuille s'imprime en arrivant */
.imp{animation:imprime .55s cubic-bezier(.3,.6,.2,1) both}
@keyframes imprime{from{clip-path:inset(0 100% 0 0);opacity:.15}to{clip-path:inset(0 0 0 0);opacity:1}}
.total.imp{animation-name:monte-t}
@keyframes monte-t{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
"""

css_mq = r"""
/* ---------- ordinateur : deux boutons de même largeur ---------- */
@media(min-width:900px){.actions{display:grid;width:max-content;max-width:100%}.actions .bt{min-width:0}}
/* ---------- ordinateur étroit ---------- */
@media(max-width:1239px){
  .menu a{padding:0 10px;font-size:14px}.menu a[style]::before{left:10px;right:10px}
  .marque .dv{display:none}
  .of>.co{padding-left:84px}.of .ai{width:72px;height:72px}.of .fl{width:40px}.of .ph{font-size:12.5px}
}
@media(max-width:1079px){
  .menu{display:none}.menu-btn{display:inline-flex}.tete .bt-tete{margin-left:auto}.tete{gap:12px}
  .offres{grid-template-columns:repeat(2,minmax(0,1fr))}
  .haut{grid-template-columns:minmax(330px,40%) minmax(0,1fr)}
}

/* ---------- téléphone (et tablette debout) : le titre, puis la feuille en grand ---------- */
@media(max-width:899px){
  body{font-size:16px}
  .tete{padding:10px 14px 0;gap:8px}
  .marque{gap:8px}.marque img{width:46px;height:46px}
  .marque .mq i{font-size:9px}.marque .mq b{font-size:25px;margin-top:2px}
  .tete .bt-tete{margin-left:auto;min-height:44px;font-size:14px}
  .tete .bt-tete .long{display:none}
  .menu-btn{margin-left:0;min-height:44px}

  .haut{display:flex;flex-direction:column;min-height:0;padding:72px 16px 26px}
  .texte{display:contents}
  .lieu,h1,.sous,.scene,.actions,.gages,.bande-offres{width:100%;max-width:520px;margin-left:auto;margin-right:auto}
  .lieu{order:1}h1{order:2}.sous{order:3}.scene{order:4}.actions{order:5}.gages{order:6}.bande-offres{order:7}
  .fond{inset:0}
  .voile{background:linear-gradient(180deg,rgba(3,7,18,.88) 0,rgba(3,7,18,.62) 90px,rgba(3,7,18,.42) 260px,rgba(3,7,18,.3) 520px,rgba(3,7,18,.55) 100%)}

  .lieu{font-size:12.5px;gap:8px}.lieu::before{width:18px}
  h1{margin-top:8px;font-size:clamp(27px,8.2vw,36px);line-height:1.04;letter-spacing:-.02em;text-shadow:0 2px 18px rgba(3,7,18,.75)}
  h1 em{font-size:1.08em;margin-top:.03em}
  .sous{margin-top:10px;font-size:15.5px;line-height:1.42;text-shadow:0 1px 10px rgba(3,7,18,.9)}

  .scene{display:block;padding:0;margin-top:10px}
  .bureau{width:calc(100% + 32px);max-width:none;margin:0 -16px;aspect-ratio:1000/1308}
  .bureau .photo{
    -webkit-mask-image:linear-gradient(90deg,transparent 0,#000 3%,#000 96%,transparent 100%),linear-gradient(180deg,transparent 0,#000 3%,#000 93%,transparent 100%);
    mask-image:linear-gradient(90deg,transparent 0,#000 3%,#000 96%,transparent 100%),linear-gradient(180deg,transparent 0,#000 3%,#000 93%,transparent 100%)}
  .devis{left:9.419%;top:6.133%;width:84.012%;height:86.756%}
  .papier{padding:5cqi 5.2cqi 4cqi}

  .actions{margin-top:8px;gap:10px}
  .actions .bt{flex:1 1 100%}
  .actions .bt-verre{min-height:50px}
  .gages{margin-top:14px;font-size:13px;gap:6px 18px}

  .actions,.gages{position:relative;z-index:6}
  .bande-offres{margin-top:34px;padding-top:4px}
  .bande-offres::before{content:"";position:absolute;z-index:-1;left:-200vw;right:-200vw;top:-40px;bottom:-26px;
    -webkit-mask-image:linear-gradient(180deg,transparent 0,#000 120px);mask-image:linear-gradient(180deg,transparent 0,#000 120px);
    background:linear-gradient(180deg,var(--nuit) 0,rgba(3,7,18,.62) 90px,rgba(3,7,18,.5) 60%,rgba(3,7,18,.86) 100%),url(../img/paves-tel.webp) center top/min(100vw,780px) auto repeat}
  .tout{font-size:20px;margin-bottom:14px;gap:12px}.tout::before{width:20px}
  .offres{grid-template-columns:minmax(0,1fr);gap:12px}
  .of>.co{min-height:104px;padding-left:108px}
  .of .ai{width:96px;height:96px}
  .of .fl{width:48px}
  .of .nm{font-size:14px}.of .ph{font-size:13px}
  .note-essai{padding:10px 16px 26px;background:linear-gradient(180deg,rgba(3,7,18,.86),rgba(3,7,18,.94)),url(../img/paves-tel.webp) center top/min(100vw,780px) auto repeat}
}
@media(max-width:374px){
  .marque .mq b{font-size:23px}.marque img{width:42px;height:42px}
  .marque{min-height:44px}
  .tete .bt-tete{font-size:13.5px}.tete .bt-tete>.co{padding-left:12px;gap:6px}.tete .bt-tete .pt{width:40px}
  .of>.co{padding-left:96px}.of .ai{width:86px;height:86px}.of .ph{font-size:12.5px}.of .px{font-size:18.5px}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.devis.signe .cachet{opacity:.9}}
"""

# ---------------------------------------------------------------- HTML commun
tete = entre(src, '<header class="tete">', '</header>') + '</header>'
bande = entre(src, '<div class="bande-offres">', '<div class="vols"').rstrip() + '\n'
menu_tel = entre(src, '<!-- menu téléphone -->', "<!-- le site d'exemple en grand").rstrip() + '\n'
js_menu = entre(src, '/* ---------- menu téléphone : les 4 offres avec leurs prix ---------- */', "document.addEventListener('keydown'")

case_svg = ('<span class="case" aria-hidden="true"><svg viewBox="0 0 24 24">'
            '<path class="bord" d="M7 1.5h10L22.5 7v10L17 22.5H7L1.5 17V7Z"/>'
            '<path class="coche" d="M6.2 12.6l4 4.3L18.6 6.4"/></svg></span>')


def ligne(k, gain, detail, prix, d):
    return (f'<button class="ligne imp" type="button" aria-pressed="false" data-k="{k}" style="animation-delay:{d}s">'
            f'{case_svg}<span class="lx"><b>{gain}</b><small>{detail}</small></span>'
            f'<span class="lp">{prix}</span></button>')


lignes = '\n          '.join([
    ligne('site', 'Un site qui fait appeler ou réserver', 'Page Express, une page', '490&nbsp;€', .42),
    ligne('fg', 'Trouvé, choisi et appelé sur Google&nbsp;Maps', 'Fiche Google, faite une fois', '590&nbsp;€', .54),
    ligne('qr', 'Votre carte dans le téléphone de vos clients', 'Carte QR, en option du site', '590&nbsp;€', .66),
    ligne('rs', 'Vos vraies photos, publiées pour vous', 'Réseaux sociaux', '<small>dès </small>290&nbsp;€<small>/mois</small>', .78),
])

haut = f'''<section class="haut" id="haut">
  <div class="fond"><picture>
    <source media="(max-width:899px)" srcset="../img/bois-nuit-tel.webp">
    <img src="../img/bois-nuit.webp" alt="" decoding="async">
  </picture></div>
  <div class="voile"></div>

  <div class="texte">
    <p class="lieu">Agence web locale · Sainte-Menehould, Marne</p>
    <h1>Cochez ce qu’il vous faut. <em>Le devis s<span class="apo">’</span>écrit.</em></h1>
    <p class="sous">Les vrais prix de l’agence, tout de suite, sans <span class="nw">rendez-vous</span>. Vous recevez ensuite votre devis écrit, à votre&nbsp;nom. <b><span class="doigt">Touchez</span><span class="souris">Cliquez</span> une ligne&nbsp;: le total se calcule.</b></p>
    <div class="actions">
      <a class="pq bt bt-clair" href="https://www.agence-ldr.fr/5897fccc"><span class="om"></span><span class="co"><span>Recevoir mon devis écrit</span><span class="pt">{FLECHE}</span></span></a>
      <a class="pq verre bt bt-verre" href="https://www.agence-ldr.fr/d123ba74#ldr-test"><span class="om"></span><span class="co"><span>Tester ma fiche</span><span class="pt">{FLECHE}</span></span></a>
    </div>
    <ul class="gages"><li>Premier regard gratuit</li><li>Devis écrit avant tout</li></ul>
  </div>

  <div class="scene" id="scene">
    <figure class="bureau" id="bureau">
      <picture>
        <source media="(max-width:899px)" srcset="../img/devis-bureau-tel.webp" width="1000" height="1308">
        <img class="photo" src="../img/devis-bureau-pc.webp" width="1240" height="1541" alt="Un porte-documents en cuir noir ouvert sur un bureau en bois, un stylo à plume et une feuille de devis" fetchpriority="high" decoding="async">
      </picture>
      <div class="devis" id="devis"><div class="papier">
        <div class="en-tete imp" style="animation-delay:.1s">
          <span class="mq-d"><img src="../img/aigle-160.webp" width="160" height="160" alt=""><span><i>AGENCE</i><b>LDR</b></span></span>
          <span class="num"><b>Devis en direct</b><span id="date-devis">19 décembre 2026</span></span>
        </div>
        <p class="pour imp" style="animation-delay:.26s">Pour&nbsp;: <b>votre commerce</b></p>
        <div class="lignes" role="group" aria-label="Ce qu’il vous faut, à cocher">
          {lignes}
        </div>
        <p class="note-qr" id="note-qr" aria-live="polite"></p>
        <div class="total imp" style="animation-delay:.92s">
          <span class="tl" id="tl">Total, à payer une fois</span>
          <b id="tot" aria-live="polite">0&nbsp;€</b>
          <span class="ens" id="ens"></span>
        </div>
        <div class="pied"><p class="tva imp" style="animation-delay:1s">TVA non applicable, art.&nbsp;293&nbsp;B du&nbsp;CGI.</p><span class="cachet" aria-hidden="true"><svg viewBox="0 0 100 100"><defs><filter id="encre" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency="1.25" numOctaves="2" seed="11" result="b"/><feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.6" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs><g filter="url(#encre)"><path d="M29.5 2.5h41l27 27v41l-27 27h-41l-27-27v-41Z" fill="none" stroke="currentColor" stroke-width="3.4"/><path d="M31.6 8.6h36.8l23 23v36.8l-23 23H31.6l-23-23V31.6Z" fill="none" stroke="currentColor" stroke-width="1.2"/><text x="50" y="27" text-anchor="middle" font-size="8.4" letter-spacing="2.4">AGENCE</text><path d="M27 33.5h46M27 70.5h46" stroke="currentColor" stroke-width="1"/><text class="ldr" x="50" y="63" text-anchor="middle" font-size="27" letter-spacing=".5">LDR</text><text x="50" y="82" text-anchor="middle" font-size="8.4" letter-spacing="2.4">MARNE</text></g></svg></span></div>
      </div></div>
    </figure>
  </div>

  {bande.strip()}
</section>'''

js = r"""<script>
(function(){
'use strict';
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const souris=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

""" + js_menu + r"""document.addEventListener('keydown',e=>{if(e.key==='Escape'&&feuille.classList.contains('ouvert'))fermerMenu();});

/* ---------- le devis : on coche, le total s'écrit (prix du site de l'agence) ---------- */
const devis=$('#devis'),tot=$('#tot'),tl=$('#tl'),ens=$('#ens'),note=$('#note-qr');
const L={};$$('.ligne').forEach(b=>{L[b.dataset.k]=b;});
const on=k=>L[k].getAttribute('aria-pressed')==='true';
const poser=(k,v)=>L[k].setAttribute('aria-pressed',String(v));
const euros=v=>v.toLocaleString('fr-FR').replace(/\s/g,'\u00a0')+'\u00a0€';
let vu=0,anim=0;
function rouler(v){
  cancelAnimationFrame(anim);
  if(calme){vu=v;tot.textContent=euros(v);return;}
  const de=vu,t0=performance.now();
  const pas=t=>{const p=Math.min(1,(t-t0)/480),e=1-Math.pow(1-p,3);vu=Math.round(de+(v-de)*e);tot.textContent=euros(vu);if(p<1)anim=requestAnimationFrame(pas);};
  anim=requestAnimationFrame(pas);
}
function calcul(){
  const fois=(on('fg')?590:0)+(on('site')?490:0)+(on('qr')?590:0),mois=on('rs'),lignes=[];
  if(on('site'))lignes.push('puis dès 290\u00a0€/an\u00a0: domaine, hébergement, sauvegardes, retouches');
  if(mois&&fois)lignes.push('et dès 290\u00a0€/mois pour vos réseaux');
  if(!fois&&mois){cancelAnimationFrame(anim);vu=0;tl.textContent='Chaque mois';tot.textContent='dès\u00a0290\u00a0€';lignes.push('vos réseaux, publiés pour vous');}
  else{tl.textContent='Total, à payer une fois';rouler(fois);}
  if(!fois&&!mois)lignes.push((souris?'Cliquez':'Touchez')+' une ligne pour l\u2019ajouter.');
  ens.textContent=lignes.join('\n');
  devis.classList.toggle('signe',fois>0||mois);
  try{localStorage.setItem('ldr-devis-coche',JSON.stringify(Object.keys(L).filter(on)));}catch(e){}
}
function basculer(k){
  const v=!on(k);let msg='';
  poser(k,v);
  let lie='';
  if(k==='qr'&&v&&!on('site')){poser('site',true);lie='site';msg='La carte QR va avec un site\u00a0: il est coché aussi.';}
  if(k==='site'&&!v&&on('qr')){poser('qr',false);lie='qr';msg='Sans site, pas de carte QR\u00a0: elle est décochée aussi.';}
  note.textContent=msg;
  if(lie){const b=L[lie];b.classList.remove('lie');void b.offsetWidth;b.classList.add('lie');}
  calcul();
}
const dv=$('.papier');
function ajuster(){
  const garde=[ens.textContent,tot.textContent,tl.textContent];
  ens.textContent='puis dès 290\u00a0€/an\u00a0: domaine, hébergement, sauvegardes, retouches\net dès 290\u00a0€/mois pour vos réseaux';
  tot.textContent=euros(1670);tl.textContent='Total, à payer une fois';
  let k=1;dv.style.setProperty('--k','1');
  for(let i=0;i<8&&dv.scrollHeight>dv.clientHeight+1;i++){k-=.0125*(i<4?1:2);dv.style.setProperty('--k',k.toFixed(4));}
  ens.textContent=garde[0];tot.textContent=garde[1];tl.textContent=garde[2];
}
let tAj=0;
if('ResizeObserver' in window)new ResizeObserver(()=>{clearTimeout(tAj);tAj=setTimeout(ajuster,60);}).observe(devis);
/* recalcul quand les vraies polices arrivent (sinon l'échelle reste calculée sur la police de secours) */
if(document.fonts){document.fonts.ready.then(ajuster);document.fonts.addEventListener('loadingdone',()=>{clearTimeout(tAj);tAj=setTimeout(ajuster,30);});}
addEventListener('load',ajuster);
ajuster();
let auto=[];
const arreter=()=>{auto.forEach(clearTimeout);auto=[];};
$$('.ligne').forEach(b=>b.addEventListener('click',()=>{arreter();basculer(b.dataset.k);}));
try{$('#date-devis').textContent=new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});}catch(e){}
calcul();
/* la première fois, le devis s'écrit tout seul : deux lignes cochées, ensuite c'est au visiteur */
if(calme){poser('fg',true);poser('site',true);calcul();}
else{auto.push(setTimeout(()=>basculer('site'),1550));auto.push(setTimeout(()=>{basculer('fg');auto=[];},2400));}
})();
</script>"""

page = f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#030712">
<title>Agence LDR · haut de page, choix 2 « Le devis qui s’écrit » (essai, pas en ligne)</title>
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="preload" as="image" href="../img/devis-bureau-pc.webp" media="(min-width:900px)" fetchpriority="high">
<link rel="preload" as="image" href="../img/devis-bureau-tel.webp" media="(max-width:899px)" fetchpriority="high">
<link rel="stylesheet" href="https://use.typekit.net/uiw2zwa.css">
<style>{css_base}{css_devis}
{css_offres}{css_menu}{css_mq}</style>
</head>
<body>

{tete}

<main>
{haut}
<p class="note-essai">Haut de page à l’essai, pas en ligne. Les prix sont ceux du site de l’agence (Page Express à 490&nbsp;€, décidée le 12/12).</p>
</main>

{menu_tel}
{js}
</body>
</html>
'''

out = ICI / 'choix-2'
out.mkdir(exist_ok=True)
(out / 'index.html').write_text(page, encoding='utf-8')
print('écrit', out / 'index.html', len(page), 'caractères')
