"""Les 4 aigles des offres, en grand et nets, sans y toucher (24/12/2026).

Le pack de l'agence contient chaque aigle en carré de 1024 px sur la nuit du site (#030712) : c'est le dessin d'origine,
le plus fin. Les fichiers du site (560 px) venaient d'une copie réduite : trop petits pour montrer l'aigle en grand.

Ici on reprend le dessin du carré, tel quel, et on le sépare de sa nuit :
  - le corps (plumes sombres, reflets, nom) reste plein, avec un bord net ;
  - les flammes vives restent pleines ;
  - la lueur autour devient de la vraie lumière : posée devant une photo, elle l'éclaire au lieu de la salir.
Aucun filtre, aucune retouche : remis sur la nuit du site, on retrouve le carré d'origine au point près.

    python3 preparer_aigles_offres.py      -> img/offres/aigle-<offre>-900.webp et -600.webp
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
PACK = '/mnt/project-files/pack-images-ldr/02-aigles-offres/'
SORTIE = os.path.join(ICI, 'img', 'offres')
NUIT = np.array([3, 7, 18], dtype=np.float32)

# offre -> nom dans le pack
AIGLES = {'web': 'site-web', 'maps': 'fiche-google', 'res': 'reseaux-sociaux', 'radar': 'radars'}

# le même cadre carré pour les 4 aigles (ils se posent sur la même ligne) : le dessin et ses flammes, sans la marge vide
CADRE = (56, 52, 968, 964)

SEUIL = 13       # ce qui dépasse la nuit de plus que ça fait partie du dessin (la lueur diffuse autour reste en dessous)
FERME = 7.0      # les plumes sombres prises entre deux reflets font partie de l'aigle (rayon du fondu qui les réunit)
RENTRE = 232     # le corps plein s'arrête juste à l'intérieur des flammes : pas de liseré sombre autour (0 à 255, plus = plus serré)
DOUX = 1.5       # son bord est net et rond, sans crénelage
LUEUR = 1.7      # la lueur : opaque à proportion de son éclat (1 = lumière pure, plus = plus de matière)
BORD = 10        # rien ne touche le bord du cadre


def separe(S):
    """L'opacité de chaque point (0 à 1) et ce que le dessin a de plus clair que la nuit."""
    D = (S - NUIT).max(axis=2)
    allume = Image.fromarray(((D > SEUIL) * 255).astype(np.uint8))
    # on réunit ce qui est proche (contours ronds : un fondu puis un seuil, jamais de coins carrés)
    reuni = allume.filter(ImageFilter.GaussianBlur(FERME)).point(lambda v: 255 if v > 36 else 0)
    # tout ce que le fond ne peut pas atteindre depuis les coins est à l'intérieur de l'aigle
    dehors = Image.eval(reuni, lambda v: 255 - v)
    n = dehors.size[0] - 1
    for coin in ((0, 0), (n, 0), (0, n), (n, n)):
        if dehors.getpixel(coin) == 255:
            ImageDraw.floodfill(dehors, coin, 128)
    plein = dehors.point(lambda v: 0 if v == 128 else 255)
    # on revient juste à l'intérieur des flammes, puis on adoucit le bord
    corps = plein.filter(ImageFilter.GaussianBlur(FERME)).point(lambda v: 255 if v > RENTRE else 0).filter(ImageFilter.GaussianBlur(DOUX))
    corps = np.asarray(corps, dtype=np.float32) / 255.0
    # les flammes vives et les lettres : pleines, même hors du corps
    t = np.clip((D - 30.0) / 60.0, 0, 1)
    vif = t * t * (3 - 2 * t)
    # la lueur : l'opacité la plus faible qui redonne sa couleur, un peu renforcée
    lueur = np.clip(((S - NUIT) / (255.0 - NUIT)).max(axis=2) * LUEUR, 0, 1)
    return np.maximum(np.maximum(corps, vif), lueur), D


def aigle(nom_pack):
    S = np.asarray(Image.open(PACK + 'aigle-%s-carre-1024.png' % nom_pack).convert('RGB'), dtype=np.float32)
    a, D = separe(S)
    # la couleur débarrassée de la nuit : a × couleur + (1 - a) × nuit = le dessin d'origine
    C = np.clip(NUIT + (S - NUIT) / np.maximum(a, 1e-3)[..., None], 0, 255)
    x0, y0, x1, y1 = CADRE
    rampe = lambda n: np.clip(np.minimum(np.arange(n), n - 1 - np.arange(n)) / float(BORD), 0, 1)
    a[y0:y1, x0:x1] *= np.outer(rampe(y1 - y0), rampe(x1 - x0))
    a[a < 0.012] = 0
    im = Image.fromarray(np.dstack([C, a[..., None] * 255.0]).round().astype(np.uint8), 'RGBA').crop(CADRE)
    ac = a[y0:y1, x0:x1]
    bord = max(ac[0].max(), ac[-1].max(), ac[:, 0].max(), ac[:, -1].max())
    vifs_dehors = int(((D > 90) & (a < 0.98)).sum())
    # remis sur la nuit, c'est le dessin d'origine ?
    R = a[..., None] * C + (1 - a[..., None]) * NUIT
    ecart = float(np.abs(R - S)[y0 + BORD:y1 - BORD, x0 + BORD:x1 - BORD].max())
    return im, float((ac > 0.5).mean()), float(bord), vifs_dehors, ecart


def reduit(im, cote):
    """Réduire sans salir le bord : les couleurs sont pesées par leur opacité."""
    return im.convert('RGBa').resize((cote, cote), Image.LANCZOS).convert('RGBA')


def vitrines(source):
    """Les 4 photos de vitrines (faites dans le travail du menu) : mêmes dimensions, plus légères.
    Elles passent derrière un voile de nuit : une compression plus forte ne se voit pas."""
    for offre in AIGLES:
        im = Image.open(os.path.join(source, 'rue-%s.webp' % offre)).convert('RGB')
        f = os.path.join(SORTIE, 'rue-%s.webp' % offre)
        im.save(f, 'WEBP', quality=66, method=6)
        print('rue-%s %dx%d %d Ko' % (offre, im.width, im.height, os.path.getsize(f) // 1024))


if __name__ == '__main__':
    os.makedirs(SORTIE, exist_ok=True)
    if len(sys.argv) > 2 and sys.argv[1] == '--vitrines':
        vitrines(sys.argv[2])
        sys.exit()
    for offre, nom_pack in AIGLES.items():
        im, part, bord, vifs, ecart = aigle(nom_pack)
        print('%-5s plein sur %.0f %% du cadre · opacité au bord du cadre %.2f · points vifs pas pleins %d · écart au dessin d\'origine %.1f / 255'
              % (offre, 100 * part, bord, vifs, ecart))
        # 900 : écran très dense (les points sont si fins qu'une compression un peu plus forte ne se voit pas) · 600 : ordinateur · 480 : téléphone
        for cote, qualite in ((900, 80), (600, 86), (480, 88)):
            f = os.path.join(SORTIE, 'aigle-%s-%d.webp' % (offre, cote))
            reduit(im, cote).save(f, 'WEBP', quality=qualite, method=6, alpha_quality=92)
            print('      %s %d Ko' % (os.path.basename(f), os.path.getsize(f) // 1024))
