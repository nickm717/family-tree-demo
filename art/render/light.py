# A lighthouse at the mouth of a harbour, and a steamer coming in at first light. Imagined.
from place import *
begin(8); AIR = (.045, .06, .10) if NIGHT else (.62, .47, .46)
ROCK = mat('rock', (.33, .29, .26), .85, vary=(.13, .12, .115), scale=.5, bump=1, bscale=1.1); WET = mat('wet', (.05, .048, .046), .35, vary=(.022, .024, .024), scale=.5, bump=.7, bscale=2)
WHITE = mat('white', (.74, .72, .67), .8, vary=(.55, .53, .49), scale=.6, bump=.15); RED = mat('red', (.42, .045, .03), .6); IRON = mat('iron', (.05, .05, .055), .5); TRIM = mat('trim', (.30, .05, .035), .7); SLATE = mat('slate', (.085, .085, .095), .8); GRASS = mat('turf', (.20, .20, .07), 1, vary=(.10, .12, .04), scale=.4, bump=.6, bscale=5)
def h(x, y):  # a bald granite point, rising to the right
    e = x-(-2+.30*(y-6)+7*fbm(y*.05, 2)+.010*(y-30)**2); s = smooth(-9, 24, e); return -4+s*11.5+1.6*fbm(x*.07, y*.07, 3)*s+1.5*abs(fbm(x*.16, y*.11, 5))+.45*fbm(x*.6, y*.45, 9)-.9*max(0, fbm(x*.35, y*.12, 14))
def f(x, y): z = h(x, y); k = smooth(13, 7, math.hypot(x-19.5, y-31)); return z*(1-k)+8.2*k
ground(-60, 110, -30, 120, 360, 320, f, ROCK); ground(-60, 110, -30, 120, 360, 320, lambda x, y: f(x, y)+.12*smooth(2.4, .4, f(x, y))-.02-.3*smooth(1.8, 2.6, f(x, y)), WET); ground(0, 110, -30, 120, 260, 260, lambda x, y: f(x, y)+.10 if fbm(x*.08, y*.08, 12)*7+f(x, y) > 8.4 else -9, GRASS)
sea(-900, -100, 90, 24, .5, 3, (.014, .040, .050), .07, res=9, wind=6, bump=.22)
far = mat('farsea', (.014, .040, .050), .12, bump=.3, bscale=.25); air(far, (.05, .07, .12) if NIGHT else (.66, .48, .45), 900, 9000, .55); mesh('far', [(-20000, 1500, -.1), (20000, 1500, -.1), (20000, 30000, -.1), (-20000, 30000, -.1)], [(0, 1, 2, 3)], far)
# ---- the tower: eight-sided, white, with a red lantern
X, Y, Z = 19.5, 31, 8.0; rod((X, Y, Z), (X, Y, Z+15), 3.3, WHITE, 2.1, seg=8); rod((X, Y, Z+15), (X, Y, Z+15.5), 2.1, RED, 2.9, seg=8); rod((X, Y, Z+15.5), (X, Y, Z+15.7), 2.95, RED, seg=8)
for i in range(16): a = i*.3927; p = (X+2.8*math.cos(a), Y+2.8*math.sin(a)); rod((*p, Z+15.7), (*p, Z+16.7), .035, IRON)
for q in (16.2, 16.7): tube([(X+2.8*math.cos(i*.3927), Y+2.8*math.sin(i*.3927), Z+q) for i in range(16)], .035, IRON, closed=True)
rod((X, Y, Z+15.7), (X, Y, Z+16.6), 1.6, RED, seg=8); LAMP = mat('flame', (.9, .8, .55), .3, 0, 9 if LIT else 0, (1, .72, .34)); rod((X, Y, Z+16.6), (X, Y, Z+18.5), 1.2, LAMP if LIT else mat('pane', (.05, .07, .09), .05), seg=8)
for i in range(8): a = i*.785; rod((X+1.5*math.cos(a), Y+1.5*math.sin(a), Z+16.6), (X+1.5*math.cos(a), Y+1.5*math.sin(a), Z+18.6), .06, IRON)
rod((X, Y, Z+18.5), (X, Y, Z+19.9), 1.95, RED, .15, seg=8); rod((X, Y, Z+19.8), (X, Y, Z+20.5), .16, IRON); WIN.append(('lamp', [(X-1.3, Y-1.3, Z+16.6), (X+1.3, Y-1.3, Z+16.6), (X+1.3, Y-1.3, Z+18.5), (X-1.3, Y-1.3, Z+18.5)]))
if LIT: lamp((X-1, Y-3.6, Z+17.4), 900, (1, .66, .32), .5)
for q in (3.4, 9.2): window(X-.35, Y-3.05+q*.074, Z+q, .75, 1.15, TRIM, LIT, TRIM, 12, (1, 1), f'tower{int(q)}')
# ---- the keeper's house
hx, hy, hz = 30.5, 33, 7.6; box(hx, hy, hz-2, 10, 6.4, 5.4, WHITE, .02); roof(hx-5, hx+5, hy-3.2, hy+3.2, hz+3.4, 2.7, SLATE, .3)
for s in (-1, 1): X0 = hx+s*5; mesh('g', [(X0, hy-3.2, hz+3.4), (X0, hy+3.2, hz+3.4), (X0, hy, hz+6.0)], [(0, 1, 2)], WHITE)
for i, dx in enumerate((-3.4, 3.2)): window(hx+dx, hy-3.2, hz+1.0, 1.05, 1.4, TRIM, LIT, TRIM, 26, (1, 1), f'house{i}')
box(hx-.3, hy-3.25, hz-.1, 1.1, .15, 2.2, RED, .02); POT = [chimney(hx+1.5, hy, hz+5.4, 1.4, mat('brick', (.30, .11, .07), .9), RED, 2)]
for i in range(26): x = 6+i*1.35; z = f(x, 24-.10*x); rod((x, 24-.1*x, z-.2), (x, 24-.1*x, z+1.0), .06, WHITE); rod((x, 24-.1*x, z+.85), (x+1.35, 24-.1*x-.135, f(x+1.35, 24-.1*x-.135)+.85), .035, WHITE)
# ---- the steamer, a mile off, bow to the left
S = link(bpy.data.objects.new('ship', None)); S.location = (-14, 330, 0); S.rotation_euler.z = math.radians(-16); HULL = mat('hull', (.030, .030, .034), .6); DECK = mat('deck', (.40, .33, .24), .8); BUFF = mat('buff', (.52, .20, .07), .7); air(HULL, AIR, 150, 1500, .8); air(DECK, AIR, 150, 1500, .8); air(BUFF, AIR, 150, 1500, .8)
V, F = [], []; n = 40; L = 62
for i in range(n+1):
    u = i/n*2-1; w = 6.2*(1-abs(u)**(3.2 if u > 0 else 2.6))**.7+.05; sh = 6.2+2.2*u*u; V += [(u*L, -w, sh), (u*L*.95, -w*.8, -1), (u*L*.95, w*.8, -1), (u*L, w, sh)]
for i in range(n): a = i*4; F += [(a, a+4, a+5, a+1), (a+2, a+6, a+7, a+3), (a+3, a+7, a+4, a)]
mesh('hull', V, F, HULL, True, S); box(2, 0, 6, 62, 7.4, 2.7, DECK, .1, S); box(-8, 0, 8.6, 20, 6.4, 2.4, DECK, .1, S); rod((4, 0, 8), (2.6, 0, 21), 2.2, BUFF, 2.1, S); rod((2.65, 0, 20), (2.4, 0, 22.5), 2.2, HULL, 2.2, S)
for x, q in ((-40, 34), (-15, 36), (24, 36), (44, 31)):
    rod((x, 0, 6), (x+1.4, 0, q), .38, DECK, .16, S)
    for s in (-1, 1): rod((x+1.3, 0, q-6), (x-7, s*5, 7), .06, HULL, parent=S); rod((x+1.3, 0, q-6), (x+8, s*5, 7), .06, HULL, parent=S)
rod((-61, 0, 8.5), (-72, 0, 12), .3, DECK, .12, S); GL = glass(LIT)
if LIT: GL.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 4
for i in range(27): box(-27+i*2.15, -3.75, 7.2, .8, .1, .9, GL, 0, S)
for i in range(38): u = -46+i*2.5; box(u, -6.2*(1-abs(u/L)**2.8)**.7-.04, 4.2, .55, .1, .55, GL, 0, S)
bpy.context.view_layer.update(); at = lambda *p: tuple(S.matrix_world @ Vector(p)); WIN.append(('ship', [at(-48, -6.3, 4), at(48, -6.3, 4), at(48, -6.3, 8.4), at(-48, -6.3, 8.4)]))
STRAW = mat('blade', (.42, .34, .15), 1); tg = [tuft(STRAW, 26, .5, .26) for _ in range(4)]; CAM = Vector((-1, -26, 9.4)); pts = []
for _ in range(9000):
    x, y = random.uniform(-5, 60), random.uniform(-22, 60); z = f(x, y)
    if fbm(x*.08, y*.08, 12)*7+z > 8.4 and math.hypot(x-X, y-Y) > 4 and not (25 < x < 36 and 29 < y < 37): pts.append((x, y, z+.05, random.uniform(.6, 1.3), random.uniform(0, 6)))
scatter(tg, pts)
if NIGHT: heavens('night'); sun((-500, -700, 800), .6, (.52, .66, 1), .3)
else: heavens('dawn', 1., seed=4.2); sun((-6000, 5000, 1300), 5.5, (1, .60, .38), .03); sun((-300, -900, 600), 2.0, (.95, .85, .95), .6)
cam = camera(CAM, (8, 31, 14.2), 29); done(cam, .6 if NIGHT else .35, {'pots': POT, 'funnel': [at(2.4, 0, 23.5)], 'lamp': [(X, Y-1.3, Z+17.5)], 'horizon': [(-6000, 29000, 0)]}, ('blade',), ('sea', 'farsea'))
