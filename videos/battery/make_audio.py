"""Original playful city underscore, softer for the mother scenes (all synthesised) + ElevenLabs SFX + voice mix. usage: make_audio.py <work dir> <sfx dir> <out.wav>"""
import numpy as np, wave, sys, subprocess
W, SD, OUT = sys.argv[1:4]; GAIN = float(sys.argv[4]) if len(sys.argv) > 4 else 2.7; SR = 48000; DUR = 51.8; SP = 1.06; N = int(SR*DUR); rng = np.random.default_rng(4)
# all times below are seconds of the voice take; / SP = video time
def midi(m): return 440*2**((m-69)/12)
mus = np.zeros(N)
def add(x, t0, g, dst=mus):
    i = int(t0*SR); j = min(len(dst), i+len(x))
    if j > i >= 0: dst[i:j] += x[:j-i]*g
def tt(d): return np.arange(int(SR*d))/SR
def pluck(m, d=.5, br=.5):   # sitar/tumbi-like plucked string (Karplus-Strong)
    f = midi(m); n = int(SR*d); p = int(SR/f); b = rng.uniform(-1, 1, p); b = np.convolve(b, np.ones(3)/3, 'same'); o = np.empty(n)
    for i in range(0, n, p): e = min(n, i+p); o[i:e] = b[:e-i]; b = .5*(b+np.roll(b, 1))*.995
    return o*np.minimum(1, np.arange(n)/60)
def mar(m, d=.4): t = tt(d); f = midi(m); return (np.sin(2*np.pi*f*t)+.4*np.sin(8*np.pi*f*t)*np.exp(-t*40))*np.exp(-t*9)*np.minimum(1, t/.002)
def dhol(low=True): t = tt(.32); return (np.sin(2*np.pi*(58 if low else 170)*t+(5 if low else 3)*(1-np.exp(-t*30)))*np.exp(-t*(11 if low else 26))+rng.normal(0, .25, len(t))*np.exp(-t*90))
def shaker(): t = tt(.05); return rng.normal(0, 1, len(t))*np.exp(-t*70)
def tuba(m, d=.24): t = tt(d); f = midi(m); return sum(np.sin(2*np.pi*f*k*t)/k**1.3 for k in range(1, 7))*np.minimum(1, t/.015)*np.minimum(1, (d-t)/.05)
def brush(): t = tt(.09); return rng.normal(0, 1, len(t))*np.exp(-t*38)*np.minimum(1, t/.012)
def pad(ms, d): t = tt(d); return sum(np.sin(2*np.pi*midi(m)*t+.6*np.sin(2*np.pi*.3*t+m)) for m in ms)*np.minimum(1, t/.25)*np.minimum(1, (d-t)/.3)
BPM = 126; b = 60/BPM; MEL = [72, 0, 76, 79, 0, 76, 81, 79, 77, 0, 76, 74, 0, 71, 72, 0]; BASS = [48, 55, 48, 55, 53, 48, 55, 43]
STOP = [(10.95, 12.2), (17.15, 17.85), (20.45, 21.2), (31.85, 32.35), (38.55, 39.7), (46.3, 46.85)]   # silences, in voice time
def MODE(t):
    for a, m in ((49.0, 'full'), (46.8, 'glory'), (39.7, 'piano'), (35.8, 'tense'), (32.9, 'glory'), (29.5, 'chase'), (26.5, 'glory'), (23.0, 'dream'), (21.2, 'sneak'), (18.0, 'full'), (15.5, 'sneak'), (12.2, 'tense'), (8.6, 'tense'), (6.6, 'sneak'), (3.9, 'tense')):
        if t >= a: return m
    return 'full'
CH = [(60, 64, 67), (57, 60, 64), (53, 57, 60), (55, 59, 62)]
def keys(m, d=1.6): t = tt(d); f = midi(m); return sum(np.sin(2*np.pi*f*k*t)/k**1.8*np.exp(-t*(1.6+k*.9)) for k in range(1, 6))*np.minimum(1, t/.004)*np.minimum(1, (d-t)/.2)
i = 0; t = 0.0
while t < DUR-.3:
    T = t*SP
    if not any(a <= T < c for a, c in STOP):
        md = MODE(T); q = i % 16; ch = CH[(i//8) % 4]
        if md in ('full', 'chase', 'glory'):
            up = 2 if md == 'glory' else 0
            if i % 2 == 0: add(brush(), t, .10)
            add(brush(), t+b/4, .05)
            if MEL[q]: add(mar(MEL[q]+up, .35), t, .2); add(pluck(MEL[q]-12+up, .3), t, .2)
            if i % 2 == 0: add(tuba(BASS[(i//2) % 8]-12+up, .2), t, .2)
            if q % 4 == 0: add(dhol(True), t, .34)
            if q % 4 == 2 or md != 'full': add(dhol(False), t, .15)
            if md == 'glory' and i % 8 == 0: add(pad([n+up for n in ch]+[ch[0]+12+up], b*4), t, .05)
        elif md == 'piano':          # mother: slow, warm
            if i % 8 == 0: add(pad(ch, b*4.2), t, .045); add(keys(ch[0]-12, 2.6), t, .3)
            if i % 2 == 0: add(keys([ch[0]+12, ch[2], ch[1]+12, ch[2]][(i//2) % 4], 1.8), t, .26)
        elif md == 'dream':
            if i % 8 == 0: add(pad([60, 64, 67, 72], b*4), t, .04)
            add(mar([72, 76, 79, 84, 79, 76, 84, 88][i % 8], .5), t, .11)
        elif md == 'sneak':
            if i % 2 == 0: add(pluck([60, 63, 66, 63][(i//2) % 4]-12, .25), t, .3)
            if i % 4 == 2: add(shaker(), t, .06)
        else:
            if i % 2 == 0: add(tuba(36, .16), t, .18); add(dhol(False), t, .12)
            if i % 4 == 3: add(mar(75, .3), t, .1)
    i += 1; t += b/2
# ---- sound effects: all from ElevenLabs (sfx/*.mp3, eleven_text_to_sound_v3), only trimmed and shaped here ----
def wavs(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def hp(x, fc):
    X = np.fft.rfft(x, len(x)+SR//4); f = np.fft.rfftfreq(len(x)+SR//4, 1/SR); return np.fft.irfft(X*(f/fc)**2/(1+(f/fc)**2), len(x)+SR//4)[:len(x)]
def cut(x, a=0, d=9, fi=.002, fo=.03):
    x = x[int(a*SR):int((a+d)*SR)].copy(); i, o = int(fi*SR), int(fo*SR); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o); return x
def heavy(x, g): x = x/np.abs(x).max(); return hp(.35*x+np.tanh(g*x), 95)   # adds harmonics so a sub-bass thud is heard on a phone
E = {n: wavs(f'{SD}/{n}.mp3') for n in 'beep down stone crack charge buzz munch cheer hug heart city full pop whoosh shimmer gasp boing land run door dun yip'.split()}
E.update(land=heavy(E['land'], 9), run=cut(E['run'], .07), whoosh=cut(E['whoosh'], 0, .45, .05, .12), yip1=cut(E['yip'], 0, .2, .002, .05), beep1=cut(E['beep'], .14, .3, .002, .06), beep=cut(E['beep'], .14), crack=cut(E['crack'], .63), munch=cut(E['munch'], .42), cheer=cut(E['cheer'], .18), stone=cut(E['stone'], .1), heart=cut(heavy(E['heart'], 7), .18))
CUES = [(.02, 'whoosh', .8), (1.0, 'pop', .8), (1.9, 'shimmer', .6), (2.94, 'whoosh', .8), (3.35, 'beep1', .7), (3.7, 'beep1', .9), (4.12, 'down', 1), (4.8, 'stone', 1.5), (5.4, 'land', 1.5), (6.6, 'whoosh', .8), (8.72, 'beep1', 1.3), (9.52, 'beep1', 1.4), (9.88, 'land', .8), (10.32, 'beep1', 1.5), (10.9, 'down', 1.1), (10.98, 'stone', 1.8), (11.3, 'land', 1.8), (11.42, 'gasp', 1),
        (12.24, 'whoosh', .8), (14.24, 'beep', 1.3), (15.46, 'whoosh', .8), (16.18, 'pop', 1), (16.2, 'charge', .7), (17.18, 'buzz', 1.3), (17.86, 'whoosh', .8), (18.5, 'munch', 1.6), (19.3, 'munch', 1.4), (20.0, 'boing', .9), (20.5, 'buzz', 1.3), (21.2, 'whoosh', .7), (21.3, 'run', 1.7), (21.7, 'yip1', 1), (22.45, 'boing', 1), (22.95, 'hug', 1.6), (23.1, 'shimmer', .8), (23.5, 'yip1', .8), (24.85, 'charge', 1.2), (25.75, 'pop', 1),
        (26.56, 'whoosh', .8), (27.76, 'shimmer', .9), (28.9, 'yip', .7), (29.52, 'whoosh', .8), (29.6, 'run', 1.6), (30.35, 'hug', 1.6), (31.2, 'stone', 1), (31.93, 'crack', 2.0), (32.0, 'land', 1.2), (32.15, 'shimmer', .9), (32.9, 'whoosh', .8), (33.1, 'cheer', 1.4), (33.5, 'hug', 1), (33.9, 'pop', .8), (34.3, 'pop', .8), (34.6, 'full', 1), (34.8, 'yip1', .8),
        (35.76, 'whoosh', .7), (35.85, 'door', 1.6), (38.6, 'beep', 1), (38.72, 'dun', 1.6), (39.75, 'shimmer', .7), (41.2, 'hug', 1.2), (42.6, 'charge', .7), (44.55, 'heart', 1.4), (45.3, 'hug', 1.4), (45.6, 'stone', .8), (46.75, 'charge', 1), (47.0, 'crack', 1.3), (47.95, 'full', 1.7), (48.3, 'cheer', 1.0), (49.1, 'whoosh', .8), (51.64, 'pop', 1), (51.89, 'pop', 1), (52.15, 'shimmer', .9), (52.6, 'yip', .7), (52.7, 'cheer', .8)]
CUES = [(a/SP, n, g) for a, n, g in CUES]
vo = np.zeros((N, 2)); V = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', W+'/voice_fast.wav', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2); vo[:len(V)] = V[:N]
def arms(x): h = 480; n = len(x)//h; e = np.sqrt((x[:n*h].reshape(n, h)**2).mean(1)); a = e[e > e.max()*10**(-30/20)]; return np.sqrt((a**2).mean())
vr = arms(vo.mean(1)); sfx = np.zeros(N)
for t0, s, g in CUES: x = E[s]; add(x*.30*vr/arms(x)*g, t0, 1, sfx)
# city air: a quiet loop outside, off at home and in the silences
bed = np.tile(E['city'], 7)[:N]; bed = hp(bed, 90); tb = np.arange(N)/SR*SP; ge = np.ones(N); ge[(tb >= 35.8) & (tb < 49.16)] = .12
for a, c in STOP: ge[(tb >= a) & (tb < c)] *= .4
ge = np.convolve(ge, np.hanning(4800)/np.hanning(4800).sum(), 'same'); sfx += bed*ge*.10*vr/arms(bed)
# music ducked under the voice
env = np.sqrt(np.convolve(vo.mean(1)**2, np.ones(4800)/4800, 'same')); duck = np.convolve((env < .02).astype(float), np.hanning(9600)/np.hanning(9600).sum(), 'same')
mus *= (.17+.23*duck+.12*(np.arange(N)/SR > 51.3/SP))*vr/arms(mus); d = int(.0006*SR); st = np.stack([mus, .8*mus+.2*np.roll(mus, d*9)], 1)
mix = vo+sfx[:, None]+st; mix[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR))[:, None]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', f'volume={-18.3-20*np.log10(vr)+GAIN:.2f}dB,alimiter=limit=0.82:attack=4:release=60:level=disabled', '-c:a', 'pcm_s16le', OUT], input=mix.astype(np.float32).tobytes(), check=True)
print('voice rms', round(20*np.log10(vr), 1), 'cues', len(CUES))
