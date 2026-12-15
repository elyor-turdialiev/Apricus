"""Splits Elio's own logo (the colour JPG he sent) into its layers, with soft anti-aliased edges, so the About section
can draw it piece by piece. Each pixel is unmixed against the white paper: for the layer colour L, coverage
a = (white - pixel) . (white - L) / |white - L|^2, and the pixel goes to the layer that explains it best.
Ink is split by position into the circle and the APRICUS wordmark. Output: images/logo/*.webp + images/logo/layers.json"""
import cv2, numpy as np, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'images/logo/source/apricus-logo-original.jpg')
im = cv2.imread(SRC).astype(np.float32)[..., ::-1]           # RGB
H, W = im.shape[:2]
WHITE = np.array([255, 255, 255], np.float32)
# layer colours, sampled from the logo itself (interior medians)
def med(mask): e = cv2.erode(mask.astype(np.uint8), np.ones((7, 7))) > 0; return np.median(im[e], axis=0)
r, g, b = im[..., 0], im[..., 1], im[..., 2]; lum = im.mean(-1)
seeds = {'gold': (r > 180) & (g > 120) & (b < 120) & (r - b > 90),
         'rock': (r > 60) & (r < 160) & (g < 70) & (b < 90) & (r - g > 35),
         'leaf': (b > 60) & (b - r > 25) & (lum < 140),
         'ink': (lum < 50) & (abs(r - b) < 18)}
COL = {k: med(m) for k, m in seeds.items()}
print({k: [int(x) for x in v] for k, v in COL.items()})
d = WHITE - im
best, besta, bestres = None, None, None
alphas, res = {}, {}
for k, L in COL.items():
    v = WHITE - L
    a = np.clip((d @ v) / (v @ v), 0, 1)
    rec = WHITE - a[..., None] * v
    alphas[k] = a; res[k] = np.linalg.norm(im - rec, axis=-1)
# a pixel only belongs to a layer if it sits on or right next to that layer's solid colour (kills stray edge pixels)
near = {k: cv2.dilate(m.astype(np.uint8), np.ones((5, 5))) > 0 for k, m in seeds.items()}
for k in COL: res[k] = np.where(near[k], res[k], 1e9)
keys = list(COL)
R = np.stack([res[k] for k in keys]); A = np.stack([alphas[k] for k in keys])
pick = R.argmin(0)
out = {}
for i, k in enumerate(keys):
    a = np.where(pick == i, A[i], 0)
    a[a < 0.04] = 0
    a[~near[k]] = 0
    out[k] = a
# ink: the circle vs the wordmark
yy, xx = np.mgrid[0:H, 0:W]
word_box = (xx > 320) & (xx < 960) & (yy > 680) & (yy < 840)
ring_band = np.abs(np.hypot(xx - 639.5, yy - 608.7) - 433.8) < 16          # the circle, fitted earlier
def despeckle(a, min_area=60):
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 0.25).astype(np.uint8), 8)
    keep = np.zeros(n, bool); keep[1:] = st[1:, 4] >= min_area
    body = cv2.dilate(keep[lab].astype(np.uint8), np.ones((3, 3))) > 0
    return a * body
out = {k: despeckle(v) for k, v in out.items()}
layers = {'ring': out['ink'] * ring_band * ~word_box, 'word': out['ink'] * word_box, 'rays': out['gold'], 'mountain': out['rock'], 'laurel': out['leaf']}
meta = {'size': [W, H]}
for k, a in layers.items():
    ys, xs = np.nonzero(a > 0.04)
    x0, y0, x1, y1 = max(0, xs.min() - 4), max(0, ys.min() - 4), min(W, xs.max() + 5), min(H, ys.max() + 5)
    rgba = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
    rgba[..., :3] = COL['ink' if k in ('ring', 'word') else {'rays': 'gold', 'mountain': 'rock', 'laurel': 'leaf'}[k]]
    rgba[..., 3] = np.clip(a[y0:y1, x0:x1] * 255, 0, 255).astype(np.uint8)
    cv2.imwrite(os.path.join(ROOT, f'images/logo/{k}.webp'), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 101])
    meta[k] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
json.dump(meta, open(os.path.join(ROOT, 'images/logo/layers.json'), 'w'))
print(meta)
