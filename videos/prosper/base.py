# base plates: retime + camera + motion blur + grade. usage: base.py <workdir> <first> <last> [step]
import sys, os, cv2, numpy as np, plan as P
W, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); st = int(sys.argv[4]) if len(sys.argv) > 4 else 1
cv2.setNumThreads(1); os.makedirs(W + '/base', exist_ok=True); os.makedirs(W + '/fg', exist_ok=True)
cache = {}
def img(i):
    if i not in cache:
        if len(cache) > 14: cache.pop(next(iter(cache)))
        cache[i] = cv2.imread(f'{W}/src/{i:05d}.jpg')
    return cache[i]
def lut(g):
    x = np.linspace(0, 1, 256); y = x ** (1 / g); y = y + .07 * (np.sin((y - .5) * np.pi) * .5 + .5 - y)   # lift, then a soft S
    return [np.uint8(np.clip(y * k, 0, 1) * 255 + .5) for k in (.975, 1.0, 1.012)]                          # B G R: a touch warm
LUT = {}
yy, xx = np.mgrid[0:1920, 0:1080]; VIG = (1 - .16 * np.clip(((xx - 540) / 760) ** 2 + ((yy - 960) / 1250) ** 2, 0, 1) ** 1.5).astype(np.float32)[..., None]
def grade(im, g, sharp=.45):
    L = LUT.setdefault(g, lut(g)); im = cv2.merge([cv2.LUT(c, l) for c, l in zip(cv2.split(im), L)])
    gr = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)[..., None].astype(np.float32); f = im.astype(np.float32); f = gr + (f - gr) * 1.06
    f += sharp * (f - cv2.GaussianBlur(f, (0, 0), 1.6)); return f
def warp(im, n):
    lo = 0 if n in P.TR else -.2              # never let the shutter reach back across a cut
    c0, c1 = P.matrix(n + lo), P.matrix(n + lo + .5)
    d = max(np.abs(c1 @ np.array([x, y, 1.]) - c0 @ np.array([x, y, 1.])).max() for x, y in ((0, 0), (720, 1280)))
    k = int(np.clip(d / 8, 1, 60))
    kw = dict(flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
    if k == 1: return cv2.warpAffine(im, P.matrix(n), (1080, 1920), **kw)
    acc = 0
    for j in range(k): acc = acc + cv2.warpAffine(im, P.matrix(n + lo + .5 * (j + .5) / k), (1080, 1920), **kw).astype(np.float32)
    return np.uint8(np.clip(acc / k + .5, 0, 255))
DIS = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); GX, GY = np.meshgrid(np.arange(720, dtype=np.float32), np.arange(1280, dtype=np.float32))
def shutter(fr):                              # flow-interpolated motion blur: many small steps between source frames, so no ghosted doubles
    acc = 0; c = 0
    for i, j in zip(fr[:-1], fr[1:]):
        A, B = img(i), img(j); s = lambda q: cv2.resize(cv2.cvtColor(q, cv2.COLOR_BGR2GRAY), (360, 640), interpolation=cv2.INTER_AREA)
        fl = cv2.resize(DIS.calc(s(A), s(B), None), (720, 1280)) * 2; k = int(np.clip(np.percentile(np.abs(fl), 95) / 3, 2, 10))
        for q in range(k):
            t = (q + .5) / k; acc = acc + cv2.remap(A, GX - fl[..., 0] * t, GY - fl[..., 1] * t, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT).astype(np.float32); c += 1
    return np.uint8(acc / c + .5)
for n in range(a, b, st):
    s, sh = P.src(n)
    if sh in ('A', 'B'): im = img(int(s)); g = 1.14 if sh == 'A' else 1.12
    else:                                        # average the skipped source frames = natural shutter blur on the ramps
        s2 = float(P.MAPS[sh](min(n + .5, P.SHOTS[sh][1]))); fr = list(range(int(round(s)), max(int(round(s)), int(round(s2))) + 1))
        im = img(fr[0]) if len(fr) == 1 else shutter(fr); g = P.SHOTS[sh][4]
    f = np.clip(grade(warp(im, n), g) * VIG, 0, 255); cv2.imwrite(f'{W}/base/{n:04d}.jpg', f.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
    if sh in ('A', 'B') and n < P.CARD + 12:
        m = cv2.imread(f'{W}/matte/{int(s):05d}.png', -1); al = warp(m[:, :, 3], n).astype(np.float32)[..., None] / 255
        al = np.clip((al - .04) / .92, 0, 1); a0 = m[:, :, 3:].astype(np.float32) / 255; a0 = a0 * (a0 > .5)   # spread solid subject colour outwards: no dark fringe at the hair
        bl = lambda q: cv2.GaussianBlur(q, (0, 0), 5); ex = bl(m[:, :, :3] * a0) / (bl(a0)[..., None] + 1e-3); ex = np.where(a0 > .85, m[:, :, :3], ex)
        fc = np.clip(grade(warp(np.uint8(np.clip(ex, 0, 255)), n), g, 0) * VIG, 0, 255)
        k = np.clip((al - .9) / .1, 0, 1); col = f * k + fc * (1 - k)
        cv2.imwrite(f'{W}/fg/{n:04d}.webp', np.dstack([col, al * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
