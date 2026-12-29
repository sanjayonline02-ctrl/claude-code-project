# Texas outline + the reference stills (all taken from the listing video itself). usage: assets.py <workdir> <states-10m.json>
import json, sys, cv2, numpy as np
W = sys.argv[1]; t = json.load(open(sys.argv[2])); sc, tr = t['transform']['scale'], t['transform']['translate']
g = [x for x in t['objects']['states']['geometries'] if x['properties']['name'] == 'Texas'][0]
def arc(i):
    p = np.cumsum(np.array(t['arcs'][~i if i < 0 else i]), 0) * sc + tr; return p[::-1] if i < 0 else p
polys = g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]
R = max((np.concatenate([arc(i) for i in q[0]]) for q in polys), key=len)
k = np.cos(np.radians(31)); f = lambda q: np.stack([(q[:, 0] + 106.65) * k, 36.5 - q[:, 1]], 1) * 51
A = cv2.approxPolyDP(f(R).astype(np.float32)[:, None], 1.0, True)[:, 0]; pr = f(np.array([[-96.80, 33.236]]))[0]
print(len(A), A.min(0), A.max(0), pr)
json.dump({'d': 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in A) + 'Z', 'pin': [round(float(v), 1) for v in pr]}, open(W + '/web/tx.json', 'w'))
def crop(f, x, y, w, h, o, ow, gm=1.15):
    im = cv2.imread(f'{W}/src/{f:05d}.jpg')[y:y + h, x:x + w]; im = (np.power(im / 255., 1 / gm) * 255).astype(np.uint8)
    cv2.imwrite(f'{W}/web/ph/{o}.jpg', cv2.resize(im, (ow, int(ow * h / w)), interpolation=cv2.INTER_CUBIC), [1, 94])
crop(1548, 0, 60, 720, 960, 'living', 660); crop(1000, 60, 330, 660, 880, 'kitchen', 660); crop(2027, 0, 150, 720, 960, 'bed', 660)
crop(2027, 20, 330, 700, 620, 'bedw', 940); crop(2520, 0, 300, 720, 638, 'bathw', 940)
