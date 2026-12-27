# Open boats drawn up on a snowy beach before the winter fishing, with a space where one more would be. Imagined.
from place import *
begin(33); AIR = (.05, .075, .14) if NIGHT else (.60, .50, .55)
TIMBER = mat('timber', (.27, .18, .105), .8, vary=(.15, .10, .06), scale=1.5); PITCH = mat('pitch', (.085, .055, .035), .6, vary=(.045, .032, .025), scale=1.5); STICK = mat('stick', (.20, .165, .135), .9, vary=(.09, .075, .065), scale=2); FISH = mat('fish', (.50, .44, .35), .8, vary=(.32, .27, .21), scale=6); ROPE = mat('rope', (.32, .26, .18), 1); SAIL = mat('sail', (.42, .15, .075), .9); IRON = mat('iron', (.03, .03, .035), .5)
SHORE = slope('shore', (.80, .82, .88), (.68, .72, .82), (.085, .08, .08), (.03, .03, .033), .60, .80, .3); PEAK = slope('peak', (.80, .82, .88), (.68, .72, .82), (.105, .105, .125), (.040, .042, .055), .50, .68, .003, .8, .03); air(PEAK, AIR, 900, 9000, .82); SAND = mat('sand', (.17, .15, .14), .5, vary=(.09, .082, .08), scale=.5, bump=.3)
def h(x, y): return -1.6+.135*(22-y+4.5*fbm(x*.03, 2)+.12*x)*(1 if y > 0 else 1.0)+.22*fbm(x*.15, y*.15, 5)+.05*fbm(x*.9, y*.9, 6)
ground(-60, 80, -30, 50, 380, 260, lambda x, y: h(x, y)+.10*smooth(.7, 1.3, h(x, y)+.5*fbm(x*.2, y*.2, 9)), SHORE); ground(-60, 80, 0, 50, 220, 120, lambda x, y: h(x, y)+.09 if h(x, y) < 1.0+.5*fbm(x*.2, y*.2, 9) else -9, SAND)
sea(-700, 5, 90, 17, .32, 3, (.014, .036, .050), .07, res=9, wind=6, bump=.2)
far = mat('farsea', (.014, .036, .050), .12, bump=.3, bscale=.25); air(far, AIR, 900, 9000, .6); mesh('far', [(-20000, 1200, -.1), (20000, 1200, -.1), (20000, 30000, -.1), (-20000, 30000, -.1)], [(0, 1, 2, 3)], far)
def tops(x, y): e = max(0, 1-((y-5200)/1500)**2); r = max(0, 1-abs(noise.fractal(Vector((x*.0006, y*.0006, 5)), 1.0, 2.1, 6))*1.7); return -60+e*(260+950*r*r*smooth(-5200, 1500, x)+260*r)*smooth(-3400, -1200, x)+90*e*fbm(x*.0022, y*.0022, 7)
ground(-4200, 7200, 3800, 6700, 460, 110, tops, PEAK)
def boat(x, y, turn, tilt, L=5.0, sail=False, z=None, m=TIMBER):  # high at both ends, planks overlapping
    V, F = [], []; n, k = 34, 9
    for i in range(n+1):
        u = i/n*2-1; a = abs(u); w = 1.18*(1-a**2.3)**.8+.02; top = .95+1.5*a**4; keel = .05+.75*a**5
        for j in range(k+1): v = j/k; s = v**.75; V.append((u*L*(.80+.20*v), -w*s-(.035 if j % 2 else 0), keel+(top-keel)*v**1.35))
        for j in range(k+1): v = 1-j/k; s = v**.75; V.append((u*L*(.80+.20*v), w*s+(.035 if (k-j) % 2 else 0), keel+(top-keel)*v**1.35))
    q = 2*(k+1)
    # each side is its own run of planks
    for i in range(n):
        for j in range(k): a = i*q+j; F.append((a, a+q, a+q+1, a+1)); b = i*q+k+1+j; F.append((b, b+q, b+q+1, b+1))
    o = mesh('boat', V, F, m); d = o.modifiers.new('s', 'SOLIDIFY'); d.thickness = .05; o.location = (x, y, h(x, y) if z is None else z); o.rotation_euler = (tilt, 0, turn)
    for s in (-1, 1): tube([(s*L*(.79+.005*i), 0, .35+.185*i+.008*i*i) for i in range(12)], .075, PITCH, o); tube([(u/10*L, s*(1.18*(1-abs(u/10)**2.3)**.8+.03), .97+1.5*(u/10)**4) for u in range(-10, 11)], .05, PITCH, o)
    box(0, 0, -.06, L*1.62, .12, .22, PITCH, parent=o)
    for u in (-.5, -.1, .32): box(u*L, 0, .72, .28, 2.1*(1-abs(u)**2.3)**.8, .06, m, parent=o)
    if sail: rod((.2, 0, .1), (.2, 0, 7.0), .09, STICK, .06, o); rod((.2, -2.3, 6.3), (.2, 2.3, 6.3), .06, STICK, parent=o); mesh('sail', [(.2+.55*math.sin(a/6*3.14)*math.sin(b/6*3.14*.9+.3), -2.2+4.4*a/6, 6.3-4.7*b/6) for a in range(7) for b in range(7)], [(a*7+b, a*7+b+7, a*7+b+8, a*7+b+1) for a in range(6) for b in range(6)], SAIL, True, o)
    return o
for i, (x, y) in enumerate(((3.4, 5.4), (7.9, 6.6), (17.4, 8.6))):
    boat(x, y, math.radians(74+random.uniform(-4, 4)), .13, 4.6, m=(TIMBER, PITCH, TIMBER, TIMBER)[i])
    for dy in (-2.6, 0, 2.4): rod((x-1.5, y+dy, h(x, y+dy)+.02), (x+1.5, y+dy, h(x, y+dy)+.04), .11, STICK)
for dy in (-2.6, 0, 2.4): rod((11.2, 7.6+dy, h(12.7, 7.6+dy)+.06), (14.3, 7.6+dy, h(12.7, 7.6+dy)+.08), .11, STICK)  # rollers with no boat on them
rod((12.8, 1.7, h(12.8, 1.7)-.4), (12.8, 1.7, h(12.8, 1.7)+1.2), .10, STICK); tube([(12.8+.24*math.cos(a*.5)*(1+.01*a), 1.7+.24*math.sin(a*.5), h(12.8, 1.7)+.62+.012*a) for a in range(40)], .035, ROPE); tube([(12.9+.12*i, 2.0+.24*i+.1*math.sin(i), h(12.9+.12*i, 2.0+.24*i+.1*math.sin(i))+.05) for i in range(14)], .035, ROPE)
# a lantern on a post, for whoever is still out
lx, ly = 10.3, .8; lz = h(lx, ly); rod((lx, ly, lz-.5), (lx, ly, lz+3.0), .085, STICK); rod((lx, ly, lz+2.9), (lx+.62, ly, lz+2.9), .045, STICK); FL = mat('flame', (1, .75, .4), .4, 0, 14 if LIT else 0, (1, .60, .24)); rod((lx+.55, ly, lz+2.36), (lx+.55, ly, lz+2.70), .10, FL if LIT else glass(False)); rod((lx+.55, ly, lz+2.30), (lx+.55, ly, lz+2.36), .13, IRON); rod((lx+.55, ly, lz+2.70), (lx+.55, ly, lz+2.86), .14, IRON, .04)
WIN.append(('lantern', [(lx+.40, ly, lz+2.34), (lx+.70, ly, lz+2.34), (lx+.70, ly, lz+2.74), (lx+.40, ly, lz+2.74)]))
if LIT: lamp((lx+.55, ly-.35, lz+2.4), 260, (1, .58, .24), .15)
# racks of split cod
def rack(x, y, n, turn):
    c, s = math.cos(turn), math.sin(turn); p = lambda u, v, z: (x+u*c-v*s, y+u*s+v*c, h(x+u*c-v*s, y+u*s+v*c)+z if z < .1 else h(x, y)+z)
    for i in range(n+1):
        for q in (-1.5, 1.5): rod(p(i*2.4, q, -.2), p(i*2.4, 0, 3.7), .07, STICK)
    for v, z in ((-.95, 1.6), (.95, 1.6), (-.55, 2.5), (.55, 2.5), (0, 3.55)):
        rod(p(-.4, v, z), p(n*2.4+.4, v, z), .055, STICK)
        for i in range(int(n*2.4/.27)):
            if random.random() < .82: a = Vector(p(i*.27, v, z)); d = random.uniform(.55, .8); e = random.uniform(-.05, .05); mesh('fish', [tuple(a+Vector((-.09+e, 0, 0))), tuple(a+Vector((.09+e, 0, 0))), tuple(a+Vector((.12, .05, -d*.6))), tuple(a+Vector((0, .02, -d))), tuple(a+Vector((-.12, .05, -d*.6)))], [(0, 1, 2, 3, 4)], FISH)
rack(19.6, 3.6, 4, .10); rack(24, 9.5, 5, .12)
for x, y, t in ((-38, 210, .4), (28, 330, .3), (75, 270, .5)): boat(x, y, t, .05, 5.4, True, -.35)
R = mat('rock', (.10, .095, .10), .7, vary=(.035, .035, .04), scale=.8, bump=.7); rocks = [stone(R, i) for i in range(8)]; pts = []
for _ in range(500):
    x, y = random.uniform(-50, 60), random.uniform(6, 34); z = h(x, y)
    if -1.1 < z < .9 and not 1 < x < 26: pts.append((x, y, z, random.choice((.15, .25, .4, .8))*random.uniform(.7, 1.3), random.uniform(0, 6)))
scatter(rocks, pts)
if NIGHT: heavens('night', 1.1); sun((-700, -600, 800), 1.1, (.55, .70, 1), .3)
else: heavens('winter', 1.05, seed=8.4); sun((-5000, 6500, 900), 4.5, (1, .60, .46), .04); sun((-300, -900, 700), 1.3, (.75, .84, 1), .6)
cam = camera((3.5, -14.5, h(3.5, -14.5)+2.6), (11.6, 8, 2.7), 27); done(cam, .5 if NIGHT else .35, {'horizon': [(-5000, 29000, 0)]}, (), ('sea', 'farsea'))
