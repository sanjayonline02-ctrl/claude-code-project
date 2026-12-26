"""Sound of the film. python mix.py -> out/mix.wav. Voice, music and effects are all from ElevenLabs."""
import os, numpy as np; from sound import Mix
M = Mix(os.path.dirname(os.path.abspath(__file__))); H = M.H; A = {k: v[0] for k, v in M.TL['shots'].items()}; click = lambda t, g=-13: M.fx('stamp', t, g, a=.33, b=.6, cut=700)
M.voice('voice/voice.mp3')
# the whispered lines are lifted, so they stay clear on a phone
T = np.arange(M.N) / 48000; M.b['voice'] *= 10 ** (np.interp(T, [0, 6.2, 6.45, 14.8, 15.5, 17.7, 18, 42.3, 42.6, 45.2, 45.4, 52.7, 52.95, 60], [2, 2, 0, 0, 3.5, 3.5, 0, 0, 4.5, 4.5, 0, 0, 5, 5]) / 20)[:, None]
# the score starts .78 s late, so its own hits fall on the back of the photo (28.98) and the plate (35.78); its first 8 s are very soft, so lift them
M.music('audio/music.mp3', start=.78, level=[(0, 14), (7.9, 13), (9.0, 1), (14.6, 0), (15.1, -8), (17.6, -8), (18.2, 1), (21, -2), (25.5, -3), (28.8, -4), (29.4, 1), (30.5, 9), (35.2, 9), (35.6, 0), (36.4, -3), (38.2, -2), (42.3, -1), (43, -3), (43.8, 2), (47, 6), (47.6, 4), (52.6, 3), (53.2, -5), (55.8, -6), (56.4, 3), (58, 10), (60, 10)], cuts=[(23.35, 23.8)])
# hook, open door
M.fx('bell', .12, -13, k=1.5); M.bed('night', 0, 9.1, -19); M.low('stamp', H['scared'], -5); M.fx('breath', H['scared'] + .1, -15)
M.fx('creak', 2.5, -13, b=4.4, fo=.5)
for t in H['steps']: M.low('stamp', t, -3); M.whoosh(t, -17, k=1.3)
M.fx('breath', 6.55, -15, k=1.2)
# feast
M.bed('murmur', A['pangat'] - .1, 14.35, -13); M.fx('chew', 10.75, -10, a=.75, b=3.9, fo=.3); M.fx('clink', 11.45, -13); M.fx('clink', 9.9, -17, pan=-.5)
# his smile: the room goes quiet, only a heart
M.bed('heart', A['smile'], A['raat'], -9, fi=.1); M.fx('breath', 15.2, -12, k=1.3); M.low('stamp', H['eyes'], -4); M.fx('stinger', 17.55, -17, k=1.5)
# night, photograph
M.bed('night', A['raat'], A['same'], -18); M.fx('photo', 19.5, -13, a=1.6); M.pencil(H['year'] - .1, H['year'] + .5, -17)
M.fx('stinger', H['reveal'], -5); M.low('stamp', H['reveal'], 0, k=2.)
for t in H['cells']: click(t); M.low('stamp', t, -9)
M.fx('photo', H['flip'] + .25, -11, a=1.6); M.pencil(30.6, 35.0, -20); M.bed('heart', 32.4, 35.4, -13)
# kitchen
M.fx('plate', H['clang'], -2); M.low('stamp', H['clang'], -3); M.fx('creak', 36.9, -14, a=.3, b=3.2, fo=.6); M.bed('night', A['plate'], A['name'], -21)
for i, t in enumerate(H['plates']): M.fx('clink', t, -13 - (i % 3), pan=(i % 6 - 2.5) / 4)
for i in range(12): M.fx('clink', H['empty'] - .05 + .8 * i / 12, -20, k=.8, pan=(i % 6 - 2.5) / 4)
M.fx('stinger', H['name'], -6, k=1.25); M.low('stamp', H['name'], 0, k=2.2); M.bed('heart', 44.0, 47.0, -8, fi=.2)
M.fx('chew', 46.3, -13, a=2.0, b=2.9, fo=.2); M.low('stamp', 46.35, -5)
# like, share, subscribe
click(H['like'], -9); M.whoosh(H['roti'] - .25, -19); M.fx('clink', H['roti'], -7); M.low('stamp', H['roti'], -8)
click(H['share'], -9); M.whoosh(H['share'] + .3, -16); M.bed('night', A['share'], A['sub'], -18)
click(H['sub'], -9); M.fx('bell', H['bell'], -6)
M.fx('plate', 53.05, -24, a=2.4, b=5., fo=.4); M.low('stamp', H['push'], -2); M.fx('clink', H['push'], -9); M.bed('heart', 53.0, 56.4, -10)
# title
M.fx('breath', A['end'] + .3, -11, k=1.4); M.fx('stinger', H['title'], -2, k=1.3); M.low('stamp', H['title'], 2, k=2.4); M.fx('bell', H['title'] + .75, -9, k=1.6); M.bed('heart', 57.6, M.D, -9)
M.finish(end=.5)
