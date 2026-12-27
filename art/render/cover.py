# A story's cover, cut from its dusk painting, and split into sky and land so the Stories page can move them apart.
# usage: cover.py <scene folder> <left edge, 0 to 1>   writes cover.webp, back.webp and front.webp
import sys, cv2, numpy as np
D, left = sys.argv[1]+'/', float(sys.argv[2]); im = cv2.imread(D+'dusk.webp'); H, W = im.shape[:2]; m = cv2.resize(cv2.imread(D+'mask.webp'), (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
w = H*4//3; x = int((W-w)*left); cut = lambda a: cv2.resize(a[:, x:x+w], (1200, 900), interpolation=cv2.INTER_AREA)
im = cut(im); a = np.clip((np.maximum(cut(m[..., 0]), cut(m[..., 2]))-.35)/.3, 0, 1)
hole = (cv2.dilate(a, np.ones((9, 9))) > .02).astype(np.uint8); s = 4; far = cv2.inpaint(cv2.resize(im, (300, 225), interpolation=cv2.INTER_AREA), cv2.dilate((cv2.resize(hole.astype(np.float32), (300, 225), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8), np.ones((3, 3))), 5, cv2.INPAINT_TELEA)
far = cv2.GaussianBlur(cv2.resize(far, (1200, 900), interpolation=cv2.INTER_CUBIC), (0, 0), 3); k = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 1.5)[..., None]; k = np.maximum(k, hole[..., None]); back = (im*(1-k)+far*k).astype(np.uint8)
e = np.clip(a, .02, 1)[..., None]; col = np.where(a[..., None] > .4, np.clip((im-far.astype(np.float32)*(1-e))/e, 0, 255), im)
cv2.imwrite(D+'cover.webp', im, [64, 80]); cv2.imwrite(D+'back.webp', back, [64, 74]); cv2.imwrite(D+'front.webp', np.dstack([col, a*255]).astype(np.uint8), [64, 80])
