"""Sound of the film. python mix.py -> out/mix.wav. Every time comes from the picture: use M.H (hits in timeline.json) and M.TL['shots']."""
import os; from sound import Mix
M = Mix(os.path.dirname(os.path.abspath(__file__))); H = M.H; A = {k: v[0] for k, v in M.TL['shots'].items()}
if os.path.exists('voice/voice.mp3') or os.path.exists(f'{M.here}/voice/voice.mp3'): M.voice('voice/voice.mp3')
M.music('audio/music.mp3', level=[(0, -2), (15, 0)], src=28.)
M.pencil(0, 1.4); M.fx('stamp', H['stamp'], -3); M.low('cannon', H['stamp'], -6)
for t in H['cells']: M.fx('stamp', t, -12, a=.33, b=.6, cut=700); M.low('stamp', t, -12)
for t in (A['split'], A['map'], A['end']): M.whoosh(t + .05, -13)
M.low('cannon', H['title'], -4); M.fx('bell', H['title'], -6); M.bed('cheer', A['end'], M.D, -20)
M.finish()
