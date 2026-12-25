"""Menu du site de l'agence dans la charte « nuit travaillée » : 3 choix finis (22/12/2026, rien en ligne).

Base : le bloc du menu en ligne (rawhtml-51017432), copié le 22/12 sans ses notes internes
(_travail/accueil-chartes-22-12/source/bloc-live-51017432.html, vérifié identique au site en ligne hors commentaires).
On garde la barre (logo, aigle, signature, liens, bouton Devis) et tous ses scripts ;
on remplace seulement l'intérieur des deux panneaux ouverts : le tiroir du téléphone (.ldr-p)
et le grand menu du PC (.ldr-mega-grille). Tous les liens et tous les textes du menu en ligne restent.

    python3 fabriquer_menu.py            -> apercu/avant, apercu/1, apercu/2, apercu/3 (accueil charte nuit + menu)
    python3 fabriquer_menu.py --coller 2 -> bloc-51017432-MENU-2.html (le bloc entier, prêt à coller)
"""
import os, sys, importlib.util

ICI = os.path.dirname(os.path.abspath(__file__))
ACC = os.path.join(ICI, '..', 'accueil-chartes-22-12')
SRC = os.path.join(ACC, 'source', 'bloc-live-51017432.html')
BARRE = '#ldr-nav#ldr-nav#ldr-nav#ldr-nav'
KIT = '<link rel="stylesheet" href="https://use.typekit.net/uiw2zwa.css">'
AIGLES = 'https://cdn.jsdelivr.net/gh/AGENCELDR/demos-ldr@a028040fd76dfa902e5b91c4024b7999b5dbf450/images-ldr/aigles-net/'
SITE = 'https://www.agence-ldr.fr/'

# les 4 offres, dans l'ordre du site (Site web d'abord) ; textes du menu en ligne, prix lus sur agence-ldr.fr le 22/12
OFFRES = [
    dict(cle='web', page='77c26f05', nom='Site web', c='#F59E0B', aigle='a08-78e0867e',
         texte="Un site clair, pour qu'on vous appelle, qu'on vienne ou qu'on vous écrive.", px='dès 490 €', em=''),
    dict(cle='maps', page='d123ba74', nom='Fiche Google', c='#38BDF8', aigle='a07-775dbab2',
         texte="Qu'on vous trouve sur Google, et qu'on vous choisisse.", px='590 €', em='une fois'),
    dict(cle='res', page='reseaux', nom='Réseaux sociaux', c='#34D399', aigle='a09-89f6cd2a',
         texte='Vos vraies photos, publiées pour vous.', px='dès 290 €', em='/mois'),
    dict(cle='radar', page='8ee0b286', nom='Les Radars LDR', c='#EC4899', aigle='a10-ce835343',
         texte='Savoir qui contacter autour de vous.', px=None, em=''),
]
ETAPES = [
    ('Un premier regard, gratuit', 'On regarde votre fiche Google et votre site, et on vous dit franchement ce qui vous sert.'),
    ('Un devis écrit', "Ce qu'on fait, le prix et le délai, avant de commencer. Rien de caché."),
    ("C'est en place, et on vous suit", 'On démarre vite, et on reste joignables après la livraison.'),
]
TESTER = SITE + 'd123ba74#ldr-test'
DEVIS = SITE + '5897fccc'


def url(o):
    return SITE + o['page']


def aigle(o, cls='lm-aigle', w=560, h=700):
    return '<img class="%s" src="%s%s.webp" width="%d" height="%d" alt="" decoding="async">' % (cls, AIGLES, o['aigle'], w, h)


def prix(o):
    if not o['px']:
        return '<span class="lm-px lm-prep">En préparation</span>'
    em = '<em>%s</em>' % o['em'] if o['em'] else ''
    return '<span class="lm-px">%s%s</span>' % (o['px'].replace(' €', '\u00a0€'), em)


def ici():
    return '<span class="lm-ici">Vous êtes ici</span>'


def liens_agence(cls):
    return ''.join([
        '<a href="%s" class="%s">Accueil</a>' % (SITE, cls),
        '<a href="%squi-sommes-nous" class="%s" data-ldr-page="qui-sommes-nous">Qui sommes-nous</a>' % (SITE, cls),
        '<a href="%s" class="%s lm-tester">Tester ma fiche Google <span class="lm-gratuit">gratuit</span></a>' % (TESTER, cls),
        '<a href="%s19b5caee" class="%s lm-petit">CGV</a>' % (SITE, cls),
        '<a href="%s9c71372a" class="%s lm-petit">Mentions légales</a>' % (SITE, cls),
    ])


def boutons():
    return ('<div class="lm-bas">'
            '<a href="%s" class="lm-b1" data-ldr-vue="devis">Demander mon devis gratuit</a>'
            '<a href="%s" data-besoin="?" class="lm-b2">Nous écrire <small>Votre demande en 2 minutes</small></a>'
            '</div>') % (DEVIS, DEVIS)


def aside_pc():
    return ('<div class="lm-aside"><p class="lm-sur">Une question avant de choisir ?</p>'
            '<a href="%s" class="lm-ligne lm-tester" style="--c:#38BDF8"><b>Tester ma fiche Google</b><span class="lm-gratuit">gratuit</span><i class="lm-fl"></i></a>'
            '<a href="%s" data-besoin="?" class="lm-ligne"><b>Nous écrire</b><small>Votre demande en 2 minutes</small><i class="lm-fl"></i></a>'
            '</div>') % (TESTER, DEVIS)


def aside_3():
    return ('<div class="lm-aside"><p class="lm-sur">Une question avant de choisir ?</p>'
            '<a href="%s" data-besoin="?" class="lm-ligne"><b>Nous écrire</b><small>Votre demande en 2 minutes</small><i class="lm-fl"></i></a>'
            '<a href="%squi-sommes-nous" class="lm-ligne" data-ldr-page="qui-sommes-nous"><b>Qui sommes-nous</b><small>Une agence d\'ici, pas une plateforme.</small><i class="lm-fl"></i></a>'
            '</div>') % (DEVIS, SITE)


# ---------------- choix 1 : les vitrines ----------------
def tiroir_1():
    offres = ''.join(
        '<a href="%s" class="lm-of lm-verre" style="--c:%s" data-ldr-page="%s"><span class="lm-txt"><b>%s%s</b><small>%s</small><span class="lm-pied">%s<i class="lm-fl"></i></span></span>%s</a>'
        % (url(o), o['c'], o['page'], o['nom'], ici(), o['texte'], prix(o), aigle(o)) for o in OFFRES)
    return ('<div class="lm lm-1"><p class="lm-sur">Nos offres</p><div class="lm-offres">%s</div>'
            '<p class="lm-sur">L\'agence</p><nav class="lm-liens" aria-label="L\'agence">%s</nav>%s</div>') % (offres, liens_agence('lm-lien'), boutons())


def mega_1():
    offres = ''.join(
        '<a href="%s" class="lm-of lm-verre" style="--c:%s" data-ldr-page="%s"><span class="lm-scene">%s</span><b>%s%s</b><small>%s</small><span class="lm-pied">%s<span class="lm-voir">Voir la page<i class="lm-fl"></i></span></span></a>'
        % (url(o), o['c'], o['page'], aigle(o), o['nom'], ici(), o['texte'], prix(o)) for o in OFFRES)
    return '<div class="lm lm-1"><div class="lm-offres">%s</div>%s</div>' % (offres, aside_pc())


# ---------------- choix 2 : la scène ----------------
def tiroir_2():
    cartes = ''.join(
        '<a href="%s" class="lm-carte lm-verre" style="--c:%s" data-ldr-page="%s" data-n="%d">%s<span class="lm-txt"><b>%s%s</b><small>%s</small><span class="lm-pied">%s<i class="lm-fl"></i></span></span></a>'
        % (url(o), o['c'], o['page'], i, aigle(o), o['nom'], ici(), o['texte'], prix(o)) for i, o in enumerate(OFFRES))
    points = ''.join('<i style="--c:%s"></i>' % o['c'] for o in OFFRES)
    return ('<div class="lm lm-2"><div class="lm-tete"><p class="lm-sur">Nos offres</p><p class="lm-compte"><b>01</b> / 04</p></div>'
            '<div class="lm-rail">%s</div><div class="lm-points" aria-hidden="true">%s</div>'
            '<p class="lm-sur">L\'agence</p><nav class="lm-liens" aria-label="L\'agence">%s</nav>%s</div>') % (cartes, points, liens_agence('lm-lien'), boutons())


def mega_2():
    liste = ''.join(
        '<a href="%s" class="lm-rang" style="--c:%s" data-ldr-page="%s" data-n="%d"><span class="lm-no">0%d</span><b>%s%s</b>%s</a>'
        % (url(o), o['c'], o['page'], i, i + 1, o['nom'], ici(), prix(o)) for i, o in enumerate(OFFRES))
    scenes = ''.join(
        '<a href="%s" class="lm-scene" style="--c:%s" data-n="%d" tabindex="-1" aria-hidden="true">%s<span class="lm-txt"><span class="lm-sur">Offre 0%d</span><b>%s</b><small>%s</small><span class="lm-pied">%s<span class="lm-voir">Voir la page</span></span></span></a>'
        % (url(o), o['c'], i, aigle(o), i + 1, o['nom'], o['texte'], prix(o)) for i, o in enumerate(OFFRES))
    return ('<div class="lm lm-2"><div class="lm-gauche"><p class="lm-sur">Nos offres</p><div class="lm-liste">%s</div>%s</div>'
            '<div class="lm-plateau">%s</div></div>') % (liste, aside_pc(), scenes)


# ---------------- choix 3 : le tableau et le parcours ----------------
def etapes(cls):
    liens = [('<a href="%s" class="lm-et-lien">Tester ma fiche Google</a>' % TESTER),
             ('<a href="%s" class="lm-et-lien" data-ldr-vue="devis">Demander mon devis</a>' % DEVIS), '']
    return ''.join('<li><i>%d</i><span><b>%s</b><small>%s</small>%s</span></li>' % (i + 1, t, p, liens[i]) for i, (t, p) in enumerate(ETAPES))


def tiroir_3():
    tuiles = ''.join(
        '<a href="%s" class="lm-tuile lm-verre" style="--c:%s" data-ldr-page="%s">%s<b>%s%s</b><small>%s</small>%s</a>'
        % (url(o), o['c'], o['page'], aigle(o), o['nom'], ici(), o['texte'], prix(o)) for o in OFFRES)
    return ('<div class="lm lm-3"><p class="lm-sur">Nos offres</p><div class="lm-tuiles">%s</div>'
            '<div class="lm-parcours lm-verre"><p class="lm-sur">Comment ça se passe</p><ol>%s</ol></div>'
            '<p class="lm-sur">L\'agence</p><nav class="lm-liens" aria-label="L\'agence">%s</nav>'
            '<a href="%s" data-besoin="?" class="lm-b2">Nous écrire <small>Votre demande en 2 minutes</small></a>'
            '<div class="lm-bas"><a href="%s" class="lm-b1" data-ldr-vue="devis">Demander mon devis gratuit</a></div></div>') % (tuiles, etapes('lm-et'), liens_agence('lm-lien'), DEVIS, DEVIS)


def mega_3():
    tuiles = ''.join(
        '<a href="%s" class="lm-tuile lm-verre" style="--c:%s" data-ldr-page="%s">%s<span class="lm-txt"><b>%s%s</b><small>%s</small>%s</span></a>'
        % (url(o), o['c'], o['page'], aigle(o), o['nom'], ici(), o['texte'], prix(o)) for o in OFFRES)
    return ('<div class="lm lm-3"><div class="lm-tuiles">%s</div>'
            '<div class="lm-parcours"><p class="lm-sur">Comment ça se passe</p><ol>%s</ol>%s</div></div>') % (tuiles, etapes('lm-et'), aside_3())


CHOIX = {'1': (tiroir_1, mega_1), '2': (tiroir_2, mega_2), '3': (tiroir_3, mega_3),
         '4': (tiroir_1, mega_2)}   # le mélange : les vitrines au téléphone, la scène au PC
FEUILLES = {'1': ['1'], '2': ['2'], '3': ['3'], '4': ['1', '2']}
SCRIPTS = {'1': [], '2': ['2'], '3': [], '4': ['2']}


def lis(f):
    return open(f, encoding='utf-8').read()


def remplace_entre(s, debut, fin, neuf):
    assert s.count(debut) == 1 and s.count(fin) == 1, (debut, fin)
    i = s.index(debut) + len(debut)
    j = s.index(fin, i)
    return s[:i] + neuf + s[j:]


# les photos du grand menu : en local pour l'aperçu, par le CDN (commit figé) dans le bloc à coller
SHA_IMG = '837f0fc8f95b6493f99b1419b1bf70b63458a9fd'
IMG = '../../img'
AIGLES = [('web', 'a08-78e0867e'), ('maps', 'a07-775dbab2'), ('res', 'a09-89f6cd2a'), ('radar', 'a10-ce835343')]
CDN = 'https://cdn.jsdelivr.net/gh/AGENCELDR/demos-ldr@'
PRIX = [('ldr-c-web', 'dès <b>490 €</b>'), ('ldr-c-maps', '<b>590 €</b> une fois'), ('ldr-c-res', 'dès <b>290 €</b>/mois')]


def pousse(s):
    """Le menu corrigé + le grand menu du PC poussé : les prix sous les noms, et sa feuille."""
    for c, p in PRIX:
        i = s.index('class="ldr-mega-offre %s"' % c)
        j = s.index('<span class="ldr-mega-texte">', i)
        s = s[:j] + '<span class="ldr-mega-prix">%s</span>' % p + s[j:]
    css = lis(os.path.join(ICI, 'menu-pc-grand.css')).replace('¤', BARRE).replace('@IMG', IMG)
    css = css.replace('@AIGLES', '\n'.join('  %s .ldr-mega-offre.ldr-c-%s>.ldr-tuile{--a:url(%sa028040fd76dfa902e5b91c4024b7999b5dbf450/images-ldr/aigles-net/%s.webp);--d:%.2fs}'
                                           % (BARRE, o, CDN, f, .25 + .14 * n) for n, (o, f) in enumerate(AIGLES)))
    return '%s\n<style id="ldr-menu-pc-2312">\n%s\n</style>' % (s, css)


def rue(s):
    """Le menu corrigé + « La rue » : sur PC, une vitrine par offre ; au téléphone, un menu à lui (menu-tel.css)."""
    for c, p in PRIX:
        i = s.index('class="ldr-mega-offre %s"' % c)
        j = s.index('<span class="ldr-mega-texte">', i)
        s = s[:j] + '<span class="ldr-mega-prix">%s</span>' % p + s[j:]
        i = s.index('class="ldr-acc-offre %s"' % c)
        j = s.index('</small>', i) + len('</small>')
        s = s[:j] + '<span class="ldr-mega-prix">%s</span>' % p + s[j:]
    # le test : on dit ce qu'on y gagne (mots de la page Fiche Google)
    pc = 'Tester ma fiche Google</b><span class="ldr-gratuit">gratuit</span>'
    tel = 'Tester ma fiche Google<span class="ldr-gratuit">gratuit</span>'
    assert s.count(pc) == 1 and s.count(tel) == 1
    s = s.replace(pc, 'Tester ma fiche Google</b><small>Votre score sur 100</small><span class="ldr-gratuit">gratuit</span>')
    s = s.replace(tel, 'Tester ma fiche Google<span class="ldr-gratuit">Score gratuit</span>')
    # téléphone : les 4 noms au-dessus des cartes (cachés hors de l'idée « les cartes »)
    liste = '<div class="ldr-acc-liste"><a href="https://www.agence-ldr.fr/d123ba74" class="ldr-acc-offre'
    assert s.count(liste) == 1
    onglets = ''.join('<button type="button" class="ldr-c-%s" data-o="%s">%s</button>' % (o, o, n)
                      for o, n in [('web', 'Site web'), ('maps', 'Fiche Google'), ('res', 'Réseaux'), ('radar', 'Radars')])
    s = s.replace(liste, '<div class="ldr-onglets" role="group" aria-label="Aller à une offre">%s</div>' % onglets + liste)
    css = (lis(os.path.join(ICI, 'menu-rue.css')) + lis(os.path.join(ICI, 'menu-tel-base.css')) + lis(os.path.join(ICI, 'menu-tel-%s.css' % os.environ.get('LDR_TEL', 'a')))).replace('¤', BARRE).replace('@IMG', IMG)
    js = lis(os.path.join(ICI, 'menu-rue.js')).replace('@IMG', IMG)
    for o, n in AIGLES:
        u = CDN + 'a028040fd76dfa902e5b91c4024b7999b5dbf450/images-ldr/aigles-net/%s.webp' % n
        css, js = css.replace('@AIGLE_' + o.upper(), u), js.replace('@AIGLE_' + o.upper(), u)
    return '%s\n<style id="ldr-menu-rue-2312">\n%s\n</style>\n<script id="ldr-menu-rue-2312-js">\n%s</script>' % (s, css, js)


def menu(choix):
    if choix == 'rue':
        return rue(menu('actuel'))
    if choix == 'pousse':
        return pousse(menu('actuel'))
    s = lis(SRC)
    if choix == 'avant':
        return s
    if choix == 'actuel':   # le menu en ligne, seulement corrigé : aucun mot, lien ou aigle changé
        # l'étiquette « En préparation » du téléphone visait la 1re <span> venue : c'était l'icône cachée de la tuile
        vise = "a.querySelector('span:not(.ldr-tuile):not(.ldr-fleche)')"
        assert s.count(vise) == 1
        s = s.replace(vise, "a.querySelector(':scope>span:not(.ldr-tuile):not(.ldr-fleche)')")
        return '%s\n%s\n<style id="ldr-menu-nuit-2312">\n%s\n</style>' % (KIT, s, lis(os.path.join(ICI, 'menu-actuel.css')).replace('¤', BARRE))
    tiroir, mega = CHOIX[choix]
    s = remplace_entre(s, '<div class="ldr-mega-grille">', '\n    </div>\n  </header>', mega() + '</div>')
    s = remplace_entre(s, '<div class="ldr-p">', '\n  </div>\n</div>\n\n<div id="ldr-callbar"', tiroir() + '</div>')
    css = '\n'.join([lis(os.path.join(ICI, 'menu-base.css'))] + [lis(os.path.join(ICI, 'menu-%s.css' % n)) for n in FEUILLES[choix]]).replace('¤', BARRE)
    js = ''.join('\n<script id="ldr-menu-nuit-2212-js">\n%s\n</script>' % lis(os.path.join(ICI, 'menu-%s.js' % n)) for n in SCRIPTS[choix])
    return '%s\n%s\n<style id="ldr-menu-nuit-2212">\n%s\n</style>%s' % (KIT, s, css, js)


def accueil():
    """L'accueil dans la charte nuit (490 €), SANS ses règles de la barre : elles vivent maintenant dans le menu."""
    spec = importlib.util.spec_from_file_location('fab', os.path.join(ACC, 'fabriquer.py'))
    fab = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(fab)
    bloc = fab.nuit('../../../accueil-chartes-22-12/img', True)
    i = bloc.index('/* ---------- la barre du haut')
    j = bloc.index('</style>', i)
    return fab, bloc[:i] + bloc[j:]


if __name__ == '__main__':
    if '--coller' in sys.argv:
        c = sys.argv[sys.argv.index('--coller') + 1]
        IMG = CDN + SHA_IMG + '/_travail/menu-22-12/img'
        b = menu(c)
        assert '<!--' not in b and 'Lilian' not in b
        f = os.path.join(ICI, 'bloc-51017432-MENU-%s.html' % c)
        open(f, 'w', encoding='utf-8').write(b + '\n')
        print('écrit', os.path.basename(f), len(b), 'caractères')
        sys.exit(0)
    fab, acc = accueil()
    for c in ['avant', 'actuel', 'pousse', 'rue', '1', '2', '3', '4']:
        d = os.path.join(ICI, 'apercu', c)
        os.makedirs(d, exist_ok=True)
        titre = 'Menu · ' + {'avant': 'en ligne', 'actuel': 'en ligne, corrigé', 'pousse': 'en ligne, corrigé et poussé', 'rue': 'la rue'}.get(c, 'choix ' + c)
        html = fab.page(titre, menu(c), acc if c != 'avant' else fab.nuit('../../../accueil-chartes-22-12/img', True), fab.KIT)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(html)
        print('écrit', os.path.relpath(d, ICI), len(html) // 1024, 'Ko')
