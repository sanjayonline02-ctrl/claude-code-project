"""Packs the skill and makes the one PDF that carries it (the zip sits inside the PDF, uncompressed, so plain Python can take it out).
VOICE_ID=... python skills/pdf/make.py out-folder      needs markdown, pypdf, node with playwright"""
import base64, html, os, re, shutil, subprocess, sys, zipfile, markdown
from pypdf import PdfReader, PdfWriter
H = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(H, '..', 'sanjay-sketch-film'); OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True); VID = os.environ.get('VOICE_ID', 'find it by name'); N = 'sanjay-sketch-film'
Z = f'{OUT}/{N}.skill'
with zipfile.ZipFile(Z, 'w', zipfile.ZIP_DEFLATED) as z:
    for d, ds, fs in os.walk(K):
        ds[:] = sorted(x for x in ds if x not in ('__pycache__', 'node_modules', 'evals'))
        for f in sorted(fs):
            p = os.path.join(d, f); b = open(p, 'rb').read(); b = b.replace(b'@@VOICE_ID@@', VID.encode()) if f.endswith('.md') else b; z.writestr(f'{N}/' + os.path.relpath(p, K), b)
def md(f, drop=False):
    s = open(f'{K}/{f}', encoding='utf-8').read().replace('@@VOICE_ID@@', VID); s = re.sub(r'^---.*?---\n', '', s, flags=re.S); s = re.sub(r'(?m)^(?!- |\s*$|\|)(.+)\n(?=- )', r'\1\n\n', s); return re.sub(r'<(/?)h(\d)', lambda m: f'<{m[1]}h{int(m[2]) + 1}', markdown.markdown(s, extensions=['tables', 'fenced_code', 'sane_lists']))
CMD = r'''cat > /tmp/unpack.py <<'END'
import sys, io, os, zipfile
data = open(sys.argv[1], 'rb').read()
end = data.rfind(b'PK' + bytes([5, 6])) + 22
box = zipfile.ZipFile(io.BytesIO(data[:end]))
box.extractall(os.path.expanduser('~/.claude/skills'))
END
python3 /tmp/unpack.py "THIS-FILE.pdf"'''
desc = re.search(r'description: (.*)', open(f'{K}/SKILL.md', encoding='utf-8').read())[1]
pic = lambda n, c='': f'<figure><img src="r{n}.jpg">' + (f'<figcaption>{c}</figcaption>' if c else '') + '</figure>'
P = f'''<!doctype html><html lang="hi"><meta charset="utf-8"><title>Sanjay Sketch Film skill</title><style>
@font-face{{font-family:Mk;src:url(fonts/mukta-devanagari-400-normal.woff2);unicode-range:U+0900-097F,U+200C-200D,U+25CC}}@font-face{{font-family:Mk;font-weight:700;src:url(fonts/mukta-devanagari-700-normal.woff2);unicode-range:U+0900-097F,U+200C-200D,U+25CC}}@font-face{{font-family:Mk;src:url(fonts/mukta-latin-400-normal.woff2);unicode-range:U+0000-00FF,U+2000-206F}}@font-face{{font-family:Mk;font-weight:700;src:url(fonts/mukta-latin-700-normal.woff2);unicode-range:U+0000-00FF,U+2000-206F}}
@font-face{{font-family:Kl;src:url(../{N}/assets/template/fonts/Kalam-Bold.ttf)}}@font-face{{font-family:Px;src:url(../{N}/assets/template/fonts/IBMPlexMono-Medium.ttf)}}
@page{{size:A4;margin:17mm 17mm 16mm}}*{{box-sizing:border-box}}body{{margin:0;font:400 11.5pt/1.55 Mk,sans-serif;color:#43362E;-webkit-print-color-adjust:exact}}
h1,h2,h3,h4{{font-family:Kl;line-height:1.25;break-after:avoid;margin:1.2em 0 .4em}}h1{{font-size:40pt;margin:0;padding-top:7mm}}h2{{font-size:21pt;color:#B9452B}}h3{{font-size:15pt}}h4{{font-size:12.5pt}}p,li{{orphans:3;widows:3}}
.pg{{break-before:page}}.pg>h2:first-child{{margin-top:0;padding-top:5mm}}mark{{background:#F1C04F;color:inherit;padding:0 .2em}}.lead{{font-size:14pt}}
.row{{display:flex;gap:6mm;margin:6mm 0}}.small{{width:66%;margin:3mm auto;gap:5mm}}figure{{flex:1;margin:0;break-inside:avoid}}img{{width:100%;display:block;border:.6pt solid #43362E}}figcaption{{font-size:10.5pt;line-height:1.4;padding-top:2mm}}
ol.big{{padding:0;list-style:none;counter-reset:a}}ol.big li{{counter-increment:a;padding:2.6mm 0 2.6mm 14mm;position:relative;border-top:.6pt solid #CDBFA8;break-inside:avoid}}ol.big li:before{{content:counter(a);position:absolute;left:0;top:1mm;font:22pt Kl;color:#B9452B}}
pre,code{{font-family:Px,Mk,monospace;font-size:8.6pt}}pre{{background:#F6EFE1;border:.6pt solid #CDBFA8;padding:3mm;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5;break-inside:avoid}}code{{overflow-wrap:anywhere}}pre.say{{font:12.5pt/1.55 Mk;background:#FBE9B7;border-color:#D9A82F}}
table{{border-collapse:collapse;width:100%;margin:3mm 0;font-size:10pt}}td,th{{border-bottom:.6pt solid #CDBFA8;padding:1.6mm 2mm;text-align:left;vertical-align:top}}tr{{break-inside:avoid}}blockquote{{margin:3mm 0;padding:3mm;background:#F6EFE1}}
.en{{font-size:9.7pt;line-height:1.45}}.en p{{margin:.6em 0}}.en h2{{font-size:18pt}}.en h3{{font-size:13pt}}.en h4{{font-size:11pt}}.en li{{margin:.15em 0}}.note{{border:1.2pt solid #B9452B;padding:3mm 4mm;margin:5mm 0;break-inside:avoid}}</style>
<h1>मेरी वीडियो स्किल</h1><p class="lead">एक ही फ़ाइल में सब कुछ: <mark>तीनों विज़ुअल, संजय साहू की आवाज़, साउंड इफ़ेक्ट और म्यूज़िक।</mark> विषय बताओ, रानी लक्ष्मीबाई जैसी वीडियो बनवाओ।</p>
<div class="row">{pic('17.6', '<b>पेंसिल स्केच</b><br>किरदार और भावनाएँ')}{pic('21', '<b>काउंटडाउन स्प्लिट-स्क्रीन</b><br>ख़तरा और घटता समय')}{pic('28.5', '<b>3D मैप</b><br>सफ़र और जगहें')}</div>
<h2>नए सेशन में कैसे चलाएँ</h2><ol class="big"><li>Claude Code का नया सेशन खोलो और <b>यह PDF अटैच करो</b>।</li><li>देख लो कि उस सेशन में तुम्हारा <b>ElevenLabs</b> जुड़ा हो। आवाज़ उसी से बनती है।</li><li>यह लिखकर भेजो, बस विषय अपना डालो:</li></ol>
<pre class="say">इस PDF के अंदर मेरी वीडियो स्किल है। पेज 2 पढ़ो, स्किल निकालो और उसी से वीडियो बनाओ।
विषय: भगत सिंह। पहले स्क्रिप्ट दिखाना।</pre>
<section class="pg en"><h2>Claude: start here</h2><p>The user made this file to use their own video skill again. The complete working skill is <b>attached inside this PDF</b> as <code>{N}.skill</code>, a zip archive: drawing code, scripts, fonts, 13 sound effects, one music score, an example film and the original style guides. The pages of this PDF are for reading; the code is only in the attachment.</p>
<h3>1. Take the skill out</h3><p>Put the real path of this PDF in place of THIS-FILE.pdf. It needs only plain Python 3.</p><pre>{html.escape(CMD)}</pre>
<h3>2. Follow it</h3><p>Read <code>~/.claude/skills/{N}/SKILL.md</code> and do what it says, starting with its step 1. In this session, work from that file directly; the skill may not appear in the skill list until the next one.</p>
<h3>3. If it cannot be taken out</h3><p>If this app gives you only the text of the PDF and not the file, say so to the user and ask them to open Claude Code and attach the PDF there. The script and the voice text can still be written from the pages below.</p>
<h3>What it needs</h3><table><tr><td>Python 3, Node 18+, Chromium with Playwright</td><td><code>scripts/setup.sh</code> checks them and says what is missing</td></tr><tr><td>ElevenLabs connector, on the user's own account</td><td>Voice "Sanjay sahu", <code>{VID}</code>; also music and effects</td></tr><tr><td>Network: <code>s3.amazonaws.com</code></td><td>Only for a new 3D map</td></tr></table>
<h3>When to use it</h3><p>{html.escape(desc)}</p></section>
<section class="pg"><h2>इसमें क्या-क्या है</h2><div class="row small">{pic('7.5')}{pic('24.5')}{pic('46.3')}</div>
<table><tr><th>चीज़</th><th>क्या मिलेगा</th></tr><tr><td><b>विज़ुअल</b></td><td>तीनों स्टाइल का पूरा कोड। किसी भी इंसान को बनाने का किट: साड़ी, कुर्ता, वर्दी, पगड़ी, टोपी, मूँछ, चश्मा, छह भाव। साथ में किला, तोप, घोड़ा, घर, पेड़, समुद्र, भीड़, अख़बार।</td></tr><tr><td><b>आवाज़</b></td><td>संजय साहू, ElevenLabs, एक टेक में, भाव वाले टैग के साथ।</td></tr><tr><td><b>साउंड इफ़ेक्ट</b></td><td>13 तैयार फ़ाइलें: तोप, दीवार टूटना, घोड़े की टाप, हिनहिनाना, तलवार निकलना, तलवारें टकराना, लड़ाई, पेंसिल, मुहर, जयकार, घंटी, रात, हवा।</td></tr><tr><td><b>म्यूज़िक</b></td><td>रानी वाली फ़िल्म का 48 सेकंड का म्यूज़िक, और नया बनाने का पूरा तरीका।</td></tr><tr><td><b>जो स्किल इस्तेमाल हुई</b></td><td>Lemo-Opuscar (LemoLab): इन तीनों स्टाइल की असली गाइड, और पूरी स्किल इंस्टॉल करने के कमांड।</td></tr><tr><td><b>नमूना</b></td><td>रानी लक्ष्मीबाई फ़िल्म का कोड, और 15 सेकंड की एक छोटी नमूना फ़िल्म।</td></tr></table>
<h3>काम ऐसे चलेगा</h3><p>तुम विषय बताओगे। Claude स्क्रिप्ट दिखाएगा। <b>तुम्हारी हाँ के बाद</b> आवाज़, चित्र, म्यूज़िक और इफ़ेक्ट बनेंगे, और पूरी वीडियो मिल जाएगी।</p>
<div class="note"><b>ध्यान रखना</b><br>48 सेकंड की वीडियो में ElevenLabs के लगभग 850 क्रेडिट लगते हैं। तैयार म्यूज़िक और इफ़ेक्ट दोबारा इस्तेमाल करो तो लगभग 360।<br>इससे बनी वीडियो तुम्हारी हैं, कमाई वाली भी। पर LemoLab की गाइड इसके अंदर है, इसलिए इस PDF को बेचना मत।</div></section>
<section class="pg en">{md('SKILL.md')}</section><section class="en">{md('references/drawing.md')}</section><section class="en">{md('references/sound.md')}</section><section class="en">{md('references/lessons.md')}</section><section class="en">{md('references/lemo-opuscar/CREDIT.md')}</section></html>'''
open(f'{H}/page.html', 'w', encoding='utf-8').write(P)
JS = "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+process.argv[1]);await p.evaluate(()=>document.fonts.ready);await p.pdf({path:process.argv[2],preferCSSPageSize:true,printBackground:true,displayHeaderFooter:true,headerTemplate:'<i></i>',footerTemplate:'<div style=\"width:100%;font-size:8px;color:#8a7b6c;text-align:center\"><span class=pageNumber></span> / <span class=totalPages></span></div>'});await b.close()})()"
subprocess.run(['node', '-e', JS, f'{H}/page.html', f'{OUT}/pages.pdf'], check=True); os.remove(f'{H}/page.html')
w = PdfWriter(clone_from=PdfReader(f'{OUT}/pages.pdf')); w.add_metadata({'/Title': 'Sanjay Sketch Film: video skill', '/Subject': f'The working skill is attached as {N}.skill'}); w.add_attachment(f'{N}.skill', open(Z, 'rb').read()); F = f'{OUT}/Sanjay-Video-Skill.pdf'; w.write(F); os.remove(f'{OUT}/pages.pdf')
print(F, round(os.path.getsize(F) / 1e6, 1), 'MB,', len(w.pages), 'pages')
