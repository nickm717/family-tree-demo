# A brick street in Boston before dawn, in the snow, with one shop window lit. Imagined.
from place import *
begin(63); AIR = (.06, .08, .14) if MODE == 'dusk' else (.30, .32, .42)  # it runs from night to first light: dusk is the night, night and lit are the dawn
def bricks(n, c): return courses(n, c, tuple(v*.72 for v in c), (.20, .17, .15), .24, .08, .012, .9, .5, .45)
RED = bricks('red', (.34, .095, .055)); BROWN = bricks('brown', (.23, .10, .065)); ROSE = bricks('rose', (.40, .155, .10)); STONE = mat('stone', (.42, .36, .30), .9, vary=(.30, .25, .21), scale=1.2); SNOW = mat('snow', (.80, .82, .88), .75, vary=(.68, .71, .80), scale=.8, bump=.3, bscale=2.5); SHOP = mat('shop', (.045, .13, .10), .6); IRON = mat('iron', (.025, .025, .03), .5); TRIM = mat('trim', (.40, .37, .32), .8); GOLD = mat('gold', (.65, .42, .12), .4, .6); CREAM = mat('cream', (.62, .55, .42), .9); STRIPE = mat('stripe', (.48, .065, .045), .9); CRUST = mat('crust', (.50, .235, .070), .8, vary=(.34, .135, .035), scale=5); SLUSH = mat('slush', (.46, .47, .52), .5, vary=(.25, .255, .29), scale=.7, bump=.5, bscale=2)
ground(-60, 60, -14, -3.1, 260, 60, lambda x, y: .10*fbm(x*.5, y*.8, 3)+.10-.13*sum(math.exp(-((y+c)/.34)**2) for c in (6.1, 7.7, 10.1)), SLUSH); ground(-60, 60, -3.4, .1, 260, 24, lambda x, y: .26+.05*fbm(x*.8, y*.8, 5)+.22*smooth(-1.0, 0, y)-.30*smooth(-3.0, -3.4, y), SNOW)
def block(x, w, H, m, k, floors, n, shop=False, dark=()):
    box(x, 5, -.5, w, 10, H+.5, m); box(x, -.10, H-.45, w+.05, .5, .5, TRIM, .04); box(x, -.02, H-.95, w, .24, .16, TRIM); [box(x-w/2+.25+i*w/int(w/.55), -.2, H-.75, .18, .3, .3, TRIM) for i in range(int(w/.55))]; box(x, -.10, H+.05, w, .55, .20, SNOW, .06); box(x, 5, H, w, 10, .22, SNOW, .06)
    b = 4.5 if shop else 1.3
    for f in range(floors):
        for i in range(n):
            X = x+(i-(n-1)/2)*w/n; z = b+f*3.35; name = f'{k}{f}{i}'; on = LIT and name not in dark; window(X, 0, z, 1.05, 1.85, TRIM, on, STONE, 14 if on else 0, (0, 1), name); box(X, -.08, z+2.05, 1.5, .22, .30, STONE, .02); box(X, -.20, z-.0, 1.4, .26, .09, SNOW, .03)
block(5.6, 8.4, 14.6, RED, 'a', 3, 3, True); block(-2.6, 7.8, 13.6, BROWN, 'b', 4, 3); block(-10.6, 8, 15.2, ROSE, 'c', 4, 3); block(-18.8, 8.2, 13.8, RED, 'd', 4, 3); block(13.9, 8, 13.9, ROSE, 'e', 4, 3); block(21.9, 8, 15, BROWN, 'f', 4, 3); block(-27, 8, 14.8, BROWN, 'g', 4, 3)
# ---- the bakery
box(5.6, -.12, .1, 7.9, .3, 3.9, SHOP, .03); box(5.6, -.32, 3.25, 7.9, .22, .72, SHOP, .03); box(5.6, -.45, 3.95, 8.1, .5, .12, SHOP, .02); box(5.6, -.47, 4.05, 8.1, .5, .12, SNOW, .04); box(5.6, -.45, 3.36, 4.6, .03, .06, GOLD); box(5.6, -.45, 3.82, 4.6, .03, .06, GOLD)
def pane(x, w, z, H, k):
    INS = mat('inside', (.30, .17, .08), .9, 0, 1.15 if LIT else .0, (1, .56, .20)); box(x, -.285, z, w, .04, H, INS); mesh('p', [(x-w/2, -.62, z), (x+w/2, -.62, z), (x+w/2, -.28, z), (x-w/2, -.28, z)], [(0, 1, 2, 3)], CREAM)
    for s in (-1, 1): box(x+s*w/2, -.45, z, .10, .38, H, SHOP)
    box(x, -.45, z+H, w+.1, .38, .1, SHOP); box(x, -.45, z-.14, w+.2, .42, .14, SHOP); box(x, -.72, z-.10, w+.2, .14, .07, SNOW, .02)
    WIN.append((k, [(x-w/2, -.6, z), (x+w/2, -.6, z), (x+w/2, -.6, z+H), (x-w/2, -.6, z+H)]))
    if LIT: lamp((x, -1.25, z+H*.6), 95, (1, .56, .20), .35)
pane(3.55, 2.7, .95, 2.1, 'shop0'); pane(7.75, 2.7, .95, 2.1, 'shop1'); box(5.65, -.30, .15, 1.15, .08, 2.9, SHOP, .02); pane(5.65, .78, 1.15, 1.75, 'door')
def loaf(x, y, z, L, r, t=0): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1); me = bpy.data.meshes.new('l'); [setattr(f, 'smooth', True) for f in bm.faces]; bm.to_mesh(me); bm.free(); me.materials.append(CRUST); o = link(bpy.data.objects.new('l', me)); o.location = (x, y, z); o.scale = (L, r, r*.75); o.rotation_euler.z = t
for c in (3.55, 7.75):
    for j, z in enumerate((.98, 1.62, 2.26)):
        j and box(c, -.44, z-.06, 2.6, .28, .05, CREAM); [loaf(c-1.05+i*.42, -.46, z+.13, .20, .15, random.uniform(-.3, .3)) for i in range(6)]
for i in range(14): x = 1.65+i*.61; mesh('awn', [(x-.305, -.45, 3.28), (x+.305, -.45, 3.28), (x+.305, -1.75, 2.72), (x-.305, -1.75, 2.72), (x+.305, -1.77, 2.50), (x-.305, -1.77, 2.50)], [(0, 1, 2, 3), (3, 2, 4, 5)], STRIPE if i % 2 else CREAM)
box(-2.6, -.05, .1, 1.6, .3, 3.0, STONE, .03); box(-2.6, -.18, .1, 1.1, .15, 2.4, SHOP, .02); [box(-2.6, -.5-.3*j, .1, 2, .4, .45-.15*j, STONE, .02) for j in range(3)]; box(13.9, -.05, .1, 1.6, .3, 3.0, STONE, .03); box(13.9, -.18, .1, 1.1, .15, 2.4, STRIPE, .02)
# fire stairs, a lamp and a handcart
for f in range(4):
    z = 4.2+f*3.35-3.2+3.0; z = 1.0+f*3.35
    if f: box(-10.6, -.62, z, 4.4, 1.1, .07, IRON); box(-10.6, -.62, z+.07, 4.3, 1.0, .07, SNOW, .03); [rod((-12.8+i*.4, -1.15, z), (-12.8+i*.4, -1.15, z+.95), .018, IRON) for i in range(12)]; rod((-12.8, -1.15, z+.95), (-8.4, -1.15, z+.95), .03, IRON)
    if f > 1: [rod((-12.4, y, z-3.3), (-9.2, y, z), .035, IRON) for y in (-.95, -.45)]
def post(x, y, k): streetlamp(x, y, .2, IRON, LIT or MODE == 'dusk', 3.9, 210); WIN.append((k, [(x-.25, y, 4.1), (x+.25, y, 4.1), (x+.25, y, 4.7), (x-.25, y, 4.7)]))
post(.6, -3.0, 'lamp0'); post(-17, -3.0, 'lamp1'); post(17.8, -3.0, 'lamp2')
c = link(bpy.data.objects.new('cart', None)); c.location = (9.9, -4.5, .16); c.rotation_euler.z = .12; WOOD = mat('wood', (.24, .13, .065), .85); box(0, 0, .75, 2.4, 1.2, .1, WOOD, parent=c); box(0, -.6, .8, 2.4, .06, .4, SHOP, parent=c); box(0, .6, .8, 2.4, .06, .4, SHOP, parent=c); box(0, 0, 1.0, 2.3, 1.1, .22, SNOW, .08, c); [rod((1.1, s*.5, .85), (2.9, s*.5, 1.0), .04, WOOD, parent=c) for s in (-1, 1)]
for s in (-1, 1): tube([(-.1+.62*math.cos(a*.262), s*.70, .62+.62*math.sin(a*.262)) for a in range(24)], .045, WOOD, c, True); [rod((-.1, s*.70, .62), (-.1+.6*math.cos(a*.785), s*.70, .62+.6*math.sin(a*.785)), .025, WOOD, parent=c) for a in range(8)]
if MODE == 'dusk': heavens('night', 1.6); sun((-500, -700, 800), .45, (.55, .68, 1), .5)
else: heavens('dawn', .75, seed=5.5); sun((-700, -500, 520), 1.3, (.95, .72, .70), .5)
cam = camera((-3.6, -15.4, 2.5), (3.0, 0, 4.9), 25); done(cam, .7 if MODE == 'dusk' else -.3, {}, (), ())
