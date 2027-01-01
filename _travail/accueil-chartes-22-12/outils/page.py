# Fabrique la page de comparaison (ton site en ligne / nouvelle version) : python3 page.py DOSSIER
import os, sys

D = sys.argv[1]
ESSAI = 'https://raw.githack.com/AGENCELDR/demos-ldr/claude/project-thread-ejkae3/_travail/accueil-chartes-22-12/apercu/nuit/index.html'
FLECHE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

PARTIES = [
    ('1', 'Le haut de la page', 'Un seul bouton blanc pour l’action, le second en verre. Titre et boutons dans la même écriture.'),
    ('2', 'Les quatre offres', 'Chaque prix sur sa plaque, avec une encoche à la couleur de l’offre. Radars reste «&nbsp;En préparation&nbsp;».'),
    ('3', 'Comment ça se passe', 'La photo n’est plus voilée&nbsp;: nette, à pleine force, fondue dans la rue. Les numéros en chiffres de plaque.'),
    ('4', 'Qui sommes-nous', 'Les trois promesses posées sur une seule plaque de verre, au lieu de trois textes qui flottent.'),
    ('5', 'Le bas de la page', 'La même plaque et le même bouton qu’en haut. Un pied de page rangé, facile à toucher au pouce.'),
]

# la planche de charte : nom, image (prise sur la nouvelle version), taille affichée, phrase
CHARTE = [
    ('Lettres', 'lettres', (382, 81), 'Le titre du haut de ton accueil', 'Neue Haas Unica partout&nbsp;: grasse pour les titres, fine pour le texte.'),
    ('Chiffres', 'chiffres', (374, 117), 'La première étape, numérotée 01', 'DIN 2014, une écriture de panneaux et de plaques, pour les prix et les numéros.'),
    ('Couleurs', None, None, None, 'Nuit, blanc, gris-bleu. Les quatre couleurs ne servent plus qu’à dire l’offre.'),
    ('Matière', 'matiere', (374, 128), 'Le haut d’une plaque de verre', 'Une seule&nbsp;: le verre fumé, éclairé par son arête du haut.'),
    ('Bouton', 'bouton', (378, 144), 'Les deux boutons du haut', 'Un seul&nbsp;: la plaque blanche et sa flèche. Le second, la même en verre.'),
    ('Prix', 'prix', (374, 168), 'L’offre Site web et son prix', 'Toujours sur une plaque, avec l’encoche à la couleur de l’offre.'),
    ('Photos', 'photos', (390, 260), 'La photo de la tablette', 'Nettes, à pleine force, fondues par les bords, affichées tout de suite.'),
]


def partie(ecran, n, titre, texte):
    w, h = (780, 1688) if ecran == 'tel' else (1440, 900)
    ou = 'au téléphone' if ecran == 'tel' else 'à l’ordinateur'
    fig = ''
    for v, nom in (('avant', 'Ton site en ligne'), ('apres', 'Nouvelle version')):
        fig += ('      <figure class="v %s">\n'
                '        <button class="zoom" type="button" data-e="%s" data-n="%s" data-v="%s" data-t="%s" aria-label="%s, %s, %s : voir en grand">'
                '<img src="img/%s-%s-%s.webp" width="%d" height="%d" alt="%s, %s, %s"></button>\n'
                '        <figcaption>%s</figcaption>\n'
                '      </figure>\n') % (v, ecran, n, v, titre, nom, titre.lower(), ou, ecran, n, v, w, h, nom, titre.lower(), ou, nom)
    p = '<p>%s</p>' % texte if texte else ''
    return ('    <article class="partie %s">\n'
            '      <div class="ti"><span class="num">0%s</span><div><h3>%s</h3>%s</div></div>\n'
            '      <div class="paire %s">\n%s      </div>\n'
            '    </article>\n') % (ecran, n, titre, p, ecran, fig)


def echantillon(nom, img, taille, alt, texte):
    if img:
        vis = '<img src="img/c-%s.webp" width="%d" height="%d" alt="%s">' % (img, taille[0], taille[1], alt)
    else:
        vis = ('<div class="tons" role="img" aria-label="Nuit, blanc et gris-bleu">'
               '<i style="--t:#030712">Nuit</i><i style="--t:#F5F5F4;--e:#0B1020">Blanc</i><i style="--t:#C3CBDA;--e:#0B1020">Gris-bleu</i></div>'
               '<div class="offres"><span style="--t:#F59E0B">Site web</span><span style="--t:#38BDF8">Fiche Google</span>'
               '<span style="--t:#34D399">Réseaux</span><span style="--t:#EC4899">Radars</span></div>')
    return '      <figure class="ech">%s<figcaption><b>%s</b>%s</figcaption></figure>\n' % (vis, nom, texte)


tel = ''.join(partie('tel', n, t, x) for n, t, x in PARTIES)
pc = ''.join(partie('pc', n, t, '') for n, t, x in PARTIES)
_e = {c[0]: echantillon(*c) for c in CHARTE}
COLONNES = [['Lettres', 'Chiffres', 'Matière'], ['Bouton', 'Photos'], ['Couleurs', 'Prix']]
charte = ''.join('     <div class="col">\n' + ''.join(_e[n] for n in col) + '     </div>\n' for col in COLONNES)

HTML = '''<!DOCTYPE html>
<html lang="fr" data-v="apres">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Accueil · la charte travaillée</title>
<meta name="claude:search" content="Agence LDR : l’accueil du site avec sa charte retravaillée, à comparer avec le site en ligne. On bascule entre « Ton site en ligne » et « Nouvelle version » sur les mêmes parties de la page, au téléphone et à l’ordinateur, et on ouvre chaque capture en grand. Suit la planche de charte : lettres, chiffres, couleurs, matière, bouton, prix, photos. Comparaison avant / après d’une charte graphique.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600&family=Inter+Tight:wght@700;800&family=Inter:wght@400;500;600&display=swap">
<style>
:root{color-scheme:dark;--nuit:#030712;--blanc:#F5F5F4;--doux:#C3CBDA;--trait:rgba(220,227,240,.16);
--titre:"Inter Tight","Helvetica Neue",Arial,sans-serif;--texte:Inter,"Helvetica Neue",Arial,sans-serif;--chiffre:"Barlow Semi Condensed","DIN Alternate","Arial Narrow",Arial,sans-serif}
:root[data-theme=light],:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{background:var(--nuit)}
body{margin:0;color:var(--blanc);font:16px/1.55 var(--texte);overflow-x:clip;-webkit-font-smoothing:antialiased}
/* la rue de ton site, fixe derrière toute la page, comme en ligne */
body::before{content:"";position:fixed;inset:0;z-index:-2;background:var(--nuit) url(img/rue.webp) 50% 50%/cover no-repeat}
body::after{content:"";position:fixed;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(3,7,18,.5),rgba(3,7,18,.74) 55%,rgba(3,7,18,.86))}
img{max-width:100%;height:auto;display:block}
a{color:inherit}
h1,h2,h3{font-family:var(--titre);margin:0;letter-spacing:-.03em;line-height:1.04;text-wrap:balance}
h1{font-size:clamp(36px,5.6vw,62px);font-weight:800;text-shadow:0 2px 22px rgba(3,7,18,.8)}
h2{font-size:clamp(27px,3.2vw,40px);font-weight:800}
h3{font-size:21px;font-weight:700;letter-spacing:-.02em;line-height:1.15}
p{margin:0;text-wrap:pretty}
.band{position:relative;padding:clamp(40px,6vw,80px) max(5vw,16px)}
.in{max-width:1180px;margin:0 auto;position:relative}
.sur{display:flex;align-items:center;gap:12px;font:600 14px/1.2 var(--chiffre);letter-spacing:.16em;text-transform:uppercase;color:var(--doux);margin-bottom:14px}
.sur::before{content:"";width:26px;height:1px;background:var(--doux);flex:none}
.pc-seul{display:none}
@media(min-width:900px){.tel-seul{display:none}.pc-seul{display:block}}

/* une seule matière : la plaque de verre fumé, éclairée par son arête du haut */
.plaque{position:relative;border:1px solid var(--trait);border-radius:16px;background:linear-gradient(180deg,rgba(24,31,50,.9),rgba(8,12,24,.93))}
.plaque::before{content:"";position:absolute;left:20px;right:20px;top:-13px;height:26px;pointer-events:none;
  background:linear-gradient(90deg,transparent,#DCE3F0 24%,#fff 50%,#DCE3F0 76%,transparent) 50% 50%/100% 2px no-repeat,
  radial-gradient(50% 50% at 50% 50%,rgba(220,227,240,.24),transparent 82%) 50% 50%/100% 100% no-repeat}

/* un seul bouton : la plaque blanche et sa case sombre ; le second choix, la même plaque en verre */
.btn{display:inline-flex;align-items:center;justify-content:space-between;gap:16px;min-height:56px;padding:0 8px 0 22px;border-radius:12px;border:1px solid transparent;font:600 16.5px/1.2 var(--texte);text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.btn i{width:40px;height:40px;border-radius:9px;display:grid;place-items:center;flex:none}
.btn svg{width:18px;height:18px}
.b1{background:linear-gradient(180deg,#fff,#E8EBF1);color:#0B1020;box-shadow:inset 0 1px 0 #fff,0 10px 26px rgba(0,0,0,.45)}
.b1 i{background:#0B1020;color:#fff}
.b2{background:linear-gradient(180deg,rgba(24,31,50,.9),rgba(8,12,24,.93));border-color:rgba(220,227,240,.24);color:var(--blanc)}
.b2 i{border:1px solid rgba(220,227,240,.28);color:#fff}
.b1:hover{background:#fff}
.b2:hover{border-color:rgba(220,227,240,.5)}
.btn:focus-visible,.zoom:focus-visible,.choix button:focus-visible{outline:2px solid #fff;outline-offset:3px}
.act{display:flex;flex-wrap:wrap;gap:12px}
.act .btn{flex:1 1 250px;max-width:330px}

/* haut */
.tete{position:absolute;z-index:3;top:0;left:0;right:0;padding:16px max(5vw,16px);display:flex;align-items:center;gap:12px}
.tete img{width:52px;height:52px;object-fit:contain}
.tete .m{font:600 12px/1.15 var(--texte);letter-spacing:.32em}
.tete .m b{display:block;font:700 25px/1 Georgia,"Times New Roman",serif;letter-spacing:.02em;color:#E9C98B;margin-top:3px}
.tete .d{margin-left:auto;font:600 14px/1.25 var(--chiffre);letter-spacing:.14em;text-transform:uppercase;color:var(--doux);text-align:right}
.premier{padding-top:112px}
.entree{display:grid;gap:14px;max-width:720px}
.entree .sur{margin-bottom:0}
.chapo{font-size:clamp(17px,1.5vw,19px);line-height:1.5;text-shadow:0 1px 12px rgba(3,7,18,.9)}
.mode{color:var(--doux);font-size:16px;line-height:1.5}
.ecran{margin:clamp(30px,4vw,46px) 0 0}

/* comparer */
.tetiere{display:grid;gap:10px;max-width:700px}
.tetiere>p:not(.sur){color:var(--doux);font-size:16.5px}
.partie{margin-top:clamp(34px,4.4vw,60px);display:grid;gap:16px}
.ecran+.partie{margin-top:18px}
.ti{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:start}
.ti .num{font:500 30px/1 var(--chiffre);letter-spacing:.02em;color:var(--blanc);padding-top:1px}
.ti p{margin-top:6px;color:var(--doux);font-size:16px;line-height:1.5;max-width:520px}
.paire{display:grid;justify-items:center}
.v{grid-area:1/1;margin:0;width:100%;display:grid;gap:10px;justify-items:center;align-content:start}
.paire.tel .v{max-width:336px}
/* chaque capture dans son écran : un téléphone, ou un écran d'ordinateur */
.zoom{all:unset;box-sizing:border-box;display:block;width:100%;cursor:zoom-in;padding:5px;border-radius:20px;background:#04070F;border:1px solid rgba(220,227,240,.3);box-shadow:0 18px 44px rgba(0,0,0,.6)}
.zoom img{width:100%;border-radius:15px}
.paire.pc .zoom{padding:4px;border-radius:11px}
.paire.pc .zoom img{border-radius:7px}
.v figcaption{display:flex;align-items:center;gap:9px;font:600 14px/1.2 var(--chiffre);letter-spacing:.14em;text-transform:uppercase;color:var(--doux)}
.v.apres figcaption{color:var(--blanc)}
.v figcaption::before{content:"";width:8px;height:8px;border-radius:2px;border:1.5px solid currentColor;flex:none}
.v.apres figcaption::before{background:currentColor}
@media(max-width:899px){
  html[data-v=apres] .v.avant,html[data-v=avant] .v.apres{visibility:hidden}
}
@media(min-width:900px){
  .partie.tel{grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:48px;align-items:start}
  .partie.tel .ti{position:sticky;top:24px}
  .paire.tel{grid-template-columns:repeat(2,minmax(0,306px));justify-content:start;gap:32px}
  .paire.pc{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
  .v{grid-area:auto}
  .partie.pc .ti{align-items:center}
}

/* le choix de la version : en bas de l'écran au téléphone, et dans la vue en grand */
.choix{position:fixed;z-index:30;left:50%;bottom:14px;width:min(430px,calc(100% - 24px));display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:6px;border-radius:16px;border:1px solid rgba(220,227,240,.26);background:#0A0F1E;box-shadow:0 14px 40px rgba(0,0,0,.65);transform:translate(-50%,140%);visibility:hidden;transition:transform .22s ease,visibility 0s .22s}
.choix.vu{transform:translate(-50%,0);visibility:visible;transition:transform .22s ease,visibility 0s}
.choix button{all:unset;box-sizing:border-box;min-height:48px;padding:0 8px;display:grid;place-items:center;text-align:center;border-radius:11px;font:600 15px/1.15 var(--texte);color:var(--doux);cursor:pointer;-webkit-tap-highlight-color:transparent}
.choix button[aria-pressed=true]{background:linear-gradient(180deg,#fff,#E8EBF1);color:#0B1020}
@media(prefers-reduced-motion:reduce){.choix,.choix.vu{transition:none}}

/* la planche de charte : de vrais morceaux de la nouvelle version */
.planche{margin-top:clamp(24px,3vw,36px);columns:2 300px;column-gap:28px}
.planche .col{display:contents}
@media(min-width:1000px){.planche{columns:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 28px;align-items:start}.planche .col{display:block}}
.ech{margin:0 0 30px;break-inside:avoid;display:grid;gap:12px;justify-items:start}
.ech img{width:100%;max-width:390px;border-radius:12px;box-shadow:0 0 0 1px rgba(220,227,240,.18),0 14px 34px rgba(0,0,0,.5)}
.ech figcaption{font-size:16px;line-height:1.5;color:var(--doux);max-width:390px}
.ech figcaption b{display:block;font:600 15px/1.2 var(--chiffre);letter-spacing:.16em;text-transform:uppercase;color:var(--blanc);margin-bottom:4px}
.tons{width:100%;max-width:390px;display:grid;grid-template-columns:repeat(3,1fr);border-radius:12px;overflow:hidden;box-shadow:0 0 0 1px rgba(220,227,240,.22),0 14px 34px rgba(0,0,0,.5)}
.tons i{min-height:72px;padding:10px 12px;display:flex;align-items:flex-end;background:var(--t);color:var(--e,#F5F5F4);font:600 14px/1.2 var(--chiffre);font-style:normal;letter-spacing:.1em;text-transform:uppercase}
.offres{width:100%;max-width:390px;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.offres span{padding:9px 10px 9px 15px;border-radius:8px;background:linear-gradient(90deg,var(--t) 0 3px,#0A0F1E 3px);box-shadow:0 0 0 1px rgba(220,227,240,.16);font:600 15px/1.2 var(--chiffre);letter-spacing:.04em}

/* franchement */
.deux{display:grid;gap:clamp(30px,4vw,56px)}
@media(min-width:960px){.deux{grid-template-columns:1.1fr .9fr;align-items:start}}
.franc{list-style:none;margin:22px 0 0;padding:0;display:grid;gap:0}
.franc li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;padding:15px 0;border-top:1px solid rgba(220,227,240,.16);font-size:16.5px;line-height:1.5}
.franc li:last-child{border-bottom:1px solid rgba(220,227,240,.16)}
.franc li span{font:500 20px/1.3 var(--chiffre);color:var(--doux)}
.fin{padding:26px 22px 24px;display:grid;gap:16px}
.fin p{font-size:17px;line-height:1.5;max-width:640px}
.fin .act{margin-top:4px}
@media(min-width:960px){.fin{padding:34px 34px 32px;margin-top:38px}}

/* vue en grand */
.vue{position:fixed;inset:0;z-index:20;display:none;background:#030712;overflow:auto;overscroll-behavior:contain;padding:68px 12px 92px}
.vue.ouvert{display:block}
.vue .pile{display:grid;width:max-content;margin:0 auto}
.vue .pile img{grid-area:1/1;max-width:none;box-shadow:0 0 0 1px rgba(220,227,240,.18)}
.vue.tel .pile img{width:min(430px,calc(100vw - 24px))}
.vue.pc .pile img{width:max(900px,min(1440px,calc(100vw - 24px)))}
html[data-v=apres] .vue #vue-avant,html[data-v=avant] .vue #vue-apres{visibility:hidden}
.vue .leg{position:fixed;z-index:1;top:0;left:0;right:0;min-height:58px;padding:8px 66px 8px 16px;display:flex;align-items:center;background:rgba(3,7,18,.96);border-bottom:1px solid rgba(220,227,240,.12);font:600 15px/1.25 var(--texte)}
.vue .x{all:unset;box-sizing:border-box;position:fixed;z-index:2;top:6px;right:8px;width:46px;height:46px;display:grid;place-items:center;border-radius:11px;border:1px solid rgba(220,227,240,.28);background:#0A0F1E;color:#fff;cursor:pointer}
.vue .x:focus-visible{outline:2px solid #fff;outline-offset:2px}
.vue .x svg{width:20px;height:20px}
</style>
</head>
<body>
<header class="tete">
  <img src="img/aigle.webp" width="52" height="52" alt="">
  <span class="m">AGENCE<b>LDR</b></span>
  <span class="d">Essai<br>rien en ligne</span>
</header>

<section class="band cmp premier" id="comparer">
  <div class="in">
    <div class="entree">
      <p class="sur">L’accueil de ton site</p>
      <h1>Ton accueil, la charte travaillée.</h1>
      <p class="chapo">Même page, mêmes textes, mêmes aigles, même rue de nuit. Seule la charte change.</p>
      <p class="mode tel-seul">En bas, touche «&nbsp;Ton site en ligne&nbsp;» ou «&nbsp;Nouvelle version&nbsp;»&nbsp;: l’image change sur place. Touche une capture pour l’agrandir.</p>
      <p class="mode pc-seul">À gauche ton site en ligne, à droite la nouvelle version. Clique sur une capture pour la voir en grand.</p>
    </div>
    <p class="sur ecran">Au téléphone</p>
__TEL__  </div>
</section>

<section class="band cmp" id="ordinateur">
  <div class="in">
    <div class="tetiere">
      <p class="sur">À l’ordinateur</p>
      <h2>Les mêmes parties, en grand écran</h2>
      <p class="tel-seul">Touche une capture pour l’agrandir, puis fais-la glisser du doigt.</p>
    </div>
__PC__  </div>
</section>

<section class="band" id="charte">
  <div class="in">
    <div class="tetiere">
      <p class="sur">La charte</p>
      <h2>Ce qui tient tout le site</h2>
      <p>Sept règles, les mêmes sur toutes les pages. Les images sont de vrais morceaux de la nouvelle version.</p>
    </div>
    <div class="planche">
__CHARTE__    </div>
  </div>
</section>

<section class="band" id="avis">
  <div class="in deux">
    <div>
      <p class="sur">Franchement</p>
      <h2>Ce que je te dois de dire</h2>
      <ul class="franc">
        <li><span>01</span><div>Un regard neuf a comparé les deux versions sans savoir laquelle était la nouvelle&nbsp;: il a nettement préféré celle-ci.</div></li>
        <li><span>02</span><div>C’est plus fini et plus sérieux que ton site d’aujourd’hui. Ce n’est pas encore le «&nbsp;jamais vu&nbsp;»&nbsp;: ça viendra d’une idée, pas d’une charte.</div></li>
        <li><span>03</span><div>Le menu ouvert n’est pas refait. C’est la prochaine étape, il est commun à toutes tes pages.</div></li>
        <li><span>04</span><div>Le même regard trouve encore l’aigle arc-en-ciel un peu «&nbsp;jeu vidéo&nbsp;», dans les deux versions. Je n’y ai pas touché&nbsp;: c’est ton logo.</div></li>
        <li><span>05</span><div>Vérifié&nbsp;: mêmes textes et mêmes liens que ton site, plus rien de trop petit à toucher (7 éléments aujourd’hui), six largeurs d’écran.</div></li>
      </ul>
    </div>
    <div class="plaque fin">
      <h2>Tu la gardes&nbsp;?</h2>
      <p>Si oui, je te donne le bloc à coller dans Systeme.io et je passe au menu, puis aux autres pages. Rien ne part en ligne sans toi.</p>
      <div class="act">
        <a class="btn b1" href="__ESSAI__" target="_blank" rel="noopener">Essayer en vrai<i>__FLECHE__</i></a>
        <a class="btn b2" href="https://www.agence-ldr.fr/" target="_blank" rel="noopener">Ouvrir ton site en ligne<i>__FLECHE__</i></a>
      </div>
    </div>
  </div>
</section>

<div class="choix" id="choix" role="group" aria-label="Version affichée">
  <button type="button" data-v="avant" aria-pressed="false">Ton site en ligne</button>
  <button type="button" data-v="apres" aria-pressed="true">Nouvelle version</button>
</div>

<div class="vue" id="vue" role="dialog" aria-modal="true" aria-label="Capture en grand">
  <p class="leg" id="leg"></p>
  <button class="x" type="button" aria-label="Fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <div class="pile"><img alt="" id="vue-avant"><img alt="" id="vue-apres"></div>
</div>

<script>
{
  const R = document.documentElement;
  const NOMS = { avant: 'Ton site en ligne', apres: 'Nouvelle version' };
  const choix = document.getElementById('choix');
  const vue = document.getElementById('vue'), leg = document.getElementById('leg'), x = vue.querySelector('.x');
  const imA = document.getElementById('vue-avant'), imB = document.getElementById('vue-apres');
  const tel = matchMedia('(max-width:899px)');
  const vues = new Map();
  let ouvert = false, retour = null, titre = '';

  const montrer = () => choix.classList.toggle('vu', ouvert || (tel.matches && [...vues.values()].some(Boolean)));
  const legende = () => { leg.textContent = titre + ' · ' + NOMS[R.dataset.v]; };
  const regler = v => {
    R.dataset.v = v;
    choix.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
    legende();
  };
  choix.querySelectorAll('button').forEach(b => b.addEventListener('click', () => regler(b.dataset.v)));

  const ouvrir = b => {
    retour = b;
    titre = b.dataset.t;
    const base = 'img/' + b.dataset.e + '-' + b.dataset.n + '-';
    imA.src = base + 'avant.webp'; imA.alt = NOMS.avant + ', ' + titre;
    imB.src = base + 'apres.webp'; imB.alt = NOMS.apres + ', ' + titre;
    vue.classList.toggle('tel', b.dataset.e === 'tel');
    vue.classList.toggle('pc', b.dataset.e === 'pc');
    regler(b.dataset.v);
    vue.classList.add('ouvert');
    vue.scrollTop = 0; vue.scrollLeft = 0;
    document.body.style.overflow = 'hidden';
    ouvert = true; montrer();
    x.focus();
  };
  const fermer = () => {
    vue.classList.remove('ouvert');
    document.body.style.overflow = '';
    ouvert = false; montrer();
    // au téléphone une seule des deux captures est affichée : le retour se fait sur celle qu'on voit
    let cible = retour;
    if (cible && tel.matches) cible = document.querySelector('.zoom[data-e="' + cible.dataset.e + '"][data-n="' + cible.dataset.n + '"][data-v="' + R.dataset.v + '"]') || cible;
    if (cible) cible.focus({ preventScroll: true });
  };
  document.querySelectorAll('.zoom').forEach(b => b.addEventListener('click', () => ouvrir(b)));
  x.addEventListener('click', fermer);
  vue.addEventListener('click', e => { if (e.target === vue) fermer(); });
  document.addEventListener('keydown', e => {
    if (!ouvert) return;
    if (e.key === 'Escape') fermer();
    if (e.key === 'ArrowLeft') regler('avant');
    if (e.key === 'ArrowRight') regler('apres');
  });

  // le choix de version n'apparaît que devant les captures
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { es.forEach(e => vues.set(e.target, e.isIntersecting)); montrer(); }, { rootMargin: '-25% 0px -25% 0px' });
    document.querySelectorAll('.cmp').forEach(s => io.observe(s));
  } else { vues.set(1, true); montrer(); }
  tel.addEventListener('change', montrer);
  legende();
}
</script>
</body>
</html>
'''

HTML = HTML.replace('__TEL__', tel).replace('__PC__', pc).replace('__CHARTE__', charte).replace('__ESSAI__', ESSAI).replace('__FLECHE__', FLECHE)
open(os.path.join(D, 'index.html'), 'w', encoding='utf-8').write(HTML)
print('écrit', os.path.join(D, 'index.html'), len(HTML) // 1024, 'Ko')
