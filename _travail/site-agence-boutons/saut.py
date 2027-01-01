# Saut de niveau (10/12) : part de la version « 5 règles » (apres/index.html) et ajoute
# polices Adobe (Warbler Display titres + Neue Haas Grotesk Text texte) et un seul aigle au premier écran.
s=open('/tmp/ldr/apres/index.html',encoding='utf8').read()
KIT='<link rel="stylesheet" href="https://use.typekit.net/uiw2zwa.css">'
s=s.replace('<head>','<head>'+KIT,1)
# 11/12 : ta photo de rue choisie, passée en 4K (vidIQ), remplace la version 1 400 px
RUE='https://cdn.jsdelivr.net/gh/AGENCELDR/demos-ldr@1f64fad0415b3cf1913ff19f141c592cdfe77d84/_collage/fonds/rue-choisie.webp'
assert RUE in s
s=s.replace(RUE,'img/rue-4k.webp')
# l'aigle totem n'est plus affiché : on retire son préchargement
import re
CSS='''<style id="ldr-saut-1012">
/* Saut de niveau, test 10/12 — rien en ligne sans l'OK de la direction */
html body .ldr-bloc{font-family:"neue-haas-grotesk-text",system-ui,sans-serif!important}
html body .ldr-bloc .ldr-rb-ligne,html body .ldr-bloc .ldr-bientot{font-family:"neue-haas-grotesk-text",system-ui,sans-serif!important}
html body .ldr-bloc :is(h1,h2,h3){font-family:"warbler-display",Georgia,serif!important;font-weight:700!important;letter-spacing:-.005em!important}
html body .ldr-bloc .ldr.v3 h1{line-height:1.02!important}
html body .ldr-bloc .tu .bande>b{font-family:"warbler-display",Georgia,serif!important;font-weight:700!important;text-transform:none!important;letter-spacing:0!important;font-size:1.25em!important}
/* 11/12 la direction : son aigle revient partout (plus de masquage) */
@media (min-width:900px){html body .ldr-bloc .ldr.v3 h1{font-size:clamp(56px,5.2vw,76px)!important}}
@media (max-width:899px){html body .ldr-bloc .ldr.v3 h1{font-size:34px!important}}
/* 12/12 la direction : boutons d'action rouge feu plat (#C2301A), même rouge sur toutes les pages (comme Netflix) */
html body .ldr-bloc .ldr .act a.btn.btn{padding-left:26px!important;padding-right:26px!important;min-height:52px!important;height:auto!important;font-size:17px!important;font-weight:700!important;letter-spacing:0!important;box-shadow:none!important;text-shadow:none!important;filter:none!important}
@media (min-width:900px){html body .ldr-bloc .ldr .act a.btn.btn{min-height:54px!important}}
html body .ldr-bloc a.btn.b1.b1,html body #ldr-nav#ldr-nav#ldr-nav a.ldr-nav-devis,html body #ldr-callbar a.ldr-callbar-devis{background:#C2301A!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important;border-radius:8px!important;box-shadow:none!important;font-weight:700!important}
html body .ldr-bloc a.btn.b1.b1:hover,html body #ldr-nav#ldr-nav#ldr-nav a.ldr-nav-devis:hover,html body #ldr-callbar a.ldr-callbar-devis:hover{background:#D9381E!important}
html body .ldr-bloc a.btn.b1.b1 svg,html body #ldr-nav#ldr-nav#ldr-nav a.ldr-nav-devis svg{color:#fff!important;stroke:#fff!important}
html body .ldr-bloc .ldr .act a.btn.b2.b2.b2{background:rgba(0,0,0,.35)!important;border:1.5px solid rgba(255,255,255,.8)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-radius:8px!important}
html body .ldr-bloc .ldr .act a.btn.b2.b2.b2 svg{color:#fff!important;stroke:#fff!important}
</style>'''
s=s.replace('</body>',CSS+'</body>',1)
open('/tmp/ldr/saut/index.html','w',encoding='utf8').write(s)
print('ok',len(s))
