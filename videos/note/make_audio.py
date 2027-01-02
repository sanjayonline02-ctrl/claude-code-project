"""Original playful underscore, softer for the mother and the crying girl (all synthesised) + ElevenLabs SFX + voice mix. usage: make_audio.py <work dir> <sfx dir> <out.wav>"""
import numpy as np, wave, sys, subprocess
W, SD, OUT = sys.argv[1:4]; GAIN = float(sys.argv[4]) if len(sys.argv) > 4 else 2.7; SR = 48000; DUR = 42.5; SP = 1.0; N = int(SR*DUR); rng = np.random.default_rng(4)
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
STOP = [(8.62, 8.98), (22.14, 22.42), (32.45, 32.88), (35.85, 36.38)]   # silences
def MODE(t):
    for a, m in ((37.4, 'full'), (36.38, 'glory'), (35.4, 'dream'), (34.3, 'glory'), (32.88, 'dream'), (28.98, 'piano'), (22.42, 'glory'), (18.74, 'piano'), (15.88, 'chase'), (12.5, 'sneak'), (11.4, 'full'), (8.98, 'piano'), (7.8, 'sneak')):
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
E = {n: wavs(f'{SD}/{n}.mp3') for n in 'notes shrink grow wind meow sob stuff giant cheer hug heart city full charge pop whoosh shimmer gasp boing land run door dun'.split()}
def on(x): i = int(np.argmax(np.abs(x) > .12*np.abs(x).max())); return x[max(0, i-240):]      # drop silence before the sound
E.update({k: on(E[k]) for k in ('shrink', 'grow', 'meow', 'stuff', 'giant', 'cheer', 'sob')}); E.update(land=heavy(E['land'], 9), giant=heavy(E['giant'], 4), run=cut(E['run'], .07), whoosh=cut(E['whoosh'], 0, .45, .05, .12), sob=cut(E['sob'], 0, 2.0, .01, .3), stuff=cut(E['stuff'], 0, 1.9, .01, .2), wind=cut(E['wind'], 0, 2.9, .3, .9), meow=cut(E['meow'], 0, .9, .005, .2))
CUES = [(.0, 'wind', 1.5), (2.3, 'whoosh', .8), (3.0, 'pop', .9), (3.85, 'shrink', 1.5), (4.3, 'gasp', .9), (4.4, 'pop', .7), (5.04, 'whoosh', .8), (5.15, 'stuff', 1.4), (7.1, 'hug', .9), (7.85, 'shrink', 1.5), (8.42, 'pop', .8), (8.6, 'boing', .8),
        (8.98, 'whoosh', .6), (10.66, 'pop', .9), (10.8, 'dun', .8), (11.4, 'whoosh', .8), (11.75, 'boing', .8), (12.06, 'pop', 1), (12.15, 'shimmer', .6), (13.06, 'shrink', 1.5), (13.6, 'meow', 1.3), (14.55, 'pop', .9), (15.1, 'shrink', 1.6), (15.6, 'meow', .8),
        (15.88, 'whoosh', .8), (15.95, 'run', 1.3), (17.1, 'boing', .8), (17.5, 'boing', .7), (17.95, 'boing', .7), (18.35, 'boing', .7), (18.74, 'whoosh', .6), (19.0, 'sob', 1.3), (21.0, 'pop', .8), (21.14, 'pop', .8), (21.75, 'heart', .9), (21.8, 'shimmer', .7),
        (22.45, 'grow', 1.7), (23.0, 'full', 1.1), (23.68, 'whoosh', .7), (24.5, 'pop', .8), (24.95, 'shrink', 1.5), (25.5, 'pop', .7), (25.66, 'pop', .7), (25.82, 'pop', .7), (26.3, 'grow', 1.5), (27.08, 'whoosh', .9), (27.35, 'cheer', 1.3), (27.3, 'grow', .9), (27.6, 'shimmer', .8),
        (28.98, 'wind', .8), (31.3, 'door', 1.1), (32.9, 'giant', 1.9), (33.0, 'land', 1.5), (33.2, 'gasp', 1.0), (34.32, 'whoosh', .8), (34.36, 'giant', 1.4), (35.42, 'whoosh', .7), (36.38, 'full', 1.5), (36.4, 'shimmer', 1), (36.7, 'heart', 1), (37.4, 'whoosh', .8), (37.9, 'cheer', .9), (39.55, 'pop', 1), (39.78, 'pop', 1), (40.02, 'shimmer', .9), (40.3, 'cheer', .8), (39.6, 'wind', .9)]
CUES = [(a/SP, n, g) for a, n, g in CUES]
vo = np.zeros((N, 2)); V = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', W+'/voice_fast.wav', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2); vo[:len(V)] = V[:N]
def arms(x): h = 480; n = len(x)//h; e = np.sqrt((x[:n*h].reshape(n, h)**2).mean(1)); a = e[e > e.max()*10**(-30/20)]; return np.sqrt((a**2).mean())
vr = arms(vo.mean(1)); sfx = np.zeros(N)
for t0, s, g in CUES: x = E[s]; add(x*.30*vr/arms(x)*g, t0, 1, sfx)
# city air: a quiet loop outside, off at home and in the silences
bed = np.tile(E['city'], 7)[:N]; bed = hp(bed, 90); tb = np.arange(N)/SR*SP; ge = np.ones(N); ge[((tb >= 8.98) & (tb < 11.4)) | ((tb >= 31.3) & (tb < 34.32)) | ((tb >= 35.42) & (tb < 37.4))] = .12
for a, c in STOP: ge[(tb >= a) & (tb < c)] *= .4
ge = np.convolve(ge, np.hanning(4800)/np.hanning(4800).sum(), 'same'); sfx += bed*ge*.10*vr/arms(bed); rus = np.tile(cut(E['notes'], .1, 4.6, .2, .2), 10)[:N]; sfx += rus*ge*.09*vr/arms(rus)   # rustle of the falling notes
# music ducked under the voice
env = np.sqrt(np.convolve(vo.mean(1)**2, np.ones(4800)/4800, 'same')); duck = np.convolve((env < .02).astype(float), np.hanning(9600)/np.hanning(9600).sum(), 'same')
mus *= (.17+.23*duck+.12*(np.arange(N)/SR > 39.3))*vr/arms(mus); d = int(.0006*SR); st = np.stack([mus, .8*mus+.2*np.roll(mus, d*9)], 1)
mix = vo+sfx[:, None]+st; mix[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR))[:, None]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', f'volume={-18.3-20*np.log10(vr)+GAIN:.2f}dB,alimiter=limit=0.82:attack=4:release=60:level=disabled', '-c:a', 'pcm_s16le', OUT], input=mix.astype(np.float32).tobytes(), check=True)
print('voice rms', round(20*np.log10(vr), 1), 'cues', len(CUES))
