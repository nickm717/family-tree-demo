# What every scene shares: its mode, ground that is grass on the flat and rock on the steep, skies, and the last step
# usage of each scene: <scene>.py W H samples out.png dusk|night|lit|mask
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from town import *
MODE = sys.argv[5]; LIT = MODE == 'lit'; NIGHT = MODE in ('night', 'lit')
def begin(seed): start(seed); r = bpy.context.scene.render; r.resolution_x, r.resolution_y = int(sys.argv[1]), int(sys.argv[2])
def smooth(a, b, x): t = max(0, min(1, (x-a)/(b-a))); return t*t*(3-2*t)
def slope(name, flat, flat2, steep, steep2, lo=.62, hi=.82, scale=.3, bump=.6, bscale=3.):  # flat colours where the ground is level, steep ones where it is not
    m = mat(name, flat, .92, vary=flat2, scale=scale, bump=bump, bscale=bscale); nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new; old = b.inputs['Base Color'].links[0].from_socket
    g = node(nt, 'NewGeometry'); n = node(nt, 'TexNoise', _Scale=scale*3, _Detail=8.); L(g.outputs['Position'], n.inputs['Vector']); r = ramp(nt, [(.35, steep2), (.65, steep)]); L(n.outputs[0], r.inputs[0])
    s = node(nt, 'SeparateXYZ'); L(g.outputs['True Normal'], s.inputs[0]); a = node(nt, 'Math', operation='MULTIPLY_ADD'); a.inputs[1].default_value = .30; L(n.outputs[0], a.inputs[0]); L(s.outputs[2], a.inputs[2]); k = node(nt, 'MapRange'); k.inputs[1].default_value, k.inputs[2].default_value = lo+.15, hi+.15; L(a.outputs[0], k.inputs[0])
    x = node(nt, 'Mix', data_type='RGBA'); L(k.outputs[0], x.inputs[0]); L(r.outputs[0], x.inputs[6]); L(old, x.inputs[7]); L(x.outputs[2], b.inputs['Base Color']); b.inputs['Specular IOR Level'].default_value = .08; return m
SKIES = {
    'sunset': ([(0, (1.0, .56, .27)), (.045, (.92, .54, .35)), (.12, (.60, .47, .44)), (.28, (.24, .33, .47)), (.7, (.09, .17, .32))], [(0, (1.15, .66, .36)), (.10, (1.0, .50, .33)), (.26, (.62, .37, .37)), (.5, (.27, .27, .36)), (.8, (.18, .22, .32))], .95),
    'golden': ([(0, (1.0, .74, .42)), (.06, (.92, .72, .50)), (.18, (.58, .62, .62)), (.4, (.27, .42, .58)), (.8, (.12, .25, .44))], [(0, (1.1, .80, .52)), (.12, (1.05, .74, .52)), (.35, (.80, .66, .60)), (.8, (.42, .45, .52))], .7),
    'dawn': ([(0, (.98, .60, .44)), (.05, (.80, .55, .50)), (.14, (.46, .47, .56)), (.35, (.20, .30, .46)), (.8, (.08, .15, .30))], [(0, (1.0, .62, .50)), (.14, (.72, .48, .52)), (.4, (.32, .34, .46)), (.8, (.16, .20, .32))], .85),
    'winter': ([(0, (.74, .52, .50)), (.06, (.55, .47, .55)), (.18, (.29, .36, .52)), (.45, (.13, .21, .38)), (.9, (.06, .11, .25))], [(0, (.86, .58, .55)), (.15, (.56, .44, .54)), (.4, (.26, .30, .44)), (.8, (.13, .18, .32))], .6),
    'night': ([(0, (.20, .17, .19)), (.05, (.11, .125, .18)), (.16, (.040, .062, .125)), (.4, (.014, .026, .068)), (.9, (.006, .012, .038))], [(0, (.22, .15, .16)), (.10, (.09, .09, .14)), (.3, (.030, .045, .085)), (.8, (.012, .02, .045))], .6)}
def heavens(kind, strength=1., cover=(.46, .62), seed=1.7): a, b, k = SKIES[kind]; sky(a, b, cover, k, strength, 9, 2.4, seed)
def snowcap(o, m, t=.16): d = o.modifiers.new('n', 'SOLIDIFY'); d.thickness = t; d.offset = 1; o.data.materials.clear(); o.data.materials.append(m); return o
def done(cam, exposure, pts=None, sway=(), water=()):  # sway: materials the wind moves; the mask is red for solid, yellow for swaying, blue for water, black for sky
    where(cam, sys.argv[4][:-4]+'.json', pts or {})
    if MODE != 'mask': return finish(sys.argv, exposure)
    w = bpy.context.scene.world.node_tree.nodes['Background']; [w.id_data.links.remove(l) for l in list(w.inputs[0].links)]; w.inputs[0].default_value = (0, 0, 0, 1)
    for m in bpy.data.materials:
        n = m.name.split('.')[0]; c = (0, 0, 1) if n in water else (1, 1, 0) if n in sway else (1, 0, 0); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = node(nt, 'Emission'); e.inputs[0].default_value = (*c, 1); nt.links.new(e.outputs[0], node(nt, 'OutputMaterial').inputs['Surface'])
    finish(sys.argv, flat=True)
