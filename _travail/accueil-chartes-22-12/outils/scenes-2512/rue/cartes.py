"""Le sol de la rue : bitume mouillé, flaques, chiffres peints. Rend trois cartes (hauteur en mètres, couleur, rugosité)."""
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, zoom, distance_transform_edt
from PIL import Image, ImageDraw, ImageFont

def lisse(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def bruit(H, W, pas, onde, rng, octaves=5, chute=.55):
    """Bruit fractal : « onde » = plus grande longueur (m), « pas » = mètres par pixel."""
    s = np.zeros((H, W), np.float32); amp = 1.; tot = 0
    for o in range(octaves):
        l = max(onde / 2 ** o / pas, 1.01)
        h, w = int(H / l) + 5, int(W / l) + 5
        g = rng.normal(size=(h, w)).astype(np.float32)
        z = zoom(g, (min((H + 2 * l) / (h - 1), 1e9), (W + 2 * l) / (w - 1)), order=3, mode='nearest', prefilter=False) if l > 1.5 else rng.normal(size=(H + 4, W + 4)).astype(np.float32)
        s += amp * z[:H, :W]; tot += amp ** 2; amp *= chute
    s -= s.mean(); return s / s.std()

def pierres(H, W, pas, taille, rng):
    """Granulats : distance entre les deux plus proches pierres (joints) et une valeur au hasard par pierre."""
    ny, nx = int(H * pas / taille) + 4, int(W * pas / taille) + 4
    gy, gx = np.mgrid[0:ny, 0:nx]
    py = (gy - 1.5 + rng.uniform(0, .98, gy.shape)) * taille; px = (gx - 1.5 + rng.uniform(0, .98, gx.shape)) * taille
    P = np.stack([py.ravel(), px.ravel()], 1); A = cKDTree(P); val = rng.random(len(P)).astype(np.float32); val2 = rng.random(len(P)).astype(np.float32)
    F, V, V2 = np.empty((H, W), np.float32), np.empty((H, W), np.float32), np.empty((H, W), np.float32)
    x = np.arange(W) * pas
    for i in range(0, H, 256):
        y = np.arange(i, min(H, i + 256)) * pas
        q = np.stack(np.meshgrid(y, x, indexing='ij'), -1).reshape(-1, 2)
        d, k = A.query(q, k=2, workers=-1)
        F[i:i + 256] = ((d[:, 1] - d[:, 0]) / taille).reshape(len(y), W); V[i:i + 256] = val[k[:, 0]].reshape(len(y), W); V2[i:i + 256] = val2[k[:, 0]].reshape(len(y), W)
    return F, V, V2

def chiffres(H, W, pas, poses, police):
    """Masque des chiffres. poses = [(texte, x centre m, y centre m, hauteur m, allongement)] ; y vers le haut."""
    im = Image.new('L', (W, H), 0)
    for t, cx, cy, ht, larg in poses:
        f = ImageFont.truetype(police, 1000); b = f.getbbox(t); g = Image.new('L', (b[2] - b[0], b[3] - b[1]), 0)
        ImageDraw.Draw(g).text((-b[0], -b[1]), t, font=f, fill=255)
        h = int(ht / pas); w = int(larg / pas); g = g.resize((w, h), Image.LANCZOS)
        im.paste(255, (int((cx + W * pas / 2) / pas - w / 2), int((H * pas / 2 - cy) / pas - h / 2)), g)
    return np.asarray(im) > 127

def sol(larg, long, pas, poses, police, graine=5, flaque=.0, usure=.0, sombre=.4, rides=1., film=.13):
    t = lambda i: np.random.default_rng([graine, i]); H, W = int(long / pas), int(larg / pas)
    F, V, V2 = pierres(H, W, pas, .0085, t(1)); f, v, _ = pierres(H, W, pas, max(.0036, pas * 1.3), t(2))
    # granulats usés par les roues : dessus plats, joints creux
    dessus = lisse(0, .42, F) ** .6
    h = dessus * (.55 + .45 * V) * .0021 + lisse(0, .5, f) * .0004 + gaussian_filter(t(3).normal(size=(H, W)).astype(np.float32), .8) * .00012
    onde = bruit(H, W, pas, 1.5, t(4), 6, .52); h2 = bruit(H, W, pas, .22, t(5), 4, .6)
    # peinture : épaisse, bords irréguliers, manque par endroits sur le dessus des pierres
    c = sombre * np.array([.030, .031, .036], np.float32) * (.45 + 1.5 * V2[..., None] ** 2.2) * (.55 + .45 * dessus[..., None])
    c += sombre * (V2 > .965)[..., None] * np.array([.09, .085, .075], np.float32) * dessus[..., None]
    r = .30 + .22 * V2
    nu = None
    if poses:
        nu = (h.copy(), c.copy(), r.copy()); rp = t(8)
        M = chiffres(H, W, pas, poses, police)
        d = (distance_transform_edt(M) - distance_transform_edt(~M)).astype(np.float32) * pas          # >0 dans le chiffre
        bord = d + .0032 * bruit(H, W, pas, .03, rp, 3, .6) + .0022 * (dessus - .6)
        P = lisse(-.0012, .0012, bord)
        g1 = bruit(H, W, pas, .32, rp, 6, .62); g2 = bruit(H, W, pas, .06, rp, 5, .7)
        us = g1 * .62 + g2 * .5 + (V - .5) * 1.5 + (dessus - .7) * .9
        trou = lisse(1.62 - usure, 1.86 - usure, us)
        # les creux entre les pierres ne sont jamais bien remplis, et quelques fissures traversent le trait
        creux = lisse(.20, .03, F) * lisse(-.9, .7, g2 + .5 * g1) * .85
        cr = np.abs(bruit(H, W, pas, .42, rp, 5, .58)); fis = lisse(.030, .008, cr) * 0
        P = P * (1 - trou) * (1 - np.maximum(creux, fis))
        sale = np.clip(.5 + .22 * bruit(H, W, pas, .5, rp, 5, .6), 0, 1)
        blanc = np.array([.80, .79, .755], np.float32) * (1 - .34 * sale[..., None]) * (.62 + .38 * dessus[..., None]) * (.80 + .20 * V2[..., None])
        c = c * (1 - P[..., None]) + blanc * P[..., None]
        r = r * (1 - P) + (.34 + .10 * V2) * P
        h = h * (1 - .34 * P) + .0014 * P
    niveau = .0009 + flaque + onde * .00105 + h2 * .00018
    # l'eau frissonne : petites rides qui etirent les reflets
    rd = bruit(H, W, pas, .11, t(6), 3, .45) * .00011 + bruit(H, W, pas, .45, t(7), 2, .5) * .00030
    lar = film * (.35 + .65 * lisse(.9, -.6, onde))
    def noyer(h, c, r):
        # l'eau remplit les creux : sa surface est plate
        eau = lisse(-.00012, .00022, niveau - h)
        return np.maximum(h, niveau + rides * rd).astype(np.float32), (c * (1 - .28 * eau[..., None])).astype(np.float32), np.clip(r * (1 - eau) + lar * eau, .03, .6).astype(np.float32)
    return noyer(h, c, r), (noyer(*nu) if nu else None)
