"""Sound of the film. python mix.py -> out/mix.wav. Every time comes from the picture: M.H (hits in timeline.json) and M.TL['shots'].
score.mp3 (110 bpm): night pulse 0-8.7 s, sad strings that build 8.7-13.1, heroes 13.09-21.8, last chord 21.82."""
import os, subprocess; from sound import Mix
M = Mix(os.path.dirname(os.path.abspath(__file__))); H = M.H; A = {k: v[0] for k, v in M.TL['shots'].items()}; E = {k: v[1] for k, v in M.TL['shots'].items()}
M.voice('voice/voice.mp3'); S, W = 'audio/score.mp3', 'out/slow.wav'; os.makedirs(f'{M.here}/out', exist_ok=True); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{M.here}/{S}', '-af', 'atempo=0.5', f'{M.here}/{W}'], check=True)      # the sad strings at half speed, for grief
def part(f, t0, t1, src, g, fi=.05, fo=.15): lv = g if isinstance(g, list) else [(t0, g)]; M.music(f, [(t0 - .01, -90), (t0, lv[0][1] - (24 if fi > .02 else 0)), (t0 + fi, lv[0][1])] + [(t, v) for t, v in lv if t0 + fi < t < t1 - fo] + [(t1 - fo, lv[-1][1]), (t1, -60), (t1 + .02, -90)], start=t0, src=src)
part(S, 0, H['strike'], .06, [(0, 5), (4.2, 5), (4.3, 7)], .01, .03)                              # night, the shakti
part(W, H['fall'] - .1, A['upay'] + .5, 17.46, 6, .5, .5); part(S, A['upay'], A['agya'] + .3, 0, 5, .3, .4)      # grief, the cure
part(S, A['agya'], E['map'] + .1, H['leap'] * -1 + 13.09 + A['agya'], [(A['agya'], 2), (22.8, 1), (H['leap'], -.5), (23.5, -1.5), (28.0, -2)], .5, .35)      # vow, leap, map
part(S, A['sadhu'], H['reveal'], 4.36, [(28.3, 5), (32, 7)], .1, .05); part(S, H['reveal'], H['hit'], 13.09, -4, .01, .03); part(S, H['hit'] + .02, 39.3, 21.82, 0, .01, .6)      # the false sadhu
part(S, A['bootiyan'], A['pakad'] + .4, 0, 5, .2, .4); part(S, A['pakad'], A['split'] + .15, 13.09 - H['jai'] + A['pakad'], [(44.5, 3), (47.6, 1), (H['jai'], .5)], .4, .3)      # herbs, the mountain
part(W, A['split'], 56.6, 17.46, 6, .4, .6); part(S, H['sight'], 61.5, 13.09, [(H['sight'], -1), (59.5, -2)], .01, .5); part(W, 61.3, 63.7, 19.5, 4, .3, .2)      # lament, there!, he wakes
part(S, H['title'] - 8.73, M.D + 1, 13.09, [(63.57, -2), (63.8, -4.5), (66.6, -4), (H['raise_'] - .1, -4), (H['raise_'] + .1, -3), (71.6, -3), (71.9, -.5), (H['title'], 0)], .01, .5)
# hook, Meghnad, the hit
M.fx('herbs', .5, -12, b=3.5); M.whoosh(H['pull'] + .5, -7, k=.8); M.fx('leap', H['pull'] + .75, -8); M.low('cannon', H['pull'] + .9, -5); M.bed('night', 0, 4.3, -20)
M.fx('cannon', A['megh'] + .03, -5); M.low('cannon', A['megh'] + .03, -3); M.fx('shakti', 5.4, -13, .3, b=1.4); M.whoosh(H['strike'] - .15, -7); M.fx('shakti', H['strike'], -2); M.fx('cannon', H['strike'], -6); M.low('cannon', H['strike'], 0)
# he falls, the army is silent
M.fx('wall', H['fall'], -8); M.low('stamp', H['fall'], -3); M.fx('clash', H['fall'] + .12, -17, -.4); M.bed('night', A['fallen'], A['upay'], -14); M.whoosh(A['army'] + .05, -18); M.whoosh(H['dark'], -15, k=1.3); M.whoosh(A['vaidya'] + .05, -18)
# the cure, the sun, the vow, the leap
M.whoosh(A['upay'] + .05, -16); M.fx('herbs', H['herb'], -8); M.fx('temple', H['herb'], -10); M.whoosh(A['suraj'] + .05, -14); M.low('cannon', A['suraj'] + .2, -9); M.whoosh(A['agya'] + .05, -15); M.fx('stamp', H['vow'], -7); M.low('cannon', H['vow'], -5)
M.fx('leap', H['leap'], -3); M.fx('wall', H['leap'], -10); M.low('cannon', H['leap'], -3); M.bed('night', A['map'], E['map'], -20); M.whoosh(24.4, -12, -.3, k=1.2); M.whoosh(26.4, -12, .3, k=1.2); M.fx('stamp', 27.75, -9); M.low('stamp', 27.75, -9)
# the false sadhu
M.whoosh(A['sadhu'] + .05, -14); M.bed('night', A['sadhu'], A['shak'], -12); M.fx('demon', 31.6, -15, b=2.2, k=1.3); M.whoosh(A['shak'] + .05, -13); M.fx('demon', H['reveal'], -5, fo=.3, b=3.2); M.low('cannon', H['reveal'], -2); M.fx('clash', H['reveal'], -14)
M.whoosh(A['gada'] + .2, -10); M.whoosh(H['hit'] - .1, -5, k=.8); M.fx('mace', H['hit'], 3); M.fx('cannon', H['hit'], -2); M.low('cannon', H['hit'], 1); M.whoosh(A['khatm'] + .3, -10, .3, k=1.4); M.fx('demon', A['khatm'] + .5, -14, .4, k=.8, b=2.6); M.fx('wall', H['puff'], -11, .3); M.low('stamp', H['puff'], -6)
# herbs everywhere, time runs out
M.whoosh(A['bootiyan'] + .05, -15); M.fx('herbs', A['bootiyan'] + .4, -6); M.fx('herbs', 41.3, -8, k=.85); M.bed('night', A['bootiyan'], A['pakad'], -18); M.whoosh(A['waqt'] + .05, -14)
for i in range(3): M.fx('stamp', 43.0 + i * .5, -13, a=.33, b=.6, cut=700); M.low('stamp', 43.0 + i * .5, -14)
# the mountain
M.whoosh(A['pakad'] + .05, -17); M.fx('uproot', H['lift'], -5, b=6.5, fo=1.); M.fx('wall', H['crack'], -5); M.low('cannon', H['crack'], -5); M.fx('wall', H['crack2'], -4, .3); M.low('cannon', H['crack2'], -4); M.fx('cannon', H['lift'], -8); M.low('cannon', H['lift'], 0); M.fx('temple', H['jai'], -8); M.fx('leap', 49.3, -3)
# midnight
for i, t in enumerate(H['cells']): M.fx('stamp', t, -16, [-.4, .4][i % 2], a=.33, b=.6, cut=600); M.low('stamp', t, -12)
M.bed('night', A['split'], 57.3, -14); M.whoosh(A['vilap'] + .05, -19)
# there it comes
M.whoosh(H['sight'] - .1, -6, -.4, k=1.2); M.low('cannon', H['sight'], -2); M.fx('army', H['sight'] + .25, -7, b=4, fo=1.); M.whoosh(A['yahi'] + .05, -14); M.fx('herbs', H['got'], -6); M.fx('temple', H['got'], -9); M.low('cannon', H['got'], -7)
M.fx('herbs', H['wake'], -7); M.whoosh(H['sit'] + .05, -11); M.low('stamp', H['sit'] + .12, -7); M.whoosh(A['gale'] + .05, -13); M.fx('army', A['gale'] + .4, -11, b=5, fo=1.2); M.fx('temple', H['sun'], -9)
# the lesson and the name
M.whoosh(A['seekh'] + .05, -15); M.fx('uproot', H['raise_'], -9, a=2.2, b=5, fo=1.); M.low('cannon', H['raise_'], -4); M.fx('temple', H['title'], -1); M.fx('cannon', H['title'], -6); M.low('cannon', H['title'], -1); M.fx('army', H['title'] + .1, -6, fo=.8); M.bed('cheer', H['title'], M.D, -18, fi=.2)
M.finish()
