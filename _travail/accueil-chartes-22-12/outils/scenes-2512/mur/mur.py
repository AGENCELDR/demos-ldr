"""Un vieux mur de briques la nuit, des chiffres en métal éclairés par derrière (ou l'aigle). Appareil en face, x à droite, y en haut, z vers nous."""
import sys, json, time, math
import numpy as np, bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
cfg = json.load(open(sys.argv[-2])); cfg.update(json.loads(sys.argv[-1])); t0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
X, Y = cfg['taille']; LW = cfg['largeur']; LH = LW * Y / X; D = cfg.get('recul', 3.4); marge = 1.12
z = np.load('/tmp/ldr/blocs2512/brique/mur.npz'); C = z['c'].astype(np.float32)[114:1554]; Hh = z['h'][114:1554]; ech = .22 / 380          # m par pixel de la photo
joint = None
def cale(gauche, droite):
    """De combien de lignes descendre la photo voisine pour que les rangs de briques tombent en face, sans se répéter."""
    g, d = gauche - gauche.mean(), droite - droite.mean(); s = np.arange(330, len(g) - 330)
    return int(s[np.argmax([(g * np.roll(d, k)).sum() for k in s])])
prof = lambda x: np.convolve(np.pad(x.mean(1), 6, 'edge'), np.ones(13) / 13, 'valid')
_d = Hh[:, -60:]; k1 = cale(prof(Hh[:, -60:]), prof(Hh[:, ::-1][:, :60])); k2 = cale(prof(np.roll(Hh[:, ::-1], k1, 0)[:, -60:]), prof(Hh[:, :60]))
def ecarte(gauche, droite, evite):
    g, d = gauche - gauche.mean(), droite - droite.mean(); L = len(g); s = np.array([q for q in range(L) if min(abs((q - e + L // 2) % L - L // 2) for e in evite) > 300])
    return int(s[np.argmax([(g * np.roll(d, q)).sum() for q in s])])
m2 = ecarte(prof(Hh[:, ::-1][:, -200:]), prof(Hh[:, :200]), [0]); print('décalages', k1, m2)
def chemin(e):
    """Coupe la moins visible de haut en bas (elle suit les joints) : programmation dynamique."""
    c = e.copy()
    for y in range(1, len(c)):
        p = c[y - 1]; m = np.minimum(np.minimum(np.r_[p[1:], 1e9], np.r_[1e9, p[:-1]]), p); c[y] += m
    x = [int(np.argmin(c[-1]))]
    for y in range(len(c) - 2, -1, -1):
        a, b = max(0, x[-1] - 1), min(c.shape[1], x[-1] + 2); x.append(a + int(np.argmin(c[y, a:b])))
    return np.array(x[::-1])
def bande(nb, rec=760, q=4):
    """Une longue bande de mur : la photo, son miroir décalé, et ainsi de suite, cousus le long des joints."""
    from PIL import Image
    ks = [(k1 * ((i + 1) // 2) + m2 * (i // 2)) % len(C) for i in range(nb)]
    mc = lambda i: (np.roll(C[:, ::-1] if i % 2 else C, ks[i], 0), np.roll(Hh[:, ::-1] if i % 2 else Hh, ks[i], 0))
    rc, rh = mc(0)
    for i in range(1, nb):
        c2, h2 = mc(i); L = len(rc); A, B = rc[:, -rec:], c2[:, :rec]
        e = ((A - B) ** 2).sum(-1) * 1.0 + ((rh[:, -rec:] - h2[:, :rec]) * 90) ** 2; e = e[:L // q * q].reshape(L // q, q, rec // q, q).mean((1, 3)); e[:, :12] += 9; e[:, -12:] += 9
        x = np.interp(np.arange(L), np.arange(L // q) * q + q / 2, chemin(e.astype(np.float64)) * q + q / 2)
        g = np.clip((np.arange(rec)[None] - x[:, None]) / 9 + .5, 0, 1).astype(np.float32)
        rh = np.concatenate([rh[:, :-rec], rh[:, -rec:] * (1 - g) + h2[:, :rec] * g, h2[:, rec:]], 1); g = g[..., None]
        rc = np.concatenate([rc[:, :-rec], A * (1 - g) + B * g, c2[:, rec:]], 1)
    return rc, rh
nl = math.ceil(LH * marge / (C.shape[0] * ech)) + 0; nc = math.ceil(LW * marge / (C.shape[1] * ech)); w = int(LW * marge / ech); hh = int(LH * marge / ech)
# un seul mur continu d'une image à l'autre : « suite » = [hauteur de l'image d'avant (px, même échelle), décalage de celle-ci sous le haut de l'autre (en % de la largeur)]
y0 = 0
if cfg.get('suite'):
    av, dec = cfg['suite']; LH1 = LW * av / X; y0 = int(round(((marge - 1) / 2 * LH1 + dec / 100 * LW - (marge - 1) / 2 * LH) / ech))
i0, i1 = y0 // len(C), math.ceil((y0 + hh) / len(C))
if nc > 1:
    dep = cfg.get('departs', [300, 2050, 900]); bc, bh = bande(math.ceil((w + max(dep) + 760) / (C.shape[1] - 760)) + 0); print('bande', bc.shape, 'besoin', w + max(dep))
    rang = lambda b, i: b[:, dep[i % 3]:dep[i % 3] + w]
else:
    bc, bh = C, Hh; rang = lambda b, i: [b, b[:, ::-1], np.roll(b, 700, 0)][i % 3][:, :w]
c = np.concatenate([rang(bc, i) for i in range(i0, i1)], 0)[y0 - i0 * len(C):][:hh]; h = np.concatenate([rang(bh, i) for i in range(i0, i1)], 0)[y0 - i0 * len(C):][:hh]; print('rangs', i0, i1, 'départ', y0)
H, W = h.shape; print('mur', H, W, nl, nc)
if cfg.get('voir'):
    from PIL import Image
    Image.fromarray((np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).resize((W // 2, H // 2)).save(cfg['voir']); sys.exit()
def image(nom, t):
    hi, wi = t.shape[:2]; p = np.ones((hi, wi, 4), np.float32); p[..., :3] = t if t.ndim == 3 else t[..., None]
    im = bpy.data.images.new(nom, wi, hi, alpha=False, float_buffer=True, is_data=True); im.pixels.foreach_set(p[::-1].ravel()); im.update(); return im
def matiere(nom):
    m = bpy.data.materials.new(nom); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); return m, n, m.node_tree.links
# le mur : une grille fine vraiment en relief
q = cfg.get('grille', 3); gh = h[::q, ::q]; ny, nx = gh.shape
xs = (np.arange(nx) * q / W - .5) * W * ech; ys = (.5 - np.arange(ny) * q / H) * H * ech
v = np.empty((ny * nx, 3), np.float32); v[:, 0] = np.tile(xs, ny); v[:, 1] = np.repeat(ys, nx); v[:, 2] = (gh * cfg.get('relief', 1.25)).ravel()
i = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel(); f = np.stack([i, i + nx, i + nx + 1, i + 1], 1).astype(np.int32)
me = bpy.data.meshes.new('mur'); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 4, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(len(f), 4, np.int32)); me.update(calc_edges=True)
u = me.uv_layers.new(name='uv'); uv = np.stack([v[:, 0] / (W * ech) + .5, v[:, 1] / (H * ech) + .5], 1)[f.ravel()]; u.data.foreach_set('uv', uv.astype(np.float32).ravel()); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
m, n, k = matiere('brique'); out = n.new('ShaderNodeOutputMaterial'); b = n.new('ShaderNodeBsdfPrincipled'); k.new(b.outputs[0], out.inputs[0])
tc = n.new('ShaderNodeTexImage'); tc.image = image('c', np.clip(c * cfg.get('clarte', .9), 0, 1)); k.new(tc.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .82; b.inputs['IOR'].default_value = 1.3
th = n.new('ShaderNodeTexImage'); th.image = image('h', h * 40); bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .55; bu.inputs['Distance'].default_value = 1 / 40; k.new(th.outputs[0], bu.inputs['Height']); k.new(bu.outputs[0], b.inputs['Normal'])
o = bpy.data.objects.new('mur', me); me.materials.append(m); sc.collection.objects.link(o)
# appareil photo, en face, un peu au-dessus ou au-dessous selon l'image
cam = bpy.data.cameras.new('cam'); oc = bpy.data.objects.new('cam', cam); sc.collection.objects.link(oc); sc.camera = oc
oc.location = (0, 0, D); cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = 36 * D / LW; cam.shift_y = cfg.get('decale', 0)
sc.render.resolution_x, sc.render.resolution_y = X, Y
px = lambda x: (x / 100 - .5) * LW
py = lambda y: (.5 - y / 100) * LH
police = bpy.data.fonts.load(cfg['police'])
def emission(teinte, force):
    m, n, k = matiere('lum'); out = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*teinte, 1); e.inputs[1].default_value = force; k.new(e.outputs[0], out.inputs[0]); return m
def metal(teinte, rug, met=1.):
    m, n, k = matiere('metal'); out = n.new('ShaderNodeOutputMaterial'); b = n.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (*teinte, 1); b.inputs['Metallic'].default_value = met; b.inputs['Roughness'].default_value = rug; k.new(b.outputs[0], out.inputs[0]); return m
def lettre(t, haut, x, y, zz, ep, biseau, mat, decal=0.):
    cu = bpy.data.curves.new('l', 'FONT'); cu.body = t; cu.font = police; cu.size = 1; cu.align_x = 'LEFT'; o = bpy.data.objects.new('l', cu); sc.collection.objects.link(o); bpy.context.view_layer.update()
    bb = [Vector(b) for b in o.bound_box]; x0, x1 = min(b.x for b in bb), max(b.x for b in bb); y0, y1 = min(b.y for b in bb), max(b.y for b in bb); s = haut / (y1 - y0)
    cu.size = s; cu.extrude = ep / 2; cu.bevel_depth = biseau; cu.bevel_resolution = 3; cu.offset = decal; cu.resolution_u = 24
    o.location = (x - x0 * s, y - y1 * s, zz + ep / 2); cu.materials.append(mat); return o, (x1 - x0) * s
A = cfg['chiffres']; ep, ecart = A['epais'], A['ecart']; corps = metal(A['metal'], A['rugueux'], A.get('metallique', 1)); face = emission(A['teinte_face'], A['face']) if A.get('face') else None
for p in A['poses']:
    haut = p['haut'] * LH / 100; x, y = px(p['x']), py(p['y'])
    o, la = lettre(p['t'], haut, x, y, ecart, ep, .0022, corps); lettre(p['t'], haut, x, y, ecart - .004, .001, 0, emission(p.get('teinte', A['teinte']), p.get('force', A['halo'])), -.012)
    if face: lettre(p['t'], haut, x, y, ecart + ep + .0024, .0006, 0, face, -.0022 - A.get('trim', .004))
    print('chiffre', p['t'], [round(q, 1) for q in (p['x'], p['x'] + la / LW * 100, p['y'], p['y'] + p['haut'])])
if cfg.get('aigle'):
    g = cfg['aigle']; m, n, k = matiere('aigle'); out = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs[1].default_value = g['force']; t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(g['image']); k.new(t.outputs[0], e.inputs[0])
    tr = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader'); k.new(t.outputs[1], mx.inputs[0]); k.new(tr.outputs[0], mx.inputs[1]); k.new(e.outputs[0], mx.inputs[2]); k.new(mx.outputs[0], out.inputs[0])
    la = g['large'] * LW / 100; x, y = px(g['x']), py(g['y']); mm = bpy.data.meshes.new('a'); mm.from_pydata([(x, y - la, g['z']), (x + la, y - la, g['z']), (x + la, y, g['z']), (x, y, g['z'])], [], [(0, 1, 2, 3)]); uu = mm.uv_layers.new(name='uv')
    for i, cc in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uu.data[i].uv = cc
    mm.materials.append(m); oa = bpy.data.objects.new('a', mm); sc.collection.objects.link(oa); oa.visible_camera = bool(g.get('visible'))
for q in cfg['lampes']:
    d = bpy.data.lights.new('lampe', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = q['taille']; d.energy = q['force']; d.color = q['teinte']
    o = bpy.data.objects.new('lampe', d); o.location = (px(q['x']), py(q['y']), q['z']); o.rotation_euler = (Vector((px(q['vx']), py(q['vy']), 0)) - o.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); o.visible_camera = False
wd = bpy.data.worlds.new('nuit'); sc.world = wd; wd.use_nodes = True; [x for x in wd.node_tree.nodes if x.type == 'BACKGROUND'][0].inputs[0].default_value = (*cfg['ciel'], 1)
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = cfg['passes']; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 4; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.sample_clamp_indirect = 3
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = cfg.get('look', 'AgX - Medium High Contrast'); sc.view_settings.exposure = cfg.get('pose', 0)
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'; sc.render.image_settings.color_depth = '8'; sc.render.resolution_percentage = int(100 * cfg.get('echelle', 1)); sc.render.filepath = cfg['sortie']
print('scène', round(time.time() - t0), 's', flush=True); bpy.ops.render.render(write_still=True); print('rendu', cfg['sortie'], round(time.time() - t0), 's', flush=True)
