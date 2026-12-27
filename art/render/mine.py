# A tin mine on a Cornish cliff at sunset: an engine house, its round stack, and another along the coast. Imagined.
from place import *
begin(5); AIR = (.045, .06, .10) if NIGHT else (.64, .43, .35)
TURF = slope('turf', (.21, .19, .06), (.11, .13, .04), (.15, .12, .10), (.045, .042, .042), .60, .80, .25); air(TURF, AIR, 60, 1500, .7)
GRANITE = courses('granite', (.36, .33, .29), (.24, .22, .20), (.13, .12, .11), .62, .27, .02, .9, .6, .45); BRICK = courses('brick', (.36, .13, .07), (.27, .09, .055), (.16, .12, .10), .24, .08, .010, .9, .4, .4); SLATE = courses('slate', (.12, .12, .14), (.08, .085, .10), (.03, .03, .035), .5, .22, .01, .6, .4, .4)
WOOD = mat('wood', (.10, .065, .04), .85); IRON = mat('iron', (.03, .03, .033), .5); FRAME = mat('frame', (.40, .38, .33), .8); STONE = mat('stone', (.23, .20, .17), .9, vary=(.09, .08, .07), scale=1.8, bump=.6); SPOIL = mat('spoil', (.30, .19, .12), 1, vary=(.17, .12, .09), scale=.4, bump=.9, bscale=3)
def edge(y): return -9+.16*y+9*math.sin(y*.030+.5)+7*fbm(y*.03, 1)
def h(x, y):
    d = x-edge(y); s = smooth(-20, 4, d+3*fbm(x*.10, y*.10, 4)); top = 27+2.4*fbm(x*.016, y*.016, 2)+.05*max(0, d)+.4*fbm(x*.12, y*.12, 5)
    z = -3+s*(top+3)+(1-abs(2*s-1))*5*fbm(x*.07, y*.07, 8); k = smooth(17, 9, math.hypot(x-20, y-40)); return z*(1-k)+27.6*k
ground(-70, 190, -34, 330, 430, 540, h, TURF); ground(185, 700, 40, 700, 150, 190, h, TURF); ground(20, 700, 329, 700, 190, 110, h, TURF)
sea(-900, -100, 90, 24, .4, 3, (.012, .035, .045), .07, res=9, wind=6, bump=.22)
far = mat('farsea', (.012, .035, .045), .12, bump=.3, bscale=.25); air(far, (.05, .07, .12) if NIGHT else (.62, .41, .33), 900, 9000, .55); mesh('far', [(-20000, 1500, -.1), (20000, 1500, -.1), (20000, 30000, -.1), (-20000, 30000, -.1)], [(0, 1, 2, 3)], far)
mesh('plain', [(60, 300, 9), (5000, 300, 9), (5000, 1600, 14), (260, 1600, 14)], [(0, 1, 2, 3)], TURF)
HEAD = slope('head', (.13, .13, .06), (.09, .09, .05), (.12, .10, .09), (.05, .05, .05), .6, .85, .02); air(HEAD, (.05, .065, .11) if NIGHT else (.56, .38, .34), 400, 4200, .82)
ground(-260, 2600, 900, 2300, 220, 110, lambda x, y: -8+(78+22*fbm(x*.004, y*.004, 3))*smooth(880, 1120, y)*smooth(-170+.32*(y-900), 110+.32*(y-900), x+60*fbm(y*.006, x*.003, 6)), HEAD)
def engine(x, y, z, w, d, H, k, near):  # the thick bob wall faces the camera; k marks which windows are named
    box(x, y+d/2, z-2, w, d, H+2, GRANITE, .05); roof(x-w/2, x+w/2, y, y+d, z+H, w*.40, SLATE, .3, 'y'); gable(x-w/2, x+w/2, y, z+H, w*.40, GRANITE); gable(x-w/2, x+w/2, y+d-.2, z+H, w*.40, GRANITE)
    for i, q in enumerate((1.0, 5.1, 9.0)):
        ww = 1.5 if i < 2 else 1.25; window(x, y, z+q, ww, 2.3 if i < 2 else 1.7, FRAME, LIT, GRANITE, 60 if near else 0, (1, 2), f'{k}{i}'); rod((x, y+.1, z+q+(2.45 if i < 2 else 1.85)), (x, y-.10, z+q+(2.45 if i < 2 else 1.85)), ww*.62, BRICK)
    sx, sy = x+w/2+.9, y+d-1; rod((sx, sy, z-2), (sx, sy, z+H*1.02), 1.75, GRANITE, 1.32); rod((sx, sy, z+H*1.02), (sx, sy, z+H*1.62), 1.28, BRICK, .98); rod((sx, sy, z+H*1.62), (sx, sy, z+H*1.66), 1.18, BRICK); rod((sx, sy, z+H*1.60), (sx, sy, z+H*1.665), .75, IRON); return (sx, sy, z+H*1.7)
POT = [engine(20, 40, 27.6, 6.6, 8.6, 12.4, 'a', True)]
# the bob, its rod, and the headframe over the shaft
box(16.1, 47, 37.2, 4.4, .7, 1.1, IRON, .1); rod((14.2, 47, 37.4), (14.2, 47, 26), .16, WOOD)
for a, b in (((11.2, 45, 26.5), (13.9, 47, 40.2)), ((16.9, 45, 26.5), (14.5, 47, 40.2)), ((11.2, 49, 26.5), (13.9, 47, 40.2)), ((16.9, 49, 26.5), (14.5, 47, 40.2)), ((11.9, 45.5, 30.5), (16.2, 45.5, 30.5)), ((12.7, 46.2, 34.5), (15.6, 46.2, 34.5))): rod(a, b, .17, WOOD)
for dx in (-.3, .3): rod((14.2+dx, 46.9, 40.2), (14.2+dx, 47.1, 40.2), .75, IRON)
box(28.6, 41, 27.0, 7.0, 6, 3.4, GRANITE, .05); roof(25.1, 32.1, 38, 44, 30.4, 1.9, SLATE); window(28.4, 38, 28.2, 1.1, 1.2, FRAME, LIT, GRANITE, 30, (1, 1), 'boiler')
for i in range(5): X = 42+i*1.0; ground(40, 66, 50, 76, 60, 60, lambda x, y: h(x, y)-1+max(0, 6.5-.62*math.hypot((x-53)*.75, y-63))+.5*fbm(x*.5, y*.5, 7), SPOIL) if i == 0 else None
ex, ey = 88, 190; POT.append(engine(ex, ey, h(ex, ey)-.5, 6.4, 8, 11.5, 'b', False))
stones = [stone(STONE, i) for i in range(9)]
def dyke(p, q):
    p, q = Vector(p), Vector(q); n = int((q-p).length/.40)
    for i in range(n):
        u = i/n; x, y = p.x+(q.x-p.x)*u+.8*fbm(u*3, p.x), p.y+(q.y-p.y)*u+.8*fbm(u*3, p.y, 4)
        for k in range(3): scatter(stones, [(x+random.uniform(-.15, .15), y+random.uniform(-.18, .18), h(x, y)+.12+k*.28, random.uniform(.18, .30), random.uniform(0, 6))])
dyke((3, -8), (30, 14)); dyke((30, 14), (66, 12)); dyke((44, 70), (120, 90))
STRAW = mat('blade', (.46, .35, .15), 1); GREEN = mat('blade', (.20, .23, .06), 1); HEATH = mat('blade', (.26, .12, .16), 1); GORSE = mat('blade', (.44, .32, .05), 1)
tg = [tuft(STRAW, 26, .55, .26) for _ in range(4)]+[tuft(GREEN, 30, .40, .3) for _ in range(5)]; hg = [tuft(HEATH, 46, .42, .42, .03) for _ in range(4)]; gg = [tuft(GORSE, 60, .8, .6, .035) for _ in range(3)]
CAM = Vector((4, -28, 33.2)); P = [[], [], []]
for _ in range(26000):
    r = 5+80*random.random()**1.6; t = math.radians(random.uniform(40, 128)); x, y = CAM.x+r*math.cos(t), CAM.y+r*math.sin(t); z = h(x, y)
    if x-edge(y) < 1 or (13 < x < 34 and 37 < y < 52): continue
    f = fbm(x*.09, y*.09, 11)+random.uniform(-.18, .18); P[1 if f > .25 else 2 if f < -.62 else 0].append((x, y, z-.03, random.uniform(.7, 1.5), random.uniform(0, 6)))
for a, b in zip((tg, hg, gg), P): scatter(a, b)
if NIGHT: heavens('night'); sun((-500, -700, 800), .55, (.52, .66, 1), .3)
else: heavens('sunset'); sun((900, 9000, 900), 8, (1, .58, .28), .03); sun((-700, -700, 600), 3.0, (1, .80, .66), .6)
cam = camera(CAM, (12.5, 40, 36.2), 34); done(cam, .55 if NIGHT else .3, {'pots': POT, 'horizon': [(900, 29000, 0)]}, ('blade',), ('sea', 'farsea'))
