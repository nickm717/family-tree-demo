# Houses for the town scenes: walls, slates, windows that can be lit, chimneys, lamps and trees
from kit import *
from bpy_extras.object_utils import world_to_camera_view
import json
WIN = []  # every window: its four corners, for the browser to light one at a time
def courses(name, a, b, joint, w, h, gap=.012, rough=.85, bump=.5, dirt=.5, flat=False):  # brick, stone or slate in courses; flat for paving
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; L = nt.links.new; p.inputs['Roughness'].default_value = rough
    g = node(nt, 'NewGeometry'); s = node(nt, 'SeparateXYZ'); L(g.outputs['Position'], s.inputs[0]); u = node(nt, 'Math', operation='ADD'); L(s.outputs[0], u.inputs[0]); L(s.outputs[1], u.inputs[1]); c = node(nt, 'CombineXYZ'); L(u.outputs[0], c.inputs[0]); L(s.outputs[1 if flat else 2], c.inputs[1]); flat and L(s.outputs[0], c.inputs[0])
    t = node(nt, 'TexBrick'); L(c.outputs[0], t.inputs['Vector']); t.inputs['Scale'].default_value = 1; t.inputs['Brick Width'].default_value = w; t.inputs['Row Height'].default_value = h; t.inputs['Mortar Size'].default_value = gap; t.inputs['Bias'].default_value = 0
    t.inputs['Color1'].default_value, t.inputs['Color2'].default_value, t.inputs['Mortar'].default_value = (*a, 1), (*b, 1), (*joint, 1)
    n = node(nt, 'TexNoise', _Scale=.55, _Detail=8.); L(g.outputs['Position'], n.inputs['Vector']); r = ramp(nt, [(.3, (1-dirt,)*3), (.7, (1.1,)*3)]); L(n.outputs[0], r.inputs[0]); x = node(nt, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); x.inputs[0].default_value = 1; L(t.outputs[0], x.inputs[6]); L(r.outputs[0], x.inputs[7]); L(x.outputs[2], p.inputs['Base Color'])
    b_ = node(nt, 'Bump', _Strength=bump, _Distance=.04); b_.invert = True; L(t.outputs[1], b_.inputs['Height']); L(b_.outputs[0], p.inputs['Normal']); return m
def roof(x0, x1, y0, y1, z, rise, m, over=.3, along='x'):  # a pitched roof with its ridge along x or y
    if along == 'x': c = (y0+y1)/2; V = [(x0-over, y0-over, z-over*.6), (x1+over, y0-over, z-over*.6), (x1+over, c, z+rise), (x0-over, c, z+rise), (x0-over, y1+over, z-over*.6), (x1+over, y1+over, z-over*.6)]
    else: c = (x0+x1)/2; V = [(x0-over, y1+over, z-over*.6), (x0-over, y0-over, z-over*.6), (c, y0-over, z+rise), (c, y1+over, z+rise), (x1+over, y1+over, z-over*.6), (x1+over, y0-over, z-over*.6)]
    o = mesh('roof', V, [(0, 1, 2, 3), (3, 2, 5, 4)], m); d = o.modifiers.new('s', 'SOLIDIFY'); d.thickness = .14; d.offset = -1; return o
def gable(x0, x1, y, z, rise, m, back=.2):
    c = (x0+x1)/2; return mesh('gable', [(x0, y, z), (x1, y, z), (c, y, z+rise), (x0, y+back, z), (x1, y+back, z), (c, y+back, z+rise)], [(0, 1, 2), (3, 5, 4), (1, 4, 5, 2), (0, 2, 5, 3)], m)
GLASS = GLOWS = None
def glass(lit):
    m = mat('glass', (.012, .016, .022), .06)
    if lit:  # lamplight through a thin blind, brighter low down
        nt = m.node_tree; b = nt.nodes['Principled BSDF']; g = node(nt, 'NewGeometry'); n = node(nt, 'TexNoise', _Scale=1.6, _Detail=3.); nt.links.new(g.outputs['Position'], n.inputs['Vector']); r = ramp(nt, [(.36, (.80, .27, .05)), (.66, (1, .56, .19))]); nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .62
    return m
def window(x, y, z, w, h, frame, lit, sill, spill=26, bars=(1, 1), name=None):  # on a wall that faces -y; z is the sill
    box(x, y-.02, z, w+.26, .16, h+.16, frame, .02); box(x, y-.115, z+.07, w, .03, h, glass(lit)); box(x, y-.16, z-.1, w+.5, .3, .12, sill, .02)
    for i in range(1, bars[0]+1): box(x-w/2+w*i/(bars[0]+1), y-.14, z+.07, .045, .05, h, frame)
    for i in range(1, bars[1]+1): box(x, y-.145, z+.07+h*i/(bars[1]+1)-.03, w, .06, .06, frame)
    if lit and spill: lamp((x, y-.7, z+h*.5), spill, (1, .52, .18), .3)
    WIN.append((name, [(x-w/2, y-.13, z+.07), (x+w/2, y-.13, z+.07), (x+w/2, y-.13, z+.07+h), (x-w/2, y-.13, z+.07+h)]))
def chimney(x, y, z, h, m, pot, pots=3, w=1.2, d=.6):
    box(x, y, z, w, d, h, m, .02); box(x, y, z+h, w+.16, d+.16, .14, m, .02)
    for i in range(pots): px = x+(i-(pots-1)/2)*w/pots; rod((px, y, z+h+.1), (px, y, z+h+.62), .12, pot, .095)
    return (x, y, z+h+.65)
def streetlamp(x, y, z, iron, on, h=3.5, energy=170):
    rod((x, y, z), (x, y, z+.9), .11, iron, .07); rod((x, y, z+.9), (x, y, z+h), .05, iron, .04); rod((x-.32, y, z+h-.35), (x+.32, y, z+h-.35), .02, iron); f = mat('flame', (1, .75, .4), .5, 0, 26 if on else .0, (1, .62, .26)); rod((x, y, z+h+.06), (x, y, z+h+.40), .11, f, .13)
    for a in range(4): c, s = math.cos(a*1.571+.785), math.sin(a*1.571+.785); rod((x+c*.12, y+s*.12, z+h), (x+c*.24, y+s*.24, z+h+.52), .014, iron)
    rod((x, y, z+h+.52), (x, y, z+h+.80), .27, iron, .05)
    if on: lamp((x, y, z+h+.2), energy, (1, .60, .26), .16)
def tree(x, y, z, h, bark, leaf, n=5200, crown=(3.2, 3.2, 2.8), at=.72, size=.17):  # a trunk, limbs, and leaves in clumps
    top = Vector((x, y, z+h*at)); rod((x, y, z), top, .24, bark, .13)
    cl = []
    for i in range(26):
        a, u = random.uniform(0, 6.28), random.uniform(-.75, 1); r = math.sqrt(max(0, 1-u*u))*random.uniform(.5, 1); c = top+Vector((math.cos(a)*r*crown[0], math.sin(a)*r*crown[1], u*crown[2]+.6)); cl.append((c, random.uniform(.8, 1.5))); rod(top-Vector((0, 0, h*.12)), c, .05, bark, .015)
    V, F = [], []
    for _ in range(n):
        c, r = random.choice(cl); d = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, .8))).normalized()*r*random.uniform(.55, 1); p = c+d; a = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized(); b = a.cross(d).normalized(); s = size*random.uniform(.6, 1.3); i = len(V); V += [p-a*s, p+b*s*.6, p+a*s, p-b*s*.6]; F.append((i, i+1, i+2, i+3))
    return mesh('leaves', V, F, leaf)
def where(cam, out, pts):  # where things are on the painting, from the bottom left, 0 to 1
    bpy.context.view_layer.update(); sc = bpy.context.scene; f = lambda p: [round(v, 4) for v in world_to_camera_view(sc, cam, Vector(p))[:2]]
    json.dump({'windows': [[n, [f(p) for p in q]] for n, q in WIN], **{k: [f(p) for p in v] for k, v in pts.items()}}, open(out, 'w'))
