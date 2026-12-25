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
