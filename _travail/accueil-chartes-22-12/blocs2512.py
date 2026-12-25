"""Accueil, 25/12/2026 : deux blocs refaits (les étapes 1-2-3 et les trois promesses encadrées). Essais, rien en ligne.

Base : le bloc de l'accueil en ligne (charte « nuit travaillée », 4 offres en « rue », dès 490 €).
Seuls changent la liste des étapes et le cadre des promesses : mêmes textes, même mention légale, même aigle.

    python3 blocs2512.py papier ...            -> apercu/blocs-papier/index.html
    python3 blocs2512.py --coller papier VERSION -> bloc-90dd7356-BLOCS-papier.html (images servies depuis ce commit)
"""
import base64, io, os, re, sys
from PIL import Image
from fabriquer import ICI, BLOC, nuit, page, lis, remplace, morceaux, OFFRES_IMG
from encre import chiffre, souligne

FORT = BLOC + ':not(#n):not(#n)'        # passe devant la charte et les offres
DEPOT = 'https://cdn.jsdelivr.net/gh/AGENCELDR/demos-ldr@%s/_travail/accueil-chartes-22-12/img/blocs'

# les textes du site, repris du bloc en ligne (contrôlés plus bas : chacun doit s'y trouver à l'identique)
ETAPES = (
    ('Un premier regard, gratuit', 'On regarde votre fiche Google et votre site, et on vous dit franchement ce qui vous sert.'),
    ('Un devis écrit', "Ce qu'on fait, le prix et le délai, avant de commencer. Rien de caché."),
    ("C'est en place, et on vous suit", 'On démarre vite, et on reste joignables après la livraison.'),
)
PROMESSES = (
    ('Tout est écrit', "Ce qu'on fait, le prix, <span class=\"nb\">le délai :</span> avant de commencer."),
    ('Tout reste à vous', 'Votre fiche Google et votre site vous appartiennent.'),
    ('Un avis franc', 'Si quelque chose ne vous sert à rien, on vous le dit.'),
)


def flou(fichier, large=26):
    """Aperçu flou, écrit dans la page : la couleur et la lumière sont là avant la photo, jamais un écran noir."""
    i = Image.open(os.path.join(ICI, 'img', 'blocs', fichier + '.webp')).convert('RGB')
    i = i.resize((large, max(2, round(i.height * large / i.width))), Image.BOX)
    o = io.BytesIO(); i.save(o, 'WEBP', quality=34, method=6)
    return "url('data:image/webp;base64,%s')" % base64.b64encode(o.getvalue()).decode()


def image(img, nom, tel, pc, alt='', cls='', seuil=900, apercu=True):
    """Deux cadrages (téléphone, ordinateur) ; « ap9 » / « ap6 » = l'aperçu flou change au même endroit que la photo."""
    c = ' '.join(x for x in (cls, apercu and 'ap ap%d' % (seuil // 100)) if x)
    return ('<picture%s%s><source media="(min-width:%dpx)" srcset="%s/%s-pc.webp" width="%d" height="%d">'
            '<img decoding="async" fetchpriority="low" src="%s/%s-tel.webp" width="%d" height="%d" alt="%s"></picture>'
            % (' class="%s"' % c if c else '', ' style="--at:%s;--ao:%s"' % (flou(nom + '-tel'), flou(nom + '-pc')) if apercu else '',
               seuil, img, nom, pc[0], pc[1], img, nom, tel[0], tel[1], alt))


def plume(c):
    pleins, medians = chiffre(c)
    n = 'pl%s' % c
    return ('<svg class="num" viewBox="0 0 100 140" aria-hidden="true"><mask id="%s" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="160">%s</mask>'
            '<g class="tr">%s</g><g mask="url(#%s)">%s</g></svg>'
            % ((n, ''.join('<path d="%s" pathLength="1"/>' % m for m in medians), ) + (lambda t: (t, n, t))(''.join('<path d="%s"/>' % p for p in pleins))))


def trait(mots, k):
    return '<span class="sl">%s<svg viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true"><path d="%s"/></svg></span>' % (mots, souligne(k))


def etapes_papier(img):
    t = (ETAPES[0][0].replace('gratuit', trait('gratuit', 0)),
         ETAPES[1][0].replace('écrit', trait('écrit', 1)),
         ETAPES[2][0].replace('on vous suit', trait('on vous suit', 2)))
    return ('<div class="pap">%s<ol>%s</ol></div>' % (
        image(img, 'papier', (1200, 2900), (2560, 2130), 'Un stylo plume posé sur une feuille, sous une lampe'),
        ''.join('<li>%s<div><b>%s</b><p>%s</p></div></li>' % (plume(str(i + 1)), t[i], insec(ETAPES[i][1])) for i in range(3))))


def etapes_asphalte(img):
    # 1, 2, 3 sont peints dans l'image ; la liste garde le meme ordre
    return ('<div class="asp"><div class="nappe">%s<div class="refl">%s</div></div><ol role="list">%s</ol></div>' % (
        image(img, 'asphalte-sol', (1170, 2760), (2560, 1420), "Les chiffres 1, 2 et 3 peints sur le sol mouillé d'une rue, la nuit", seuil=600),
        image(img, 'asphalte-reflets', (878, 2070), (1920, 1065), seuil=600),
        ''.join('<li><div><b>%s</b><p>%s</p></div></li>' % (t, insec(p)) for t, p in ETAPES)))


def insec(p):
    """Groupes de mots qui ne se coupent pas entre deux lignes."""
    for g in ('avant de commencer.', 'Rien de caché.', 'ce qui vous sert.'):
        p = p.replace(g, '<span class="nb">%s</span>' % g)
    return p


def aigle_debout(img, bloc):
    """L'aigle (le meme, en plus grande definition) dans une scene : le sol mouille dessous, puis ses reflets, puis lui, entier."""
    m = re.search(r'<img decoding="async" src="[^"]*aigles-net/a06-[^"]*" alt="([^"]*)" style="[^"]*">\n<div class="ag"', bloc)
    neuf = ('<div class="aig"><div class="nappe">%s<div class="refl">%s</div></div><img decoding="async" fetchpriority="low" src="%s/aigle-900.webp" srcset="%s/aigle-900.webp 900w, %s/aigle-1200.webp 1200w" '
            'sizes="(min-width:900px) 41vw, 87vw" width="900" height="900" alt="%s"></div>\n<div class="ag"'
            % (image(img, 'envol-sol', (1170, 1860), (2560, 1060)), image(img, 'envol-reflets', (878, 1395), (1920, 795)), img, img, img, m.group(1)))
    return bloc[:m.start()] + neuf + bloc[m.end():]


def aigle_ciel(img, bloc):
    """Le meme aigle, entier, plus grand et plus net, dans le ciel au-dessus du village."""
    m = re.search(r'<img decoding="async" src="[^"]*aigles-net/a06-[^"]*" alt="([^"]*)" style="[^"]*">\n<div class="ag"', bloc)
    neuf = ('<img class="haut" decoding="async" fetchpriority="low" src="%s/aigle-900.webp" srcset="%s/aigle-900.webp 900w, %s/aigle-1200.webp 1200w" '
            'sizes="(min-width:900px) 28vw, 82vw" width="900" height="900" alt="%s">\n<div class="ag"' % (img, img, img, m.group(1)))
    return bloc[:m.start()] + neuf + bloc[m.end():]


def etapes_mur(img):
    # 1, 2, 3 sont dans l'image (lettres lumineuses) ; la liste garde le meme ordre
    return ('<div class="mur">%s<ol role="list">%s</ol></div>' % (
        image(img, 'mur', (1170, 2490), (2560, 1350), "Les chiffres 1, 2 et 3 en lettres lumineuses sur un vieux mur de briques", seuil=700),
        ''.join('<li><div><b>%s</b><p>%s</p></div></li>' % (t, insec(p)) for t, p in ETAPES)))


def aigle_lampe(img, bloc):
    """Le meme aigle, entier, pose devant les briques qu'il eclaire de ses couleurs."""
    m = re.search(r'<img decoding="async" src="[^"]*aigles-net/a06-[^"]*" alt="([^"]*)" style="[^"]*">\n<div class="ag"', bloc)
    neuf = ('%s<img class="lampe" decoding="async" fetchpriority="low" src="%s/aigle-900.webp" srcset="%s/aigle-900.webp 900w, %s/aigle-1200.webp 1200w" '
            'sizes="(min-width:900px) 40vw, 87vw" width="900" height="900" alt="%s">\n<div class="ag"'
            % (image(img, 'mur-aigle', (1170, 2880), (2560, 1350), cls='briques'), img, img, img, m.group(1)))
    return bloc[:m.start()] + neuf + bloc[m.end():]


def promesses(cls):
    return '<div class="%s">%s</div>' % (cls, ''.join('<div><b>%s</b><p>%s</p></div>' % p for p in PROMESSES))


APERCU = '''§ .ap{background:var(--at) 50% 0/cover no-repeat}
@media(min-width:600px){§ .ap6{background-image:var(--ao)}}
@media(min-width:700px){§ .ap7{background-image:var(--ao)}}
@media(min-width:900px){§ .ap9{background-image:var(--ao)}}
'''

IDEES = {
    'papier': dict(etapes=etapes_papier, scene=aigle_ciel, fond=lambda img: image(img, 'village', (1100, 3242), (2560, 2638), '', 'vil'), promesses=lambda: promesses('trois'), css='bloc-papier.css', js='bloc-papier.js'),
    'asphalte': dict(etapes=etapes_asphalte, scene=aigle_debout, promesses=lambda: promesses('mots'), css='bloc-asphalte.css', js='bloc-asphalte.js'),
    'mur': dict(etapes=etapes_mur, scene=aigle_lampe, promesses=lambda: promesses('mots'), css='bloc-mur.css', js='bloc-mur.js'),
}


def refaire(bloc, idee, img):
    """Remplace la liste des étapes et le cadre des promesses, sans toucher au reste du bloc."""
    x = IDEES[idee]
    # 1. les étapes : la liste sort du texte et devient une scène, juste après
    m = re.search(r'<ol>(.*?)</ol></div></div></section>', bloc, flags=re.S)
    vieux = m.group(1)
    for titre, phrase in ETAPES:
        assert '<b>%s</b><p>%s</p>' % (titre, phrase) in vieux, titre
    bloc = bloc[:m.start()] + '</div></div>' + x['etapes'](img) + '</section>' + bloc[m.end():]
    # 2. les promesses : même place, plus de cadre
    m = re.search(r'<div class="pro">.*?</div></div>\n', bloc, flags=re.S)
    for titre, phrase in PROMESSES:
        assert '<b>%s</b><p>%s</p>' % (titre, phrase) in m.group(0), titre
    bloc = bloc[:m.start()] + x['promesses']() + '\n' + bloc[m.end():]
    # le nom ne se coupe pas entre deux lignes (petits téléphones)
    m = re.search(r'<p class="qui"[^>]*>.*?</p>', bloc, flags=re.S)
    assert m and m.group(0).count("d'Adeline Crombez") == 1, 'mention légale'
    bloc = bloc[:m.start()] + m.group(0).replace("d'Adeline Crombez", '<span class="nb">d\'Adeline Crombez</span>') + bloc[m.end():]
    if x.get('fond'):
        bloc = remplace(bloc, '<section class="ldr s4" id="qui-sommes-nous">', '<section class="ldr s4" id="qui-sommes-nous">' + x['fond'](img))
    if x.get('scene'):
        bloc = x['scene'](img, bloc)
    css = APERCU + open(os.path.join(ICI, x['css']), encoding='utf-8').read()
    css = re.sub(r'[ \t]*/\*.*?\*/[ \t]*\n?', '', css, flags=re.S).replace('§', FORT).replace('{IMG}', img)
    # la feuille se pose après toutes les autres, avant le contenu (voir feuilles_d_abord)
    liste = morceaux(bloc)
    c = [i for i, (g, _) in enumerate(liste) if g == 'contenu'][0]
    liste.insert(c, ('style', '<style id="ldr-blocs-2512">\n%s\n</style>' % css.strip()))
    js = x.get('js')
    if js:
        liste.append(('script', '<script>%s</script>' % open(os.path.join(ICI, js), encoding='utf-8').read().strip()))
    return '\n'.join(t for _, t in liste)


if __name__ == '__main__':
    if '--coller' in sys.argv:
        idee, version = sys.argv[2:4]
        bloc = refaire(nuit('', True, offres=OFFRES_IMG), idee, DEPOT % version)
        assert '{IMG}' not in bloc and '../' not in bloc
        f = os.path.join(ICI, 'bloc-90dd7356-BLOCS-%s.html' % idee)
        open(f, 'w', encoding='utf-8').write(bloc + '\n'); print('écrit', os.path.basename(f), len(bloc))
        sys.exit(0)
    menu = lis('bloc-live-51017432.html')
    for idee in sys.argv[1:]:
        d = os.path.join(ICI, 'apercu', 'blocs-' + idee); os.makedirs(d, exist_ok=True)
        html = page('Accueil · deux blocs, idée ' + idee, menu, refaire(nuit('../../img', True, offres='../../img/offres'), idee, '../../img/blocs'))
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(html); print('écrit', 'apercu/blocs-' + idee, len(html) // 1024, 'Ko')
