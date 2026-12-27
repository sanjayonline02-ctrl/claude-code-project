"""Sound of the film. python mix.py -> out/mix.wav. Every time comes from the picture: M.H (hits in timeline.json) and M.TL['shots'].
score.mp3 is 128 bpm (one bar = 1.875 s), its last hit is at 45.0 s: from 43.3 s on it plays 11 bars later, so that this hit ends the film."""
import os, subprocess; from sound import Mix
M = Mix(os.path.dirname(os.path.abspath(__file__))); H = M.H; A = {k: v[0] for k, v in M.TL['shots'].items()}; E = {k: v[1] for k, v in M.TL['shots'].items()}; LATE = 11 * 1.875
M.voice('voice/voice.mp3'); S, W = 'audio/score.mp3', 'out/dark.wav'; os.makedirs(f'{M.here}/out', exist_ok=True); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{M.here}/{S}', '-af', 'lowpass=f=420,volume=5dB', f'{M.here}/{W}'], check=True)      # the same beat through a wall, for the danger part
def part(f, t0, t1, g, late=0, fi=.01, fo=.04): lv = g if isinstance(g, list) else [(t0, g)]; M.music(f, [(t0 - .01, -90), (t0, lv[0][1] - (24 if fi > .02 else 0)), (t0 + fi, lv[0][1])] + [(t, v) for t, v in lv if t0 + fi < t < t1 - fo] + [(t1 - fo, lv[-1][1]), (t1, -60), (t1 + .02, -90)], start=t0, src=t0 - late)
part(S, 0, H['out'], [(0, 1.5), (H['stop'], 1.5), (1.9, 0)]); part(S, A['uthao'], H['wrong'] - .08, 0); part(S, A['asli'], A['kyon'], [(13.48, 1.5), (14.8, 0), (25.2, 0), (H['lit'], 1.5)], 0, .01, .1)      # it stops dead when the gas is gone, and at the wrong guess
part(S, A['kyon'], A['galti'], [(27.28, -1), (38.5, -1), (39, 0), (H['c3'], 1.5)], 0, .01, .08); part(W, A['galti'], A['suno'], -4.5, LATE, .05, .1); part(S, A['suno'], M.D + 1, [(50.55, .5), (H['like'], 1), (H['full'], 1.5), (60, 1), (64.3, 2), (65.3, 3)], LATE, .01, .3)
# hook, cloth, guests, the flame dies
M.fx('shake', .12, -3); M.fx('shake', .62, -5, .3, k=.9); M.fx('wrong', H['stop'], -7); M.low('stamp', H['stop'], -3); M.whoosh(A['kapda'] + .03, -12); M.fx('wring', 2.1, -11, a=.3); M.fx('ding', H['q'], -12)
M.whoosh(A['mehman'] + .03, -13); M.fx('ding', H['bell'], -6); M.whoosh(A['kadhai'] + .03, -13); M.bed('fry', A['kadhai'], H['out'] + .25, -7, fi=.05, fo=.3); M.whoosh(H['out'] + .05, -10, k=.8); M.fx('stamp', H['khatm'], -5); M.low('stamp', H['khatm'], 0)
# lift, shake, guess
M.whoosh(A['uthao'] + .03, -13); M.whoosh(H['lift'] - .15, -9); M.fx('wall', H['lift'], -13); M.low('stamp', H['lift'], -4); M.fx('shake', A['hilao'] + .05, -2); M.fx('shake', A['hilao'] + .5, -4, -.3, k=.9); M.whoosh(A['galat'] + .03, -14); M.fx('pop', A['galat'] + .25, -8); M.fx('wrong', H['wrong'] - .04, -3); M.low('stamp', H['wrong'], -1)
# the three steps
M.whoosh(H['cape'] - .1, -6); M.fx('leap', H['cape'], -12); M.low('stamp', H['cape'], -3)
for k, p in (('ek', -.3), ('do_', 0), ('teen', .3)): M.whoosh(A[k] + .03, -14); M.fx('pop', A[k] + .08, -7, p)
M.fx('wring', H['dip'], -4, b=1.2); M.fx('wring', H['wring'] + .05, -7, a=.6); a, b = H['wipe']; [M.whoosh(a + i * .42, -10 - i, [-.4, .4][i % 2], k=.9 + .05 * i) for i in range(5)]; M.bed('tick', H['rush'], E['teen'] - .1, -4, a=.28, fi=.02, fo=.05); M.fx('ding', E['teen'] - .12, -9)
# dry above, wet below, the line
M.whoosh(A['dekho'] + .03, -11); M.fx('pop', H['s1'], -8, -.4); M.fx('pop', H['s2'], -8, .4, k=1.15); M.fx('temple', H['lit'], -6); M.fx('ding', H['lit'], -7); M.low('cannon', H['lit'], -4); M.fx('stamp', H['level'] - .75, -10); M.low('stamp', H['level'] - .75, -5)
# why
M.whoosh(A['kyon'] + .03, -13); M.fx('pop', A['kyon'] + .15, -10, -.4); M.fx('pop', A['kyon'] + .3, -10, .4, k=.9); M.whoosh(H['xray'] - .1, -9, k=.8); M.fx('fill', H['xray'] + .1, -9); M.fx('pop', H['l1'], -9); M.fx('pop', H['l1'] + .75, -10, k=.85); M.fx('fill', A['baitha'] + .05, -10, k=1.2)
M.whoosh(A['thanda'] + .03, -13); M.fx('pop', A['thanda'] + .25, -10, .3); M.fx('ding', H['cool'], -10); M.low('stamp', H['cool'], -8); M.whoosh(A['der'] - .02, -13); M.whoosh(H['fly'] + .1, -8, k=.8); M.fx('pop', H['fly'] + .6, -9)
# weigh it
M.whoosh(A['pakka'] + .03, -13); M.fx('ding', A['pakka'] + .45, -10); M.whoosh(A['taulo'] + .15, -8, k=.7); M.fx('wall', H['drop'], -5); M.fx('stamp', H['drop'], -6); M.low('cannon', H['drop'], -1); M.fx('pop', 39.57, -9); M.fx('pop', H['c2'], -9, k=.9); M.fx('temple', H['c3'], -8); M.fx('ding', H['c3'], -7); M.low('stamp', H['c3'], -4)
# never do this
M.whoosh(A['galti'] + .03, -9); M.low('cannon', A['galti'] + .05, -7); M.fx('stamp', H['warn'], -6); M.low('cannon', H['warn'], -5); M.fx('wall', 45.6, -7); M.low('stamp', 45.6, -3); M.fx('wrong', H['x1'], -8); M.whoosh(A['ulta'] + .05, -10); M.fx('wrong', H['x2'], -8); M.fx('fill', H['flow'], -6, k=.8); M.bed('ignite', A['pipe'], A['aag'], -20, a=.9)
M.whoosh(A['aag'] + .03, -13); M.fx('flare', H['flare'], -4); M.low('cannon', H['flare'], -4); M.low('flare', H['flare'], -7)
# like, share, subscribe: fill the cylinder
M.whoosh(A['suno'] + .03, -11); M.fx('pop', A['suno'] + .2, -10); M.fx('leap', H['morph'], -10); M.fx('stamp', H['morph'], -9); M.low('stamp', H['morph'], -3); M.fx('stamp', H['like'], -4); M.low('stamp', H['like'], -1); M.fx('pop', H['like'], -5); M.fx('fill', H['up'] - .25, -3)
M.whoosh(A['share'] + .1, -9, -.5); M.fx('pop', H['share'], -5, -.3); M.fx('fill', H['share'] + .2, -2, k=.85); M.fx('ding', H['full'], -6); M.low('stamp', H['full'], -2); M.whoosh(A['sub'] + .05, -11); M.whoosh(H['click'] - .12, -11, k=.7); M.fx('clash', H['click'], -9); M.fx('stamp', H['click'], -4); M.low('stamp', H['click'], 0)
M.whoosh(A['supply'] + .03, -13); M.fx('ignite', H['on'], -1); M.low('stamp', H['on'], -6); M.fx('ding', H['on'] + .1, -5, -.4); [M.fx('pop', t, -8, p, k=k) for t, p, k in zip(H['bulb'], (0, .3, .5), (1.1, 1., .9))]
# your turn
M.whoosh(A['ghumao'] + .03, -12); [M.whoosh(A['ghumao'] + .5 + i * .48, -13, .3, k=.8) for i in range(3)]; M.whoosh(A['end'] + .03, -12); [M.fx('pop', t, -9, p) for t, p in zip(H['c'], (-.4, .4, .3))]; M.fx('ding', H['ask'], -10); M.fx('stamp', 45.0 + LATE, -8); M.low('stamp', 45.0 + LATE, -3)
M.finish(music=-4.7)
