"""Grade + big text for the thumbnails. usage: thumb_text.py <raw dir> <out prefix>"""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
RD, OUT = sys.argv[1:3]; H = os.path.dirname(os.path.abspath(__file__)); F = lambda s: ImageFont.truetype(H+'/fonts/ArchivoBlack-Regular.ttf', s)
Y, W, RED = (255, 214, 24), (255, 255, 255), (232, 22, 28)
def grade(im, sz):
    im = im.convert('RGB').resize(sz, Image.LANCZOS); a = np.asarray(im, np.float32)/255; l = (a@np.array([.299, .587, .114], np.float32))[..., None]; a = np.clip(l+(a-l)*1.32, 0, 1); a = a+.13*(a*a*(3-2*a)-a)*2
    yy, xx = np.mgrid[0:sz[1], 0:sz[0]]; v = 1-.28*np.clip((((xx/sz[0]-.5)/.6)**2+((yy/sz[1]-.5)/.62)**2)-.5, 0, 1); return Image.fromarray((np.clip(a*np.array([1.04, 1.01, .97])*v[..., None], 0, 1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(2, 60, 2))
def line(txt, width, fill, box=None, rot=0, big=400):
    s = big
    while F(s).getlength(txt) > width: s -= 4
    f = F(s); st = max(10, s//11); b = f.getbbox(txt, stroke_width=st); p = 34; im = Image.new('RGBA', (b[2]-b[0]+2*p, b[3]-b[1]+2*p+10), (0, 0, 0, 0)); d = ImageDraw.Draw(im); o = (p-b[0], p-b[1])
    if box: d.rounded_rectangle([4, 12, im.width-4, im.height-2], 40, fill=(0, 0, 0, 255)); d.rounded_rectangle([12, 10, im.width-12, im.height-18], 34, fill=box)
    d.text((o[0], o[1]+10), txt, font=f, fill=(0, 0, 0), stroke_width=st, stroke_fill=(0, 0, 0)); d.text(o, txt, font=f, fill=fill, stroke_width=st, stroke_fill=(0, 0, 0)); return im.rotate(rot, Image.BICUBIC, expand=True)
def put(im, a, cx, cy): im.paste(a, (int(cx-a.width/2), int(cy-a.height/2)), a)
v = grade(Image.open(RD+'/raw_v.jpg'), (1080, 1920)); put(v, line('SONA', 640, W, big=215), 540, 150); put(v, line('MANA HAI!', 900, Y), 540, 335)
put(v, line('SAPNA', 470, W, rot=3), 540, 1475); put(v, line('SACH HO GAYA!', 820, W, RED, 3), 540, 1615); v.save(OUT+'_9x16.jpg', quality=93)
if os.path.exists(RD+'/raw_w.jpg'): w = grade(Image.open(RD+'/raw_w.jpg'), (1920, 1080)); put(w, line('SONA', 620, W, big=235), 450, 130); put(w, line('MANA HAI!', 800, Y), 450, 325); put(w, line('SAPNA SACH HO GAYA!', 1000, W, RED, 2), 960, 950); w.save(OUT+'_16x9.jpg', quality=93)
