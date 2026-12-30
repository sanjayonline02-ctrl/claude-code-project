# gaon-toons: village moral cartoons made in code

Flat vector puppets (canvas 2D) on painted backgrounds, lip-synced to the voice. Style notes: `videos/gaon_cartoon/REFERENCE_ANALYSIS.md`.
Only the style is followed; characters, names and stories are original.

- `engine/rig.js` puppets (heads, hands, clothes, moods, walk cycle), `engine/props.js` cart, kulfi, matka, effects
- `stories/<name>/cast.js` characters, `story.js` shots (camera keyframes + acting), `voice/` raw takes, `bg/` paintings

Build (from this folder):

    python3 stories/kulfi/make_voice.py out/kulfi     # cut lines, pitch per character, timeline.json with mouth shapes
    python3 stories/kulfi/make_audio.py out/kulfi     # procedural music + SFX + mix (-14 LUFS)
    node engine/render.js out/kulfi sheet 1,5,20 out/look.jpg     # quick look at any seconds
    node engine/render.js out/kulfi 0 1802 4          # all frames (about 45 s)
    ffmpeg -framerate 30 -i out/kulfi/f/%05d.jpg -i out/kulfi/mix.wav -c:v libx264 -preset veryfast -crf 20 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:a aac -b:a 192k -movflags +faststart -shortest out/kulfi/video.mp4

Long story (`stories/dawat`, "Kanjoos Seth ki Dawat", 15:10, 205 lines, 47 scenes), driven by the script instead of hand-set keyframes:

    # words per take first: engine/asr.py, then engine/asr_fill.py (fills spans whisper skips)
    python3 stories/dawat/make_voice.py out/dawat      # the cut list, ADJ and ENDS inside fix cuts that fall on the wrong word
    python3 engine/check_voice.py out/dawat 0 1        # reads every line back and compares it with the script
    python3 stories/dawat/make_audio.py out/dawat
    engine/film.sh dawat out/dawat                     # one-minute chunks -> out/dawat/seg/NN.mp4 (about 1 min each); add two numbers to redo some
    node engine/thumb.js dawat out/dawat               # thumb_A.jpg, thumb_B.jpg

"Mochi ka Sone ka Joota" (`stories/mochi`, 10:11, 116 lines, 32 scenes) works the same way with a separate ElevenLabs voice per character (`voice/*.mp3`) and ElevenLabs effects (`sfx/*.mp3`). In its script `p<sec>` adds silence after a line and `~Hx1` is a line added later (take `Hx.mp3`). The painted thumbnail is in `thumb_painted/`.

"Naani ki Phati Razai" (`stories/razai`, 15:26, 143 lines, 29 scenes) has a woman narrator (Akshita, `voice/N1-N3.mp3`; the earlier male takes are kept in `voice/sanjay/`). `quilt.js` holds the quilt textures and the snow props. In `story.js` words inside a camera move use `pillS`/`textS` (fixed to the screen), and an item for an open palm is wrapped in `palm()`. `make_voice.py <build> --cuts` only writes the cut list (`cuts.json`).
    # join seg/*.mp4 with ffmpeg concat + mix.wav; keep the file under 400 MB for sending in chat (crf 22)

- `script.txt` is the script plus directions (pose | camera), `engine/director.js` turns it into acting, cameras and inserts
- `youtube.txt` title, description and tags
