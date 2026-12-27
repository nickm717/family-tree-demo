# Red fishermen's cabins on posts over still water, under steep snowy mountains, on a winter evening. Imagined.
from place import *
begin(21); AIR = (.05, .075, .14) if NIGHT else (.50, .46, .56)
SNOW = mat('snow', (.80, .82, .88), .75, vary=(.68, .72, .82), scale=.5, bump=.25, bscale=2); RED = courses('red', (.40, .045, .030), (.33, .036, .026), (.09, .012, .01), 7, .17, .014, .8, .5, .3); TRIM = mat('trim', (.74, .73, .69), .8); STICK = mat('stick', (.15, .12, .095), .9, vary=(.06, .05, .045), scale=2); PLANK = mat('plank', (.26, .22, .18), .9, vary=(.15, .125, .105), scale=2); DOOR = mat('door', (.10, .10, .11), .7); BRICK = mat('brick', (.24, .09, .06), .9)
PEAK = slope('peak', (.80, .82, .88), (.68, .72, .82), (.105, .105, .125), (.040, .042, .055), .36, .56, .006, .8, .05); air(PEAK, AIR, 300, 4200, .72)
SHORE = slope('shore', (.80, .82, .88), (.68, .72, .82), (.085, .08, .08), (.03, .03, .033), .62, .80, .25)
def ridge(x, y, s, o=5): return 1-abs(noise.fractal(Vector((x, y, s)), 1.0, 2.1, o))*1.7
def tops(x, y):
    e = smooth(520, 1250, y)*(1-smooth(1700, 2300, y)); r = max(0, ridge(x*.0021, y*.0017, 3, 6)); spire = max(H*max(0, 1-(math.hypot((x-a)*.9, (y-b)*.8)/w))**1.25 for a, b, w, H in ((-330, 1350, 560, 640), (190, 1300, 520, 800), (640, 1450, 620, 900), (1100, 1300, 520, 620), (-900, 1500, 560, 560))); return -12+e*(80*r+.60*spire*(.55+.62*r))+26*e*fbm(x*.012, y*.012, 7)
ground(-1500, 1700, 500, 2300, 700, 340, tops, PEAK)
def h(x, y): d = x-(17-.10*(y-10)+5*fbm(y*.05, 2)); s = smooth(-7, 26, d); return -3+s*10+1.5*fbm(x*.09, y*.09, 5)*(.3+s)+.4*fbm(x*.4, y*.4, 6)
ground(-60, 150, -20, 160, 300, 260, h, SHORE)
def skerry(x, y): return -2+4.6*max(0, 1-(((x+58)/46)**2+((y-150)/26)**2))+1.6*fbm(x*.06, y*.06, 4)
ground(-125, 10, 110, 190, 130, 80, skerry, SHORE)
sea(-700, -100, 90, 17, .05, 3, (.010, .026, .040), .05, res=8, wind=3, bump=.10)
def cabin(x, y, w, d, H, z, k, wins=3, turned=False):
    for i in range(int(w/1.5)+1):
        for j in range(3): X, Yy = x-w/2+.2+i*(w-.4)/int(w/1.5), y-1.3+j*(d+1)/2; rod((X, Yy, min(h(X, Yy), z)-.6), (X+random.uniform(-.06, .06), Yy, z), .12, STICK, .10)
        if i: X = x-w/2+.2+i*(w-.4)/int(w/1.5); rod((X-1.4, y-1.3, z-1.9), (X, y-1.3, z-.2), .06, STICK)
    for i in range(int((w+1.2)/.24)): box(x-w/2-.6+i*.24, y+d/2-.8, z-.10, .22, d+1.9, .10, PLANK)
    for i in range(int((w+1)/.24)): box(x-w/2-.5+i*.24, y-1.0, z, .22, 1.1, .05, SNOW, .02) if random.random() < .55 else None
    box(x, y+d/2, z, w, d, H, RED); al = 'y' if turned else 'x'; rise = (w if turned else d)*.40; o = roof(x-w/2, x+w/2, y, y+d, z+H, rise, STICK, .3, al); snowcap(roof(x-w/2, x+w/2, y, y+d, z+H+.16, rise, SNOW, .26, al), SNOW, .24)
    if turned: gable(x-w/2, x+w/2, y, z+H, rise, RED); gable(x-w/2, x+w/2, y+d-.2, z+H, rise, RED); window(x, y, z+H+.35, .7, .85, TRIM, LIT, TRIM, 8, (1, 1), k+'t')
    else:
        for s in (-1, 1): X = x+s*w/2; mesh('g', [(X, y, z+H), (X, y+d, z+H), (X, y+d/2, z+H+rise)], [(0, 1, 2)], RED)
    for s in (-1, 1): box(x+s*w/2, y-.03, z, .16, .1, H, TRIM)
    for i in range(wins):
        X = x+(i-(wins-1)/2)*w/wins
        if i == wins//2 and wins > 2: box(X, y-.05, z, 1.1, .12, 2.05, TRIM, .02); box(X, y-.09, z, .86, .1, 1.9, DOOR, .02)
        else: window(X, y, z+.85, .85, 1.05, TRIM, LIT, TRIM, 14, (1, 1), k+str(i))
    c = x+w*.22; box(c, y+d*.5, z+H+rise-.8, .55, .55, 1.6, BRICK, .02); box(c, y+d*.5, z+H+rise+.8, .6, .6, .14, SNOW, .04); return (c, y+d*.5, z+H+rise+1)
POT = [cabin(11.5, 14, 7.8, 6, 2.7, 1.7, 'a'), cabin(21.8, 21, 6, 7.4, 3.3, 2.1, 'b', 2, True), cabin(15.5, 38, 8, 6, 2.8, 1.8, 'c'), cabin(27.0, 47, 6, 7, 3.4, 3.2, 'd', 2, True), cabin(13.5, 66, 7.6, 6, 2.8, 1.8, 'e')]
def rowboat(x, y, turn, z=.02):
    V, F = [], []; n = 16
    for i in range(n+1): u = i/n*2-1; w = .85*(1-abs(u)**2.4)**.75+.02; q = .5+.55*abs(u)**2.6; V += [(u*2.9, -w, q), (u*2.3, -w*.5, -.15), (u*2.3, w*.5, -.15), (u*2.9, w, q)]
    for i in range(n):
        for k in range(3): a = i*4+k; F.append((a, a+4, a+5, a+1))
    o = mesh('boat', V, F, PLANK); d = o.modifiers.new('s', 'SOLIDIFY'); d.thickness = .06; o.location = (x, y, z); o.rotation_euler.z = turn; box(0, 0, .25, .3, 1.4, .05, STICK, parent=o); box(1.1, 0, .28, .3, 1.2, .05, STICK, parent=o)
rowboat(3.2, 8.5, .25); rowboat(5.6, 28, -.2); rod((6.0, 9.4, -2), (6.0, 9.4, 1.5), .12, STICK)
if NIGHT: heavens('night', 1.1); sun((-700, -600, 800), 1.1, (.55, .70, 1), .3)
else: heavens('winter', 1.05, seed=3.3); sun((-900, 500, 260), 2.6, (1, .62, .52), .05); sun((-300, -900, 700), 1.5, (.72, .82, 1), .6)
cam = camera((-3, -15, 5.0), (8.2, 20, 8.4), 27); done(cam, .45 if NIGHT else .35, {'pots': POT}, (), ('sea',))
