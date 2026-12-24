# End card for "Aakhri local train" (same as CCTV ki ladki): 3 s after the voice. The last video frame, blurred and darkened, with LIKE / SHARE /
# SUBSCRIBE popping in one by one (simple drawn icons: thumb, arrow, bell) and a Roman Hindi line under them.
# usage: make_endcard.py <last_frame.jpg> <out_dir>   -> out_dir/e000.png .. e089.png (1080x1920, 30 fps)
import sys, os, math
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
src, od = sys.argv[1], sys.argv[2]; os.makedirs(od, exist_ok=True)
W, H, FR = 1080, 1920, 90
bg0 = Image.open(src).convert('RGB').resize((W, H))
def bg_at(k):   # k 0..1: blur + darken in
    b = bg0.filter(ImageFilter.GaussianBlur(2 + 16 * k)); return ImageEnhance.Brightness(b).enhance(1 - 0.62 * k)
F1, F2 = ImageFont.truetype(FONT, 118), ImageFont.truetype(FONT, 50)
RED, WHITE, INK = (214, 40, 40), (250, 248, 242), (10, 8, 14)
def pop(t):  # 0..1 -> overshoot scale
    t = max(0, min(1, t)); return 0 if t <= 0 else 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2
def icon(kind, s):
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = s / 2; lw = max(4, s // 18)
    d.ellipse([lw, lw, s - lw, s - lw], fill=RED, outline=WHITE, width=lw)
    if kind == 'like':   # thumbs-up
        d.rounded_rectangle([s * .26, s * .46, s * .38, s * .74], 6, fill=WHITE)
        d.polygon([(s * .42, s * .46), (s * .52, s * .26), (s * .58, s * .28), (s * .56, s * .44), (s * .74, s * .44), (s * .76, s * .5), (s * .7, s * .74), (s * .42, s * .74)], fill=WHITE)
    elif kind == 'share':   # curved arrow
        d.polygon([(s * .56, s * .24), (s * .8, s * .46), (s * .56, s * .68), (s * .56, s * .56), (s * .3, s * .56), (s * .28, s * .76), (s * .22, s * .56), (s * .3, s * .38), (s * .56, s * .36)], fill=WHITE)
    else:   # bell
        d.pieslice([s * .28, s * .24, s * .72, s * .78], 180, 360, fill=WHITE); d.rectangle([s * .28, s * .5, s * .72, s * .66], fill=WHITE)
        d.polygon([(s * .22, s * .7), (s * .78, s * .7), (s * .72, s * .62), (s * .28, s * .62)], fill=WHITE); d.ellipse([s * .44, s * .7, s * .56, s * .8], fill=WHITE)
        d.ellipse([s * .46, s * .18, s * .54, s * .26], fill=WHITE)
    return im
ROWS = [('like', 'LIKE', 6), ('share', 'SHARE', 18), ('sub', 'SUBSCRIBE', 30)]
for fr in range(FR):
    k = min(1, fr / 12); img = bg_at(k).convert('RGBA'); ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    y0 = 640
    for i, (kind, word, f0) in enumerate(ROWS):
        sc = pop((fr - f0) / 9)
        if sc <= 0.01: continue
        if kind == 'sub' and fr > 50: sc *= 1 + 0.04 * math.sin((fr - 50) / 3.0)   # gentle pulse on SUBSCRIBE
        y = y0 + i * 230; isz = int(150 * sc)
        if isz > 4: ic = icon(kind, isz); ov.alpha_composite(ic, (int(110 - isz / 2 + 75), int(y + 75 - isz / 2)))
        fs = max(8, int(118 * sc)); f = ImageFont.truetype(FONT, fs)
        d.text((270, y + 75), word, font=f, fill=WHITE if kind != 'sub' else (255, 214, 64), anchor='lm', stroke_width=max(1, int(10 * sc)), stroke_fill=INK)
    if fr >= 40:
        a = int(255 * min(1, (fr - 40) / 10))
        d.text((W / 2, 1420), 'aisi aur darawni kahaniyon ke liye', font=F2, fill=WHITE + (a,), anchor='mm', stroke_width=6, stroke_fill=INK + (a,))
    img.alpha_composite(ov); img.convert('RGB').save(os.path.join(od, 'e%03d.png' % fr))
print('wrote', FR, 'frames to', od)
