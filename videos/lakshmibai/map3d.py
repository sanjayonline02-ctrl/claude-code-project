"""3D relief map Jhansi - Kalpi - Gwalior from open elevation tiles (Terrain Tiles on AWS) -> map.png and the pin positions."""
import io, json, math, os, urllib.request, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
HERE = os.path.dirname(os.path.abspath(__file__)); Z = 8; n = 2 ** Z
px = lambda la, lo: ((lo + 180) / 360 * n * 256, (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n * 256)
x0, y0 = px(29.5, 74.5); x1, y1 = px(23.6, 83.4); tx = range(int(x0 // 256), int(x1 // 256) + 1); ty = range(int(y0 // 256), int(y1 // 256) + 1)
def tile(x, y): return np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', timeout=30).read())).convert('RGB')).astype(float)
A = np.vstack([np.hstack([tile(x, y) for x in tx]) for y in ty]); E = A[..., 0] * 256 + A[..., 1] + A[..., 2] / 256 - 32768; ox, oy = tx[0] * 256, ty[0] * 256
E = gaussian_filter(E, .6); W, H, V = 2096, 616, .11   # output size, vertical exaggeration in map pixels per metre
gy, gx = np.gradient(E * .11); L = np.clip(.62 + (-gx * .8 - gy * .8) / np.sqrt(1 + gx ** 2 + gy ** 2) * .9, .12, 1.25)
lo, hi = 80, 560; t = np.clip((E - lo) / (hi - lo), 0, 1)[..., None]; col = (np.array([62, 84, 70]) * (1 - t) + np.array([206, 164, 108]) * t) * L[..., None]
# oblique view, painted from far to near so that high ground hides what is behind it
cx, cy = (px(25.93, 78.95)); K0 = 2.05
def proj(X, Y, e=0.): d = (Y - cy) / 100; k = K0 * (1.7 + .5 * d); return W / 2 + (X - cx) * k, H * .42 + (Y - cy) * k * .66 - (e - 180) * V * k * .5
img = np.zeros((H, W, 3)); img[:] = (6, 8, 10)
for Y in np.arange(y0, y1 + 40, .05):
    d = (Y - cy) / 100; k = K0 * (1.7 + .5 * d)
    if k <= 0: continue
    X = cx + (np.arange(W) - W / 2) / k; r = np.full(W, Y - oy); q = X - ox; ok = (q > 0) & (q < E.shape[1] - 1) & (r > 0) & (r < E.shape[0] - 1)
    if not ok.any(): continue
    e = map_coordinates(E, [r, q], order=1, mode='nearest'); sy = (H * .42 + (Y - cy) * k * .66 - (e - 180) * V * k * .5).astype(int); c = np.stack([map_coordinates(col[..., j], [r, q], order=1, mode='nearest') for j in range(3)], 1)
    for o in range(3): v = ok & (sy + o >= 0) & (sy + o < H); img[sy[v] + o, np.nonzero(v)[0]] = c[v]
f = np.clip(np.linspace(-.1, 1.6, H), 0, 1)[:, None, None]; img = img * (.6 + .4 * f) + np.array([14, 20, 30]) * (1 - f) * .8
Image.fromarray(np.clip(img, 0, 255).astype('uint8')).save(f'{HERE}/map.png')
P = {k: px(*v) for k, v in dict(jhansi=(25.458, 78.576), kalpi=(26.12, 79.74), gwalior=(26.23, 78.17)).items()}
json.dump({k: proj(a, b, E[int(b - oy), int(a - ox)]) for k, (a, b) in P.items()}, open(f'{HERE}/pins.json', 'w')); print(open(f'{HERE}/pins.json').read(), lo, hi, E.shape)
