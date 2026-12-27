# A fiddle on a table under a window, with a lamp beside it and snow outside. Imagined. Drawn ten times life size.
from place import *
from mathutils import Matrix
begin(41)
OAK = mat('oak', (.24, .125, .060), .55, vary=(.13, .065, .033), scale=.35, bump=.3, bscale=2); WALL = courses('wall', (.36, .40, .36), (.32, .36, .33), (.10, .11, .10), 900, 1.5, .03, .85, .5, .2); TRIM = mat('trim', (.66, .64, .58), .7); VARNISH = mat('varnish', (.40, .125, .028), .22, vary=(.25, .065, .016), scale=.45); SPRUCE = mat('spruce', (.50, .19, .045), .24, vary=(.36, .115, .026), scale=.35); EBONY = mat('ebony', (.013, .011, .010), .28); BONE = mat('bone', (.62, .55, .42), .5); GUT = mat('gut', (.60, .52, .38), .4); HAIR = mat('hair', (.72, .68, .58), .8); BRASS = mat('brass', (.52, .33, .10), .3, .9); PAPER = mat('paper', (.66, .57, .42), .9, vary=(.52, .43, .30), scale=.8); INK = mat('ink', (.03, .025, .02), .9); CLOTH = mat('cloth', (.09, .13, .19), 1, vary=(.06, .09, .14), scale=1.5, bump=.4, bscale=8)
# grain along the table
nt = OAK.node_tree; g = next(n for n in nt.nodes if n.type == 'NEW_GEOMETRY'); mp = node(nt, 'Mapping'); mp.inputs['Scale'].default_value = (.25, 3, 1)
for l in [l for l in nt.links if l.from_node == g]: s = l.to_socket; nt.links.remove(l); nt.links.new(mp.outputs[0], s)
nt.links.new(g.outputs['Position'], mp.inputs[0]); box(0, 0, -.6, 44, 17, .6, OAK, .12)
# wall, window and what is outside
WY = 9.2; X0, X1, Z0, Z1 = -4.2, 6.6, 3.4, 16.6; box(-27, WY, -8, 45.6, .8, 40, WALL); box(29.4, WY, -8, 45.6, .8, 40, WALL); box((X0+X1)/2, WY, -8, X1-X0, .8, 8+Z0, WALL); box((X0+X1)/2, WY, Z1, X1-X0, .8, 20, WALL)
for x in (X0-.35, X1+.35): box(x, WY-.5, Z0-.4, .9, .35, Z1-Z0+1.1, TRIM, .05)
box((X0+X1)/2, WY-.5, Z1-.1, X1-X0+2.2, .4, 1.1, TRIM, .05); box((X0+X1)/2, WY-.9, Z0-.55, X1-X0+2.6, 1.5, .45, TRIM, .08); c = (X0+X1)/2
box(c, WY-.1, Z0, .28, .3, Z1-Z0, TRIM); box(c, WY-.12, (Z0+Z1)/2-.2, X1-X0, .34, .42, TRIM); box(c, WY-.1, Z0+3.1, X1-X0, .22, .2, TRIM); box(c, WY-.1, Z0+9.6, X1-X0, .22, .2, TRIM)
SNOW = mat('snow', (.80, .83, .90), .8); [scatter([stone(SNOW, 3)], [(X0+.5+i*.56, WY+.5, Z0+.02, .42, i)]) for i in range(19)]
AIR = (.04, .06, .11) if NIGHT else (.50, .55, .66); HILL = mat('hill', (.70, .74, .82), .9); air(HILL, AIR, 60, 420, .75); ground(-160, 190, 30, 330, 80, 60, lambda x, y: -14+.10*(y-30)+4*fbm(x*.02, y*.02, 3), HILL)
for i, (x, y, w, col) in enumerate(((-16, 84, 15, (.45, .06, .04)), (8, 96, 15, (.56, .36, .08)), (31, 84, 14, (.10, .20, .28)), (52, 100, 15, (.42, .40, .34)), (-42, 100, 15, (.15, .24, .16)))):
    m = mat('wood', col, .9); air(m, AIR, 60, 420, .6); z = -14+.10*(y-30)-1; box(x, y, z, w, 12, 13, m); gable(x-w/2, x+w/2, y-6, z+13, 7, m); snowcap(roof(x-w/2, x+w/2, y-6, y+6, z+13, 7, SNOW, 1, 'y'), SNOW, .8)
    for a in (-1, 1):
        for b in (2.5, 8.5): box(x+a*w*.24, y-6.1, z+b, 2.2, .3, 3.2, glass(LIT))
# ---- the fiddle, lying on a cloth, its head to the right and away
A = link(bpy.data.objects.new('fiddle', None)); A.matrix_world = Matrix.Translation((-.7, -1.5, .16)) @ Matrix.Rotation(math.radians(24), 4, 'Z')
half = [(0, .02), (.05, .55), (.22, .86), (.55, 1.02), (.95, 1.035), (1.25, .93), (1.42, .80), (1.47, .82), (1.50, .74), (1.62, .60), (1.85, .545), (2.10, .57), (2.32, .70), (2.36, .80), (2.42, .76), (2.62, .82), (2.90, .84), (3.20, .78), (3.42, .58), (3.52, .30), (3.55, .02)]
def curve(p, n=5):
    q = []
    for i in range(len(p)-1):
        a, b, c_, d = p[max(0, i-1)], p[i], p[i+1], p[min(len(p)-1, i+2)]
        for k in range(n): t = k/n; q.append(tuple(.5*((2*b[j])+(c_[j]-a[j])*t+(2*a[j]-5*b[j]+4*c_[j]-d[j])*t*t+(3*b[j]-a[j]-3*c_[j]+d[j])*t**3) for j in (0, 1)))
    return q+[p[-1]]
K = 1.78; prof = [(x*K, max(.01, y)*K*.98) for x, y in curve(half)]
def plate(z, arch, m, over=.10):
    V, F = [], []; n, k = len(prof), 14
    for i, (x, w) in enumerate(prof):
        for j in range(k*2+1): v = j/k-1; e = max(0, 1-abs(v)**2.6)*smooth(0, 1.1, min(x+.05, 3.55*K-x+.05)); V.append(((x-1.77*K)*(1+over*.03)+1.77*K, v*(w+over), z+arch*e))
    for i in range(n-1):
        for j in range(k*2): a = i*(k*2+1)+j; F.append((a, a+k*2+1, a+k*2+2, a+1) if arch > 0 else (a, a+1, a+k*2+2, a+k*2+1))
    o = mesh('plate', V, F, m, True, A); d = o.modifiers.new('s', 'SOLIDIFY'); d.thickness = .10; d.offset = -1 if arch > 0 else 1; return o
RIB = .62; plate(.16, -.12, VARNISH); plate(RIB+.16, .34, SPRUCE)
loop = prof+[(x, -y) for x, y in reversed(prof)]; n = len(loop); mesh('ribs', [(x, y, z) for z in (.12, RIB+.16) for x, y in loop], [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], VARNISH, True, A)
top = RIB+.16+.34
for s in (-1, 1):  # the f-shaped holes
    P = [(2.62+1.15*(t-.5)*1.12+0, s*(.86+.20*math.sin((t-.5)*5.2)*-1), top-.055+.0*t) for t in [i/16 for i in range(17)]]; tube([(x, y, top+.012-.36*max(0, abs(y)/1.75)**2.6) for x, y, _ in P], .050, EBONY, A)
    for q, e in ((P[0], -1), (P[-1], 1)): rod((q[0], q[1]+s*.0, top-.12), (q[0], q[1], top+.03-.36*(abs(q[1])/1.75)**2.6), .10, EBONY, parent=A)
mesh('tail', [(.18, -.14, top+.02), (.18, .14, top+.02), (1.95, .34, top+.34), (1.95, -.34, top+.34), (.18, -.14, top-.1), (.18, .14, top-.1), (1.95, .34, top+.22), (1.95, -.34, top+.22)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (1, 5, 6, 2), (3, 2, 6, 7)], EBONY, parent=A)
box(2.72, 0, top-.04, .12, .82, .52, BONE, .03, A)
NK = 9.6; mesh('board', [(3.85, -.36, top+.36), (3.85, .36, top+.36), (NK, .21, top+.17), (NK, -.21, top+.17), (3.85, -.30, top+.22), (3.85, .30, top+.22), (NK, .19, top+.03), (NK, -.19, top+.03)], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (0, 4, 7, 3), (1, 2, 6, 5), (3, 7, 6, 2)], EBONY, parent=A)
mesh('neck', [(6.2, -.26, top+.12), (6.2, .26, top+.12), (NK, .20, top+.05), (NK, -.20, top+.05), (6.2, 0, .16), (NK, 0, top-.36), (6.5, -.24, top-.35), (6.5, .24, top-.35)], [(0, 3, 2, 1), (0, 4, 5, 3), (1, 2, 5, 4), (3, 5, 2)], VARNISH, True, A)
o = box(10.35, 0, top-.42, 1.6, .42, .46, VARNISH, .06, A); o.rotation_euler.y = .16
tube([(11.35+(.40-.021*i)*math.cos(2.6-i*.62), 0, top-.52+(.40-.021*i)*math.sin(2.6-i*.62)) for i in range(18)], .135, VARNISH, A); rod((11.35, -.27, top-.52), (11.35, .27, top-.52), .20, VARNISH, parent=A)
for i, (x, s) in enumerate(((9.95, 1), (10.25, -1), (10.55, 1), (10.85, -1))): z = top-.24-.16*(x-9.9); rod((x, -s*.25, z), (x, s*.85, z), .055, EBONY, parent=A); box(x, s*.98, z-.17, .10, .34, .34, EBONY, .04, A)
for i in range(4): v = (i-1.5)/1.5; tube([(1.9, v*.26, top+.33), (2.72, v*.30, top+.50), (NK, v*.13, top+.20), (10.0+.28*i, v*.10, top-.16)], .014+.004*i, GUT, A)
# the bow, laid across the table in front
B = link(bpy.data.objects.new('bow', None)); B.matrix_world = Matrix.Translation((-2.6, -4.9, .30)) @ Matrix.Rotation(math.radians(7), 4, 'Z'); tube([(i*.65, 0, .16-.20*math.sin(i/20*3.14)+.34) for i in range(21)], .065, VARNISH, B); mesh('hair', [(.9, -.12, .06), (12.7, -.10, .06), (12.7, .10, .06), (.9, .12, .06)], [(0, 1, 2, 3)], HAIR, parent=B); box(.75, 0, .02, .9, .22, .44, EBONY, .04, B); box(12.9, 0, .03, .26, .18, .52, VARNISH, .04, B); rod((-.25, 0, .5), (.2, 0, .5), .085, BRASS, parent=B)
def drape(x, y): e = max(abs((x-2.0)*.94+(y+.2)*.34)/6.6, abs((y+.2)*.94-(x-2.0)*.34)/3.6); return .06+.07*fbm(x*.55, y*.55, 3)+.05*math.sin(x*1.1+y*.8) if e < 1+.04*fbm(x, y) else -.5
ground(-7, 11, -6, 6, 260, 180, drape, CLOTH)
# a repairer's label, a letter and a lamp
for (x, y, w, d, t, z) in ((9.6, -4.2, 3.6, 2.5, -.25, .02), (10.3, -3.4, 3.3, 2.3, .16, .05)):
    p = box(x, y, z, w, d, .02, PAPER, rot=t); [box(-w*.02+random.uniform(-.1, .1), d*.34-i*.28, .03, w*random.uniform(.55, .8), .05, .012, INK, parent=p) for i in range(6)]
lx, ly = 10.4, 3.4; rod((lx, ly, 0), (lx, ly, .35), 1.35, BRASS, 1.2, seg=40); rod((lx, ly, .35), (lx, ly, 1.3), .42, BRASS, .34); GL = mat('oil', (.10, .16, .15), .08); u = link(bpy.data.objects.new('font', stone(GL, 77))); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=1.15); me = bpy.data.meshes.new('f'); [setattr(f, 'smooth', True) for f in bm.faces]; bm.to_mesh(me); me.materials.append(BRASS); u.data = me; u.location = (lx, ly, 2.05); u.scale.z = .78; rod((lx, ly, 2.8), (lx, ly, 3.35), .55, BRASS, .62)
CH = bpy.data.materials.new('chimney'); CH.use_nodes = True; t = CH.node_tree; t.nodes.clear(); k = node(t, 'MixShader'); k.inputs[0].default_value = 0 if LIT else .10; o_ = node(t, 'OutputMaterial'); t.links.new(node(t, 'BsdfTransparent').outputs[0], k.inputs[1]); gl = node(t, 'BsdfGlossy', _Roughness=.05); t.links.new(gl.outputs[0], k.inputs[2]); t.links.new(k.outputs[0], o_.inputs['Surface'])
rad = [(3.35, .56), (3.8, .74), (4.4, .82), (5.0, .66), (5.7, .46), (6.6, .40), (7.4, .42)]; S = 36; mesh('glass', [(lx+r*math.cos(a*6.283/S), ly+r*math.sin(a*6.283/S), z) for z, r in rad for a in range(S)], [(i*S+a, i*S+(a+1) % S, (i+1)*S+(a+1) % S, (i+1)*S+a) for i in range(len(rad)-1) for a in range(S)], CH, True)
FL = mat('flame', (1, .8, .5), .5, 0, 7 if LIT else 0, (1, .60, .22)); LIT and rod((lx, ly, 3.4), (lx, ly, 4.25), .24, FL, .05); rod((lx, ly, 3.2), (lx, ly, 3.5), .16, INK)
WIN.append(('lamp', [(lx-.85, ly, 3.3), (lx+.85, ly, 3.3), (lx+.85, ly, 7.4), (lx-.85, ly, 7.4)]))
if LIT: lamp((lx, ly-.1, 5.0), 2100, (1, .56, .22), .35)
if NIGHT: heavens('night', 1.4); sun((-300, 700, 700), .8, (.55, .70, 1), .3); l = lamp((-9, -14, 16), 700, (.35, .50, .95), 3)
else: heavens('winter', 1.7, seed=3.3); sun((-500, 700, 620), 4.2, (1, .84, .74), .04); l = lamp((-9, -14, 16), 5200, (.80, .86, 1), 4)
cam = camera((-1.4, -20, 11.2), (2.9, 1.2, 3.9), 32); done(cam, .75 if NIGHT else .25, {}, (), ('hill', 'wood'))
