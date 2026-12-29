# claude-code-project

Hindi/Hinglish animated story reels (1080x1920, 30 fps) made with Claude Code and the **ricks-clips** studio
(Remotion 4 + three.js, toon characters, word-synced Roman Hindi captions, sound effects, self-made music).

## Reels

| # | Reel | Studio story folder | Sources |
|---|---|---|---|
| 1 | Hiroo Onoda: 29 saal jungle mein jung | `studio/ricks-clips/code/src/videos/03_onoda` | `videos/onoda` |
| 2 | Mumbai ke Dabbawale | `studio/ricks-clips/code/src/videos/04_dabba` | `videos/dabba` |
| 3 | Black Box | `studio/ricks-clips/code/src/videos/05_blackbox` | `videos/blackbox` |
| 4 | Highway ki Lift (fictional horror, with a LIKE / SHARE / SUBSCRIBE end card) | `studio/ricks-clips/code/src/videos/06_highway` | `videos/highway` |

Song videos in the blocky (Roblox / voxel) style live in `studio/blocky` (three.js, own renderer): **Barsaat**, 30.6 s, output `videos/barsaat/barsaat_v2.mp4` (not in git); **Jhooth-shooth**, 14.8 s, `videos/jhooth/jhooth_v1.mp4`; **Mujhse shaadi karogi**, 55.8 s, `videos/shaadi/shaadi_v1.mp4`.

Titles, descriptions, hashtags, tags and thumbnails for all 4: `videos/thumbs/titles_tags.md` and `videos/thumbs/thumb_*.jpg`.

## Layout

- `studio/ricks-clips/` - the studio (skill instructions, references, character library and the Remotion code).
  - `code/src/videos/<id>/` - each story: timeline, stage, camera takes, set, solids, sound-effect cues, captions source.
  - `code/src/engine/` - shared engine, incl. new kits made here (e.g. `kits/highway`) and new characters.
  - `code/public/<id>/voice.wav` - the master voiceover of each reel (gain-levelled only, never cut).
  - `code/public/sfx/` - sound-effect library.
- `videos/<reel>/` - per-reel sources: voiceover script, ElevenLabs voice takes (`*.mp3`), word timings (`asr.json`),
  sound-effect cue lists, the music generator (`music/make_music.py`), and for Highway the end-card generator.
- `videos/thumbs/` - thumbnail script, final thumbnails, titles and tags.
- `skills/voice-cleanup/` - small skill to trim pauses and normalise a voice recording.

## Not in git

Rendered output is left out on purpose (see `.gitignore`): frame sequences, Remotion bundles, stills, contact
sheets, audio mixes and the MP4s (two of them are over GitHub's 100 MB file limit). Re-make them with the studio:

```bash
cd studio/ricks-clips/code && npm install
VIDEO=06_highway npx remotion bundle src/index.ts --out-dir ../../../build/bundle --log=error
python3 src/engine/tools/render_frames.py ../../../build/bundle ../../../build/frames 0 2872 30   # first and last frame, inclusive
```

Full steps: `studio/ricks-clips/code/CODE_README.md` and `studio/ricks-clips/references/01_WORKFLOW.md`.
All music is synthesised by the scripts here (no samples), so it is copyright-free.
