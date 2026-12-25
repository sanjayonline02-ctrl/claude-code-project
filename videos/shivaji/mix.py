"""Sound of the film. python mix.py -> out/mix.wav. Every time comes from the picture: M.H (hits in timeline.json) and M.TL['shots']."""
import os; from sound import Mix
M = Mix(os.path.dirname(os.path.abspath(__file__))); H = M.H; A = {k: v[0] for k, v in M.TL['shots'].items()}; E = {k: v[1] for k, v in M.TL['shots'].items()}
M.voice('voice/voice.mp3')
# score: 1 = night, court, prison, baskets · 2 = whispering strings, chase and the big hit on the coronation · 3 = the last chord on the title
S = 'audio/score.mp3'
M.music(S, [(0, 0), (9, -1), (13, -2), (15.9, 0), (17.2, 1.5), (19, -1.5), (22.3, -1.5), (22.7, -6), (25, -5), (25.5, -2.5), (31, -2.5), (33.2, -4), (33.75, -40), (34, -90)], cuts=[(15.95, H['roar']), (H['bars'] + .05, H['bars'] + .5)])
at = 35.4; M.music(S, [(at, -30), (at + .4, 3), (43, 4), (45.4, 1), (46, 0), (52, -1), (55.2, -1.5), (56.6, 0), (57, 0), (58, -1), (60.2, -8), (60.45, -90)], start=at, src=55.9, repeat=(74.98, 1.152), cuts=[(H['alarm'] - .25, H['alarm'])])
M.music(S, [(0, -90), (61.7, -90), (61.9, -14), (62.8, -3), (62.95, 0), (66.5, 0)], start=H['title'] - 1.2, src=76.02 - 1.2)
# 1 night, 2 gone
M.bed('torch', 0, 2.5, -13); M.fx('guards', .15, -5, .1, b=2.6); M.low('cannon', .03, -9); M.whoosh(A['gone'] + .05, -14); M.fx('draw', H['pull'] + .05, -13); M.whoosh(H['pull'] + .1, -11, k=.8); M.low('cannon', H['gone'], -4); M.fx('door', H['gone'], -9)
# 3 meet, 4 court, 5 row
M.pencil(5.25, 7.2, -17); M.fx('stamp', H['year'], -5); M.low('stamp', H['year'], -6); M.whoosh(A['court'] + .05, -13); M.fx('conch', A['court'] + .1, -15, -.2); M.bed('court', A['court'], H['roar'] - .1, -17, fo=.15); M.whoosh(A['row'] + .05, -15); M.fx('stamp', H['back'], -11, .3); M.low('stamp', H['back'], -9)
# 6 roar
M.fx('cannon', H['roar'], -2); M.low('cannon', H['roar'], 0); M.fx('clash', H['roar'] + .02, -16); M.bed('court', H['roar'] + .2, A['jail'], -12, a=17, fi=.1, fo=.3)
# 7 prison
M.fx('guards', A['jail'] + .1, -4, 0, b=3.6)
for i, t in enumerate(H['cells']): M.fx('stamp', t, -12, [-.4, .4][i % 2], a=.33, b=.6, cut=600); M.low('stamp', t, -11)
M.fx('door', H['bars'], -1); M.low('door', H['bars'], -4)
# 8 sick, 9 baskets, 10 check, 11 yawn
M.whoosh(A['sick'] + .05, -16); M.pencil(22.4, 24.2, -19); M.whoosh(A['carry'] + .05, -14)
for t, p in ((25.5, -.4), (26.9, .1), (28., .4)): M.fx('basket', t, -7, p, b=2.6)
M.whoosh(A['check'] + .05, -14); M.fx('basket', H['open'] - .15, -4, b=1.8); M.fx('stamp', H['open'] + .1, -14, a=.33, b=.7, cut=500); M.whoosh(A['yawn'] + .05, -14); M.fx('yawn', H['yawn'] - .4, -10, -.1); M.fx('basket', 31.5, -11, .4, b=2.)
# 12 dusk, 13 in the baskets: almost nothing but breath and heart
M.bed('torch', A['dusk'], E['dusk'], -14); M.fx('basket', 34.0, -8, -.2, b=2.2, k=1.15); M.fx('heart', A['inside'] + .15, -3, b=3.6, k=1, fo=.4); M.low('heart', A['inside'] + .15, -7, 1); M.fx('basket', 36.3, -12, .2, b=2.5, k=1.3)
for t in (H['seen1'], H['seen2']): M.low('stamp', t, -8); M.fx('bell', t, -22)
# 14 Hiroji, 15 at the door
M.whoosh(A['hiro'] + .05, -17); M.bed('torch', A['hiro'], E['peep'], -19); M.fx('bell', H['kada'], -13); M.fx('heart', 41.6, -10, b=2.2, fo=.4); M.fx('door', A['peep'] + .35, -17, b=1.0, k=1.2); M.fx('guards', 44.0, -13, .3, b=1.6)
# 16 found, 17 ride
M.fx('stamp', H['alarm'], -5); M.low('cannon', H['alarm'], -3); M.fx('door', H['alarm'], -10); M.whoosh(A['ride'] + .05, -11); M.fx('neigh', A['ride'] + .25, -13, -.2); M.bed('gallop' if os.path.exists(f'{M.here}/audio/gallop.mp3') else 'guards', A['ride'], 51.2, -11, fi=.05)
# 18 map, 19 disguise, 20 map
M.fx('stamp', H['cross'], -8); M.low('stamp', H['cross'], -9); M.whoosh(A['sadhu'] + .05, -14); M.whoosh(H['flip'], -9, k=.8); M.fx('bell', H['flip'] + .05, -19); M.whoosh(A['map2'] + .05, -13); M.fx('stamp', 54.75, -9); M.low('stamp', 54.75, -9)
# 21 coronation, 22 the empire, 23 the basket and the name
M.whoosh(A['crown'] + .05, -13); M.fx('conch', H['crown'] - .05, -7); M.fx('cannon', H['crown'], -6); M.low('cannon', H['crown'], -3); M.bed('cheer', H['crown'], 58.3, -15, fi=.1, fo=.9)
M.fx('guards', A['empire'] + .25, -7, b=2.4); M.low('cannon', 57.85, -8); M.fx('basket', 61.55, -4, b=1.6); M.fx('heart', 60.2, -9, b=1.1, fo=.3)
M.fx('conch', H['title'], -10); M.low('cannon', H['title'], -2); M.fx('bell', H['title'], -9); M.bed('cheer', H['title'] + .1, M.D, -17, fi=.2)
M.finish()
