# Edit plan. 30 fps, 90 BPM => 1 beat = 20 frames, so every cut below sits exactly on a beat.
import numpy as np
from scipy.interpolate import PchipInterpolator
FPS, SRCFPS, BEAT, TOTAL = 30, 60, 20, 1200
TOUR0, TALKB, CARD = 340, 1000, 1100          # tour starts / second talking part / end card
SHIFT = 640                                   # talk B: source frame = 2n + 640 (the tour is one music cycle, 10.667 s, shorter)
# (out start, out end, src start, src end, gamma, transition into the shot)
SHOTS = [
 (340, 500,  697, 1155, 1.32, 'zoom'),
 (500, 560, 1159, 1315, 1.06, 'punch'),
 (560, 620, 1319, 1484, 1.12, 'left'),
 (620, 660, 1488, 1590, 1.10, 'punch'),
 (660, 720, 1594, 1722, 1.10, 'up'),
 (720, 760, 1726, 1820, 1.18, 'left'),
 (760, 800, 1824, 1965, 1.12, 'punch'),
 (800, 840, 1969, 2095, 1.18, 'zoom'),
 (840, 900, 2099, 2267, 1.24, 'punch'),
 (900, 940, 2271, 2423, 1.10, 'left'),
 (940,1000, 2427, 2628, 1.12, 'punch'),
]
def ramp(o0, o1, s0, s1):                     # fast in, slower middle (labels readable), fast out
    u = np.linspace(0, 1, 400); v = 1 + 1.5 * np.exp(-(u / .16) ** 2) + 1.5 * np.exp(-((1 - u) / .14) ** 2)
    c = np.concatenate([[0], np.cumsum((v[1:] + v[:-1]) / 2)]); c /= c[-1]
    return lambda n: s0 + (s1 - s0) * np.interp((n - o0) / (o1 - o0), u, c)
MAPS = [ramp(*s[:4]) for s in SHOTS]
MAPS[0] = PchipInterpolator([340, 360, 402, 420, 485, 500], [697, 790, 862, 955, 1110, 1155])
def src(n):                                   # out frame -> (source frame float, shot index or 'A'/'B')
    if n < TOUR0: return 2 * n, 'A'
    if n >= TALKB: return min(2 * n + SHIFT, 2878), 'B'
    for i, s in enumerate(SHOTS):
        if s[0] <= n < s[1]: return float(MAPS[i](n)), i
TR = {s[0]: s[5] for s in SHOTS}; TR[TALKB] = 'zoom'
ez = lambda x: 1 - (1 - np.clip(x, 0, 1)) ** 4
def keys(n, k): 
    t = [a for a, _ in k]; return float(PchipInterpolator(t, [b for _, b in k])(np.clip(n, t[0], t[-1])))
CAM_A = [(0, 1.16), (12, 1.02), (68, 1.06), (76, 1.16), (124, 1.20), (134, 1.02), (198, 1.06), (206, 1.0), (308, 1.05), (326, 1.15), (340, 1.2)]
CAM_B = [(1000, 1.0), (1046, 1.04), (1054, 1.10), (1100, 1.14), (1200, 1.2)]
def cam(n):
    """-> scale, dx, dy (px of 720x1280 source space), centre. n may be fractional (motion blur)."""
    s, dx, dy = 1.0, 0.0, 0.0
    if n < TOUR0: s = keys(n, CAM_A)
    elif n >= TALKB: s = keys(n, CAM_B)
    else: s = 1.03
    for c, k in TR.items():
        o, i = (c - n), (n - c)               # frames before / after the cut
        if 0 < o <= 5:
            q = ((5.5 - o) / 5) ** 2.5
            if k == 'zoom': s *= 1 + .9 * q
            if k == 'left': dx -= 560 * q
            if k == 'up': dy -= 900 * q
        if 0 <= i < 12:
            q = 1 - ez(i / 9)
            if k == 'zoom': s *= 1 + .35 * q
            if k == 'punch': s *= 1 + .10 * q
            if k == 'left': dx += 520 * q
            if k == 'up': dy += 820 * q
    return s, dx, dy
CEN = (372, 560)
def matrix(n):                                # 720x1280 source px -> 1080x1920 output px
    s, dx, dy = cam(n); cx, cy = CEN if (n < TOUR0 or n >= TALKB) else (360, 640); k = 1.5
    return np.array([[k * s, 0, k * (cx + dx - s * cx)], [0, k * s, k * (cy + dy - s * cy)]], np.float32)
# tracked call-outs: label, source frame + point where it was picked, out frames it is on screen
ANCH = [
 ('Wall of windows',      792, 470, 560, 356, 400),
 ('Pendant lighting',    1092, 460, 600, 432, 496),
 ('Gooseneck faucet',    1236, 395, 575, 510, 556),
 ('Fireplace',           1404, 445, 745, 570, 616),
 ('Ring chandelier',     1548, 395, 385, 626, 657),
 ('Natural light',       1668, 265, 420, 670, 715),
 ('Wood feature wall',   1752, 235, 380, 727, 755),
 ('French doors',        1884, 450, 560, 766, 797),
 ('Panelled wall',       2027, 440, 300, 807, 838),
 ('En-suite bath',       2184, 615, 560, 862, 895),
 ('Vanity',              2340, 480, 715, 907, 938),
 ('Soaking tub',         2520, 350, 690, 948, 994),
]
