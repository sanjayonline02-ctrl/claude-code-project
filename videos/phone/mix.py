"""Sound of the film. python mix.py -> out/mix.wav. Every time comes from the picture: M.H (hits in timeline.json) and M.TL['shots'].
score.mp3 is 126 bpm (one beat = .4762 s), its last hit is at LAST s: from the day-and-night shot on it plays LATE seconds later, so that this hit ends the film."""
import os, subprocess; from sound import Mix
M = Mix(os.path.dirname(os.path.abspath(__file__))); H = M.H; A = {k: v[0] for k, v in M.TL['shots'].items()}; E = {k: v[1] for k, v in M.TL['shots'].items()}; LAST = 45.72; LATE = 65.42 - LAST
M.voice('voice/voice.mp3'); S, W = 'audio/score.mp3', 'out/dark.wav'; os.makedirs(f'{M.here}/out', exist_ok=True); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{M.here}/{S}', '-af', 'lowpass=f=420,volume=5dB', f'{M.here}/{W}'], check=True)      # the same beat under water, for the danger part
def part(f, t0, t1, g, late=0, fi=.01, fo=.04): lv = g if isinstance(g, list) else [(t0, g)]; M.music(f, [(t0 - .01, -90), (t0, lv[0][1] - (24 if fi > .02 else 0)), (t0 + fi, lv[0][1])] + [(t, v) for t, v in lv if t0 + fi < t < t1 - fo] + [(t1 - fo, lv[-1][1]), (t1, -60), (t1 + .02, -90)], start=t0, src=t0 - late)
part(S, 0, 6.1, [(0, 4), (H['stop'], 4), (2.6, 3)]); part(W, H['splash'] + .1, A['doctor'], 0, 0, .1, .03); part(S, A['doctor'], H['zap'], 3.5)      # it falls silent with the phone, sounds muffled under water, and dies in the short circuit
part(W, A['kan'], A['ilaj'], [(15.86, -4.5), (26.8, -4.5)], 0, .05, .1); part(S, A['ilaj'], H['sabr'] - .05, [(26.82, 0), (28.3, -1), (37.2, -.5), (H['out'], 1), (41, 0)])
part(S, A['din'], A['suno'], [(43.35, -2), (H['on'], 0), (49.2, 0)], LATE, .05, .05); part(W, A['suno'], H['like'], -4, LATE, .03, .02); part(S, H['like'], M.D + 1, [(52, .5), (H['full'], 1.5), (59, -.5), (61.5, -2), (64.6, -1.5), (65.3, 3)], LATE, .01, .3)
P = lambda n, t, g=-9, p=0, **k: M.fx(n, t, g, p, **k)
def cut(*names, g=-13):
    for n in names: M.whoosh(A[n] + .03, g)
cut('chhoota', 'balti', 'doctor', 'mummy', 'bhai', 'chaarj', 'kan', 'nuksan', 'garmi', 'gila', 'chhutti', 'ilaj', 'ek', 'do_', 'pochho', 'teen', 'thap', 'chhaon', 'mushkil', 'din', 'haath', 'chaalu', 'service', 'batao', 'baalti', 'wahan')
# hook, fall, splash
P('stamp', H['stop'], -4); M.low('cannon', H['stop'], -3); P('rice', .5, -14, .2); P('wrong', H['no'], -5); M.low('stamp', H['no'], -1); P('pop', H['slip'], -7, .3); M.whoosh(H['slip'] + .25, -7, .3, k=.8); M.whoosh(A['gira'] + .3, -5, k=1.5); P('pop', H['see'], -10); P('splash', H['splash'], -3); M.low('cannon', H['splash'], -5)
# three wrong cures
for i in range(3): P('pop', A['doctor'] + .15 + i * .22, -10, (-.4, .4, 0)[i], k=1 + .08 * i)
M.bed('rice', A['mummy'], H['sneeze'], -6, a=.48, fi=.03, fo=.08); P('leap', H['sneeze'], -6); P('rice', H['sneeze'] + .05, -3); M.low('stamp', H['sneeze'], -4); M.bed('dryer', A['bhai'], A['aap'], -8, a=.1, fi=.02, fo=.1); P('fill', H['hot'], -12, -.3, k=.8)
P('stamp', A['aap'] + .12, -6); M.low('stamp', A['aap'] + .12, -2); M.whoosh(H['plug'] - .15, -9); P('click', H['plug'], -1); P('zap', H['zap'], -3); M.low('cannon', H['zap'], -3); P('zap', H['zap'] + .33, -9, .3, k=.8)
for i, x in enumerate(H['x']): P('stamp', x, -10, (i - 1) * .3); M.low('stamp', x, -8)
P('wrong', H['wrong'], -7); M.low('cannon', H['wrong'], -4)
# why
P('rice', H['kan'] - .1, -4, a=.4); P('wall', H['ill'], -8); M.low('stamp', H['ill'], -3); M.whoosh(A['apple'] + .1, -9); P('stamp', H['sign'], -8); P('ding', H['sign'], -13); M.bed('dryer', A['garmi'], A['purze'], -10, a=.3, fi=.02, fo=.2); M.whoosh(A['purze'] + .05, -10, k=.8); P('fill', H['melt'] - .2, -8, k=1.3); M.low('stamp', H['melt'], -5)
M.bed('splash', A['gila'], A['zang'], -15, a=.45, fi=.05, fo=.2); P('pop', H['near'], -9); P('clash', H['rust'], -15); M.low('cannon', H['rust'], -9); P('off', H['fly'] - .3, -7); M.whoosh(H['fly'], -11, k=1.3)
# the four steps
for i in range(3): P('pop', A['ilaj'] + .2 + i * .09, -11, (i - 1) * .4, k=1 + .1 * i)
P('ding', H['q'], -7); [P('pop', A[n] + .08, -7) for n in ('ek', 'do_', 'teen', 'chhaon')]; P('click', H['press'], -2); P('off', H['off'], -5); M.low('stamp', H['off'], -6)
P('click', H['cover'], -2); P('leap', H['cover'], -11, -.3); P('click', H['sim'], 0); P('pop', H['sim'] + .08, -8, .4); a, b = H['wipe']; [M.whoosh(a + i * .27, -11, (-.4, .4)[i % 2], k=.8) for i in range(4)]
M.whoosh(H['turn'] - .2, -8); P('stamp', H['turn'], -8); P('ding', H['turn'] + .05, -13)
for i, x in enumerate(H['tap']): P('stamp', x, -7, k=1.15); M.low('stamp', x, -4); P('splash', x + .03, -13 + i, k=.75)
P('splash', A['dekho'] + .02, -6, k=.85); P('ding', H['out'], -8); [P('pop', A['dekho'] + .3 + i * .22, -11, (-.3, .3, 0, .4)[i], k=.8 + .1 * i) for i in range(4)]; P('wrong', H['shade'], -13); M.bed('fan', A['pankha'], A['mushkil'], -8, fi=.05, fo=.15); P('ding', H['fan'], -11)
# patience
M.low('cannon', H['heave'], -5); P('wall', H['heave'] + .3, -8); P('temple', H['sabr'], -14); M.low('cannon', H['sabr'], -14); M.bed('tick', A['din'], A['haath'], -5, a=.28, fi=.02, fo=.05); [M.whoosh(A['haath'] + .15 + i * .3, -17, -.4, k=.7) for i in range(2)]; M.whoosh(H['slap'] - .1, -7); P('stamp', H['slap'], -2); P('clash', H['slap'], -12); M.low('stamp', H['slap'], 0)
P('charge', H['on'] - .05, -7); P('ding', H['on'] + .1, -8); [P('pop', A['service'] + .35 + i * .4, -13, .3) for i in range(3)]; P('ding', H['ok'], -6); P('stamp', H['ok'], -10)
# battery, bars, SIM
P('off', A['suno'] + .05, -5); P('wrong', H['low'], -10); P('wrong', H['low'] + .3, -13); P('stamp', H['like'], -5); P('pop', H['like'], -7); M.low('stamp', H['like'], -3); P('charge', H['like'] + .25, -6); P('ding', H['full'], -6); M.low('stamp', H['full'], -3)
M.whoosh(A['share'] + .1, -9, -.4); P('pop', H['share'], -5); [P('pop', x, -8 + i * .6, -.4 + i * .2, k=1.2 - .1 * i) for i, x in enumerate(H['bars'])]; P('ding', H['bars'][4], -6); M.low('stamp', H['bars'][4], -3); M.whoosh(A['sub'] + .12, -8); M.whoosh(H['click'] - .15, -9, k=.7); P('click', H['click'], 3); P('stamp', H['click'], -4); M.low('cannon', H['click'], -2); P('ding', H['click'] + .15, -8)
M.whoosh(A['signal'] + .05, -11); P('ding', A['signal'] + .2, -8, .4); [P('pop', H['sig'] + i * .35, -8, (-.4, .4, 0)[i], k=1.1 - .1 * i) for i in range(3)]
# where did yours fall?
P('pop', A['batao'] + .2, -10); M.bed('tick', A['batao'] + .4, H['ask'] - .1, -12, a=.28, fi=.02, fo=.05); P('ding', H['ask'], -11); P('splash', H['peek'] - .15, -9, k=.8); P('pop', H['peek'], -9, .3); P('wall', A['wahan'] + .15, -10); P('splash', H['door'] + .35, -4, k=1.15); M.low('stamp', H['door'] + .35, -6); P('pop', H['shy'] + .2, -8); P('stamp', LAST + LATE, -8); M.low('stamp', LAST + LATE, -3)
M.finish(music=-4.7)
