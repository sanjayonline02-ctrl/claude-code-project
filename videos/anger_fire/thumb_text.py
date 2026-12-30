"""python3 thumb_text.py <poster.png> <out.jpg> - glow, shading and the title words (same look as videos/thumbs)"""
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageEnhance,ImageFilter
F='/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'; W,H=1080,1920
im=Image.open(sys.argv[1]).convert('RGB').resize((W,H)); a=np.asarray(im).astype(np.float32); br=np.clip((a.max(2)-215)/40,0,1)[...,None]*a*(np.ptp(a,2)>70)[...,None]
g=np.asarray(Image.fromarray(br.astype('uint8')).filter(ImageFilter.GaussianBlur(38))).astype(np.float32); a=a+g*.75
yy=np.arange(H)[:,None,None]; d=1-.55*np.clip(1-yy/520,0,1)**1.1-.45*np.clip(1-np.abs(yy-1500)/330,0,1); im=Image.fromarray(np.clip(a*d,0,255).astype('uint8')); im=ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(1.08)).enhance(1.15); D=ImageDraw.Draw(im)
def line(y,t,c,s,box=None,st=15):
    f=ImageFont.truetype(F,s); l,tp,r,b=D.textbbox((0,0),t,font=f,stroke_width=st); assert r-l<W-60,(t,r-l); x=(W-(r-l))//2-l
    if box: D.rounded_rectangle([x+l-24,y+tp-14,x+r+24,y+b+14],radius=30,fill=box)
    D.text((x,y),t,font=f,fill=c,stroke_width=st,stroke_fill='#000'); return y+b-tp+(30 if box else 14)
y=line(62,'GET ANGRY?','#ffd21a',148); line(y,'YOU CATCH FIRE!','#ffffff',106)
y=line(1335,'BUT WHY IS MINE','#ffffff',100); line(y+14,'BLUE?!','#ffffff',168,'#1478ff')
im.save(sys.argv[2],quality=93)
