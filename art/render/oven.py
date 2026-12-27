# A bakehouse at five in the morning: a brick oven, loaves on the table and a window going blue. Imagined. Twice life size.
from place import *
begin(74)
BRICK = courses('brick', (.36, .14, .085), (.26, .10, .06), (.30, .25, .20), .62, .21, .03, .95, .7, .5); SOOT = mat('soot', (.05, .035, .028), 1, vary=(.02, .016, .014), scale=.8); PLASTER = mat('plaster', (.52, .46, .36), .95, vary=(.40, .34, .26), scale=.3, bump=.3, bscale=2); FLOOR = courses('floor', (.24, .16, .11), (.18, .12, .085), (.08, .06, .045), 1.6, 1.6, .05, .8, .5, .4, True); OAK = mat('oak', (.40, .26, .145), .75, vary=(.27, .165, .09), scale=.7, bump=.35, bscale=3); DARK = mat('dark', (.10, .06, .035), .8, vary=(.06, .035, .02), scale=1); IRON = mat('iron', (.035, .034, .036), .45); CRUST = mat('crust', (.52, .24, .070), .75, vary=(.33, .125, .032), scale=2.2, bump=.35, bscale=5); FLOUR = mat('flour', (.76, .72, .64), 1); SACK = mat('sack', (.44, .36, .25), 1, vary=(.34, .27, .18), scale=1.5, bump=.4, bscale=9); LINEN = mat('linen', (.62, .60, .54), 1, vary=(.50, .48, .44), scale=1.5, bump=.3, bscale=6); COPPER = mat('copper', (.50, .19, .09), .3, .9)
mesh('floor', [(-30, -30, 0), (30, -30, 0), (30, 12, 0), (-30, 12, 0)], [(0, 1, 2, 3)], FLOOR); YW = 11
# back wall, with a window on the left
WX0, WX1, WZ0, WZ1 = -5.6, -1.4, 5.2, 10.8; box(-19, YW, 0, 26.8, .8, 16, PLASTER); box(-.1, YW, 0, 2.6, .8, 16, PLASTER); box(23.6, YW, 0, 20, .8, 16, PLASTER); box(7.4, YW, 11.5, 12.4, .8, 4.5, PLASTER); box((WX0+WX1)/2, YW, 0, WX1-WX0, .8, WZ0, PLASTER); box((WX0+WX1)/2, YW, WZ1, WX1-WX0, .8, 6, PLASTER); c = (WX0+WX1)/2
box(c, YW-.6, WZ0-.35, WX1-WX0+.9, 1.2, .35, DARK, .05); box(c, YW-.1, WZ0, .18, .2, WZ1-WZ0, DARK); [box(c, YW-.1, WZ0+(WZ1-WZ0)*k/3-.08, WX1-WX0, .2, .16, DARK) for k in (0, 1, 2, 3)]; [box(x, YW-.45, WZ0-.2, .35, .2, WZ1-WZ0+.5, DARK, .03) for x in (WX0-.1, WX1+.1)]; box(c, YW-.45, WZ1, WX1-WX0+.6, .2, .4, DARK, .03)
for i in range(9): x = -28+i*6.5; box(x, 0, 14.6, .9, 26, 1.1, DARK, .06)
mesh('ceil', [(-32, -30, 15.7), (32, -30, 15.7), (32, 12, 15.7), (-32, 12, 15.7)], [(3, 2, 1, 0)], PLASTER)
OUT = mat('outside', (.2, .24, .34), 1); [box(x, 46, -14, 13, 6, z, OUT) for x, z in ((-46, 24), (-30, 27), (-15, 23), (0, 26))]; [box(x, 42.9, z, 1.6, .2, 2.6, glass(LIT)) for x, z in ((-29, 7), (-15, 3.6), (-33, 2.6))]
# ---- the oven: a brick front with an arched mouth
OX, OY = 7.4, 8.2; R = 2.25; ZM = 4.2
def front(x0, x1, z1, y, m):  # a wall with an arch cut out of it
    n = 28; arc = [(OX+R*math.cos(math.pi*i/n), ZM+1.0+R*.86*math.sin(math.pi*i/n)) for i in range(n+1)]; V, F = [], []
    for (a, b) in arc: V += [(a, y, b), (x0+(x1-x0)*((a-OX)/R+1)/2, y, z1)]
    for i in range(n): a = i*2; F.append((a, a+1, a+3, a+2))
    i = len(V); V += [(x1, y, 0), (x1, y, z1), (OX+R, y, ZM+1.0), (OX+R, y, 0), (x0, y, 0), (x0, y, z1), (OX-R, y, ZM+1.0), (OX-R, y, 0), (OX-R, y, ZM), (OX+R, y, ZM)]; F += [(i, i+1, i+2, i+3), (i+4, i+7, i+6, i+5), (i+7, i+3, i+9, i+8)]; mesh('front', V, F, m)
front(1.2, 13.6, 11.5, OY, BRICK); box(1.35, OY+1.4, 0, .3, 2.8, 11.5, BRICK); box(13.5, OY+1.4, 0, .3, 2.8, 11.5, BRICK); box(OX, OY+.6, 11.5, 13, 2.4, .5, DARK, .05); box(OX, OY-.55, ZM-.42, 5.8, 1.3, .42, IRON, .05)
for i in range(17):  # the ring of bricks round the mouth
    a = math.pi*(i+.5)/17; o = box(0, 0, 0, .62, .30, .36, BRICK, .03); o.location = (OX+(R+.34)*math.cos(a), OY-.05, ZM+1.0+(R*.86+.34)*math.sin(a)); o.rotation_euler = (0, -a, 0)
n = 24; V = [(OX+R*k*math.cos(math.pi*i/n), y, ZM+1.0*k**.3+R*.86*k*math.sin(math.pi*i/n)) for y, k in ((OY, 1), (OY+1.2, 1.0), (OY+4.5, 1.35), (OY+8.5, 1.2), (OY+10, .3)) for i in range(n+1)]; mesh('vault', V, [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(4) for i in range(n)], SOOT, True); mesh('hearth', [(OX-3.2, OY-.1, ZM), (OX+3.2, OY-.1, ZM), (OX+3.2, OY+10, ZM), (OX-3.2, OY+10, ZM)], [(0, 1, 2, 3)], BRICK); [box(OX+s*(R+.22), OY+5.1, ZM-.2, .4, 10, 1.5, SOOT) for s in (-1, 1)]; box(OX, OY+9.6, 0, 14, .4, 12, SOOT)
EMB = bpy.data.materials.new('ember'); EMB.use_nodes = True; t = EMB.node_tree; b = t.nodes['Principled BSDF']; g = node(t, 'NewGeometry'); nn = node(t, 'TexNoise', _Scale=2.6, _Detail=6.); t.links.new(g.outputs['Position'], nn.inputs['Vector']); r = ramp(t, [(.38, (.03, .008, .004)), (.52, (.9, .16, .02)), (.68, (1, .55, .14))]); t.links.new(nn.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Base Color'].default_value = (.03, .02, .02, 1); b.inputs['Emission Strength'].default_value = 2.2 if LIT else .25; coals = [stone(EMB, i) for i in range(6)]
scatter(coals, [(OX+random.gauss(-.7, .8), OY+random.uniform(3.6, 7), ZM+random.uniform(.05, .6), random.uniform(.2, .5), i) for i in range(110)])
FLAME = mat('flame', (1, .4, .08), .5, 0, 1.5 if LIT else 0, (1, .36, .07), scale=1); [rod((OX+x, OY+y, ZM+.2), (OX+x+random.uniform(-.3, .3), OY+y, ZM+.4+z), .34, FLAME, .02) for x, y, z in ((-1.3, 4.6, 1.2), (-.9, 5.0, 1.7), (-.4, 4.7, 1.4), (.1, 5.2, 1.0), (-1.6, 5.2, .8), (-.7, 4.4, .9), (.4, 4.8, .7))] if LIT else None
if LIT: lamp((OX-.7, OY+3.6, ZM+1.5), 420, (1, .42, .12), .7); lamp((OX, OY-1.6, ZM+1.8), 520, (1, .46, .15), 1.0)
WIN.append(('oven', [(OX-R, OY, ZM), (OX+R, OY, ZM), (OX+R, OY, ZM+1+R*.86), (OX-R, OY, ZM+1+R*.86)]))
# ---- the table and the bread
TX, TY, TZ = 3.0, 0, 4.1; [box(TX, TY-2.1+i*1.4, TZ-.35, 17, 1.38, .35, OAK, .04) for i in range(4)]; [box(TX+a*7.6, TY+b*1.7, 0, .7, .7, TZ-.35, OAK, .05) for a in (-1, 1) for b in (-1, 1)]; box(TX, TY-1.9, TZ-1.0, 15, .2, .65, OAK, .03)
def loaf(x, y, z, L, r, turn, cuts=3, m=CRUST, flat=.72):
    e = link(bpy.data.objects.new('loaf', None)); e.location = (x, y, z); e.rotation_euler.z = turn; bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=36, v_segments=20, radius=1); s0 = random.random()*50
    for v in bm.verts:
        v.co *= 1+.05*noise.noise(v.co*2+Vector((s0, 0, 0))); X, Y, Zz = v.co; k = sum(math.exp(-(((X-(-.55+1.1*(i+.5)/cuts))+Y*.35)/.06)**2) for i in range(cuts)) if Zz > .2 else 0; v.co = Vector((X*L, Y*r, max(-.28, Zz*flat)*r-(.075*k*r)))
    for f in bm.faces: f.smooth = True
    me = bpy.data.meshes.new('loaf'); bm.to_mesh(me); bm.free(); me.materials.append(m); o = link(bpy.data.objects.new('loaf', me), e); o.location.z = .28*r
    for i in range(cuts): u = -.55+1.1*(i+.5)/cuts; w = r*.62*math.sqrt(max(.1, 1-u*u)); tube([(u*L-(q/5-1)*w*.35*L/r*.9*-1*-1, (q/5-1)*w, .28*r+r*flat*math.sqrt(max(.02, 1-u*u-((q/5-1)*.62)**2))-.02) for q in range(11)], .030, FLOUR, e)
for x, y, L, r, t in ((-1.6, -.2, 1.45, .72, .35), (.7, .9, 1.4, .70, -.15), (1.4, -1.0, 1.5, .74, .22), (4.0, .5, 1.45, .72, -.30), (4.6, -1.2, 1.4, .70, .10)): loaf(x, y, TZ, L, r, t)
loaf(2.6, .15, TZ+.88, 1.4, .70, .5); [loaf(8.0+math.cos(a)*1.0, .2+math.sin(a)*.95, TZ+.10, .82, .80, a, 1, FLOUR, .55) for a in (0.4, 2.5, 4.6)]; box(8.0, .2, TZ, 4.2, 3.6, .1, DARK, .04)
FL = ground(-5, 11, -2.7, 2.7, 200, 80, lambda x, y: TZ+.012 if fbm(x*.55, y*.8, 6)+.35*fbm(x*3, y*3, 2) > .18 else TZ-.2, FLOUR)
rod((-4.2, -.9, TZ), (-4.2, -.9, TZ+1.0), .85, COPPER, .95, seg=36); rod((-4.2, -.9, TZ+.95), (-4.2, -.9, TZ+1.02), .86, FLOUR, seg=36); rod((-3.6, 1.4, TZ+.24), (-1.2, 1.9, TZ+.24), .23, OAK); rod((-3.9, 1.34, TZ+.24), (-.9, 1.96, TZ+.24), .10, OAK)
# sacks, peels, a shelf and a lamp
def sack(x, y, s): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=30, v_segments=20, radius=1); [setattr(v, 'co', Vector((v.co.x*(1.35-.25*max(0, v.co.z))*(1+.10*noise.noise(v.co*2.2)), v.co.y*1.05*(1+.10*noise.noise(v.co*2.5)), max(-.85, v.co.z)*1.75))) for v in bm.verts]; [setattr(f, 'smooth', True) for f in bm.faces]; me = bpy.data.meshes.new('sack'); bm.to_mesh(me); bm.free(); me.materials.append(SACK); o = link(bpy.data.objects.new('sack', me)); o.location = (x, y, 1.45*s); o.scale = (s,)*3; o.rotation_euler.z = random.random(); rod((x, y, 3.0*s), (x+.1, y, 3.6*s), .22*s, SACK, .5*s)
sack(-4.4, 9.0, 1.15); sack(-7.3, 8.6, 1.2); sack(-1.7, 9.5, .95)
for x, L in ((14.6, 11.4), (15.5, 10.6)): rod((x, 10.3, 0), (x+.3, 10.5, L-2.4), .11, OAK); box(x+.35, 10.45, L-2.4, 1.15, .10, 2.4, OAK, .04)
box(18.6, 10, 8.4, 5, 1.3, .2, DARK); [rod((17+i*1.1, 10, 8.6), (17+i*1.1, 10, 9.6), .42, COPPER if i % 2 else LINEN, .36) for i in range(4)]
lx, ly = -8.6, 8.0
if MODE == 'dusk': heavens('night', 2.4); lamp((-9, -14, 13), 900, (.40, .52, .95), 3); lamp((c, YW-1.5, 8), 260, (.42, .55, 1), 1.4)
else: heavens('dawn', 2.4, seed=5.5); lamp((-9, -14, 13), 2300, (.72, .78, 1), 4); lamp((c, YW-1.5, 8), 900, (.70, .76, 1), 1.4)
cam = camera((-1.6, -13.4, 8.6), (3.6, 3, 5.7), 27); done(cam, .75 if MODE == 'dusk' else -.35, {}, (), ('outside',))
