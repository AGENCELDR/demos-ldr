"""Prépare les matières des 3 chartes (photos Adobe Stock gratuites, licences prises le 22/12).
Entrée : dossier des JPEG d'origine (AS_<id>.jpg). Sortie : img/*.webp à côté de ce script."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/ldr/acc22/stock/full'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'img')
os.makedirs(OUT, exist_ok=True)


def ouvre(i):
    return Image.open(os.path.join(SRC, 'AS_%s.jpg' % i)).convert('RGB')


def sauve(im, nom, q=80):
    p = os.path.join(OUT, nom)
    im.save(p, 'WEBP', quality=q, method=6)
    print('%-26s %4dx%-4d %6.0f Ko' % (nom, im.width, im.height, os.path.getsize(p) / 1024))


def largeur(im, w):
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


def coupe(im, cx, cy, w, h):
    """Coupe w x h centrée sur (cx, cy) en fractions, sans sortir de l'image."""
    x = min(max(0, round(cx * im.width - w / 2)), im.width - w)
    y = min(max(0, round(cy * im.height - h / 2)), im.height - h)
    return im.crop((x, y, x + w, y + h))


# ---------- A · La Galerie ----------
salle = ouvre('452474171')                       # mur gris-bleu, 4 spots, sol béton
s = salle.crop((0, 0, salle.width, round(salle.height * 0.90)))
sauve(largeur(s, 2000), 'ga-salle.webp', 78)
# la lumière d'un spot, seule (pour poser un spot sur chaque cadre au téléphone)
a = np.asarray(salle).astype(np.float32)
x0, x1, y1 = 850 - 300, 850 + 300, round(salle.height * 0.80)
c = a[0:y1, x0:x1]
bord = np.concatenate([c[:, :40], c[:, -40:]], axis=1).mean(axis=1, keepdims=True)
lum = np.clip(c - bord, 0, 255)
lum = np.asarray(Image.fromarray(lum.astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)
# fondu doux sur les côtés et en bas, pour qu'aucun bord ne se voie
h, w = lum.shape[:2]
fx = np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / 90.0, 0, 1)
fy = np.clip((h - 1 - np.arange(h)) / 160.0, 0, 1)
lum *= (fy[:, None] * fx[None, :])[..., None]
spot = Image.fromarray(np.clip(lum * 1.25, 0, 255).astype(np.uint8))
sauve(spot.resize((450, round(450 * h / w)), Image.LANCZOS), 'ga-spot.webp', 82)

mur = ouvre('242934953')                         # mur de plâtre bleu nuit, sol
sauve(largeur(mur, 1920), 'ga-mur.webp', 76)
m2 = largeur(mur, 1500)
sauve(coupe(m2, 0.5, 0.42, 820, 820), 'ga-mur-tel.webp', 76)

mur_seul = mur.crop((850, 0, 1510, 1160))           # le plâtre seul, sans le sol, en hauteur
sauve(mur_seul, 'ga-mur-haut.webp', 78)

# ---------- B · Plein jour ----------
f1 = ouvre('604565098')                          # ombre de fenêtre à petits carreaux
sauve(largeur(f1, 1920), 'jo-fenetre.webp', 80)
sauve(coupe(largeur(f1, 1700), 0.66, 0.5, 900, 1130), 'jo-fenetre-tel.webp', 80)
f2 = ouvre('412957229')                          # grande ombre de fenêtre en biais
sauve(largeur(f2, 1920), 'jo-fenetre2.webp', 80)
sauve(coupe(largeur(f2, 1600), 0.30, 0.5, 900, 1000), 'jo-fenetre2-tel.webp', 80)
chene = ouvre('1211786691')                      # placage de chêne clair
sauve(largeur(chene, 1800), 'jo-chene.webp', 80)
acier = ouvre('430405843')                       # acier noir brossé
sauve(coupe(largeur(acier, 1400), 0.5, 0.5, 900, 520), 'jo-acier.webp', 80)

# ---------- C · L'Enseigne ----------
r1 = ouvre('331494531')                          # ruelle de Lyon la nuit, pavés mouillés
sauve(largeur(r1, 1920), 'en-rue.webp', 78)
sauve(coupe(largeur(r1, 1500), 0.62, 0.5, 820, 1000), 'en-rue-tel.webp', 78)
r2 = ouvre('264598152')                          # façade et lanternes, pavés
sauve(largeur(r2, 1500), 'en-facade.webp', 78)
sauve(coupe(largeur(r2, 1400), 0.40, 0.5, 820, 1060), 'en-facade-tel.webp', 78)

# ajoutés pour L'Enseigne (22/12, 2e passe) : les sections 2 et 4 n'avaient pas de matière
bois = ouvre('125816909')                        # planches peintes verticales (devanture)
g = np.asarray(bois.convert('L')).astype(np.float32) / 255.0
g = np.clip((g - g.mean()) / (g.std() * 3.2) + 0.5, 0, 1)      # garde le grain et les rainures
fonce, clair = np.array([7, 12, 27], np.float32), np.array([38, 62, 112], np.float32)
peint = (fonce + (clair - fonce) * g[..., None]).astype(np.uint8)
bois_bleu = Image.fromarray(peint, 'RGB')
sauve(largeur(bois_bleu, 1600), 'en-bois.webp', 70)
sauve(largeur(coupe(bois_bleu, 0.5, 0.5, 1580, 2692), 820), 'en-bois-tel.webp', 70)
brique = ouvre('356676864')                      # mur de briques noires, la lumière d'une lampe à gauche
sauve(largeur(brique.crop((2000, 520, 6000, 2860)), 1920), 'en-brique.webp', 78)
sauve(largeur(brique.crop((2000, 760, 4400, 4000)), 820), 'en-brique-tel.webp', 78)

# ---------- A · La Galerie, 2e passe (22/12 après le regard neuf) ----------
# 1) la salle : les 4 spots remis à égale distance et centrés (déformation douce du mur
#    entre les faisceaux, chaque faisceau garde sa forme), sol retiré, bords fondus (alpha)
def salle_egale():
    im = ouvre('452474171')
    W, H = im.size
    src = np.asarray(im).astype(np.float32)
    s_pts, G, d = [14.8, 35.7, 59.2, 83.7], 23.4, 4.0
    t_pts = [50 - 1.5 * G + i * G for i in range(4)]
    kt, ks = [0.0], [0.0]
    for s, t in zip(s_pts, t_pts):
        kt += [t - d, t, t + d]
        ks += [s - d, s, s + d]
    kt.append(100.0); ks.append(100.0)
    xt = np.arange(W) / (W - 1) * 100
    m = np.interp(xt, kt, ks)
    # lissage de la correspondance (pas de cassure visible), pente conservée aux bords
    sig = W * 0.025
    k = np.exp(-0.5 * (np.arange(-3 * int(sig), 3 * int(sig) + 1) / sig) ** 2); k /= k.sum()
    pad = len(k) // 2
    mp = np.concatenate([m[0] - (m[1] - m[0]) * np.arange(pad, 0, -1), m, m[-1] + (m[-1] - m[-2]) * np.arange(1, pad + 1)])
    m = np.convolve(mp, k, mode='valid')
    xs = np.clip(m / 100 * (W - 1), 0, W - 1.001)
    x0 = np.floor(xs).astype(int); f = (xs - x0)[None, :, None]
    out = src[:, x0] * (1 - f) + src[:, x0 + 1] * f
    out = out[: round(H * 0.72)]
    h = out.shape[0]
    # la lumière ambiante de la photo (plus claire en bas à gauche) est ramenée à la couleur
    # du mur de la page : surface douce ajustée hors faisceaux, puis division
    yy, xx = np.mgrid[0:h:8, 0:W:8]
    sub = out[::8, ::8]
    hors = np.ones(yy.shape, bool)
    for t in t_pts:
        cx = t / 100 * W
        hors &= ((xx - cx) / (0.10 * W)) ** 2 + ((yy - 0.12 * H) / (0.36 * H)) ** 2 > 1
    hors &= yy > 0.03 * H
    u, v = xx / W, yy / h
    def base_poly(u, v):
        return np.stack([np.ones_like(u), u, v, u * u, u * v, v * v, u ** 3, u * u * v, u * v * v, v ** 3], -1)
    A = base_poly(u[hors], v[hors])
    U, V = np.meshgrid(np.arange(W) / W, np.arange(h) / h)
    Bfull = base_poly(U, V)
    cible = np.array([58, 63, 75], np.float32)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(A, sub[..., c][hors], rcond=None)
        champ = np.clip(Bfull @ coef, 20, 255)
        out[..., c] = out[..., c] * (cible[c] / champ)
    # haut de la photo (bande plus sombre entre les spots) : ramené à la couleur du mur
    lampe = np.zeros(W, bool)
    for t in t_pts:
        cx = round(t / 100 * W); lampe[max(0, cx - round(0.06 * W)): cx + round(0.06 * W)] = True
    for y in range(round(0.12 * H)):
        med = np.median(out[y][~lampe], axis=0)
        w = 1 - y / (0.12 * H)
        out[y] *= (1 - w) + w * (cible / np.maximum(med, 1))
    # chaque spot devient une tête de lampe entière : le haut de la lentille est complété
    # en miroir au-dessus de la photo, avec un halo qui se fond dans le mur
    ext = 44
    haut = np.zeros((ext, W, 3), np.float32); ah = np.zeros((ext, W), np.float32)
    for t in t_pts:
        cx = round(t / 100 * W); r = 120
        haut[:, cx - r: cx + r] = out[1: ext + 1, cx - r: cx + r][::-1]
        yy2, xx2 = np.mgrid[0:ext, -r:r]
        dist = np.sqrt((xx2 / 70.0) ** 2 + ((ext - yy2) / 30.0) ** 2)
        ah[:, cx - r: cx + r] = np.maximum(ah[:, cx - r: cx + r], np.clip(1.25 - dist, 0, 1))
    out = np.concatenate([haut, out], axis=0)
    h = out.shape[0]
    # alpha : bas fondu sur 22 %, côtés sur 6 %, haut fondu sur 34 px entre les lampes
    ay = np.clip((h - 1 - np.arange(h)) / (0.22 * h), 0, 1) ** 1.3
    al = np.ones((h, W), np.float32) * ay[:, None]
    al[:ext] = ah
    rampe = np.clip((np.arange(h - ext)[:34]) / 34.0, 0, 1)
    coeur = np.zeros(W, np.float32)
    for t in t_pts:
        cx = t / 100 * W
        coeur = np.maximum(coeur, np.clip(1 - (np.abs(np.arange(W) - cx) - 0.02 * W) / (0.025 * W), 0, 1))
    al[ext: ext + 34] *= np.maximum(rampe[:, None], coeur[None, :])
    ax = np.clip(np.minimum(np.arange(W), W - 1 - np.arange(W)) / (0.06 * W), 0, 1)
    al *= ax[None, :]
    # la photo ne donne plus que la LUMIÈRE : le mur, c'est l'enduit de la page (même grain
    # partout), éclairé par les 4 spots. Échelle : la salle s'affiche sur min(100 %, 1440 px)
    # et l'enduit sur min(111 %, 1600 px), donc l'enduit est agrandi de 2392/1440 ici.
    lum = np.asarray(Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(np.float32)
    eclair = lum / cible[None, None, :]
    # la lumière revient à 1 (mur nu) sur tous les bords : aucun bord ne peut se voir
    def lisse(t):
        t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
    yv = np.arange(h) - ext
    m_bas = 1 - lisse((yv - 0.36 * (h - ext)) / (0.40 * (h - ext)))
    m_haut = np.maximum(lisse(yv / 70.0)[:, None], coeur[None, :])
    m_cote = lisse(np.minimum(np.arange(W), W - 1 - np.arange(W)) / (0.07 * W))
    M = m_bas[:, None] * m_haut * m_cote[None, :]
    M[:ext] = 1
    eclair = 1 + (eclair - 1) * M[..., None]
    e = mur2.resize((round(mur2.width * 2392 / 1440), round(mur2.height * 2392 / 1440)), Image.LANCZOS)
    e = np.asarray(e).astype(np.float32)
    reps = int(np.ceil(h / e.shape[0])) + 1
    e = np.concatenate([e] * reps, axis=0)[:h, (e.shape[1] - W) // 2:(e.shape[1] - W) // 2 + W]
    final = e * eclair
    rgba = np.dstack([np.clip(final, 0, 255).astype(np.uint8), (al * 255).astype(np.uint8)])
    return Image.fromarray(rgba, 'RGBA'), t_pts

# 2) le mur de toute la page : enduit bleu lisse (446417133) ramené à la couleur et au grain
#    du mur de la salle (zones sombres : moyenne 61/67/79, grain très fin), en miroir pour
#    se répéter en hauteur sans raccord
def enduit():
    t = ouvre('446417133')
    t = t.crop((2600, 0, 9600, 4000))                      # sans les coins assombris
    t = t.resize((1600, round(1600 * 4000 / 7000)), Image.LANCZOS)
    g = np.asarray(t.convert('L')).astype(np.float32)
    lo = np.asarray(Image.fromarray(g.astype(np.uint8)).filter(ImageFilter.GaussianBlur(60))).astype(np.float32)
    detail = g - lo                                        # le grain et les nuages de l'enduit
    nuage = lo - lo.mean()
    z = detail / (detail.std() + 1e-6) * 2.6 + nuage / (nuage.std() + 1e-6) * 2.2
    base = np.array([50, 55, 66], np.float32)
    rgb = base[None, None, :] + z[..., None] * (base / base.mean())[None, None, :]
    tuile = np.clip(rgb, 0, 255).astype(np.uint8)
    tuile = np.concatenate([tuile, tuile[::-1]], axis=0)   # miroir vertical : se répète sans raccord
    return Image.fromarray(tuile, 'RGB')

mur2 = enduit()
sauve(mur2, 'ga-enduit.webp', 74)

salle2, t_pts = salle_egale()
sauve(salle2, 'ga-salle2.webp', 80)
print('spots placés à', [round(t, 1) for t in t_pts], '% de la largeur')



# ---------- B · Plein jour, 2e passe (22/12 après le regard neuf) ----------
# Un seul mur d'enduit blanc du haut au bas ; la lumière du jour est posée
# en « écran » (elle ne fait qu'ajouter de la lumière : ses bords sont noirs,
# donc invisibles) ; les prix sur de l'inox brossé.
def sans_raccord(a, axes=(0, 1)):
    """Rend une matière raccordable bord à bord (sans miroir) :
    on la mêle à elle-même décalée d'une demi-largeur, la couture tombe au milieu
    du fondu, et on rend au détail le contraste perdu dans le mélange."""
    h, w = a.shape[:2]
    b = a.copy()
    if 0 in axes:
        b = np.roll(b, h // 2, axis=0)
    if 1 in axes:
        b = np.roll(b, w // 2, axis=1)
    def fen(n):
        t = np.minimum(np.arange(n), n - 1 - np.arange(n)) / (n / 2)
        return np.clip(t / 0.5, 0, 1) ** 1.5  # 0 au bord, 1 au milieu
    my = fen(h) if 0 in axes else np.ones(h)
    mx = fen(w) if 1 in axes else np.ones(w)
    m = (my[:, None] * mx[None, :])
    if a.ndim == 3:
        m = m[..., None]
    out = a * m + b * (1 - m)
    return out / np.sqrt(m ** 2 + (1 - m) ** 2)


def stuc():
    im = ouvre('357812378').convert('L')            # enduit blanc à grain fin
    c = im.crop((300, 700, 2700, 3100)).resize((1000, 1000), Image.LANCZOS)
    a = np.asarray(c).astype(np.float32)
    def flou(x, r):
        return np.asarray(Image.fromarray(np.clip(x, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
    f10, f40 = flou(a, 10), flou(a, 40)
    fin = sans_raccord(a - f10)                      # le grain de l'enduit
    moyen = sans_raccord(f10 - f40)                  # les ondulations, très atténuées (sinon on croit du papier froissé)
    det = fin / fin.std() * 2.5 + moyen / moyen.std() * 0.6
    base = np.array([231, 229, 224], np.float32)     # mur blanc à l'ombre : la tache de soleil, elle, monte au blanc
    out = np.clip(base[None, None, :] + det[..., None] * np.array([1, 1, .97]), 0, 255)
    return Image.fromarray(out.astype(np.uint8))


def inox():
    im = ouvre('471749825').convert('L')            # inox brossé horizontal
    c = im.crop((800, 600, 4000, 1600)).resize((800, 250), Image.LANCZOS)
    a = np.asarray(c).astype(np.float32)
    flou = np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(18))).astype(np.float32)
    det = sans_raccord(a - flou)
    det = det / det.std() * 9.0
    base = np.array([207, 210, 214], np.float32)
    out = np.clip(base[None, None, :] + det[..., None], 0, 255)
    return Image.fromarray(out.astype(np.uint8))


def lumiere(id_, bas, haut, k=7.0, w=1600, teinte=(255, 241, 216), bord=0.12):
    """Carte de lumière du jour : 0 hors de la tache de soleil, 1 dedans.
    La courbe en S resserre les bords (des ombres de fenêtre nettes, pas floues)."""
    a = np.asarray(ouvre(id_).convert('L')).astype(np.float32)
    L = np.clip((a - bas) / (haut - bas), 0, 1)
    s = 1 / (1 + np.exp(-k * (L - 0.5)))
    s0, s1 = 1 / (1 + np.exp(k * 0.5)), 1 / (1 + np.exp(-k * 0.5))
    L = (s - s0) / (s1 - s0)
    im = Image.fromarray((L * 255).astype(np.uint8)).resize((w, round(w * a.shape[0] / a.shape[1])), Image.LANCZOS)
    L = np.asarray(im).astype(np.float32) / 255
    h, ww = L.shape
    def rampe(n, f):
        t = np.clip(np.minimum(np.arange(n), n - 1 - np.arange(n)) / (f * n), 0, 1)
        return t * t * (3 - 2 * t)
    L *= rampe(h, bord)[:, None] * rampe(ww, bord)[None, :]
    out = L[..., None] * np.array(teinte, np.float32)[None, None, :]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


sauve(stuc(), 'jo-stuc.webp', 72)
sauve(inox(), 'jo-inox.webp', 80)
sauve(lumiere('412957229', 204, 250), 'jo-soleil.webp', 82)
sauve(lumiere('604565098', 205, 250, k=6.0), 'jo-soleil2.webp', 82)


# ---------- 3e passe (22/12, correction après le regard neuf) ----------
# Plein jour : lumière de fenêtre plus nette (bords francs, pas de « taches grises »),
# vraie rue de petite ville en plein jour (Adobe Stock 602184322, Moret-sur-Loing) à la place de
# l'image du site qui faisait « IA ». La Galerie : la ruelle au crépuscule (331494531, vraie photo)
# et un laiton brossé pour les plaques de prix (tiré de l'inox 471749825).
def rue_jour():
    im = ouvre('602184322')                          # 2356 x 1571
    sauve(largeur(im, 1100), 'jo-rue-tel.webp', 80)  # téléphone : 3/2, toute la rue
    pc = coupe(im, 0.60, 0.5, round(im.height * 4 / 5), im.height)  # ordinateur : 4/5, la maison à colombages et la rue qui tourne
    sauve(largeur(pc, 1000), 'jo-rue.webp', 80)


def laiton():
    im = ouvre('471749825').convert('L')
    c = im.crop((800, 1700, 4000, 2700)).resize((800, 250), Image.LANCZOS)
    a = np.asarray(c).astype(np.float32)
    flou = np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(18))).astype(np.float32)
    det = sans_raccord(a - flou)
    det = det / det.std() * 8.0
    base = np.array([186, 152, 92], np.float32)      # laiton satiné, ni or vif ni bronze
    out = np.clip(base[None, None, :] + det[..., None] * np.array([1.0, .9, .7]), 0, 255)
    return Image.fromarray(out.astype(np.uint8))


sauve(lumiere('412957229', 204, 250, k=12.0), 'jo-soleil.webp', 82)
sauve(lumiere('604565098', 205, 250, k=11.0), 'jo-soleil2.webp', 82)
rue_jour()
sauve(largeur(ouvre('331494531'), 1200), 'ga-rue.webp', 80)
sauve(laiton(), 'ga-laiton.webp', 80)
