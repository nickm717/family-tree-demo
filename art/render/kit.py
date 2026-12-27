# Shared parts for the scenes: materials, shapes, light and the final render
import bpy, bmesh, math, random, sys
from mathutils import Vector, noise
def start(seed=4):
    random.seed(seed); bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene
def link(o, parent=None): bpy.context.scene.collection.objects.link(o); o.parent = parent; return o
def node(nt, kind, **k):
    n = nt.nodes.new('ShaderNode'+kind)
    for a, v in k.items():
        if isinstance(a, str) and a.startswith('_'): n.inputs[a[1:].replace('_', ' ')].default_value = v
        else: setattr(n, a, v)
    return n
def ramp(nt, stops):
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position, e[0].color = stops[0][0], (*stops[0][1], 1); e[1].position, e[1].color = stops[-1][0], (*stops[-1][1], 1)
    for p, c in stops[1:-1]: x = e.new(p); x.color = (*c, 1)
    return r
def mat(name, color, rough=.7, metal=0, emit=0, ecol=None, vary=None, scale=2, bump=0, bscale=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*(ecol or color), 1); b.inputs['Emission Strength'].default_value = emit
    g = node(nt, 'NewGeometry')
    if vary:
        n = node(nt, 'TexNoise', _Scale=scale, _Detail=8., _Roughness=.62); nt.links.new(g.outputs['Position'], n.inputs['Vector']); r = ramp(nt, [(.32, vary), (.68, color)]); nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
    if bump:
        n = node(nt, 'TexNoise', _Scale=bscale or scale*4, _Detail=8.); nt.links.new(g.outputs['Position'], n.inputs['Vector']); p = node(nt, 'Bump', _Strength=min(1., bump), _Distance=.12); nt.links.new(n.outputs[0], p.inputs['Height']); nt.links.new(p.outputs[0], b.inputs['Normal'])
    return m
def mesh(name, verts, faces, m, smooth=False, parent=None):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.materials.append(m); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    return link(bpy.data.objects.new(name, me), parent)
def box(x, y, z, sx, sy, sz, m, bev=.0, parent=None, rot=0):  # z is the bottom
    h = [(-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5)]; o = mesh('box', [(a*sx, b*sy, c*sz) for c in (0, 1) for a, b in h], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, parent=parent); o.location = (x, y, z); o.rotation_euler.z = rot
    if bev: d = o.modifiers.new('v', 'BEVEL'); d.width = bev; d.segments = 2
    return o
def rod(a, b, r, m, r2=None, parent=None, seg=None):
    a, b = Vector(a), Vector(b); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg or (28 if r > .25 else 8), radius1=r, radius2=r if r2 is None else r2, depth=(b-a).length)
    for f in bm.faces: f.smooth = len(f.verts) == 4
    me = bpy.data.meshes.new('rod'); bm.to_mesh(me); bm.free(); me.materials.append(m); o = link(bpy.data.objects.new('rod', me), parent); o.location = (a+b)/2; o.rotation_euler = (b-a).to_track_quat('Z', 'Y').to_euler(); return o
def tube(pts, r, m, parent=None, closed=False):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; s = c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u = closed
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    c.materials.append(m); return link(bpy.data.objects.new('t', c), parent)
def fbm(x, y, s=0, o=5): return noise.fractal(Vector((x, y, s)), 1.0, 2.1, o)
def ground(x0, x1, y0, y1, nx, ny, h, m):
    V = []; F = []
    for j in range(ny+1):
        for i in range(nx+1): x, y = x0+(x1-x0)*i/nx, y0+(y1-y0)*j/ny; V.append((x, y, h(x, y)))
    w = nx+1
    for j in range(ny):
        for i in range(nx): a = j*w+i; F.append((a, a+1, a+w+1, a+w))
    return mesh('ground', V, F, m, True)
def scatter(protos, pts, parent=None):  # pts: (x, y, z, size, turn)
    for x, y, z, s, t in pts: o = link(bpy.data.objects.new('s', random.choice(protos)), parent); o.location = (x, y, z); o.scale = (s, s, s*random.uniform(.8, 1.2)); o.rotation_euler.z = t
def tuft(m, n=16, h=.5, spread=.22, w=.018):
    V, F = [], []
    for _ in range(n):
        a, l, r = random.uniform(0, 6.28), h*random.uniform(.5, 1), spread*random.uniform(0, 1); bx, by = r*math.cos(a), r*math.sin(a); lean = l*random.uniform(.15, .6); c, s = math.cos(a+1.57)*w, math.sin(a+1.57)*w; i = len(V)
        V += [(bx-c, by-s, 0), (bx+c, by+s, 0), (bx+math.cos(a)*lean*.35-c*.7, by+math.sin(a)*lean*.35-s*.7, l*.6), (bx+math.cos(a)*lean*.35+c*.7, by+math.sin(a)*lean*.35+s*.7, l*.6), (bx+math.cos(a)*lean+.12*h, by+math.sin(a)*lean, l)]; F += [(i, i+1, i+3, i+2), (i+2, i+3, i+4)]
    me = bpy.data.meshes.new('tuft'); me.from_pydata(V, [], F); me.materials.append(m); return me
def stone(m, seed):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1); sq = Vector((random.uniform(.8, 1.3), random.uniform(.7, 1), random.uniform(.5, .8)))
    for v in bm.verts: v.co = v.co*(1+.45*noise.noise(v.co*1.3+Vector((seed*7, 0, 0)))); v.co = Vector((v.co.x*sq.x, v.co.y*sq.y, v.co.z*sq.z))
    for f in bm.faces: f.smooth = True
    me = bpy.data.meshes.new('stone'); bm.to_mesh(me); bm.free(); me.materials.append(m); return me
def sky(stops, clouds, cover=(.44, .68), amount=.7, strength=1., stretch=7, scale=2.1, seed=0.):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; L = nt.links.new
    tc = node(nt, 'TexCoord'); sp = node(nt, 'SeparateXYZ'); L(tc.outputs['Generated'], sp.inputs[0]); r = ramp(nt, stops); L(sp.outputs[2], r.inputs[0])
    mp = node(nt, 'Mapping'); mp.inputs['Scale'].default_value = (1.3, 1.3, stretch); mp.inputs['Location'].default_value = (seed, seed*.7, 0); L(tc.outputs['Generated'], mp.inputs[0]); n = node(nt, 'TexNoise', _Scale=scale, _Detail=10., _Roughness=.58); L(mp.outputs[0], n.inputs['Vector'])
    c = ramp(nt, [(cover[0], (0, 0, 0)), (cover[1], (1, 1, 1))]); L(n.outputs[0], c.inputs[0]); q = node(nt, 'Math', operation='MULTIPLY'); q.inputs[1].default_value = amount; L(c.outputs[0], q.inputs[0])
    cr = ramp(nt, clouds); L(sp.outputs[2], cr.inputs[0]); x = node(nt, 'Mix', data_type='RGBA'); L(q.outputs[0], x.inputs[0]); L(r.outputs[0], x.inputs[6]); L(cr.outputs[0], x.inputs[7]); L(x.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = strength
def sun(frm, energy, color, angle=.02):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy, l.color, l.angle = energy, color, angle; o = link(bpy.data.objects.new('sun', l)); o.rotation_euler = (-Vector(frm)).to_track_quat('-Z', 'Y').to_euler(); return o
def lamp(at, energy, color, r=.15):
    l = bpy.data.lights.new('lamp', 'POINT'); l.energy, l.color, l.shadow_soft_size = energy, color, r; o = link(bpy.data.objects.new('lamp', l)); o.location = at; o.visible_camera = False; return o
def camera(at, to, lens):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.clip_end = 60000; o = link(bpy.data.objects.new('c', c)); o.location = at; o.rotation_euler = (Vector(to)-Vector(at)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o; return o
def sea(x, y, size, rep, wave, seed, color, rough=.08, res=14, wind=9, bump=.2, z=0):
    me = bpy.data.meshes.new('sea'); o = link(bpy.data.objects.new('sea', me)); d = o.modifiers.new('o', 'OCEAN'); d.geometry_mode = 'GENERATE'; d.repeat_x = d.repeat_y = rep; d.spatial_size = size; d.viewport_resolution = d.resolution = res; d.wave_scale = wave; d.choppiness = 1.1; d.wind_velocity = wind; d.wave_scale_min = .02; d.wave_alignment = .4; d.wave_direction = 1.4; d.random_seed = seed; d.time = 3; d.use_normals = True; o.location = (x, y, z)
    m = mat('sea', color, rough, bump=bump, bscale=1.4); m.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value = 1.33; me.materials.append(m); return o
def cloud(objs_or_pts, dens, color, scale, thr, res=1., name='puff', aniso=.3, emit=None):  # smoke or steam through a line of (point, radius)
    mb = bpy.data.metaballs.new(name); o = link(bpy.data.objects.new(name, mb)); mb.resolution = mb.render_resolution = res; mb.threshold = .35
    for p, r in objs_or_pts: e = mb.elements.new(); e.co = p; e.radius = r
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); out = node(nt, 'OutputMaterial'); v = node(nt, 'VolumePrincipled'); v.inputs['Color'].default_value = (*color, 1); v.inputs['Anisotropy'].default_value = aniso
    if emit: v.inputs['Emission Strength'].default_value = emit[0]; v.inputs['Emission Color'].default_value = (*emit[1], 1)
    g = node(nt, 'NewGeometry'); n = node(nt, 'TexNoise', _Scale=scale, _Detail=6.); r = node(nt, 'MapRange'); r.inputs[1].default_value = thr; r.inputs[2].default_value = thr+.22; r.inputs[4].default_value = dens
    nt.links.new(g.outputs['Position'], n.inputs['Vector']); nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], v.inputs['Density']); nt.links.new(v.outputs[0], out.inputs['Volume']); mb.materials.append(m); return o
def levels(low, high, water=(), dry=lambda m: False):  # flat colours: red solid, green its height from low to high, blue always water; sky black
    w = bpy.context.scene.world.node_tree.nodes['Background']; [w.id_data.links.remove(l) for l in list(w.inputs[0].links)]; w.inputs[0].default_value = (0, 0, 0, 1)
    for m in bpy.data.materials:
        m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = node(nt, 'Emission'); nt.links.new(e.outputs[0], node(nt, 'OutputMaterial').inputs['Surface'])
        if m.name in water: e.inputs[0].default_value = (0, 0, 1, 1); continue
        if dry(m.name): e.inputs[0].default_value = (1, 1, 0, 1); continue
        g = node(nt, 'NewGeometry'); s = node(nt, 'SeparateXYZ'); r = node(nt, 'MapRange'); r.inputs[1].default_value, r.inputs[2].default_value = low, high; c = node(nt, 'CombineColor'); c.inputs[0].default_value = 1; nt.links.new(g.outputs['Position'], s.inputs[0]); nt.links.new(s.outputs[2], r.inputs[0]); nt.links.new(r.outputs[0], c.inputs[1]); nt.links.new(c.outputs[0], e.inputs[0])
def finish(argv, exposure=0., look='AgX - Medium High Contrast', bounces=5, haze=None, flat=False):
    W, H, S, out = int(argv[1]), int(argv[2]), int(argv[3]), argv[4]; sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = S; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.max_bounces = bounces; c.transparent_max_bounces = 8; c.volume_bounces = 1; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 4; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = look; sc.view_settings.exposure = exposure
    sc.render.resolution_x, sc.render.resolution_y, sc.render.filepath = W, H, out; sc.render.image_settings.file_format = 'PNG'
    if flat: c.use_denoising = False; sc.view_settings.view_transform = 'Raw'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0
    # Distance, for the air between here and the horizon
    vl = bpy.context.view_layer; vl.use_pass_z = True; bpy.ops.render.render(write_still=True)
def air(m, color, near, far, most=.85):  # fades a material into the air with distance
    nt = m.node_tree; out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); s = out.inputs['Surface'].links[0].from_socket; cd = node(nt, 'CameraData'); r = node(nt, 'MapRange'); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[4].default_value = near, far, most; e = node(nt, 'Emission'); e.inputs[0].default_value = (*color, 1); x = node(nt, 'MixShader')
    nt.links.new(cd.outputs['View Distance'], r.inputs[0]); nt.links.new(r.outputs[0], x.inputs[0]); nt.links.new(s, x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], out.inputs['Surface']); return m
