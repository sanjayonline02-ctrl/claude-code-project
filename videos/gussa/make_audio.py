"""Original playful village-comedy underscore (all synthesised) + SFX + voice mix. usage: make_audio.py <work dir> <sfx dir> <out.wav>"""
import numpy as np, wave, sys, subprocess
W, SD, OUT = sys.argv[1:4]; SR = 48000; DUR = 20.0; N = int(SR*DUR); rng = np.random.default_rng(4)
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
BPM = 124; b = 60/BPM; MEL = [62, 66, 69, 66, 67, 69, 71, 69, 66, 67, 66, 64, 62, 64, 66, 69]; BASS = [38, 45, 38, 45, 43, 38, 45, 38]
STOP = [(8.62, 8.75), (9.93, 10.7), (14.72, 15.6)]   # comic silences: kite rip, turban falls
MODE = lambda t: 'tense' if 10.7 <= t < 12.28 else 'sweet' if 12.95 <= t < 14.08 else 'full'
i = 0; t = 0.0
while t < DUR-.35:
    if not any(a <= t < c for a, c in STOP):
        md = MODE(t); q = i % 16
        if md == 'full':
            add(pluck(MEL[q]+12, .45), t, .34)
            if i % 2 == 0: add(tuba(BASS[(i//2) % 8]), t, .16)
            if q in (0, 3, 6, 8, 11, 14): add(dhol(True), t, .36)
            if q in (2, 4, 7, 10, 12, 13, 15): add(dhol(False), t, .2)
            add(shaker(), t, .035)
        elif md == 'tense':
            k = (t-10.7)/1.58; add(tuba(38+int(k*8), .16), t, .2); add(dhol(False), t, .22); add(dhol(False), t+b/4, .22*k); add(mar(74+int(k*10), .2), t+b/4, .1)
        else: add(mar([74, 78, 81, 86][i % 4], .6), t, .2); add(mar([62, 66, 69, 66][i % 4], .6), t, .16)
    i += 1; t += b/2
add(mar(74, .8), 19.55, .3); add(mar(78, .8), 19.55, .25); add(mar(86, .8), 19.55, .25); add(dhol(True), 19.55, .5)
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
own = {'inflate_s': inflate(.22), 'inflate_m': inflate(.24, 150, 520), 'inflate_l': inflate(.34, 110, 700), 'inflate_xl': inflate(.95, 90, 640), 'deflate': deflate(.75), 'rip': rip(), 'hiss': hiss(.9), 'boingbig': boing(), 'gasp': gasp()}
CUES = [(0.02, 'pop'), (0.6, 'creak'), (2.04, 'whoosh_soft'), (2.62, 'inflate_s'), (3.32, 'inflate_m'), (3.86, 'inflate_l'), (3.9, 'boing'), (5.02, 'whoosh_soft'), (7.0, 'inflate_xl'), (7.95, 'pop'), (8.54, 'whoosh_soft'), (9.93, 'rip'), (10.9, 'inflate_m'), (11.15, 'hiss'),
        (12.2, 'whoosh'), (12.98, 'pop_soft'), (13.0, 'deflate'), (13.12, 'chime_up'), (14.72, 'swish'), (15.62, 'boingbig'), (15.64, 'impact'), (15.8, 'gasp'), (17.75, 'pop'), (18.05, 'pop'), (18.35, 'ding')]
vo = np.zeros((N, 2)); V = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', W+'/voice_fast.wav', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2); vo[:len(V)] = V[:N]
def arms(x): h = 480; n = len(x)//h; e = np.sqrt((x[:n*h].reshape(n, h)**2).mean(1)); a = e[e > e.max()*10**(-30/20)]; return np.sqrt((a**2).mean())
vr = arms(vo.mean(1)); sfx = np.zeros(N)
for t0, s in CUES:
    if s == 'creak': continue
    x = own[s] if s in own else wavs(f'{SD}/{s}.wav'); x = x*(.30*vr/arms(x))*(1.7 if s in ('boingbig', 'rip') else 1); add(x, t0, 1, sfx)
# music ducked under the voice
env = np.sqrt(np.convolve(vo.mean(1)**2, np.ones(4800)/4800, 'same')); duck = np.convolve((env < .02).astype(float), np.hanning(9600)/np.hanning(9600).sum(), 'same')
mus *= (.17+.23*duck)*vr/arms(mus); d = int(.0006*SR); st = np.stack([mus, .8*mus+.2*np.roll(mus, d*9)], 1)
mix = vo+sfx[:, None]+st; mix[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR))[:, None]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'volume=3.4dB,alimiter=limit=0.84:attack=4:release=60:level=disabled', '-c:a', 'pcm_s16le', OUT], input=mix.astype(np.float32).tobytes(), check=True)
print('voice rms', round(20*np.log10(vr), 1), 'cues', len(CUES)-1)
