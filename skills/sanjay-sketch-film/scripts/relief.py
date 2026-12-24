"""Real ground for the 3D map shot, from open elevation tiles (Terrain Tiles on AWS; credit it).
python relief.py film-folder "jhansi=25.458,78.576" "kalpi=26.12,79.74" "gwalior=26.23,78.17"      (the order is the route; latitude,longitude)
Writes relief_h.png, relief_c.jpg, relief.json. Needs the host s3.amazonaws.com."""
import io, json, math, sys, time, urllib.request, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from scipy.ndimage import gaussian_filter
if len(sys.argv) < 4: sys.exit(__doc__)
OUT, P = sys.argv[1], [(a.split('=')[0], tuple(map(float, a.split('=')[1].split(',')))) for a in sys.argv[2:]]
mx = lambda la, lo: ((lo + 180) / 360, (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2)
X, Y = zip(*(mx(*q) for _, q in P)); span = max((max(X) - min(X)) / 1.33, max(Y) - min(Y), .0012); cx, cy = (max(X) + min(X)) / 2, (max(Y) + min(Y)) / 2; hh = span * 1.5; hw = hh * 4 / 3; cy -= span * .15       # room around the route, a little more to the north where the camera looks
Z = min(12, max(3, int(math.log2(1500 / (2 * hw * 256))))); n = 2 ** Z * 256; x0, x1, y0, y1 = (int(v * n) for v in (cx - hw, cx + hw, cy - hh, cy + hh))
def tile(q):
    for k in range(4):
        try: return np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{q[0] % 2 ** Z}/{q[1]}.png', timeout=30).read())).convert('RGB')).astype(float)
        except Exception as e:
            if k == 3: raise SystemExit(f'could not fetch map tiles ({e}); the network must allow s3.amazonaws.com')
            time.sleep(1.5 ** k)
xs, ys = range(x0 // 256, x1 // 256 + 1), range(y0 // 256, y1 // 256 + 1); T = [(x, y) for y in ys for x in xs]
with ThreadPoolExecutor(8) as p: R = dict(zip(T, p.map(tile, T)))
A = np.vstack([np.hstack([R[x, y] for x in xs]) for y in ys]); E = (A[..., 0] * 256 + A[..., 1] + A[..., 2] / 256 - 32768)[y0 - ys[0] * 256:y1 - ys[0] * 256, x0 - xs[0] * 256:x1 - xs[0] * 256]
sea = E <= 0; E = np.maximum(E, 0); land = E[~sea] if (~sea).any() else E.ravel(); lo, hi = np.percentile(land, [1, 99.6]); hi = max(hi, lo + 120); G = gaussian_filter(np.clip((E - lo) / (hi - lo), 0, 1.15) / 1.15, .8)
k = E.shape[1] / 1300 * 60; gy, gx = np.gradient(G * k); L = np.clip(.68 + (-gx * .8 - gy * .8) / np.sqrt(1 + gx ** 2 + gy ** 2), .12, 1.35); t = np.clip(G * 1.25, 0, 1)[..., None]
nz = gaussian_filter(np.random.default_rng(3).random(E.shape), 14); nz = (nz - nz.mean()) / nz.std(); col = (np.array([98, 122, 92]) * (1 - t) + np.array([240, 196, 134]) * t) * L[..., None] * (1 + .05 * nz[..., None]); w = gaussian_filter(sea.astype(float), 1.2)[..., None]; col = col * (1 - w) + np.array([46, 84, 104]) * (1 + .06 * nz[..., None]) * w
Image.fromarray(np.clip(col, 0, 255).astype('uint8')).resize((2048, 1536), Image.LANCZOS).save(f'{OUT}/relief_c.jpg', quality=88)
q = np.clip(np.asarray(Image.fromarray(G.astype('float32')).resize((560, 420), Image.BILINEAR)) * 65535, 0, 65535).astype(int); Image.fromarray(np.stack([q >> 8, q & 255, q * 0], -1).astype('uint8')).save(f'{OUT}/relief_h.png')
pins = {k: [(mx(*v)[0] * n - x0) / (x1 - x0), (mx(*v)[1] * n - y0) / (y1 - y0)] for k, v in P}; json.dump(dict(aspect=(x1 - x0) / (y1 - y0), tall={7: .42, 8: .65}.get(Z, .9 if Z > 8 else .3), pins=pins, route=[k for k, _ in P]), open(f'{OUT}/relief.json', 'w')); print('zoom', Z, E.shape, 'heights', round(lo), '-', round(hi), 'm;', {k: [round(a, 2) for a in v] for k, v in pins.items()})
