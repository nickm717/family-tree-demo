# A clapboard house on a steep street above a harbour, on a summer evening: seven windows. Imagined.
from place import *
begin(12); AIR = (.05, .065, .11) if NIGHT else (.62, .46, .40)
def boards(name, c): return courses(name, c, tuple(v*.9 for v in c), tuple(v*.35 for v in c), 9, .16, .014, .8, .5, .22)
OCHRE = boards('ochre', (.56, .30, .085)); BLUE = boards('blue', (.13, .24, .30)); CREAM = boards('cream', (.60, .54, .42)); REDB = boards('redb', (.34, .075, .05)); GREENB = boards('greenb', (.17, .26, .17))
TRIM = mat('trim', (.70, .67, .60), .8); SHINGLE = courses('shingle', (.13, .115, .11), (.085, .08, .08), (.03, .03, .03), .26, .16, .012, .9, .5, .4); STONE = courses('stone', (.25, .23, .21), (.17, .16, .15), (.07, .065, .06), .7, .3, .02, .9, .6, .4); BRICK = mat('brick', (.30, .10, .065), .9); DOOR = mat('door', (.05, .13, .10), .5); IRON = mat('iron', (.03, .03, .035), .5); BARK = mat('bark', (.10, .075, .055), .95, bump=.6); LEAF = mat('leaf', (.10, .17, .04), .8, vary=(.05, .10, .025), scale=.8); PATH = courses('path', (.30, .28, .25), (.23, .215, .20), (.10, .095, .09), 1.6, 1.1, .02, .7, .3, .4, True)
DIRT = mat('dirt', (.30, .24, .175), .95, vary=(.20, .16, .12), scale=.5, bump=.7, bscale=3); GRASS = mat('turf', (.16, .20, .06), 1, vary=(.09, .13, .035), scale=.5, bump=.5, bscale=5)
g = lambda x: .105*(x-6)  # the street climbs to the right
def h(x, y): return g(x)-(max(0, y-13)*.27+0 if y > 13 else 0)+.05*fbm(x*.4, y*.4)
ground(-70, 60, -30, -4.6, 220, 60, lambda x, y: h(x, y)-.12+.03*fbm(x*1.5, y*.7, 3), DIRT); ground(-70, 60, -4.6, -2.2, 160, 6, lambda x, y: g(x)+.02, PATH); ground(-70, 60, -2.2, 110, 160, 130, h, GRASS)
for i in range(70): x = -40+i*1.4; box(x, -4.65, g(x)-.2, 1.42, .22, .26, STONE, .02)
def house(x, w, d, H, rise, m, k, bays, floors=2, y=0, along='x', lit=True, extra=0):
    z = g(x+w/2)+.35; box(x, y+d/2, z-3, w+.1, d+.1, 3, STONE); box(x, y+d/2, z, w, d, H, m); roof(x-w/2, x+w/2, y, y+d, z+H, rise, SHINGLE, .35, along)
    if along == 'y': gable(x-w/2, x+w/2, y, z+H, rise, m); gable(x-w/2, x+w/2, y+d-.2, z+H, rise, m)
    else:
        for s in (-1, 1): X = x+s*w/2; mesh('g', [(X, y, z+H), (X, y+d, z+H), (X, y+d/2, z+H+rise)], [(0, 1, 2)], m)
    for s in (-1, 1): box(x+s*w/2, y-.03, z, .2, .12, H, TRIM)
    box(x, y-.05, z+H-.28, w+.3, .16, .3, TRIM)
    for fl in range(floors):
        for i, b in enumerate(bays[fl]):
            if b == 'd':
                box(x+(i-(len(bays[fl])-1)/2)*w/len(bays[fl]), y-.05, z, 1.35, .14, 2.55, TRIM, .02); X = x+(i-(len(bays[fl])-1)/2)*w/len(bays[fl]); box(X, y-.10, z, 1.0, .1, 2.1, DOOR, .02); [box(X, y-.45-.34*j, z-2, 1.7, .9, 2-.02-.19*j, STONE, .02) for j in range(5)]
            elif b: window(x+(i-(len(bays[fl])-1)/2)*w/len(bays[fl]), y, z+.95+fl*2.95, 1.0, 1.6, TRIM, LIT and lit, TRIM, 26, (0, 1), b)
    return z
z = house(9, 10.2, 7.6, 6.1, 3.0, OCHRE, 'h', [['down1', 'd', 'down2', 'down3'], ['up1', 'up2', 'up3']])
# the attic, in a dormer
q = z+6.35; box(9, 1.35, q-.1, 2.1, 2.6, 1.9, OCHRE); roof(7.95, 10.05, .05, 3.2, q+1.8, .95, SHINGLE, .22, 'y'); gable(7.95, 10.05, .05, q+1.8, .95, OCHRE); window(9, .05, q+.18, .95, 1.35, TRIM, LIT, TRIM, 16, (0, 1), 'attic')
POT = [chimney(12.6, 3.8, z+8.2, 1.9, BRICK, BRICK, 2, 1.1, .7)]
z2 = house(-2.6, 7.6, 8, 5.9, 3.1, BLUE, 'l', [['x0', 'x1', 'd'], ['x2', 'x3']], along='y'); POT.append(chimney(-4.6, 5, z2+7.4, 1.7, BRICK, BRICK, 2, 1., .6))
house(-12.2, 7.4, 8, 5.7, 2.6, CREAM, 'm', [['d', 'y0', 'y1'], ['y2', 'y3', 'y4']]); house(-22, 7.6, 8, 5.7, 3.0, REDB, 'n', [['z0', 'd', 'z1'], ['z2', 'z3']], along='y'); house(20.4, 8, 8, 6, 3.0, GREENB, 'r', [['w0', 'w1', 'd'], ['w2', 'w3']], along='y')
for i in range(9): x = 14.7+i*.22; box(x, -.6, g(x)+.1, .1, .05, 1.1, TRIM)
streetlamp(1.45, -4.1, g(1.45), IRON, LIT, 3.7, 120); WIN.append(('street', [(1.2, -4.1, g(1.45)+3.7), (1.7, -4.1, g(1.45)+3.7), (1.7, -4.1, g(1.45)+4.2), (1.2, -4.1, g(1.45)+4.2)]))
tree(17.3, -3.2, g(17.3), 8.2, BARK, LEAF, 6500, (3.1, 2.9, 2.7), .70, .16)
# the harbour, seen down the hill
sea(-700, 150, 90, 16, .12, 3, (.02, .045, .055), .08, res=8, wind=4, bump=.15, z=-27); far = mat('farsea', (.02, .045, .055), .12, bump=.2, bscale=.2); air(far, AIR, 300, 5000, .5); mesh('far', [(-9000, 1500, -27), (9000, 1500, -27), (9000, 9000, -27), (-9000, 9000, -27)], [(0, 1, 2, 3)], far)
HILL = mat('hill', (.07, .09, .055), 1, vary=(.04, .05, .035), scale=.01); air(HILL, AIR, 250, 2600, .85); ground(-1800, 1500, 1050, 1700, 160, 30, lambda x, y: -34+max(0, 1-((y-1370)/320)**2)*(68+44*fbm(x*.003, y*.003, 4)), HILL)
SPAR = mat('spar', (.10, .075, .055), .9); air(SPAR, AIR, 60, 900, .6)
for i in range(9):
    x, y = -118+i*21+random.uniform(-6, 6), 190+random.uniform(-20, 70); box(x, y, -27, 27, 6, 3.4, SPAR, .8)
    for dx in (-8, 0, 8): rod((x+dx, y, -24), (x+dx, y, 1+random.uniform(-4, 3)), .30, SPAR, .12); rod((x+dx-4, y, -8), (x+dx+4, y, -8), .13, SPAR)
if NIGHT: heavens('night'); sun((-500, -700, 800), .6, (.52, .66, 1), .3)
else: heavens('sunset', .95, seed=6.1); sun((-900, -500, 330), 6.5, (1, .60, .33), .03); sun((300, -900, 600), 1.6, (.9, .85, 1), .6)
cam = camera((-6.5, -21.5, 3.2), (3.6, 0, 4.7), 27); done(cam, .55 if NIGHT else .2, {'pots': POT}, ('leaf',), ('sea', 'farsea'))
