# follow each call-out anchor through its shot (LK optical flow on a patch, RANSAC similarity). usage: track.py <workdir>
import sys, json, cv2, numpy as np, plan as P
from concurrent.futures import ProcessPoolExecutor
W = sys.argv[1]; G = lambda i: cv2.imread(f'{W}/src/{i:05d}.jpg', 0)
def run(A):
    label, f0, x, y, o0, o1 = A; sh = P.src(o0)[1]; lo = int(P.MAPS[sh](o0)) - 2; hi = int(P.MAPS[sh](o1)) + 3; pos = {f0: (x, y)}; bad = 0
    for d in (1, -1):
        p = np.array([x, y], np.float64); g = G(f0); f = f0
        while (f < hi if d > 0 else f > lo):
            m = np.zeros_like(g); cv2.circle(m, (int(np.clip(p[0], 0, 719)), int(np.clip(p[1], 0, 1279))), 150, 255, -1)
            q = cv2.goodFeaturesToTrack(g, 160, .005, 6, mask=m); h = G(f + d); T = None
            if q is not None:
                r, s, _ = cv2.calcOpticalFlowPyrLK(g, h, q, None, winSize=(25, 25), maxLevel=4); ok = s[:, 0] == 1
                if ok.sum() >= 6: T, _ = cv2.estimateAffinePartial2D(q[ok], r[ok], ransacReprojThreshold=1.5)
            if T is None: bad += 1
            else: p = T @ np.array([p[0], p[1], 1.])
            f += d; pos[f] = tuple(p); g = h
    ks = sorted(pos); X = np.array([pos[k] for k in ks]); out = []
    for n in range(o0, o1 + 1):
        s = float(P.MAPS[sh](min(n, P.SHOTS[sh][1]))); u = np.array([np.interp(s, ks, X[:, 0]), np.interp(s, ks, X[:, 1]), 1.]); out.append([round(float(v), 1) for v in P.matrix(n) @ u])
    return dict(label=label, a=o0, b=o1, pts=out, lost=bad)
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex: R = list(ex.map(run, P.ANCH))
    json.dump(R, open(W + '/tracks.json', 'w'))
    for r in R: print(r['label'], r['lost'], r['pts'][0], r['pts'][len(r['pts']) // 2], r['pts'][-1])
