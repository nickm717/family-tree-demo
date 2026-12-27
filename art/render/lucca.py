# A stone farmhouse among cypresses and olives in the hills near Lucca, late on a summer day. Imagined.
from place import *
begin(52); AIR = (.05, .07, .12) if NIGHT else (.74, .60, .47)
WALLS = courses('walls', (.56, .42, .28), (.44, .33, .22), (.30, .23, .16), .55, .22, .02, .95, .6, .4); PLASTER = mat('plaster', (.62, .42, .24), .95, vary=(.50, .31, .17), scale=.6, bump=.4, bscale=3); TILE = courses('tile', (.48, .19, .10), (.35, .13, .075), (.14, .055, .035), .24, .42, .035, .9, .9, .4); SHUT = mat('shut', (.12, .19, .13), .8); FRAME = mat('frame', (.36, .27, .18), .85); STONE = mat('stone', (.46, .40, .32), .95, vary=(.28, .24, .19), scale=1.4, bump=.6); BARK = mat('bark', (.15, .12, .09), 1, bump=.7); CYP = mat('cyp', (.045, .085, .030), .9, vary=(.022, .045, .018), scale=1.2); OLIVE = mat('leaf', (.24, .29, .16), .8, vary=(.14, .18, .095), scale=.8); ROAD = mat('road', (.60, .48, .33), 1, vary=(.48, .37, .25), scale=.8, bump=.4)
HAY = mat('turf', (.46, .36, .12), 1, vary=(.27, .27, .08), scale=.09, bump=.5, bscale=4); air(HAY, AIR, 60, 900, .6)
path = lambda y: 1.5+9*math.sin(y*.036-.2)-.0*y+.10*y
def h(x, y): b = .8+6.2*smooth(-10, 60, y)+3.5*smooth(5, 70, x)+1.9*fbm(x*.016, y*.016, 2)-10*smooth(75, 190, y)+.10*fbm(x*.3, y*.3, 4); k = smooth(26, 13, math.hypot(x-20, (y-52)*1.1)); return b*(1-k)+9.0*k
ground(-130, 170, -26, 230, 380, 330, h, HAY); V, F = [], []
for i in range(260):
    y = -26+i*.42; c = path(y); w = 1.55
    for j in range(5): x = c+(j/2-1)*w; V.append((x, y, h(x, y)+.07-.05*(j in (1, 3))))
for i in range(259):
    for j in range(4): a = i*5+j; F.append((a, a+1, a+6, a+5))
mesh('road', V, F, ROAD, True)
# ---- the house: a square tower, a long wing and an outside stair
def shutters(x, y, z, w, H, k, spill=30):
    window(x, y, z, w, H, FRAME, LIT, STONE, spill, (1, 1), k)
    for s in (-1, 1): box(x+s*(w*.5+.36), y-.12, z+.05, .56, .08, H+.06, SHUT, .02)
Z = 8.9; box(24, 54, Z-2, 13, 8, 8.2, WALLS, .04); roof(17.5, 30.5, 50, 58, Z+6.2, 2.0, TILE, .55)
for s in (-1, 1): X = 24+s*6.5; mesh('g', [(X, 50, Z+6.2), (X, 58, Z+6.2), (X, 54, Z+8.2)], [(0, 1, 2)], WALLS)
box(15.2, 53.4, Z-2, 6, 7, 12.0, PLASTER, .04); T = Z+10.0; o = mesh('hip', [(11.6, 49.3, T-.1), (18.8, 49.3, T-.1), (18.8, 57.5, T-.1), (11.6, 57.5, T-.1), (15.2, 53.4, T+1.9)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], TILE); d = o.modifiers.new('s', 'SOLIDIFY'); d.thickness = .16; d.offset = -1
for i, x in enumerate((20.5, 24.2, 28)): shutters(x, 50, Z+3.7, .95, 1.45, f'w{i}')
shutters(28, 50, Z+.9, .95, 1.25, 'w3'); shutters(15.2, 49.9, Z+7.2, .95, 1.5, 't1'); shutters(15.2, 49.9, Z+3.9, .95, 1.5, 't0'); box(23.6, 49.95, Z, 1.9, .2, 2.7, STONE, .05); box(23.6, 49.86, Z, 1.4, .15, 2.4, SHUT, .03); box(15.2, 49.85, Z, 1.2, .15, 2.2, SHUT, .03)
POT = [chimney(27, 54, Z+7.6, 1.3, WALLS, TILE, 1, .9, .7)]
box(31.7, 52.5, Z-2, 2.4, 4.4, 4.6, WALLS, .04); mesh('lean', [(30.4, 50, Z+4.4), (33.3, 50, Z+2.6), (33.3, 55, Z+2.6), (30.4, 55, Z+4.4)], [(0, 1, 2, 3)], TILE)
def cypress(x, y, H, r):
    z = h(x, y)-.2; V, F = [], []; rod((x, y, z), (x, y, z+H*.2), r*.22, BARK)
    for _ in range(int(2600*H/9)):
        u = random.random()**.85; w = r*(math.sin(min(1, u*1.25+.10)*3.14*.5) if u < .35 else (1-((u-.35)/.65)**1.7)**.75+.02); a = random.uniform(0, 6.283); q = w*random.uniform(.72, 1.06)*(1+.14*math.sin(a*3+u*9)); p = Vector((x+q*math.cos(a), y+q*math.sin(a), z+H*(.05+.95*u))); s = random.uniform(.16, .36); t = Vector((-math.sin(a), math.cos(a), 0))*s*.45; up = Vector((math.cos(a)*.22, math.sin(a)*.22, 1))*s*1.3; i = len(V); V += [p-t, p+t, p+t*.4+up, p-t*.4+up]; F.append((i, i+1, i+2, i+3))
    mesh('cypress', V, F, CYP)
for y, s, H in ((9, 1, 7.4), (9, -1, 8.0), (16.5, -1, 8.6), (25, -1, 8.2), (33, -1, 9.0), (41, -1, 8.8)): cypress(path(y)+s*3.6, y, H*random.uniform(.92, 1.05), 1.02)
for x, y, H in ((35.5, 57, 12), (37.8, 59, 10.5), (9.0, 58, 11.5)): cypress(x, y, H, 1.2)
for x, y in ((-13, 14), (-20, 22), (-12, 27), (-22, 35), (-13, 42), (-30, 28), (-27, 46), (21, 17), (29, 24), (24, 31), (34, 33), (38, 20), (43, 42), (-36, 40)):
    x += random.uniform(-1, 1); y += random.uniform(-1, 1); tree(x, y, h(x, y)-.1, 3.3, BARK, OLIVE, 2300, (1.9, 1.9, 1.25), .52, .14)
stones = [stone(STONE, i) for i in range(8)]
for i in range(130):
    u = i/130; x, y = 9+34*u, 37-3*u+math.sin(u*7); [scatter(stones, [(x+random.uniform(-.1, .1), y+random.uniform(-.15, .15), h(x, y)+.1+k*.27, random.uniform(.19, .29), i+k)]) for k in range(3)] if abs(x-path(y)) > 2.2 else None
DRY = mat('blade', (.62, .46, .17), 1); GRN = mat('blade', (.27, .30, .08), 1); POP = mat('blade', (.58, .06, .025), 1); tg = [tuft(DRY, 28, .62, .28) for _ in range(5)]+[tuft(GRN, 26, .42, .3) for _ in range(3)]; pg = [tuft(POP, 7, .5, .3, .05) for _ in range(3)]; CAM = Vector((-6, -22, 7.6)); pts = [[], []]
for _ in range(21000):
    r = 4+70*random.random()**1.6; t = math.radians(random.uniform(35, 122)); x, y = CAM.x+r*math.cos(t), CAM.y+r*math.sin(t)
    if abs(x-path(y)) < 1.8 or math.hypot(x-21, y-52) < 14: continue
    pts[1 if fbm(x*.12, y*.12, 9) > .30 and random.random() < .20 else 0].append((x, y, h(x, y)-.03, random.uniform(.6, 1.3), random.uniform(0, 6)))
scatter(tg, pts[0]); scatter(pg, pts[1])
for i, (y0, a, col) in enumerate(((330, 60, (.20, .20, .08)), (800, 150, (.14, .17, .085)), (1700, 330, (.11, .14, .10)), (3600, 760, (.09, .11, .11)))):
    m = mat('hill', col, 1, vary=tuple(v*.6 for v in col), scale=.02/(i+1)); air(m, AIR, 150, 3600, .88); w = y0*1.5; ground(-w, w*1.3, y0, y0*1.7, 170, 40, lambda x, y: -40+math.sin((y-y0)/(y0*.7)*3.14)*(a*.62+a*.75*noise.fractal(Vector((x/y0*1.9, y/y0, i*7)), 1, 2.1, 5)+40)-(14 if i == 0 else 0), m)
if NIGHT: heavens('night'); sun((-500, -700, 800), .6, (.52, .66, 1), .3)
else: heavens('golden', 1.05, seed=2.6); sun((-900, 300, 330), 7.5, (1, .70, .38), .03); sun((-200, -900, 600), 1.6, (1, .88, .74), .6)
cam = camera(CAM, (7.6, 40, 12.8), 35); done(cam, .55 if NIGHT else -.08, {'pots': POT}, ('blade', 'leaf'), ())
