"""Upscale + colour grade + captions + LIKE/SHARE/SUBSCRIBE buttons, then mux. usage: finish.py <frames dir> <mix.wav> <out.mp4> [step]"""
import sys, os, json, math, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FD, MIX, OUT = sys.argv[1:4]; STEP = int(sys.argv[4]) if len(sys.argv) > 4 else 1; H = os.path.dirname(os.path.abspath(__file__)); W_, H_ = 1080, 1920
J = json.load(open(H+'/words.json')); CAPS = [(w, t/J['speed']) for w, t in J['caps']]; F = lambda s: ImageFont.truetype(H+'/fonts/ArchivoBlack-Regular.ttf', s)
def label(txt, size, fill=(255, 255, 255), stroke=11):
    f = F(size); b = f.getbbox(txt, stroke_width=stroke); im = Image.new('RGBA', (b[2]-b[0]+20, b[3]-b[1]+26), (0, 0, 0, 0)); d = ImageDraw.Draw(im); o = (10-b[0], 8-b[1])
    d.text((o[0], o[1]+6), txt, font=f, fill=(0, 0, 0, 130), stroke_width=stroke, stroke_fill=(0, 0, 0, 130)); d.text(o, txt, font=f, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0)); return im
CI = {w: label(w, 80) for w, _ in CAPS if w}
def button(kind, txt, col, ink=(255, 255, 255)):
    k = 2; w, h = {'like': 400, 'share': 430, 'sub': 640}[kind], 132; im = Image.new('RGBA', ((w+30)*k, (h+40)*k), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([12*k, 20*k, (w+16)*k, (h+30)*k], 44*k, fill=(0, 0, 0, 120)); d.rounded_rectangle([12*k, 10*k, (w+16)*k, (h+16)*k], 44*k, fill=col, outline=(20, 14, 12), width=8*k); y = (h/2+13)*k; x = 88*k
    if kind == 'like': d.rounded_rectangle([x-40*k, y-6*k, x-18*k, y+38*k], 6*k, fill=ink); d.rounded_rectangle([x-12*k, y-10*k, x+38*k, y+38*k], 12*k, fill=ink); d.polygon([(x-12*k, y-2*k), (x+4*k, y-44*k), (x+20*k, y-40*k), (x+16*k, y-8*k)], fill=ink)
    elif kind == 'share': d.polygon([(x-2*k, y-40*k), (x+42*k, y-4*k), (x-2*k, y+32*k)], fill=ink); d.line([(x, y-4*k), (x-22*k, y+4*k), (x-34*k, y+34*k)], fill=ink, width=20*k, joint='curve')
    else: d.pieslice([x-34*k, y-34*k, x+34*k, y+30*k], 180, 360, fill=ink); d.rectangle([x-34*k, y-4*k, x+34*k, y+16*k], fill=ink); d.rounded_rectangle([x-44*k, y+12*k, x+44*k, y+26*k], 6*k, fill=ink); d.ellipse([x-11*k, y+22*k, x+11*k, y+42*k], fill=ink)
    d.text((x+62*k, y), txt, font=F(66*k), fill=ink, anchor='lm'); return im.resize((w+30, h+40), Image.LANCZOS)
BT = [(button('like', 'LIKE', (24, 119, 242)), 300, 1420, 48.72), (button('share', 'SHARE', (22, 163, 74)), 770, 1420, 48.95), (button('sub', 'SUBSCRIBE', (229, 20, 20)), 540, 1585, 49.2)]
PT = label('comment mein batao!', 62, (255, 221, 40)); NF = 1554
def pop(x): return 0 if x <= 0 else 1-math.exp(-13*x)*math.cos(17*x)
def paste(im, a, cx, cy, s=1, rot=0):
    if s <= .02: return
    q = a.resize((max(1, int(a.width*s)), max(1, int(a.height*s))), Image.BICUBIC)
    if rot: q = q.rotate(rot, Image.BICUBIC, expand=True)
    im.paste(q, (int(cx-q.width/2), int(cy-q.height/2)), q)
yy, xx = np.mgrid[0:H_, 0:W_]; VIG = (1-.16*np.clip((((xx/W_-.5)/.62)**2+((yy/H_-.5)/.68)**2)-.45, 0, 1))[..., None].astype(np.float32); LUMA = np.array([.299, .587, .114], np.float32)
def grade(im):
    im = im.resize((W_, H_), Image.LANCZOS); gl = im.resize((270, 480)).filter(ImageFilter.GaussianBlur(9)).resize((W_, H_), Image.BICUBIC); a = np.asarray(im, np.float32)/255; g = np.asarray(gl, np.float32)/255
    a = a+.16*np.clip(g-.55, 0, 1); l = (a@LUMA)[..., None]; a = l+(a-l)*1.22; a = np.clip(a, 0, 1); a = a+.10*(a*a*(3-2*a)-a)*2; a = a*np.array([1.045, 1.012, .965], np.float32)*VIG; return Image.fromarray((np.clip(a, 0, 1)*255+.5).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.6, 55, 2))
def memory(im, k):
    """warm, soft-edged look for the 'every morning' flashback"""
    a = np.asarray(im, np.float32)/255; l = (a@LUMA)[..., None]; w = (l*.55+a*.45)*np.array([1.12, 1.0, .78], np.float32)+.03; e = np.clip((((xx/W_-.5)/.56)**2+((yy/H_-.47)/.56)**2)-.55, 0, 1)[..., None].astype(np.float32)
    w = w+(np.array([1, .96, .86], np.float32)-w)*e*.75; a = a+(w-a)*k+(1-k)*.35; return Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8))
def frame(f):
    t = f/30; im = grade(Image.open(f'{FD}/f{f:04d}.jpg').convert('RGB'))
    T = t*J['speed']
    if 39.8 <= T < 44.6: im = memory(im, min(1, (T-39.8)/.25, (44.6-T)/.2))
    cur = [c for c in CAPS if c[1] <= t+1e-6]
    if cur and cur[-1][0]: paste(im, CI[cur[-1][0]], W_/2, H_*.703, .9+.1*min(1, (t-cur[-1][1])/.07))
    if t > 48.7: paste(im, PT, W_/2, 1285, pop(t-48.74), 1.5*math.sin(t*6))
    for a, x, y, t0 in BT: paste(im, a, x, y, pop(t-t0)*(1+.03*math.sin((t-t0)*8)*(t > t0+.4)), 1.5*math.sin(t*5+x))
    return im
if __name__ == '__main__':
    fr = list(range(0, NF, STEP))
    from multiprocessing import Pool
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W_}x{H_}', '-r', str(30/STEP), '-i', '-', '-i', MIX, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-t', '51.8', OUT], stdin=subprocess.PIPE)
    with Pool(4) as P:
        for im in P.imap(frame, fr, 4): p.stdin.write(im.tobytes())
    p.stdin.close(); sys.exit(p.wait())
