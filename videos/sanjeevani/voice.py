"""Seven actors, one track. Cuts each line out of its actor's take (word times: voice/words.json), tightens long pauses, levels the
actors and puts the lines in story order. Writes voice/voice.mp3 and the captions, line times and "dur" of timeline.json."""
import json, os, re, subprocess, numpy as np
from scipy.io import wavfile
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000; FAST = 1.07; T0 = .45; END = 2.7; W = json.load(open(f'{D}/voice/words.json'))
# who, pause before the line, text ( | = new caption )
L = [('narrator', 0, 'एक बूटी | लानी थी… | और वो पूरा पहाड़ | उठा लाए!'),
 ('meghnad', .55, 'ये शक्ति | ख़ाली नहीं जाएगी, | लक्ष्मण!'), ('narrator', .85, 'लक्ष्मण गिर पड़े। | पूरी सेना में | सन्नाटा छा गया।'),
 ('ram', .3, 'वैद्यराज… | मेरे भाई को | बचा लीजिए।'), ('sushen', .2, 'बस एक उपाय है। | हिमालय की | संजीवनी बूटी! | पर सूरज | उगने से पहले।'),
 ('hanuman', .25, 'प्रभु, | आज्ञा दीजिए। | सूरज से पहले | लौटूँगा!'), ('narrator', .75, 'लंका से हिमालय! | हज़ारों किलोमीटर… | और सिर्फ़ | एक रात।'),
 ('kalnemi', .4, 'रुको, वत्स! | पहले स्नान कर लो, | फिर जाना।'), ('hanuman', .3, 'साधु के भेस में | राक्षस! | ये ले, | तेरी दक्षिणा!'), ('narrator', .5, 'एक वार… | और कालनेमि ख़त्म।'),
 ('hanuman', .4, 'चारों तरफ़ | बूटियाँ ही बूटियाँ… | इनमें संजीवनी | कौन सी है?'), ('narrator', .25, 'वक़्त | निकल रहा था।'),
 ('hanuman', .25, 'पहचान नहीं सकता… | तो पूरा पहाड़ | ले चलूँगा! | जय श्रीराम!'), ('narrator', 1.25, 'उधर, | आधी रात | बीत चुकी थी।'), ('ram', .25, 'उठो लक्ष्मण… | तुम्हारे बिना मैं | अयोध्या | कैसे जाऊँगा?'),
 ('narrator', .45, 'तभी… | आसमान में | एक पहाड़ | उड़ता दिखा!'), ('sushen', .5, 'यही है | संजीवनी!'), ('lakshman', .7, 'भैया… | मेघनाद कहाँ है?'), ('ram', .35, 'हनुमान… | तुम मुझे | भरत जैसे प्रिय हो।'),
 ('hanuman', .5, 'रास्ता न दिखे, | तो रुकना मत। | इरादा पक्का हो… | तो पहाड़ भी | उठ जाता है।')]
def load(n): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{D}/voice/{n}.mp3', '-af', f'atempo={FAST}', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
A = {n: load(n) for n in W}; pos = dict.fromkeys(W, 0); H = SR // 100
for n, x in A.items(): e = np.sqrt((x[:len(x) // H * H].reshape(-1, H) ** 2).mean(1)); A[n] = x * .1 / np.sqrt((e[e > .15 * np.percentile(e, 95)] ** 2).mean())
out, caps, lines, t = [np.zeros(0)], [], [], 0.
for who, gap, text in L:
    x, ws = A[who], W[who]; ph = [p.split() for p in text.split('|')]; n = sum(map(len, ph)); w = ws[pos[who]:pos[who] + n]; assert [q[0] for q in w] == [q for p in ph for q in p], (who, [q[0] for q in w]); nxt = ws[pos[who] + n][1] / FAST if pos[who] + n < len(ws) else len(x) / SR; prv = ws[pos[who] - 1][2] / FAST if pos[who] else 0; pos[who] += n
    a, b = int(max(prv, w[0][1] / FAST - .12) * 100), int(min(nxt - .03, w[-1][2] / FAST + .3) * 100); seg = x[a * H:b * H]; seg = seg[:len(seg) // H * H]; e = np.sqrt((seg.reshape(-1, H) ** 2).mean(1)); on = e > .006; i0, i1 = np.argmax(on), len(on) - np.argmax(on[::-1]); i0, i1 = max(0, i0 - 3), min(len(on), i1 + 6)
    keep = np.zeros(len(on), bool); keep[i0:i1] = 1; k = i0
    while k < i1:                                   # a pause inside the line longer than .3 s keeps only .3 s
        if not on[k]:
            j = k
            while j < i1 and not on[j]: j += 1
            if j - k > 30 and j < i1: keep[k + 15:j - 15] = 0
            k = j
        else: k += 1
    new = np.cumsum(keep) * .01; F = lambda s: t + gap + float(new[int(np.clip((s / FAST) * 100 - a, 0, len(new) - 1))]); P, run = [], None
    y = seg.copy(); idx = np.where(keep)[0]; cuts = [i for i in range(1, len(idx)) if idx[i] != idx[i - 1] + 1]; parts = np.split(idx, cuts); y = np.concatenate([np.r_[(q := seg[p[0] * H:(p[-1] + 1) * H].copy())[:H] * np.linspace(0, 1, H), q[H:-H], q[-H:] * np.linspace(1, 0, H)] for p in parts])
    r = np.sqrt((y[:len(y) // H * H].reshape(-1, H) ** 2).mean(1)); y = y * np.clip((.1 / np.sqrt((r[r > .3 * r.max()] ** 2).mean())) ** .7, .8, 1.7)      # soft lines come up, loud ones down
    out += [np.zeros(int(gap * SR)), y]; q = 0; dur = len(y) / SR
    for p in ph: r = w[q:q + len(p)]; q += len(p); caps.append(dict(who=who, w=[[z[0], round(F(z[1]) + T0, 2), round(F(z[2]) + T0, 2)] for z in r]))
    lines.append([who, round(t + gap + T0, 2), round(t + gap + dur + T0, 2)]); t += gap + dur
for c in caps: c['t0'], c['t1'] = round(c['w'][0][1] - .05, 2), round(c['w'][-1][2] + .22, 2)
for a, b in zip(caps, caps[1:]): a['t1'] = b['t0'] if b['t0'] - a['t1'] < .3 else a['t1']
v = np.concatenate(out); v *= .9 / np.abs(v).max(); wavfile.write(f'{D}/out/v.wav', SR, v.astype('float32')); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{D}/out/v.wav', '-b:a', '192k', f'{D}/voice/voice.mp3'], check=True)
TL = json.load(open(f'{D}/timeline.json')); TL.update(voice_at=T0, caps=caps, lines=lines, dur=round(t + T0 + END, 2)); json.dump(TL, open(f'{D}/timeline.json', 'w'), ensure_ascii=False, indent=0)
open(f'{D}/script.txt', 'w').write('\n'.join(f'{w}: {re.sub(chr(32) + "[|] ", " ", s)}' for w, _, s in L) + '\n')
for l, c in zip(lines, L): print(*l, c[2])
print('dur', TL['dur'])
