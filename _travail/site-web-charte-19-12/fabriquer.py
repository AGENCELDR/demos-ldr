#!/usr/bin/env python3
"""Page Site web (bloc Systeme.io rawhtml-7a31b455) : applique la charte de l'agence (19/12).

Part du bloc « Page Express » (490 €, fonds nets par partie, déjà validé), garde tout le contenu
et tout le fonctionnement, change seulement la forme (polices, boutons, plaques de prix, écrans).

  python3 fabriquer.py                      -> aperçus avant / après (images en chemin relatif)
  python3 fabriquer.py --base URL --coller  -> bloc prêt à coller (images à l'adresse URL)
"""
import sys, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
FLECHE = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '
          'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>')


def bouton(classe, texte, attrs):
    return ('<a class="lbt %s" %s><span class="om"></span><span class="co">%s'
            '<span class="pt">%s</span></span></a>' % (classe, attrs, texte, FLECHE))


def remplace(s, avant, apres, n=1):
    k = s.count(avant)
    if k != n:
        raise SystemExit('Introuvable (%d au lieu de %d) : %s' % (k, n, avant[:90]))
    return s.replace(avant, apres)


def charte(base_img):
    s = open(os.path.join(ICI, 'bloc-base-page-express.html'), encoding='utf-8').read()

    # en-tête : les polices de la charte (Adobe Fonts), plus de Plus Jakarta (le menu charge la sienne)
    s = remplace(s, '<!-- Agence LDR · page Site web v2 (26/11/2026) · Page Express 490 € (18/12/2026) · bloc à coller tel quel (HTML brut) -->',
                 '<!-- Agence LDR · page Site web v2 (26/11/2026) · Page Express 490 € (18/12/2026) · charte de l\'agence (19/12/2026) · bloc à coller tel quel (HTML brut) -->')
    s = remplace(s, '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">',
                 '<link rel="preconnect" href="https://use.typekit.net" crossorigin>\n<link rel="stylesheet" href="https://use.typekit.net/uiw2zwa.css">')

    # haut : le bouton qui agit (crème) + le prix sur sa plaque
    s = remplace(s, '<div class="ctas z"><a class="cta" href="#devis">Je veux le même pour moi →</a><a class="cta2" href="#formules">À partir de 490 €</a></div>',
                 '<div class="ctas z">' + bouton('lbt-c', 'Je veux le même pour moi', 'href="#devis"')
                 + '<a class="lpx lpx-lien" href="#formules"><small>À partir de</small><b>490 €</b></a></div>')

    # formules : le grand prix sur une plaque, le bouton « formule du dessus » en aluminium
    # le prix passe sous les onglets (colonne de gauche) : au PC il ne déborde plus sur le haut de page,
    # au téléphone l'ordre ne change pas
    s = remplace(s, '<button aria-pressed="false" data-f="4"><b>Signature</b><small>Sur mesure</small></button>\n   </div>\n  </div>\n  <div>\n'
                    '   <div class="prixgeant"><span class="p" id="prix">2 390 €</span><small id="prixnote">paiement unique</small></div>\n'
                    '   <div class="niveau" id="niveau" aria-hidden="true"><i></i><i></i><i></i><i></i></div>\n',
                 '<button aria-pressed="false" data-f="4"><b>Signature</b><small>Sur mesure</small></button>\n   </div>\n'
                 '   <div class="prixgeant"><span class="lpx lpx-g"><span class="p" id="prix">2 390 €</span></span><small id="prixnote">paiement unique</small></div>\n'
                 '   <div class="niveau" id="niveau" aria-hidden="true"><i></i><i></i><i></i><i></i></div>\n  </div>\n  <div>\n')
    # sous les formules : le bouton devis, tout de suite après le prix et ce qui est inclus
    s = remplace(s, '290 €/an</b></div>\n  </div>\n </div>\n</section>',
                 '290 €/an</b></div>\n   <div class="sw-devis">' + bouton('lbt-c', 'Demander mon devis', 'href="https://www.agence-ldr.fr/5897fccc"')
                 + '</div>\n  </div>\n </div>\n</section>')
    # trois phrases plus justes
    s = remplace(s, "'Tout le Vitrine, et en plus'", "'Tout le site Vitrine, et en plus'")
    s = remplace(s, "'Un formulaire relié à vous'", "'Un formulaire relié à vos e-mails'", 2)
    s = remplace(s, "L\\'appli du salon", "Le planning du salon")
    s = remplace(s, '<button type="button" id="suiteb"></button>',
                 '<button type="button" id="suiteb" class="lbt lbt-a"><span class="om"></span><span class="co">'
                 '<span id="suitebt"></span><span class="pt">' + FLECHE + '</span></span></button>')
    s = remplace(s, "document.getElementById('suiteb').textContent=f[4][2];",
                 "var lb=f[4][2].replace(/\\s*→\\s*$/,'').split(' · ');document.getElementById('suitebt').innerHTML=lb[0]+(lb[1]?' <span class=\"lpx lpx-p\">'+lb[1]+'</span>':'');")

    # carte QR : le bouton qui agit
    s = remplace(s, '<a class="cb" href="https://agenceldr.github.io/demos-ldr/exemples/carte-qr-ldr/" target="_blank" rel="noopener">Ouvrir la carte en grand <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>',
                 bouton('lbt-c', 'Ouvrir la carte en grand', 'href="https://agenceldr.github.io/demos-ldr/exemples/carte-qr-ldr/" target="_blank" rel="noopener"'))

    # carte QR : sa propre photo (avant, la même photo que le haut « Restaurant »), version téléphone recadrée
    s = remplace(s, '<div class="cf"><img loading="lazy" decoding="async" src="https://agenceldr.github.io/demos-ldr/images-ldr/site-web-v2/monde-quai-sorbier.webp" alt=""></div>',
                 '<div class="cf"><picture><source media="(max-width:899px)" srcset="' + base_img + '/cqr-table-soir-tel.webp">'
                 '<img decoding="async" src="' + base_img + '/cqr-table-soir.webp" alt=""></picture></div>')

    # titre de 8 mots au plus (règle de la charte)
    s = remplace(s, "<h2>Vous parlez de votre métier. <em>On s'occupe du reste.</em></h2>",
                 "<h2>Vous parlez métier. <em>On s'occupe du reste.</em></h2>")

    # bas : le bouton qui agit
    s = remplace(s, '<a class="bouton" href="https://www.agence-ldr.fr/5897fccc">Demander mon devis <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h12M11 5l5 5-5 5"/></svg></a>',
                 bouton('lbt-c', 'Demander mon devis', 'href="https://www.agence-ldr.fr/5897fccc"'))

    couche = open(os.path.join(ICI, 'charte-sw.html'), encoding='utf-8').read().replace('BASE', base_img)
    s = s.rstrip() + '\n\n' + couche
    return s


def page(titre, menu, bloc):
    return ('<!doctype html>\n<html lang="fr"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width, initial-scale=1">'
            '<title>%s</title><style>html,body{margin:0;padding:0;background:#030712}</style></head>\n'
            '<body><div id="section-5ee9264a"><div id="row-babadfe8">\n'
            '<div id="rawhtml-51017432">%s</div>\n<div id="rawhtml-7a31b455">%s</div>\n'
            '</div></div></body></html>\n') % (titre, menu, bloc)


if __name__ == '__main__':
    if '--coller' in sys.argv:
        base = sys.argv[sys.argv.index('--base') + 1].rstrip('/')
        out = os.path.join(ICI, 'bloc-7a31b455-CHARTE.html')
        open(out, 'w', encoding='utf-8').write(charte(base))
        print('écrit', out)
    else:
        menu = open(os.path.join(ICI, 'menu-live-51017432.html'), encoding='utf-8').read()
        live = open(os.path.join(ICI, 'bloc-live-7a31b455.html'), encoding='utf-8').read()
        for nom, bloc in (('avant', live), ('apres', charte('../../../img'))):
            d = os.path.join(ICI, 'apercu', nom, '77c26f05')
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(
                page('Site web · ' + nom, menu, bloc))
            print('écrit', d)
