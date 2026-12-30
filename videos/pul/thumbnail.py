from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
import sys
P='/home/user/claude-code-project/videos/pul/_obra/final/A/q%04d.jpg'%int(sys.argv[1]); FT='/tmp/claude-0/s/095911830738/scratchpad/skill-copia/fontes/ArchivoBlack-Regular.ttf'
im=Image.open(P).convert('RGB'); z=1.08; im=im.resize((round(1080*z),round(1920*z)),Image.LANCZOS); ox=int(sys.argv[2]); im=im.crop((ox,0,ox+1080,1920))
im=ImageEnhance.Color(im).enhance(1.12); im=ImageEnhance.Contrast(im).enhance(1.05)
v=Image.new('L',(1080,1920),0); d=ImageDraw.Draw(v)
for y in range(1500,1920): d.line([(0,y),(1080,y)],fill=int(150*(y-1500)/420))
im=Image.composite(Image.new('RGB',im.size,'#1A1420'),im,v)
def texto(t,cy,size,cor,ang=0,w1=34,w2=0):
    f=ImageFont.truetype(FT,size); L=Image.new('RGBA',(1500,700)); d=ImageDraw.Draw(L)
    if w2: d.text((750,350),t,font=f,anchor='mm',fill='#fff',stroke_width=w1+w2,stroke_fill='#fff')
    d.text((750,362),t,font=f,anchor='mm',fill='#1A1420',stroke_width=w1,stroke_fill='#1A1420'); d.text((750,350),t,font=f,anchor='mm',fill=cor,stroke_width=w1-8,stroke_fill='#1A1420'); d.text((750,350),t,font=f,anchor='mm',fill=cor)
    L=L.rotate(ang,Image.BICUBIC); im.paste(L,(540-750,cy-350),L); b=L.getbbox(); print(t,'x',b[0]-210,b[2]-210,'y',b[1]+cy-350,b[3]+cy-350)
texto('POORA PUL',290,136,'#FFD23E',3,30)
texto('CHORI!',505,222,'#FF3B30',3,34,12)
# etiqueta
L=Image.new('RGBA',(1080,300)); d=ImageDraw.Draw(L); d.rounded_rectangle((190,60,890,240),44,fill='#1A1420'); d.rounded_rectangle((202,72,878,228),36,fill='#FFD23E'); f=ImageFont.truetype(FT,78); d.text((540,150),'BIHAR, 2022',font=f,anchor='mm',fill='#1A1420'); 
L=L.rotate(-2,Image.BICUBIC); im.paste(L,(0,1470),L)
im.save(sys.argv[3],quality=93); im.resize((360,640),Image.LANCZOS).save(sys.argv[3]+'_s.png')
