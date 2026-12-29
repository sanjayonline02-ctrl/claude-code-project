"""Original playful train-comedy underscore (all synthesised) + SFX + voice mix. usage: make_audio.py <work dir> <sfx dir> <out.wav>"""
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
# ---- own cartoon effects ----
def wavs(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def inflate(d, f0=170, f1=620):
    t = tt(d); f = f0*(f1/f0)**(t/d)*(1+.04*np.sin(2*np.pi*11*t)); ph = 2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)+.35*np.sin(2*ph+np.sin(ph))+.2*np.convolve(rng.normal(0, 1, len(t)), np.ones(9)/9, 'same')*3)*np.minimum(1, t/.03)*np.minimum(1, (d-t)/.03)
def deflate(d):
    t = tt(d); f = 520*np.exp(-t*1.6)*(1+.12*np.sin(2*np.pi*27*t)); ph = 2*np.pi*np.cumsum(f)/SR; return (np.sign(np.sin(ph))*.4+np.sin(ph))*np.minimum(1, t/.02)*(1-t/d)
def rip(d=.42):
    t = tt(d); g = (rng.uniform(0, 1, len(t)//220+1) > .25).repeat(220)[:len(t)]; x = rng.normal(0, 1, len(t)); return (x-np.convolve(x, np.ones(6)/6, 'same'))*g*np.minimum(1, t/.01)*(1-t/d)**.6
def hiss(d): t = tt(d); x = rng.normal(0, 1, len(t)); return (x-np.convolve(x, np.ones(4)/4, 'same'))*np.minimum(1, t/.05)*(1-t/d)
def boing(d=.8): t = tt(d); f = 130+90*np.sin(2*np.pi*9*t)*np.exp(-t*4)+60*t; ph = 2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph))*np.exp(-t*4.5)
def gasp(): t = tt(.35); return sum(np.convolve(rng.normal(0, 1, len(t)), np.sin(2*np.pi*f*np.arange(200)/SR)*np.hanning(200), 'same') for f in (700, 1200, 1900))*np.minimum(1, t/.2)*np.minimum(1, (.35-t)/.08)
def flood(d=2.3): t = tt(d); x = np.convolve(rng.normal(0, 1, len(t)), np.ones(14)/14, 'same')*3; return x*(t/d)**.8*np.minimum(1, (d-t)/.35)*(1+.35*np.sin(2*np.pi*1.7*t))
def splash(d=.8): t = tt(d); x = rng.normal(0, 1, len(t)); return np.convolve(x, np.ones(5)/5, 'same')*np.exp(-t*6)*np.minimum(1, t/.01)
def blub(): t = tt(.12); return np.sin(2*np.pi*(280*t+1700*t*t))*np.exp(-t*16)*np.minimum(1, t/.004)
def blubs(d=1.6):
    o = np.zeros(int(SR*d))
    for k in range(int(d*9)): add(blub()*rng.uniform(.4, 1), rng.uniform(0, d-.14), 1, o)
    return o
def roar(d=1.6):
    t = tt(d); f = 78+38*np.exp(-((t-.35)/.3)**2)-14*t; ph = 2*np.pi*np.cumsum(f*(1+.05*rng.normal(0, 1, len(t)//400+1).repeat(400)[:len(t)]))/SR; x = np.tanh(2.6*(np.sin(ph)+.7*np.sin(2*ph)+.5*np.sin(3.01*ph))); n = np.convolve(rng.normal(0, 1, len(t)), np.ones(20)/20, 'same')*4
    return (x*(.7+.3*np.sin(2*np.pi*31*t))+n)*np.minimum(1, t/.12)*np.minimum(1, (d-t)/.5)
def snore(d=.9): t = tt(d); g = np.abs(np.sin(np.pi*30*t))**6; x = np.convolve(rng.normal(0, 1, len(t)), np.ones(26)/26, 'same')*6; return (x*g+.4*np.sin(2*np.pi*88*t)*g)*np.sin(np.pi*t/d)**1.4
def yip(): t = tt(.13); f = 620+900*np.sin(np.pi*t/.13); ph = 2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)+.4*np.sin(2*ph))*np.sin(np.pi*t/.13)
def tailwag(d=2.2):
    o = np.zeros(int(SR*d)); [add(splash(.14)*.7, k*.185, 1, o) for k in range(int(d/.185)-1)]; return o
def slurp(d=.35): t = tt(d); f = 300+1500*(t/d)**2; ph = 2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)*.5+np.convolve(rng.normal(0, 1, len(t)), np.ones(5)/5, 'same'))*np.sin(np.pi*t/d)
own = {'inflate_s': inflate(.22), 'inflate_m': inflate(.24, 150, 520), 'inflate_l': inflate(.34, 110, 700), 'inflate_xl': inflate(.95, 90, 640), 'deflate': deflate(.75), 'rip': rip(), 'hiss': hiss(.9), 'boingbig': boing(), 'gasp': gasp(), 'flood': flood(), 'splash': splash(), 'blubs': blubs(), 'roar': roar(), 'snore': snore(), 'yip': yip(), 'tailwag': tailwag(), 'slurp': slurp()}
CUES = [(0.02, 'car_horn'), (.38, 'pop'), (1.94, 'whoosh_soft'), (2.55, 'snore'), (2.7, 'pop_soft'), (4.02, 'pop'), (4.36, 'boingbig'), (4.38, 'impact'), (5.0, 'chime_up'), (5.8, 'whoosh_soft'), (7.1, 'snore'), (7.92, 'whoosh_soft'), (8.05, 'pop_soft'), (9.2, 'blubs'), (10.1, 'flood'), (10.5, 'splash'), (11.5, 'splash'),
        (12.42, 'whoosh_soft'), (13.0, 'blubs'), (13.3, 'boing'), (14.48, 'splash'), (14.75, 'blubs'), (15.2, 'splash'), (15.95, 'swish'), (16.2, 'swish'), (16.45, 'gasp'), (16.98, 'slurp'), (17.05, 'pop'), (17.38, 'thud'), (18.08, 'whoosh_soft'), (19.0, 'snore'), (19.86, 'pop_soft'), (20.9, 'thud'), (21.3, 'thud'), (21.65, 'thud'),
        (22.12, 'rip'), (22.15, 'impact'), (22.75, 'roar'), (24.46, 'whoosh_soft'), (26.5, 'pop'), (27.6, 'whoosh'), (28.05, 'slurp'), (28.2, 'chime_up'), (28.6, 'tailwag'), (28.75, 'yip'), (28.98, 'yip'), (30.1, 'yip'), (30.88, 'whoosh_soft'), (32.68, 'whoosh'), (34.1, 'latch'), (34.44, 'gasp'), (34.7, 'snore'),
        (35.9, 'pop_soft'), (37.55, 'pop'), (38.46, 'stinger'), (39.42, 'whoosh_soft'), (41.95, 'pop'), (42.2, 'pop'), (42.45, 'ding'), (43.2, 'snore'), (44.42, 'boingbig')]
LOUD = {'boingbig': 1.7, 'rip': 1.8, 'roar': 2.4, 'impact': 1.5, 'flood': 1.3, 'stinger': 1.4, 'snore': .8, 'yip': .8}
vo = np.zeros((N, 2)); V = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', W+'/voice_fast.wav', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2); vo[:len(V)] = V[:N]
def arms(x): h = 480; n = len(x)//h; e = np.sqrt((x[:n*h].reshape(n, h)**2).mean(1)); a = e[e > e.max()*10**(-30/20)]; return np.sqrt((a**2).mean())
vr = arms(vo.mean(1)); sfx = np.zeros(N)
for t0, s in CUES:
    x = own[s] if s in own else wavs(f'{SD}/{s}.wav'); x = x*(.30*vr/arms(x))*LOUD.get(s, 1); add(x, t0, 1, sfx)
# music ducked under the voice
env = np.sqrt(np.convolve(vo.mean(1)**2, np.ones(4800)/4800, 'same')); duck = np.convolve((env < .02).astype(float), np.hanning(9600)/np.hanning(9600).sum(), 'same')
mus *= (.17+.23*duck+.12*(np.arange(N)/SR > 41.8))*vr/arms(mus); d = int(.0006*SR); st = np.stack([mus, .8*mus+.2*np.roll(mus, d*9)], 1)
mix = vo+sfx[:, None]+st; mix[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR))[:, None]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'volume=4.6dB,alimiter=limit=0.84:attack=4:release=60:level=disabled', '-c:a', 'pcm_s16le', OUT], input=mix.astype(np.float32).tobytes(), check=True)
print('voice rms', round(20*np.log10(vr), 1), 'cues', len(CUES))
