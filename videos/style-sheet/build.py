"""Style sheet: every film style available, numbered, with its own sample picture. python3 build.py <pictures dir> (posters in p/, Poppins fonts)
Pictures: Lemo-Opuscar posters (CC BY 4.0), faceless-shorts style sheets, animation-skills docs (MIT)."""
import json, glob, os, sys, html
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.abspath(sys.argv[1]); LIB = os.path.expanduser('~/lemo-opuscar')
PL = glob.glob(os.path.expanduser('~/.claude/plugins/synced/*'))
find = lambda p: next(f for r in PL for f in glob.glob(f'{r}/{p}'))
CATS = {'Edit & Documentary': 'News aur documentary', 'Painting & Illustration': 'Painting', 'Sketch & Board': 'Sketch aur board', 'Traditional Crafts': 'Paramparik kala', 'Print & Printmaking': 'Chhapai wali kala', 'Graphic & Type': 'Graphic aur title', 'Line Diagrams': 'Machine aur diagram', 'Cartoons': 'Cartoon', 'Games': 'Game', 'Film & Tape': 'Purani film', 'Screens & Interfaces': 'Screen aur app', 'Light & Lines': 'Roshni aur lakeerein', '3D & Miniature': '3D aur chhoti duniya', 'Instruments & Evidence': 'Camera aur jaanch', 'Data & Maps': 'Data aur naksha'}
NOTE = {k: v for k, v in (l.split('|') for l in '''caption-news|Social media news, khabar ka saar
newsreel|Itihaas, purane zamane ki kahani
countdown|Launch, live event, ulti ginti
city-symphony|Sheher ki film, music montage
visual-investigation|Hadse ki jaanch, sach ya jhooth
kino-montage|Badi uplabdhi, andolan, mehnat
telestrator|Cricket, football match ka vishleshan
news-package|Roz ki khabrein, bulletin
crayon-book|Bachchon ki kahani, lori
watercolor|Prakriti, yatra, shaant kahani
impasto|Bhavuk sachchi kahani (Neerja isi mein bani)
urban-sketch|Sheher, imaarat, ghoomna
colored-pencil|Ped, jaanwar, science
one-line|Zindagi ka safar, brand kahani
whiteboard|Padhai, samjhane wale video
chalkboard|Class lesson, galatfehmi door karna
sketchnote|Notes, ek nazar mein saar
stick-explainer|Science, samaj, tulna
ipad-sketch|Recipe, khana, how-to
marker-paper|Maths ka sawaal, lesson
ink-wash|Yoddha, kavita, dhyaan
shadow-puppet|Ramayan, lok-katha, veer gaatha
ukiyoe|Samudra, yatra, kavita
papercut-red|Tyohaar, shubhkaamna, lok-katha
paper-lantern|Raat ka safar, vidaai, yaadein
stained-glass|Dant-katha, dharmik kahani
gilded-illumination|Raja-rani, mahal, puraani katha
risograph|Lifestyle, chhota brand
halftone-dossier|Comedy, pet, mazedaar parichay
woodcut|Sangharsh ki kahani (Manjhi isi mein bani)
engraving|Science, museum, jeev-jantu
silkscreen-poster|Paryatan, sheher ka poster
printed-long-take|Jungle, safar, jaanwar
pop-art|Product, rozmarra ki cheezein
vintage-collage|Kisi cheez ka itihaas
swiss-motion|Brand, event, design
spy-titles|Jasoosi, thriller trailer
art-deco|Luxury, shaadi, hotel, nimantran
pictogram-motion|Public suchna, sheher
bauhaus-shapes|Paisa, byaaj, economics
flat-space-explainer|Antariksh, size ki tulna
text-flash-cuts|Suspense trailer ✦
silhouette-rhythm|Music video, sports, prakriti
blueprint|Engineering, avishkaar
iso-infographic|Cheezein kaise banti hain
teardown|Phone, gadget ke andar kya hai
hardcore-info|Product ka cut-section
precise-mechanism|Machine kaise chalti hai
instruction-manual|Jodne ya lagaane ka tareeka
pen-plotter|Pahaad, naksha, record
assembly-line-diagram|Sharir ya factory ka process
rubber-hose|Khana, comedy, bachche
cel-anime-80s|Music video, retro raat
scifi-toon|Comedy, sci-fi, tech
midcentury-toon|Help video, how-to
comic-history|Yuddh, desh, seema ✦
manga-panels|Action, anime opening ✦
pixel-rpg|Game trailer, bachpan ki yaad
hd-2d|Fantasy, bhavuk kahani
microgame|Tez mazedaar shorts
game-show|Saal ka recap, top list
ascii-crt|Hacker, coding, sci-fi
silent-film|Bina bole comedy
backrooms|Horror, darawni jagah
scratch-film|Andhere ki kahani, samudra
double-exposure|Do duniya ek frame mein, bhavuk
dark-keynote|App, software launch
living-screencast|Software sikhana
hologram-hud|Gaadi, tech product
desktop-flythrough|App ka demo
spreadsheet|Hisaab, kharcha, data
one-bit-dither|Antariksh, raat, retro computer
circuit-board|Bijli, energy, device
firefly-pointillism|Raat, jaadui kahani
flow-field|Toofaan, barsaat, nadi
oscilloscope-math|Maths, physics, signal
neon-tubes|Dukaan, nightlife, music
brick-toy|Bachche, khilaune, space
paper-popup|Pari-katha, bachchon ki kitaab
tilt-shift|Sheher, property, traffic
lowpoly-island|Game, shaant duniya
glass-product|Mehnga product, beauty
memphis-diorama|Rangeen gaon, mausam
isometric-picture-book|Line, niyam, bheed ki kahani
crayon-world|Bhavuk chhoti kahani, safar
satellite-briefing|Dharti, mausam, samudra
briefing-board|Pul, engineering, tulna
lidar-survey|Khandhar, virasat, jungle
microscope|Bimari, cell, science
archive-lighttable|Purani photo ki kahani
security-xray|Bag ya parcel ke andar
dark-documentary|Rahasya, khoj, antariksh
thermal-camera|Raat, jaanwar, garmi
dataviz|Report, climate, aankde
white-model|Sheher ka 3D data
data-physical|Company report, energy
transit-map|Metro, vikas, network
map-explainer|Yuddh, desh, vyapaar ka naksha
pip-simulation|Evolution, bimari, bazaar'''.split('\n'))}
S = {}
for f in glob.glob(f'{LIB}/styles/*/style.json'):
    if '_template' in f: continue
    j = json.load(open(f)); S.setdefault(j['category_en'], []).append((int(j['num']), j['en'], NOTE.pop(j['slug']), j['slug']))
assert not NOTE and set(S) == set(CATS) and sum(map(len, S.values())) == 99
FACE = [('deep-dive', 'Deep Dive 3D', '"Kya hoga agar", sharir, science'), ('night-file', 'Night File 3D', 'Rahasya, crime, darawni sachchi ghatna'), ('inside-out', 'Inside Out', 'Sharir ke andar, 2D aur tez'), ('stick-story', 'Stick Story', 'Musibat mein kya karein'), ('paper-atlas', 'Paper Atlas', 'Itihaas, raja, naksha'), ('tall-tale', 'Tall Tale 3D', 'Mazedaar sachchi kahani')]
REEL = [('skills', 0, 'Zack D. Films jaisa 3D', '"Kya hoga agar" 3D'), ('skills', 1, 'Stick Figure', 'Cartoon "what if"'), ('five-styles', 3, 'Kurzgesagt jaisa', 'Antariksh, science'), ('five-styles', 1, 'Minecraft', 'Block se ghar banna'), ('five-styles', 0, 'Low-Poly PS1', 'Retro 3D, bhavuk'), ('skills', 3, 'Map Route', 'Safar, raasta'), ('skills', 4, 'Phone Breakdown', 'Gadget ke andar'), ('skills', 5, 'Growth Graph', 'Paisa, followers'), ('five-styles', 4, 'Dan Koe Line Art', 'Aadat, motivation'), ('skills', 2, 'Minimal Line Art', 'Self-improvement')]
CAST = [(608, 299, 1232, 560), (608, 299, 1232, 560), (1478, 170, 1900, 590), (1262, 154, 1882, 400), (1262, 154, 1882, 582), (588, 154, 1240, 461)]   # the characters, for the overview
POS = dict(zip(range(106, 116), (12, 42, 35, 50, 40, 30, 50, 22, 42, 15)))
T = f'{D}/t'; os.makedirs(T, exist_ok=True)
for v in S.values():
    for n, _, _, s in v: Image.open(f'{D}/p/{s}.jpg').convert('RGB').resize((1040, 585), Image.LANCZOS).save(f'{T}/{n}.jpg', quality=88)
for i, (s, *_) in enumerate(FACE):
    im = Image.open(find(f'faceless-shorts/skills/faceless-shorts/styles/{s}/style-sheet.png')).convert('RGB').resize((1920, 1080), Image.LANCZOS); im.crop((0, 74, 1920, 1080)).save(f'{T}/{100+i}.jpg', quality=90); im.crop(CAST[i]).save(f'{T}/o{100+i}.jpg', quality=92)
for i, (f, k, *_) in enumerate(REEL):
    x = 16 + 376 * k; Image.open(find(f'animation-skills/docs/{f}.jpg')).convert('RGB').crop((x + 2, 18, x + 358, 654)).save(f'{T}/{106+i}.jpg', quality=92)
esc = html.escape
card = lambda n, name, note, cls='': f'<div class="card {cls}"><div class="im"><img src="file://{T}/{n}.jpg"><b>{n}</b></div><h3>{esc(name)}</h3><p>{esc(note)}</p></div>'
CSS = ''.join(f'@font-face{{font-family:P;font-weight:{w};src:url(file://{D}/Poppins-{n}.ttf)}}' for n, w in [('Regular', 400), ('SemiBold', 600), ('Bold', 700)]) + '''
*{box-sizing:border-box;margin:0}body{background:#14161c;font-family:P;color:#f4efe4;width:1080px}
.pg{padding:44px 28px 36px}h1{font:700 58px/66px P}h2{font:400 27px/38px P;color:#b9b4a6;margin:2px 0 26px}
.g{display:grid;grid-template-columns:1fr 1fr;gap:28px 24px}.wide{grid-column:1/-1}.v{grid-template-columns:repeat(3,1fr)}
.im{position:relative}.im img{width:100%;display:block;border-radius:12px}.im b{position:absolute;left:12px;top:12px;background:#ffc83d;color:#14161c;font:700 34px/48px P;padding:0 14px;border-radius:9px}
h3{font:600 31px/38px P;margin-top:12px}p{font:400 26px/34px P;color:#ffd987}.v h3{font-size:28px;line-height:34px}.v p{font-size:23px;line-height:30px}
.f{margin-top:30px;font:400 20px/28px P;color:#8d8a80}
.ov{width:2160px;padding:50px 40px}.ov .g{grid-template-columns:repeat(8,1fr);gap:22px 16px}.ov h1{font-size:84px;line-height:96px}.ov h2{font-size:38px;line-height:52px}
.ov .im{aspect-ratio:16/9;overflow:hidden;border-radius:10px;background:#000}.ov .im img{width:100%;height:100%;object-fit:cover;object-position:50% 22%;border-radius:0}.ov .im b{font-size:32px;line-height:42px;left:6px;top:6px;padding:0 10px}.ov h3{font:600 22px/27px P;margin-top:7px;height:54px}.ov p{display:none}'''
foot = '<div class="f">Tasveerein: Lemo-Opuscar by Lemomo (LemoLab), CC BY 4.0 · github.com/lemomo-ai/lemo-opuscar</div>'
star = '<div class="f">✦ In styles ke character banane ke liye alag AI image generator chahiye.</div>'
pages = []
for c, hin in CATS.items():
    v = sorted(S[c]); odd = len(v) % 2; assert v
    pages.append(f'<h1>{esc(hin)}</h1><h2>{esc(c)} · number {v[0][0]} se {v[-1][0]}</h2><div class="g">' + ''.join(card(n, e, t, 'wide' if odd and i == 0 else '') for i, (n, e, t, _) in enumerate(v)) + '</div>' + (star if any('✦' in x[2] for x in v) else '') + foot)
for a in (0, 3): pages.append(f'<h1>Faceless Shorts {a//3+1}/2</h1><h2>Character, rang aur scene ke saath · number {100+a} se {102+a}</h2><div class="g">' + ''.join(card(100 + i, n, t, 'wide') for i, (_, n, t) in list(enumerate(FACE))[a:a+3]) + '</div>')
pages.append('<h1>Reel animations</h1><h2>Chhote vertical clips · number 106 se 115</h2><div class="g v">' + ''.join(card(106 + i, n, t) for i, (_, _, n, t) in enumerate(REEL)) + '</div><div class="f">Tasveerein: animation-skills, (c) 2026 Artem Novitckii, MIT</div>')
allv = sorted(x[:3] for v in S.values() for x in v) + [(100 + i, n, t) for i, (_, n, t) in enumerate(FACE)] + [(106 + i, n, t) for i, (_, _, n, t) in enumerate(REEL)]
ocard = lambda n, name, note: card(n, name, note).replace(f'{T}/{n}.jpg"', f'{T}/{"o" if 99 < n < 106 else ""}{n}.jpg" style="object-position:50% {POS.get(n, 40)}%"')
over = '<div class="ov"><h1>Saare 115 video styles</h1><h2>Pasand ka number chuniye. 1–99: Lemo-Opuscar · 100–105: Faceless Shorts · 106–115: Reel animations</h2><div class="g">' + ''.join(ocard(*x) for x in allv) + '</div><div class="f" style="font-size:26px;line-height:36px">Tasveerein 1–99: Lemo-Opuscar by Lemomo (LemoLab), CC BY 4.0 · 106–115: animation-skills, (c) 2026 Artem Novitckii, MIT</div></div>'
json.dump([['0_saare_styles', 2160, over]] + [[f'{i+1:02d}', 1080, f'<div class="pg">{p}</div>'] for i, p in enumerate(pages)], open(f'{D}/pages.json', 'w'))
open(f'{D}/style.css', 'w').write(CSS)
open(f'{D}/shoot.cjs', 'w').write('''const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [,,D,O]=process.argv,b=await chromium.launch(),css=fs.readFileSync(D+'/style.css','utf8');
for(const [n,w,h] of JSON.parse(fs.readFileSync(D+'/pages.json'))){const p=await b.newPage({viewport:{width:w,height:1000},deviceScaleFactor:w>2000?1.5:1});fs.writeFileSync(D+'/x.html','<meta charset=utf-8><style>'+css+(w>2000?'body{width:2160px}':'')+'</style>'+h);await p.goto('file://'+D+'/x.html');await p.evaluate(()=>document.fonts.ready);
const bad=await p.evaluate(()=>[...document.images].filter(i=>!i.naturalWidth).length);if(bad)throw n+' missing '+bad;await p.screenshot({path:O+'/'+n+'.jpg',type:'jpeg',quality:88,fullPage:true});await p.close()}await b.close()})()''')
os.makedirs(f'{HERE}/pages', exist_ok=True)
assert os.system(f'node "{D}/shoot.cjs" "{D}" "{HERE}/pages"') == 0
ims = [Image.open(f) for f in sorted(glob.glob(f'{HERE}/pages/*.jpg'))]
ims[0].save(f'{HERE}/styles_115.pdf', save_all=True, append_images=ims[1:], resolution=110, quality=86)
print(len(ims), 'pages', len(allv), 'styles')
