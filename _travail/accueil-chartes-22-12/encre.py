"""Les traits de plume (chiffres 1, 2, 3 et soulignés) de l'idée « sur la feuille ».
Chaque trait part d'une ligne médiane ; la largeur suit l'angle d'une plume large et la pression de la main
(attaque, plein, délié, sortie). Rend des tracés SVG : le contour à remplir, et la ligne médiane pour l'animer.

    from encre import chiffre, souligne
"""
import math

ANGLE = math.radians(-38)        # la plume est tenue à 38 degrés


def spline(pts, n=26):
    """Catmull-Rom centripète : passe par tous les points, sans boucle parasite."""
    p = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for k in range(n):
            t = k / n
            f = lambda a, b, c, d: .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
            out.append((f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])))
    out.append(p[-2])
    return out


def contour(ligne, fin, plein, attaque=.10, sortie=.16, bas=.45):
    n = len(ligne)
    larg = []
    for i in range(n):
        a, b = ligne[max(0, i - 2)], ligne[min(n - 1, i + 2)]
        th = math.atan2(b[1] - a[1], b[0] - a[0])
        l = fin + (plein - fin) * abs(math.sin(th - ANGLE)) ** 1.15
        t = i / (n - 1)
        if t < attaque:
            l *= bas + (1 - bas) * math.sin(t / attaque * math.pi / 2)
        if t > 1 - sortie:
            l *= .16 + .84 * math.sin((1 - t) / sortie * math.pi / 2)
        larg.append(l)
    # la main lisse : moyenne glissante de la largeur
    lis = [sum(larg[max(0, i - 4):i + 5]) / len(larg[max(0, i - 4):i + 5]) for i in range(n)]
    g, d = [], []
    for i in range(n):
        a, b = ligne[max(0, i - 1)], ligne[min(n - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        q = math.hypot(dx, dy) or 1
        nx, ny = -dy / q, dx / q
        x, y = ligne[i]
        g.append((x + nx * lis[i] / 2, y + ny * lis[i] / 2))
        d.append((x - nx * lis[i] / 2, y - ny * lis[i] / 2))
    return g + d[::-1]


def chemin(pts, ferme=True, pas=2):
    """Contour adouci : une courbe quadratique par point milieu."""
    p = pts[::pas] if len(pts) > 12 else pts
    f = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')
    m = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    if not ferme:
        return 'M' + ' '.join('%s,%s' % (f(x), f(y)) for x, y in p)
    k = m(p[-1], p[0])
    s = 'M%s,%s' % (f(k[0]), f(k[1]))
    for i in range(len(p)):
        a, b = p[i], p[(i + 1) % len(p)]
        k = m(a, b)
        s += 'Q%s,%s %s,%s' % (f(a[0]), f(a[1]), f(k[0]), f(k[1]))
    return s + 'Z'


# lignes médianes, dans une boîte de 100 x 140
TRAITS = {
    '1': [[(20, 56), (34, 44), (49, 28), (60, 11)], [(60, 11), (58, 34), (54, 66), (50, 98), (47, 129)]],
    '2': [[(20, 45), (24, 26), (42, 12), (62, 14), (72, 32), (65, 57), (48, 83), (30, 107), (17, 124)],
          [(17, 124), (30, 117), (44, 119), (60, 124), (75, 124), (88, 114)]],
    '3': [[(23, 27), (36, 13), (55, 10), (68, 22), (64, 42), (49, 57), (38, 61)],
          [(38, 61), (57, 61), (73, 74), (75, 97), (62, 118), (41, 128), (22, 122), (14, 109)]],
}


def chiffre(c, fin=3.2, plein=11.5):
    """(tracés remplis, tracés médians) d'un chiffre écrit à la plume."""
    pleins, medians = [], []
    n = len(TRAITS[c])
    for k, t in enumerate(TRAITS[c]):
        l = spline(t)
        # la plume ne quitte pas le papier entre les deux traits : l'attaque du second reste pleine
        pleins.append(chemin(contour(l, fin, plein, attaque=.12 if k == 0 else .02, sortie=.16 if k == n - 1 else .02, bas=.45 if k == 0 else .9), pas=3))
        medians.append(chemin(l, False, pas=5))
    return pleins, medians


def souligne(graine=0):
    """Un trait de plume sous un mot, dans une boîte de 200 x 16."""
    formes = [[(2, 9), (40, 7.4), (92, 8.6), (140, 6.2), (198, 4.6)],
              [(2, 7), (48, 9), (96, 7), (150, 7.6), (198, 5)],
              [(2, 10), (52, 8), (110, 8.4), (160, 6), (198, 6.6)]]
    l = spline(formes[graine % 3], 30)
    n = len(l)
    larg = [max(.5, 4.4 * math.sin(min(1, i / n * 5) * math.pi / 2) * (1 - .72 * (i / n) ** 1.6)) for i in range(n)]
    g = [(x, y - w / 2) for (x, y), w in zip(l, larg)]
    d = [(x, y + w / 2) for (x, y), w in zip(l, larg)]
    return chemin(g + d[::-1], pas=5)


if __name__ == '__main__':
    x = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 180" width="1260" height="540"><rect width="420" height="180" fill="#e6d3ab"/>'
    for i, c in enumerate('123'):
        p, m = chiffre(c)
        x += '<g transform="translate(%d,14)" fill="#1c2b52">%s</g>' % (20 + i * 120, ''.join('<path d="%s"/>' % d for d in p))
    x += ''.join('<g transform="translate(%d,158)" fill="#1c2b52"><path d="%s" transform="scale(.6)"/></g>' % (20 + i * 130, souligne(i)) for i in range(3))
    open('/tmp/ldr/blocs2512/v/encre.svg', 'w').write(x + '</svg>')
    print(sum(len(d) for c in '123' for d in chiffre(c)[0]))
