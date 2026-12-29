"""Original playful train-comedy underscore (all synthesised) + ElevenLabs SFX + voice mix. usage: make_audio.py <work dir> <sfx dir> <out.wav>"""
import numpy as np, wave, sys, subprocess
W, SD, OUT = sys.argv[1:4]; SR = 48000; DUR = 45.0; N = int(SR*DUR); rng = np.random.default_rng(4)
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
BPM = 132; b = 60/BPM; MEL = [72, 0, 76, 79, 0, 76, 81, 79, 77, 0, 76, 74, 0, 71, 72, 0]; BASS = [48, 55, 48, 55, 53, 48, 55, 43]
STOP = [(3.98, 4.36), (16.45, 17.35), (21.78, 22.2), (34.02, 34.5), (38.46, 39.42), (44.4, 45.1)]   # comic silences
def MODE(t):
    for a, m in ((41.8, 'full'), (39.4, 'tense'), (34.5, 'dream'), (30.92, 'chase'), (28.1, 'full'), (24.5, 'sneak'), (22.2, 'big'), (19.8, 'dream'), (18.1, 'full'), (12.44, 'sea'), (10.1, 'chase'), (7.95, 'dream')):
        if t >= a: return m
    return 'full'
i = 0; t = 0.0
while t < DUR-.3:
    if not any(a <= t < c for a, c in STOP):
        md = MODE(t); q = i % 16
        if i % 2 == 0: add(brush(), t, .10)
        add(brush(), t+b/4, .05)          # chhuk-chhuk train rhythm
        if md in ('full', 'chase'):
            up = 2*int((t-30.92)/.9) if 30.92 <= t < 34.1 else 2*int((t-10.1)/.8) if 10.1 <= t < 12.44 else 0
            if MEL[q]: add(mar(MEL[q]+up, .35), t, .2); add(pluck(MEL[q]-12+up, .3), t, .2)
            if i % 2 == 0: add(tuba(BASS[(i//2) % 8]-12+up, .2), t, .2)
            if q % 4 == 0: add(dhol(True), t, .34)
            if q % 4 == 2 or md == 'chase': add(dhol(False), t, .15)
        elif md == 'dream':
            if i % 8 == 0: add(pad([60, 64, 68, 72] if i % 16 else [58, 62, 66, 70], b*4), t, .035)
            add(mar([84, 80, 76, 72, 74, 78, 82, 86][i % 8], .5), t, .09)
        elif md == 'sea':
            if i % 6 == 0: add(tuba(41, .3), t, .2); add(dhol(True), t, .2)
            if i % 6 in (2, 4): add(pluck(65, .25), t, .16); add(pluck(69, .25), t, .16)
            add(mar([77, 81, 84, 86, 84, 81][i % 6], .4), t, .15)
        elif md == 'big':
            if i % 2 == 0: add(tuba(31+(i % 8 == 6), .3), t, .34); add(dhol(True), t, .45)
        elif md == 'sneak':
            if i % 2 == 0: add(pluck([60, 63, 66, 63][(i//2) % 4]-12, .25), t, .3)
        else:
            if i % 2 == 0: add(tuba(36, .16), t, .18); add(dhol(False), t, .14)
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
E = {n: wavs(f'{SD}/{n}.mp3') for n in 'horn train pop boing land snore trickle flood splash fish gasp drain boat stomp rip roar gulp tail yip whoosh run door dun shimmer'.split()}
E.update(land=heavy(E['land'], 9), stomp=heavy(E['stomp'], 8), snore=cut(E['snore'], .22), drain=cut(E['drain'], .08), fish=cut(E['fish'], .09), roar=cut(E['roar'], .07), run=cut(E['run'], .07),
         flood=cut(E['flood'], 0, 2.5, .7, .4), whoosh=cut(E['whoosh'], 0, .45, .05, .12), yip1=cut(E['yip'], 0, .2, .002, .05), trickle=cut(E['trickle'], .02, 1.2, .1, .2))
th = cut(E['tail'], .29, .17, .002, .05); E['tail'] = np.zeros(int(SR*2.2))
for k in range(11): add(th, k*.185, .8+.2*(k % 2), E['tail'])
CUES = [(.02, 'horn', 1.1), (.38, 'pop', 1), (1.94, 'whoosh', .8), (2.55, 'snore', .8), (2.7, 'pop', .7), (4.02, 'pop', 1), (4.36, 'boing', 1.2), (4.38, 'land', 1.7), (5.0, 'shimmer', .8), (5.8, 'whoosh', .8), (7.1, 'snore', .8), (7.92, 'whoosh', .8), (8.05, 'shimmer', .7),
        (9.2, 'trickle', .9), (10.1, 'flood', 1.3), (10.5, 'splash', 1), (11.5, 'splash', 1.1), (12.42, 'whoosh', .8), (13.0, 'fish', 2.4), (14.48, 'splash', 1), (14.75, 'trickle', .7), (15.2, 'splash', .9), (15.95, 'whoosh', .7), (16.2, 'whoosh', .7), (16.45, 'gasp', 1.2),
        (16.94, 'drain', 1.1), (17.05, 'pop', 1), (17.38, 'boat', 1.4), (18.08, 'whoosh', .8), (19.0, 'snore', .8), (19.86, 'shimmer', .7), (20.9, 'stomp', 1.2), (21.3, 'stomp', 1.45), (21.65, 'stomp', 1.7), (22.12, 'rip', 1.8), (22.75, 'roar', 2.3), (24.46, 'whoosh', .8),
        (26.5, 'pop', 1), (27.6, 'whoosh', 1.1), (28.02, 'gulp', 1.4), (28.35, 'shimmer', .7), (28.6, 'tail', 1), (28.75, 'yip', .9), (30.3, 'yip1', .9), (30.88, 'whoosh', .8), (32.66, 'run', 2.1), (34.08, 'door', 1.5), (34.44, 'gasp', 1), (34.7, 'snore', .8),
        (35.9, 'shimmer', .7), (37.55, 'pop', 1), (38.46, 'dun', 1.6), (39.42, 'whoosh', .8), (41.95, 'pop', 1), (42.2, 'pop', 1), (42.45, 'shimmer', .9), (43.2, 'snore', .8), (44.42, 'boing', 1.4)]
vo = np.zeros((N, 2)); V = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', W+'/voice_fast.wav', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2); vo[:len(V)] = V[:N]
def arms(x): h = 480; n = len(x)//h; e = np.sqrt((x[:n*h].reshape(n, h)**2).mean(1)); a = e[e > e.max()*10**(-30/20)]; return np.sqrt((a**2).mean())
vr = arms(vo.mean(1)); sfx = np.zeros(N)
for t0, s, g in CUES: x = E[s]; add(x*.30*vr/arms(x)*g, t0, 1, sfx)
# train wheels: the 8 s loop runs quietly under everything, silent in the comic pauses, muffled while the dream is under water
bed = np.tile(E['train'], 6)[:N]; bed = hp(bed, 90); tb = np.arange(N)/SR; ge = np.ones(N)
for a, c in STOP: ge[(tb >= a) & (tb < c)] = 0
ge[(tb >= 10.6) & (tb < 16.45)] *= .4; ge = np.convolve(ge, np.hanning(4800)/np.hanning(4800).sum(), 'same'); sfx += bed*ge*.11*vr/arms(bed)
# music ducked under the voice
env = np.sqrt(np.convolve(vo.mean(1)**2, np.ones(4800)/4800, 'same')); duck = np.convolve((env < .02).astype(float), np.hanning(9600)/np.hanning(9600).sum(), 'same')
mus *= (.17+.23*duck+.12*(np.arange(N)/SR > 41.8))*vr/arms(mus); d = int(.0006*SR); st = np.stack([mus, .8*mus+.2*np.roll(mus, d*9)], 1)
mix = vo+sfx[:, None]+st; mix[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR))[:, None]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'volume=4.6dB,alimiter=limit=0.84:attack=4:release=60:level=disabled', '-c:a', 'pcm_s16le', OUT], input=mix.astype(np.float32).tobytes(), check=True)
print('voice rms', round(20*np.log10(vr), 1), 'cues', len(CUES))
