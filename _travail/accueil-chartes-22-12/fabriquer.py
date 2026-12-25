"""Accueil de l'agence habillé de 3 chartes (22/12/2026, rien en ligne).

Base : le bloc HTML brut de l'accueil en ligne (rawhtml-90dd7356) et le menu (rawhtml-51017432),
copiés le 22/12 dans source/ sans leurs notes internes (commentaires du code, qui ne s'affichent pas).
On garde la structure, les textes, les liens, les aigles et les scripts ;
on retire seulement les anciennes feuilles de style de l'accueil et on pose celle de la charte.

    python3 fabriquer.py avant galerie jour   -> apercu/avant, apercu/galerie, apercu/jour
    (l'Enseigne, 3e piste, a été écartée avant de montrer : sa feuille reste pour mémoire)
"""
import base64, io, os, re, sys

ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ICI, 'source')
AIGLES = 'https://cdn.jsdelivr.net/gh/AGENCELDR/demos-ldr@a028040fd76dfa902e5b91c4024b7999b5dbf450/images-ldr/aigles-net/'
RONDS = 'https://cdn.jsdelivr.net/gh/AGENCELDR/demos-ldr@de6b5274a178e9737448a06130ecfa9dd9568c10/_collage/cartes-offres-tel/'
KIT = '<link rel="stylesheet" href="https://use.typekit.net/uiw2zwa.css">'
CHARTES = {
    'galerie': 'La Galerie',
    'jour': 'Plein jour',
    'enseigne': "L'Enseigne",
}


def lis(nom):
    return open(os.path.join(SRC, nom), encoding='utf-8').read()


def remplace(s, avant, apres, n=1):
    c = s.count(avant)
    if c != n:
        raise SystemExit('attendu %d fois, trouvé %d : %r' % (n, c, avant[:80]))
    return s.replace(avant, apres)


def sans_styles(bloc):
    """Retire les feuilles de style de l'accueil et la police Google (Plus Jakarta)."""
    bloc = re.sub(r'<style\b[^>]*>.*?</style>\s*', '', bloc, flags=re.S | re.I)
    bloc = re.sub(r'<link rel="preconnect"[^>]*>', '', bloc)
    bloc = re.sub(r'<link href="https://fonts\.googleapis\.com[^>]*>', '', bloc)
    return bloc


def aigles(bloc, nom):
    """Mêmes aigles, en meilleure définition (et en médaillon rond pour l'Enseigne)."""
    paires = (('a08-78e0867e', 'aigle-web'), ('a09-89f6cd2a', 'aigle-reseaux'),
              ('a07-775dbab2', 'aigle-maps'), ('a10-ce835343', 'aigle-radars'))
    for fichier, rond in paires:
        avant = AIGLES + fichier + '-menu.webp'
        apres = (RONDS + rond + '.webp') if nom == 'enseigne' else (AIGLES + fichier + '.webp')
        bloc = remplace(bloc, avant, apres)
    if nom == 'enseigne':
        bloc = bloc.replace('width="560" height="700" decoding="async" src="' + RONDS,
                            'width="640" height="640" decoding="async" src="' + RONDS)
    return bloc


def tout_de_suite(bloc):
    """Toutes les images visibles s'affichent tout de suite (plus de chargement en descendant).
    Seule la section des exemples, cachée en ligne, garde son chargement différé."""
    i = bloc.index('id="realisations"')
    j = bloc.index('</section>', i)
    avant, cache, apres = bloc[:i], bloc[i:j], bloc[j:]
    return avant.replace('loading="lazy" ', '') + cache + apres.replace('loading="lazy" ', '')


def insecable(bloc):
    """« Sainte-Menehould » ne se coupe plus au trait d'union : le texte reste le même,
    il est seulement tenu dans un span qui ne passe pas à la ligne (hors attributs)."""
    nb = lambda m: '<span class="nb">' + m.group(0) + '</span>'
    return re.sub(r'>([^<]*)<', lambda m: '>' + re.sub(r'Sainte-Menehould(, Marne)?', nb, m.group(1)) + '<', bloc)


def deux_points(bloc):
    """Le mot qui précède un « : » reste avec lui : la ligne ne commence jamais par « : ».
    Le texte ne change pas, le mot et son signe sont seulement tenus ensemble (hors attributs)."""
    nb = lambda m: '<span class="nb">' + m.group(0) + '</span>'
    return re.sub(r'>([^<]*)<', lambda m: '>' + re.sub(r'[^\s<>]+ :', nb, m.group(1)) + '<', bloc)


RUE_LIVE = '<img decoding="async" src="https://agenceldr.github.io/demos-ldr/images-ldr/accueil/a19-5b47bc83.webp" alt="">'


def rue(bloc, nom, img):
    """La photo de la rue (Qui sommes-nous) : l'image du site faisait « IA » au regard neuf ;
    chaque charte a sa vraie photo (Adobe Stock gratuite), cadrée pour le téléphone et l'ordinateur."""
    if nom == 'jour':
        neuf = ('<picture><source media="(min-width:1000px)" srcset="%s/jo-rue.webp">'
                '<img decoding="async" src="%s/jo-rue-tel.webp" width="1100" height="733" alt=""></picture>' % (img, img))
    elif nom == 'galerie':
        neuf = '<img decoding="async" src="%s/ga-rue.webp" width="1200" height="800" alt="">' % img
    else:
        return bloc
    return remplace(bloc, RUE_LIVE, neuf)


def charte(nom, img):
    bloc = rue(insecable(tout_de_suite(aigles(sans_styles(lis('bloc-live-90dd7356.html')), nom))), nom, img)
    css = open(os.path.join(ICI, 'charte-%s.css' % nom), encoding='utf-8').read().replace('{IMG}', img)
    return ('<!-- Agence LDR · accueil · charte « %s » (essai du 22/12/2026, pas en ligne) -->\n%s\n<style id="charte-%s-2212">\n%s\n</style>\n%s'
            % (CHARTES[nom], KIT, nom, css, bloc))


BLOC = '.ldr-bloc:not(#n):not(#n)'      # « § » dans charte-nuit.css : le bloc de l'accueil, plus fort que les feuilles en ligne
BARRE = '#ldr-nav#ldr-nav#ldr-nav#ldr-nav'  # « ¤ » : la barre du haut (bloc du menu)


PRIX_SITE_EN_LIGNE = '<span class="px">dès 1\u00a0190 €<em></em></span>'
PRIX_SITE_490 = '<span class="px">dès 490 €<em></em></span>'


MORCEAU = re.compile(r'<link\b[^>]*>|<style\b[^>]*>.*?</style>|<script\b[^>]*>.*?</script>', re.S)


def morceaux(bloc):
    """Le bloc découpé en ses éléments de premier niveau, dans l'ordre : ('link' | 'style' | 'script' | 'contenu', texte).
    Les blancs entre deux éléments ne comptent pas."""
    liste, pos = [], 0
    for m in MORCEAU.finditer(bloc):
        entre = bloc[pos:m.start()]
        if entre.strip():
            liste.append(('contenu', entre.strip()))
        t = m.group(0)
        liste.append(('link' if t.startswith('<link') else 'style' if t.startswith('<style') else 'script', t))
        pos = m.end()
    if bloc[pos:].strip():
        liste.append(('contenu', bloc[pos:].strip()))
    return liste


def feuilles_d_abord(bloc):
    """Toutes les feuilles de style passent AVANT le contenu, dans le même ordre entre elles (la charte reste la dernière) ;
    les scripts restent après le contenu, dans le même ordre. Rien n'est ajouté, retiré ni réécrit.
    Pourquoi : le navigateur dessine le contenu dès qu'il le reçoit. Tant que les feuilles étaient après lui,
    une connexion lente montrait un instant le bloc avec ses anciens réglages (relevé le 23/12 : un tiers de seconde
    à 200 Ko/s), puis tout sautait à sa place. Feuilles d'abord : le bloc apparaît directement dans son visuel final.
    L'ordre des feuilles entre elles ne change pas, donc le résultat à l'écran est le même dans tous les états."""
    liste = morceaux(bloc)
    contenus = [i for i, (genre, _) in enumerate(liste) if genre == 'contenu']
    if len(contenus) != 1:
        raise SystemExit('attendu un seul contenu dans le bloc, trouvé %d' % len(contenus))
    c = contenus[0]
    if any(genre == 'script' for genre, _ in liste[:c]):
        raise SystemExit('un script avant le contenu : cas non prévu')
    avant = [t for _, t in liste[:c]]
    feuilles = [t for genre, t in liste[c + 1:] if genre in ('style', 'link')]
    scripts = [t for genre, t in liste[c + 1:] if genre == 'script']
    return '\n'.join(avant + feuilles + [liste[c][1]] + scripts)


OFFRES = (('a08-78e0867e', 'web'), ('a09-89f6cd2a', 'res'), ('a07-775dbab2', 'maps'), ('a10-ce835343', 'radar'))
BLOC_OFFRES = BLOC + ':not(#n)'       # la feuille des offres passe devant la charte
# les images des offres en « rue » (aigles en 600 et 900 px, 4 vitrines), servies depuis le dépôt à la version où elles ont été déposées
VERSION_OFFRES = '953d8b9f489a87e0f2ba5f4be9b840e26f48f425'
OFFRES_IMG = 'https://cdn.jsdelivr.net/gh/AGENCELDR/demos-ldr@%s/_travail/accueil-chartes-22-12/img/offres' % VERSION_OFFRES


# aperçus flous : la photo en tout petit, à ses proportions exactes, pour qu'elle se superpose à la vraie
APERCUS = {'web': (34, 35), 'maps': (33, 45), 'res': (29, 49), 'radar': (26, 44)}


def apercu_flou(offre):
    """La photo d'une vitrine en une trentaine de pixels, écrite dans la feuille (300 octets environ) :
    elle s'affiche avec la page, avant que la vraie photo soit arrivée."""
    from PIL import Image
    im = Image.open(os.path.join(ICI, 'img', 'offres', 'rue-%s.webp' % offre)).convert('RGB').resize(APERCUS[offre], Image.LANCZOS)
    sortie = io.BytesIO()
    im.save(sortie, 'WEBP', quality=60, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(sortie.getvalue()).decode()


def offres_rue(bloc, images):
    """Les 4 offres en « rue » (24/12) : une vitrine par offre, l'aigle entier devant, en grand.
    Dans le bloc, seules changent les 4 images d'aigles : le même dessin en 900 px (preparer_aigles_offres.py),
    servi en 480, 600 ou 900 px selon l'écran. Les textes, les liens et les prix ne bougent pas.
    Rend le bloc et la feuille à poser après la charte."""
    for fichier, offre in OFFRES:
        avant = '<img class="fondn" width="560" height="700" decoding="async" src="%s%s.webp" alt="">' % (AIGLES, fichier)
        apres = ('<img class="fondn" width="900" height="900" decoding="async" src="%s/aigle-%s-600.webp" '
                 'srcset="%s/aigle-%s-480.webp 480w, %s/aigle-%s-600.webp 600w, %s/aigle-%s-900.webp 900w" '
                 'sizes="(min-width:900px) 390px, (min-width:740px) 23vw, (min-width:464px) 190px, 41vw" alt="">' % ((images, offre) * 4))
        bloc = remplace(bloc, avant, apres)
    css = open(os.path.join(ICI, 'offres-rue.css'), encoding='utf-8').read()
    css = re.sub(r'[ \t]*/\*.*?\*/[ \t]*\n?', '', css, flags=re.S)     # les notes de travail restent ici, pas dans le site
    css = re.sub(r'\{FLOU:(\w+)\}', lambda m: apercu_flou(m.group(1)), css)
    css = css.replace('§', BLOC_OFFRES).replace('{IMG}', images)
    return bloc, '<style id="ldr-offres-rue-2412">\n%s\n</style>' % css


def nuit(img, prix490=False, feuilles_avant=True, offres=None):
    """La charte du site, travaillée : on GARDE le bloc en ligne et toutes ses feuilles,
    et on pose une seule feuille, la dernière. Seuls changements dans le bloc lui-même : la police (Adobe Fonts),
    les aigles des offres en meilleure définition, les images affichées tout de suite, « Sainte-Menehould » et les « : » insécables.
    prix490 : la carte « Site web » suit la page Site web, passée à « dès 490 € » en ligne le 22/12 (seul texte changé).
    feuilles_avant : toutes les feuilles passent avant le contenu (voir feuilles_d_abord) ; False = l'ordre en ligne jusqu'au 23/12.
    offres : adresse du dossier d'images des offres en « rue » (voir offres_rue) ; None = les 4 plaques en ligne."""
    bloc = deux_points(insecable(tout_de_suite(aigles(lis('bloc-live-90dd7356.html'), 'nuit'))))
    if prix490:
        bloc = remplace(bloc, PRIX_SITE_EN_LIGNE, PRIX_SITE_490)
    # dans la plaque des promesses, l'article reste avec son nom : la ligne ne finit pas sur « le »
    bloc = remplace(bloc, 'le <span class="nb">délai :</span>', '<span class="nb">le délai :</span>')
    css = open(os.path.join(ICI, 'charte-nuit.css'), encoding='utf-8').read()
    css = css.replace('§', BLOC).replace('¤', BARRE).replace('{IMG}', img)
    feuille_offres = ''
    if offres:
        bloc, feuille_offres = offres_rue(bloc, offres)
        feuille_offres = '\n' + feuille_offres
    entier = '%s\n%s\n<style id="ldr-charte-nuit-2212">\n%s\n</style>%s' % (KIT, bloc, css, feuille_offres)
    return feuilles_d_abord(entier) if feuilles_avant else entier


# L'enveloppe que Systeme.io met autour des deux blocs sur la page Accueil en ligne (relevée le 23/12/2026) :
# une section (40 px de marge, 5 px jusqu'à 800 px de large) et un rang (10 px, puis 5 px). Sans elle, l'essai ne
# ressemble pas à la page en ligne : le bloc y est 50 px plus étroit de chaque côté sur PC, 10 px au téléphone.
ENVELOPPE = (
    '<style id="enveloppe-systeme-io">'
    '.sio-fond{display:flex;width:100%;height:100%;min-height:100vh;position:relative}'
    '.sio-large{position:relative;width:100%}'
    '.sio-rel{position:relative;text-align:initial}'
    '.sio-section{display:flex;position:relative;padding:40px}'
    '.sio-centre{max-width:100%;width:100%;margin:auto}'
    '.sio-rang{display:grid;position:relative;justify-content:space-between;grid-template-columns:repeat(12,1fr);padding:10px}'
    '.sio-colonne{display:flex;flex-direction:column;grid-column-start:1;grid-column-end:13;align-self:flex-start}'
    '.sio-bloc{position:relative;text-align:initial;margin:0}'
    '.sio-html{min-height:20px;text-align:center}'
    '@media only screen and (max-width:800px){'
    '.sio-section{padding:5px}.sio-centre{max-width:initial}'
    '.sio-rang{padding:5px;display:flex;flex-direction:column;grid-template-columns:auto}'
    '.sio-colonne{align-self:unset;width:100%;grid-column-start:1;grid-column-end:12;padding-left:0;padding-right:0}}'
    '</style>')


def page(titre, menu, bloc, tete=''):
    return ('<!doctype html>\n<html lang="fr"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width, initial-scale=1">'
            '<title>%s</title>%s'
            '<style>html,body{margin:0;padding:0;background:#030712}</style>%s'
            '<style id="ldr-cache-exemples-1012">#realisations{display:none!important}</style></head>\n'
            '<body><div id="app"><div class="sio-fond"><div class="sio-large"><div class="sio-rel">'
            '<section id="section-cf230edb" class="sio-section"><div class="sio-centre"><div class="sio-rel">'
            '<div id="row-52498b73" class="sio-rang"><div class="sio-colonne">\n'
            '<div class="sio-bloc"><div id="rawhtml-51017432" class="sio-html">%s</div></div>\n'
            '<div class="sio-bloc"><div id="rawhtml-90dd7356" class="sio-html">%s</div></div>\n'
            '</div></div></div></div></section></div></div></div></div></body></html>\n') % (titre, tete, ENVELOPPE, menu, bloc)


if __name__ == '__main__':
    menu = lis('bloc-live-51017432.html')
    if '--coller' in sys.argv:
        # le bloc prêt à coller dans Systeme.io : page Accueil, bloc HTML brut rawhtml-90dd7356 (tout remplacer)
        # deux fichiers : le prix du site comme en ligne (dès 1 190 €), ou aligné sur la page Site web (dès 490 €)
        for prix490, nom in ((False, 'bloc-90dd7356-CHARTE-NUIT.html'), (True, 'bloc-90dd7356-CHARTE-NUIT-490.html')):
            bloc = nuit('', prix490)
            assert '{IMG}' not in bloc and '../' not in bloc, 'le bloc à coller ne doit dépendre d\'aucun fichier local'
            f = os.path.join(ICI, nom)
            open(f, 'w', encoding='utf-8').write(bloc + '\n')
            print('écrit', os.path.basename(f), len(bloc) // 1024, 'Ko')
        # 24/12, essai : le même bloc « dès 490 € », avec les 4 offres en « rue » (pas en ligne tant que ce n'est pas validé)
        bloc = nuit('', True, offres=OFFRES_IMG)
        assert '{IMG}' not in bloc and '../' not in bloc and 'A-REMPLIR' not in bloc, 'le bloc à coller ne doit dépendre d\'aucun fichier local'
        f = os.path.join(ICI, 'bloc-90dd7356-OFFRES-RUE.html')
        open(f, 'w', encoding='utf-8').write(bloc + '\n')
        print('écrit', os.path.basename(f), len(bloc) // 1024, 'Ko')
        sys.exit(0)
    quoi = sys.argv[1:] or ['avant'] + list(CHARTES)
    for nom in quoi:
        d = os.path.join(ICI, 'apercu', nom)
        os.makedirs(d, exist_ok=True)
        if nom == 'avant':
            html = page('Accueil · en ligne (22/12)', menu, lis('bloc-live-90dd7356.html'))
        elif nom in ('nuit', 'nuit-490'):
            html = page('Accueil · charte travaillée', menu, nuit('../../img', nom == 'nuit-490'))
        elif nom == 'offres-rue':
            # essai du 24/12 : la page en ligne, seules les 4 offres changent (une rue, une vitrine par offre)
            html = page('Accueil · les 4 offres en rue', menu, nuit('../../img', True, offres='../../img/offres'))
        elif nom == 'nuit-490-ordre-ancien':
            # le même bloc, feuilles après le contenu : c'est l'ordre qui était en ligne le 23/12 de 17h47 à la correction du chargement
            html = page('Accueil · charte travaillée, feuilles après le contenu', menu, nuit('../../img', True, feuilles_avant=False))
        elif nom == 'nuit-490-avec-marges':
            # le même bloc SANS la correction des marges de Systeme.io : c'est ce qui était en ligne le 23/12 de 12h04 à la correction
            html = page('Accueil · charte travaillée, marges de Systeme.io', menu,
                        re.sub(r'/\* -{10} la page -{10}.*?\n\n', '', nuit('../../img', True), flags=re.S))
        else:
            html = page('Accueil · charte ' + CHARTES[nom], menu, charte(nom, '../../img'), KIT)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(html)
        print('écrit', os.path.relpath(d, ICI), len(html) // 1024, 'Ko')
