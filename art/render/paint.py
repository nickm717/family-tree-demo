# Repaints a render in brushstrokes that follow the shapes. usage: paint.py in.png out [oil|gouache] [size of the strokes, for a cut-out wider than the scene]
import sys, time, numpy as np, cv2
src, out, style = sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'gouache'
rng = np.random.default_rng(7); t0 = time.time()
raw = cv2.imread(src, cv2.IMREAD_UNCHANGED); alpha = raw[..., 3].astype(np.float32)/255 if raw.shape[2] == 4 else None
im = raw[..., 2::-1].astype(np.float32)/255; H, W = im.shape[:2]; k = float(sys.argv[4]) if len(sys.argv) > 4 else W/1920
if alpha is not None:  # let the colour run past the edge of a cut-out, so no halo is painted in
    solid = alpha > .85; near = cv2.distanceTransformWithLabels((~solid).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)[1]; ys, xs = np.nonzero(solid); lut = np.zeros((near.max()+1, 3), np.float32); lut[near[ys, xs]] = im[ys, xs]; im = lut[near]
# Colour as a painter would mix it: deeper sky and shadow colours, warm lights, nothing dead black
hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV); lum = im@np.array([.3, .59, .11], np.float32)
hsv[..., 1] = np.clip(hsv[..., 1]*(1.28 if style == 'gouache' else 1.12), 0, 1); im = cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB)
lift = np.array([.075, .115, .165] if style == 'gouache' else [.05, .06, .075], np.float32); im = lift*(1-lum[..., None])**2.2 + im*(1-lift*.6)
im = np.clip(im, 0, 1)**(.80 if style == 'gouache' else .92); im[..., 0] += .035*lum; im[..., 2] -= .03*lum; im = np.clip(im, 0, 1)
g = cv2.GaussianBlur(im@np.array([.3, .59, .11], np.float32), (0, 0), 2*k); gx, gy = cv2.Sobel(g, 5, 1, 0), cv2.Sobel(g, 5, 0, 1); f = lambda a, s: cv2.GaussianBlur(a, (0, 0), s*k)
def flow(s):  # stroke direction: along edges; sideways where there are none
    a, b, c = f(gx*gx, s)+0, f(gy*gy, s)+4e-7*(1+s/6), f(gx*gy, s); return .5*np.arctan2(2*c, a-b)+np.pi/2
# A clean drawing underneath: smoothed along the contours and sharpened across them
def contours(a, rounds=3, reach=7):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    for _ in range(rounds):
        l = a@np.array([.3, .59, .11], np.float32); x, y = cv2.Sobel(l, 5, 1, 0), cv2.Sobel(l, 5, 0, 1); A, B, C = f(x*x, 2.2), f(y*y, 2.2)+1e-7, f(x*y, 2.2)
        t = .5*np.arctan2(2*C, A-B)+np.pi/2; dx, dy = np.cos(t).astype(np.float32), np.sin(t).astype(np.float32); tot, ws = a.copy(), 1.
        for sg in (1, -1):
            px, py, ox, oy = xx.copy(), yy.copy(), dx*sg, dy*sg
            for i in range(1, reach+1):
                px += ox; py += oy; nx, ny = cv2.remap(dx, px, py, 1, borderMode=1), cv2.remap(dy, px, py, 1, borderMode=1); s = np.where(nx*ox+ny*oy < 0, -1, 1).astype(np.float32); ox, oy = nx*s, ny*s
                w = float(np.exp(-i*i/(2*(reach/2)**2))); tot += w*cv2.remap(a, px, py, 1, borderMode=1); ws += w
        a = tot/ws; l = f(a@np.array([.3, .59, .11], np.float32), 1.4); lap = cv2.Laplacian(l, 5)[..., None]; m = np.clip(np.abs(lap)*160, 0, 1)*.55
        a = a*(1-m)+m*np.where(lap > 0, cv2.erode(a, np.ones((3, 3))), cv2.dilate(a, np.ones((3, 3))))
    return a
draw = contours(im)
im = draw
base = np.array([.36, .25, .19] if style == 'gouache' else [.22, .16, .13], np.float32); can = np.ones_like(im)*base; hgt = np.zeros((H, W), np.float32)
L = [(46, 30, 9, .0), (24, 15, 8, .035), (12, 7.5, 7, .05), (6, 4, 6, .075)]
if style == 'gouache': L = [(60, 34, 9, .0), (32, 19, 9, .05), (16, 9.5, 8, .062), (8, 5, 7, .085)]
n = 0
for w, step, seg, tol in L:
    w, step = w*k, step*k; ref = f(im, w*.22/k) if w > 4*k else im; ang = flow(max(4, w*.6)); err = f(np.abs(ref-can).sum(2), w*.3/k)
    ys, xs = np.mgrid[step/2:H:step, step/2:W:step]; pts = np.stack([xs.ravel(), ys.ravel()], 1)+rng.uniform(-.5, .5, (xs.size, 2))*step; rng.shuffle(pts)
    for x, y in pts:
        xi, yi = min(W-1, max(0, int(x))), min(H-1, max(0, int(y)))
        if tol and err[yi, xi] < tol: continue
        c0 = ref[yi, xi]; P = [(x, y)]
        for sgn in (1, -1):
            px, py, last = x, y, None; Q = []
            for _ in range(seg if sgn > 0 else seg//2):
                a = ang[min(H-1, max(0, int(py))), min(W-1, max(0, int(px)))]; d = np.array([np.cos(a), np.sin(a)])
                if last is None: d *= sgn*(1 if d[0] >= 0 else -1)
                elif d@last < 0: d = -d
                last = d; px += d[0]*w*.55; py += d[1]*w*.55
                if not (-w < px < W+w and -w < py < H+w): break
                if np.abs(ref[min(H-1, max(0, int(py))), min(W-1, max(0, int(px)))]-c0).sum() > .16+tol: break
                Q.append((px, py))
            P = P+Q if sgn > 0 else Q[::-1]+P
        P = np.array(P, np.float32)
        if len(P) < 2: P = np.vstack([P, P+[w*.5, 0]]).astype(np.float32)
        T = np.gradient(P, axis=0); N = np.stack([-T[:, 1], T[:, 0]], 1); N /= np.linalg.norm(N, axis=1, keepdims=True)+1e-6
        c = c0*(1+rng.normal(0, .045 if w > 8*k else .02))+rng.normal(0, .010, 3); m = max(1, int(w/(3.2*k))); bw = max(1, int(round(w/m*1.35)))
        for b in rng.permutation(m):
            o = (b-(m-1)/2)*w/m if m > 1 else 0; e = rng.integers(0, 2) if len(P) > 4 else 0; q = P[:len(P)-e]+N[:len(P)-e]*o
            q = np.round(q*16).astype(np.int32).reshape(-1, 1, 2); v = rng.normal(0, .026 if m > 1 else 0)
            cv2.polylines(can, [q], False, np.clip(c*(1+v)+v*.2, 0, 1).tolist(), bw, cv2.LINE_AA, 4)
            if w > 5*k: cv2.polylines(hgt, [q], False, float(.5+v*9), bw, cv2.LINE_AA, 4)
        n += 1
# Contours, small lights and thin lines are drawn over the loose paint
l = draw@np.array([.3, .59, .11], np.float32); e = np.hypot(cv2.Sobel(l, 5, 1, 0), cv2.Sobel(l, 5, 0, 1)); m = cv2.dilate(np.clip((e-.10)/.22, 0, 1), np.ones((3, 3)))
kk = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(15*k)|1,)*2); m = np.maximum(m, np.clip((np.maximum(cv2.morphologyEx(l, cv2.MORPH_BLACKHAT, kk), cv2.morphologyEx(l, cv2.MORPH_TOPHAT, kk)*.8)-.025)/.06, 0, 1))
m = f(m, .9)[..., None]*.94; can = can*(1-m)+draw*m; hgt *= 1-m[..., 0]*.8
# Light across the paint, and the tooth of the paper
h = f(hgt, .8); rel = cv2.Sobel(h, 5, 1, 0)*-.6+cv2.Sobel(h, 5, 0, 1)*-.8; can *= (1+np.clip(rel, -.6, .6)*(.10 if style == 'gouache' else .20))[..., None]
p = f(rng.normal(0, 1, (H, W)).astype(np.float32), 1.1); p /= p.std(); can += (p*(.013 if style == 'gouache' else .008))[..., None]
res = (np.clip(can, 0, 1)*255).astype(np.uint8)[..., ::-1]; 
if alpha is not None: res = np.dstack([res, (np.clip(alpha*1.15, 0, 1)*255).astype(np.uint8)])
cv2.imwrite(out+'.png', res); cv2.imwrite(out+'.webp', res, [cv2.IMWRITE_WEBP_QUALITY, 82]); print(style, n, 'strokes', round(time.time()-t0), 's')
