# Which windows can be seen on a painting, and where: compares it dark and lit. usage: at.py <folder>/<scene> out.json
import sys, json, cv2, numpy as np
src, out = sys.argv[1:3]; d = json.load(open(src+'-lit-part.json')); a, b = (cv2.imread(f'{src}-{m}.png').astype(np.float32).mean(2) for m in ('night', 'lit')); H, W = a.shape; keep = []
for name, c in d['windows']:
    x, y = [p[0] for p in c], [p[1] for p in c]; x0, x1, y0, y1 = (int(v) for v in (min(x)*W, max(x)*W, (1-max(y))*H, (1-min(y))*H))
    if x0 < 2 or x1 > W-2 or y0 < 2 or y1 > H-2 or x1-x0 < 3: continue
    g = (b-a)[y0:y1+1, x0:x1+1]
    if (g > 12).mean() > .06: keep.append((-(x1-x0)*(y1-y0), name, c))
keep = sorted(keep, key=lambda k: k[0])[:28]; d['windows'] = [[n, c] for _, n, c in keep]
json.dump(d, open(out, 'w'), separators=(',', ':')); print(out, len(keep), 'windows')
