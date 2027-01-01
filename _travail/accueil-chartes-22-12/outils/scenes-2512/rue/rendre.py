"""Photographie le sol dans Blender (Cycles) : appareil incliné, vitrines (ou l'aigle) en face, lampe au-dessus.
Deux couches : « sol » (lampe, ciel, chiffres peints) et « reflets » (lumières seules, sans les chiffres)."""
import sys, json, time, math
import numpy as np, bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
sys.path.insert(0, '/tmp/ldr/blocs2512/sol')
from cartes import sol
cfg = json.load(open(sys.argv[-2])); cfg.update(json.loads(sys.argv[-1])); t0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
a = cfg['appareil']; tau = math.radians(a['angle']); R = a['recul']; K = a['champ'] / 2 / R; X, Y = cfg['taille']

def au_sol(u, v):
    sx, sy = (2 * u - 1) * K, (1 - 2 * v) * K * Y / X
    d = (sx, math.sin(tau) + sy * math.cos(tau), -math.cos(tau) + sy * math.sin(tau)); t = R * math.cos(tau) / -d[2]
    return a['x'] + d[0] * t, a['y'] - math.sin(tau) * R + d[1] * t

def image(nom, t):
    H, W = t.shape[:2]; p = np.ones((H, W, 4), np.float32)
    if t.ndim == 2: p[..., 0] = p[..., 1] = p[..., 2] = t
    else: p[..., :3] = t
    im = bpy.data.images.new(nom, W, H, alpha=False, float_buffer=True, is_data=True); im.pixels.foreach_set(p[::-1].ravel()); im.update(); return im

def matiere(nom):
    m = bpy.data.materials.new(nom); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); return m, n, m.node_tree.links

def plan(nom, sommets, mat):
    me = bpy.data.meshes.new(nom); me.from_pydata(sommets, [], [(0, 1, 2, 3)]); u = me.uv_layers.new(name='uv')
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): u.data[i].uv = c
    o = bpy.data.objects.new(nom, me); me.materials.append(mat); sc.collection.objects.link(o); return o

poses = []
for t, x0, y0, x1, y1 in cfg.get('boites', []):
    um, vm = (x0 + x1) / 200, (y0 + y1) / 200; h1, b1 = au_sol(um, y0 / 100)[1], au_sol(um, y1 / 100)[1]; g, dr = au_sol(x0 / 100, vm)[0], au_sol(x1 / 100, vm)[0]
    poses.append((t, (g + dr) / 2, (h1 + b1) / 2, h1 - b1, dr - g))
coins = [au_sol(u, v) for u in (0, 1) for v in (0, 1)]
print('sol vu x %.2f..%.2f y %.2f..%.2f' % (min(c[0] for c in coins), max(c[0] for c in coins), min(c[1] for c in coins), max(c[1] for c in coins)), flush=True)
L, l, pas = cfg['long'], cfg['larg'], cfg['pas']
plein, nu = sol(l, L, pas, poses, cfg['police'], cfg.get('graine', 5), cfg.get('flaque', 0), cfg.get('usure', 0), cfg.get('sombre', .4), cfg.get('rides', 1), cfg.get('film', .13))
print('cartes', plein[0].shape, round(time.time() - t0), 's', flush=True)

m, n, k = matiere('sol'); out = n.new('ShaderNodeOutputMaterial'); b = n.new('ShaderNodeBsdfPrincipled'); k.new(b.outputs[0], out.inputs[0])
tex = {}
for nom in 'hcr':
    tex[nom] = n.new('ShaderNodeTexImage'); tex[nom].interpolation = 'Cubic' if nom == 'h' else 'Linear'; tex[nom].extension = 'EXTEND'
def poser(cartes):
    for nom, t in zip('hcr', cartes):
        vieux = tex[nom].image; tex[nom].image = image(nom, t)
        if vieux: bpy.data.images.remove(vieux)
bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = cfg.get('relief', 1.0); bump.inputs['Distance'].default_value = 1.0
k.new(tex['c'].outputs[0], b.inputs['Base Color']); k.new(tex['r'].outputs[0], b.inputs['Roughness']); k.new(tex['h'].outputs[0], bump.inputs['Height']); k.new(bump.outputs[0], b.inputs['Normal'])
b.inputs['IOR'].default_value = 1.45
plan('sol', [(-l / 2, -L / 2, 0), (l / 2, -L / 2, 0), (l / 2, L / 2, 0), (-l / 2, L / 2, 0)], m)

panneaux = []
for p in cfg['panneaux']:
    m, n, k = matiere('pan'); out = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = p['force']
    x0, x1, z0, z1, y = p['x0'], p['x1'], p['z0'], p['z1'], p['y']
    t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p['image']); t.extension = 'EXTEND'; k.new(t.outputs[0], e.inputs[0])
    if p.get('ajoure'):
        v = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader'); k.new(t.outputs[1], mx.inputs[0]); k.new(v.outputs[0], mx.inputs[1]); k.new(e.outputs[0], mx.inputs[2]); k.new(mx.outputs[0], out.inputs[0])
    else: k.new(e.outputs[0], out.inputs[0])
    o = plan('pan', [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], m); o.visible_camera = False; o['ciel'] = bool(p.get('ciel')); o['diffus'] = bool(p.get('diffus', True)); panneaux.append(o)

lampes = []
for q in cfg['lampes']:
    d = bpy.data.lights.new('lampe', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = q['taille']; d.energy = q['force']; d.color = q['teinte']
    o = bpy.data.objects.new('lampe', d); o.location = q['lieu']; o.rotation_euler = (Vector(q['vers']) - Vector(q['lieu'])).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    o.visible_camera = False; o.visible_glossy = q.get('reflet', False); lampes.append(o)
w = bpy.data.worlds.new('nuit'); sc.world = w; w.use_nodes = True
bg = [x for x in w.node_tree.nodes if x.type == 'BACKGROUND'][0]

cam = bpy.data.cameras.new('cam'); oc = bpy.data.objects.new('cam', cam); sc.collection.objects.link(oc); sc.camera = oc
oc.location = Vector((a['x'], a['y'], 0)) + Vector((0, -math.sin(tau) * R, math.cos(tau) * R)); oc.rotation_euler = (tau, 0, 0)
cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = 36 / (2 * K); cam.clip_end = 200
sc.render.resolution_x, sc.render.resolution_y = X, Y
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.use_adaptive_sampling = True; cy.adaptive_threshold = cfg.get('seuil', .015)
cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 4; cy.glossy_bounces = 2; cy.diffuse_bounces = 1; cy.sample_clamp_indirect = 4
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = cfg.get('look', 'None'); sc.view_settings.exposure = cfg.get('pose', 0)
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'; sc.render.image_settings.color_depth = '16'
bpy.context.view_layer.update()
ecran = lambda x, y, z: (lambda v: (round(100 * v.x, 1), round(100 * (1 - v.y), 1)))(world_to_camera_view(sc, oc, Vector((x, y, z))))
for t, cx, cy_, ht, la in poses: print('chiffre', t, [ecran(cx + i * la / 2, cy_ + j * ht / 2, 0) for i, j in ((-1, 1), (1, 1), (1, -1), (-1, -1))], flush=True)
for p in cfg['panneaux']:
    if p.get('ajoure'): print('panneau', ecran(p['x0'], p['y'], p['z1']), ecran(p['x1'], p['y'], p['z0']), flush=True)

for couche in cfg['couches']:
    refl = couche['nom'] == 'reflets'
    poser(nu if refl and nu else plein)
    for o in panneaux:
        o.hide_render = refl and o['ciel']; o.visible_glossy = o['ciel'] if couche['nom'] == 'sol' else True; o.visible_diffuse = o['diffus'] and not refl
    for o in lampes: o.hide_render = refl
    bg.inputs[0].default_value = (0, 0, 0, 1) if refl else (*cfg['ciel'], 1)
    if cfg.get('cadre'): x0, x1, y0, y1 = cfg['cadre']; sc.render.use_border = sc.render.use_crop_to_border = True; sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = x0, x1, 1 - y1, 1 - y0
    sc.render.resolution_percentage = int(round(100 * couche.get('echelle', 1))); cy.samples = couche['passes']; sc.render.filepath = couche['sortie']
    bpy.ops.render.render(write_still=True); print('rendu', couche['nom'], couche['sortie'], round(time.time() - t0), 's', flush=True)
