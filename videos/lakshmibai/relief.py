"""Ground for the 3D map shot: heights (relief_h.png, two bytes a pixel) and a shaded colour picture (relief_c.jpg), from open elevation tiles."""
import io, json, math, os, urllib.request, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from scipy.ndimage import gaussian_filter
HERE = os.path.dirname(os.path.abspath(__file__)); Z = 9; n = 2 ** Z * 256
px = lambda la, lo: ((lo + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n)
x0, y0 = map(int, px(27.6, 76.4)); x1, y1 = map(int, px(24.4, 81.2)); T = [(x, y) for y in range(y0 // 256, y1 // 256 + 1) for x in range(x0 // 256, x1 // 256 + 1)]
get = lambda q: np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{q[0]}/{q[1]}.png', timeout=30).read())).convert('RGB')).astype(float)
with ThreadPoolExecutor(8) as p: R = dict(zip(T, p.map(get, T)))
xs, ys = sorted({t[0] for t in T}), sorted({t[1] for t in T}); A = np.vstack([np.hstack([R[x, y] for x in xs]) for y in ys]); E = (A[..., 0] * 256 + A[..., 1] + A[..., 2] / 256 - 32768)[y0 - ys[0] * 256:y1 - ys[0] * 256, x0 - xs[0] * 256:x1 - xs[0] * 256]
E = gaussian_filter(np.clip(E, 40, 700), .7); gy, gx = np.gradient(E * .1); L = np.clip(.66 + (-gx * .8 - gy * .8) / np.sqrt(1 + gx ** 2 + gy ** 2), .1, 1.35); t = np.clip((E - 100) / 330, 0, 1)[..., None]
lowf = gaussian_filter(np.random.default_rng(3).random(E.shape), 14); lowf = (lowf - lowf.mean()) / lowf.std()
col = (np.array([98, 122, 92]) * (1 - t) + np.array([240, 196, 134]) * t) * L[..., None] * (1 + .05 * lowf[..., None]); Image.fromarray(np.clip(col, 0, 255).astype('uint8')).resize((2048, 1536), Image.LANCZOS).save(f'{HERE}/relief_c.jpg', quality=90)
h = np.asarray(Image.fromarray(gaussian_filter(E, .8).astype('float32')).resize((560, 420), Image.BILINEAR)); q = np.clip((h - 40) * 64, 0, 65535).astype(int); Image.fromarray(np.stack([q >> 8, q & 255, q * 0], -1).astype('uint8')).save(f'{HERE}/relief_h.png')
P = dict(jhansi=(25.458, 78.576), kalpi=(26.12, 79.74), gwalior=(26.23, 78.17)); json.dump(dict(aspect=(x1 - x0) / (y1 - y0), pins={k: [(px(*v)[0] - x0) / (x1 - x0), (px(*v)[1] - y0) / (y1 - y0)] for k, v in P.items()}), open(f'{HERE}/relief.json', 'w')); print(open(f'{HERE}/relief.json').read(), E.shape)
