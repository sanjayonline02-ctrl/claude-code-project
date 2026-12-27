"""Sound of the film. python mix.py -> out/mix.wav. Voices (voice/voice.wav comes from make_timeline.py), music and effects are all from ElevenLabs."""
import os, numpy as np, sound; from sound import Mix
sound.ATTACK.update(step=1.75, snatch=2.07, scream=1.54, riser=3.40, lamp=1.79, bell=.2)
M = Mix(os.path.dirname(os.path.abspath(__file__))); H = M.H; A = {k: v[0] for k, v in M.TL['shots'].items()}; click = lambda t, g=-13: M.fx('stamp', t, g, a=.33, b=.6, cut=700)
M.put('voice', M.load('voice/voice.wav'), 0); T = np.arange(M.N) / 48000; M.b['voice'] *= 10 ** (np.interp(T, [0, 4.6, 4.75, 7.3, 7.5, 40.4, 40.5, 41.6, 41.7, 63.9, 64.1, 65.6, 65.8, 75.8, 76, 78.6, 78.9, 86.2, 86.35, 94], [0, 0, 4, 4, 0, 0, 2, 2, 0, 0, 3, 3, 0, 0, 4.5, 4.5, 0, 0, 4.5, 4.5]) / 20)[:, None]  # whispered lines are lifted
M.b['voice'] = M.room(M.b['voice'], .03)
# the score is laid in pieces, so its own hits and stops fall on the picture: seg(film from, film to, second of the file, level points, fades)
def seg(t0, t1, src, level, fi=.02, fo=.05): L = [(t0, -70), (t0 + fi, level[0][1])] + [p for p in level if t0 + fi < p[0] < t1 - fo] + [(t1 - fo, level[-1][1]), (t1, -70)]; M.music('audio/music.mp3', start=t0, src=src, level=L)
seg(0, 58.75, 0, [(0, 1), (.5, -3), (4, -4), (4.7, -7), (6.2, -7), (6.4, -1), (7.4, -4), (10.4, -4), (18.4, -5), (23, -4), (27, -4), (29, -7), (36, -6), (38, -4), (42.6, 0), (43.6, 2), (47, -3), (52, -5), (58, -1), (58.7, 2)], fi=.3)
seg(59.45, 67.5, 70.3, [(59.5, -1), (60, -3), (64.2, -2), (64.6, 5), (67, 7), (67.5, 4)], fi=.1, fo=.7)
seg(H['face'] - .15, 70.75, 78.6, [(69, 3), (70.2, 2)], fo=.45); seg(70.4, 78.4, 10.9, [(70.5, -4), (77, -4), (77.5, -10)], fi=.5, fo=.6)
seg(79.0, 86.45, 79.55, [(79, -7), (84.9, -8), (86.4, -7)], fi=.25); seg(87.0, 89.6, 75.6, [(87, 3), (89.6, 6)], fi=.6, fo=.6); seg(91.4, M.D, 88.55, [(91.4, 1), (94, 2)], fi=.15, fo=.3)
wind = lambda a, b, g=-21, **k: M.bed('wind', a, b, g, **k)
# the ridge, the prints
wind(0, 7.4, -17, fi=.05); M.fx('stinger', .3, -14, k=1.6); [click(t, -15) for t in H['torches']]; M.bed('walk', .2, 4.5, -19)
M.fx('breath', 3.9, -13, k=1.3)
for i in range(5): M.fx('step', 4.75 + i * .3, -16, a=1.6, b=2.0, k=1.05)
M.fx('stinger', H['fifth'], -8); M.low('stamp', H['fifth'], -1, k=2)
# the old man
wind(7.3, 23.3, -25); M.bed('walk', 7.5, 9.1, -20); M.low('stamp', H['block'], -6); M.fx('stamp', H['block'], -17)
for t in H['stick']: M.fx('stamp', t, -11, k=1.2); M.low('stamp', t, -5)
M.whoosh(H['shadow'], -13, k=1.8); M.fx('breath', 16.75, -15, k=1.3); M.bed('heart', 13.6, 18.3, -14)
# the climb
wind(23.2, 41.0, -19); M.bed('walk', 23.3, H['halt'], -13); [click(t) for t in H['cells'][:2]]; M.fx('bell', H['twelve'], -9, k=1.7); M.low('stamp', H['twelve'], -5)
M.fx('step', H['halt'], -8, k=1.1); M.fx('breath', 28.75, -12); M.low('stamp', H['toes'], -3); M.fx('stinger', H['toes'], -15, k=1.5); M.bed('heart', 29.2, 41.2, -13)
for i, t in enumerate(H['tracks']): M.fx('step', t, -7 + i * .7, a=1.5, b=2.3, k=1.3); M.low('step', t, -5)
M.fx('breath', 37.05, -12, k=1.4); M.low('stamp', H['ghost1'], -4, k=2)
# Vicky is gone
M.fx('riser', H['snatch1'], -9); M.whoosh(H['turn1'] + .1, -13); M.fx('snatch', H['snatch1'], -1); M.low('stamp', H['snatch1'], 1, k=2.2); M.fx('scream', H['snatch1'] + .35, -10, b=3.3, fo=1.1); M.fx('stamp', 44.05, -14); wind(44.3, 59.0, -18, fi=1.2)
M.fx('stinger', H['eyes'], -11, k=1.4); M.bed('heart', 45.6, 53.2, -11); M.fx('breath', 48.75, -9); M.low('stamp', H['shout'], -3)
# Neha turned, Kabir
M.fx('snatch', H['snatch2'], -2, a=.8); M.low('stamp', H['snatch2'], 1, k=2.2); M.fx('stinger', A['turned'] + .15, -9); M.fx('breath', 55.95, -11, k=1.4); M.fx('riser', H['snatch3'], -10); M.fx('snatch', H['snatch3'], -1); M.low('stamp', H['snatch3'], 1, k=2.2)
# alone
M.bed('run', 59.4, H['stopped'], -8, a=8.2, fi=.05, fo=.1); wind(58.9, 68.3, -18); M.fx('breath', 62.0, -11); M.fx('breath', 64.7, -10); M.fx('breath', 65.6, -11, k=1.1); M.bed('heart', 64.3, 69.2, -7, fi=.2)
for t in (65.2, 65.75, 67.5): M.fx('step', t, -9, a=1.5, b=2.3, k=1.3)
M.fx('riser', H['face'], -7, a=1.2); M.fx('stinger', H['face'], 0); M.fx('snatch', H['face'], -3); M.low('stamp', H['face'], 3, k=2.4)
# morning
M.bed('morning', 70.4, 79.0, -13, fi=.3); wind(73.7, 76.0, -9, fi=.05, fo=.08)
for t in (76.25, 76.95): M.fx('step', t, -10, a=1.5, b=2.3, k=1.2); M.low('stamp', t, -9)
M.fx('riser', 78.4, -13, k=.8); M.low('stamp', 78.35, 0, k=2); M.fx('stinger', 78.3, -10, k=1.3)
# like, share, subscribe
wind(79.0, 91.2, -23); click(H['like'], -8); M.fx('lamp', H['lamp'], -4); M.whoosh(H['lamp'], -15); M.low('stamp', H['lamp'], -8)
click(H['share'], -8); M.whoosh(H['sign'] - .15, -14); M.fx('stamp', H['sign'], -8, k=1.2); M.low('stamp', H['sign'], -3)
click(H['sub'], -8); M.fx('bell', H['bell'], -4)
for i, t in enumerate(H['near']): M.low('stamp', t, -5 + 2 * i, k=2); M.fx('step', t, -13 + i, a=1.5, b=2.3, k=1.4)
M.bed('heart', 86.4, 91.4, -7); M.fx('breath', 90.1, -9, k=1.4)
# title
M.fx('stinger', H['title'], -1, k=1.3); M.low('stamp', H['title'], 3, k=2.4); M.fx('step', H['title'], -5, k=1.3); wind(91.2, M.D, -16)
M.finish(end=.5)
