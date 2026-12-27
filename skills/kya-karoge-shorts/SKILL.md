---
name: kya-karoge-shorts
description: Makes "Kya karoge?" choice shorts (9:16, about 30 s, Hindi/Hinglish) - an everyday emergency with two options where the natural choice is the dangerous one - as 3D toon animation made entirely in code, with a hook title, a choice sticker that gets struck out, a falling danger meter, speaker captions, sound and an end card. Use when the user asks for a "kya karoge", "darwaza khologe", "ghar jaoge" or "A karoge ya B" short, a safety / survival dilemma short, a Kaagaz Lab type video, or gives a scary everyday situation and wants a viral short from it.
---

# Kya karoge? shorts

The viewer sees a danger, gets asked "what would YOU do?", picks the obvious answer in second 1, and stays because it is the wrong one.

Read `references/FORMAT.md` before writing (beats, script rules, screen layout, topics). `references/ANALYSIS.md` = why it works, from 66 frames and the view counts of the reference channel. `references/MEASURE.md` = what to do when the user gives a reference video file.
`example/doorbell/` = the finished 30 s demo "Raat 1 baje doorbell: khologe?" (17 shots), the starting point for every new video.

## Steps
1. **Topic.** Use the user's, or pick from FORMAT.md. It must have two choices, a wrong natural choice, a threat that fits in one frame with the hero, and an officially sourced rule.
2. **Script.** 80-95 words, 8 beats. Check the rule against the official source. Don't ask for approval unless the user wants to see it first.
3. **Voice.** Follow the voice defaults in the project's CLAUDE.md (voice, model, 1 take). The finished generation status lists every word with start and end: write them to `words_raw.json` as `[{"w","s","e"}]` with the display spelling (`1`, `112`), leaving out the [tags]. Where a word's end runs into a pause, use the end of the sound. Then
   `python3 engine/tools/tighten.py take1.mp3 words_raw.json voice.wav words.json --keep 0.15 --tempo 1.13`
   Aim for 26-28 s. If the user supplied the voice, don't tighten: `--keep 9 --tempo 1`.
   **Several voices** (a different voice per character, when the user asks): one take per line, saved in `<story>/takes/`, then `cast.json` (voice, words, pauses, `phone: true` for a voice on a call) and `python3 engine/tools/cast.py <story>` -> voice.wav + words.json. Example: `example/beta-phone-1`. Effects made for one story go in `<story>/sfx/` and win over `engine/sfx`; in `cues`, `{bed: 1}` = room tone for the whole video, `{dur: s}` = cut the effect short.
   **Two parts:** Part 1 ends on the unanswered question (end card "ASLI KAUN? / PART 2 MEIN"); the first line of Part 2 tells the situation again. Same voices, cast and set in both.
4. **Story file.** Copy `example/doorbell` to a new folder and rewrite `story.js`: set, cast (`makePerson`), one `shot(name, startTime, (t, u) => camera)` per beat, `caps`, `hud`, `cues`. Times come from words (`w(12)` = start of word 12), never typed by hand. Poses must depend only on `t`, because frames are rendered in any order.
5. **Look.** `cd engine && npm install` once. Then from the skill folder:
   - `node engine/render.mjs <story> sheet sheet.jpg 1 0.5` = one frame a second. Read the whole sheet.
   - `node engine/render.mjs <story> still a.jpg 2.4 b.jpg 9.1` = full-size frames.
   Fix, repeat. First versions always have framing mistakes.
6. **Render.** `node engine/render.mjs <story> video silent.mp4 4` (in the background; workers = CPU cores; the 30 s demo took a few minutes on 4 cores without a graphics card; `GL=gpu` on a computer with one).
7. **Sound.** `node engine/render.mjs <story> info` (writes cues.json), then `python3 engine/tools/mix.py <story> mix.wav --video silent.mp4 final.mp4`. Changing only sound never needs a new render.
8. **Check and deliver.** Sheet of the final MP4 (`fps=2`), length, -14 LUFS, voice in sync. Give the user the MP4, a title, a description with the source and "kahani kalpanik hai", and hashtags.

## Look for these on the sheet
- Frame 0 explains itself without sound: threat, victim, question.
- Nothing important under the sticker, meter, share strip or captions. Eyes never covered.
- The hidden thing stays hidden until its word (the two men appear on "do log", not before).
- Hands reach what they touch; props held are visible; no camera inside a head (a dark frame).
- Title gone before the first close-up. Strike-out, meter zero and reveal land on their word.

## Engine
| File | What |
|---|---|
| `engine/src/people.js` | `makePerson({shirt, pants, skin, head, vest, tache, mask, sleeve})` → `.pose({pos, ry, lean, dy, head, hl, hr, curl, point, fl, fr, face})`. `head` = hair, bun, cap or hood. Hands and feet are targets, elbows and knees solve themselves. `hl` = the hand on the model's -x side. Face: `look, lid, brow (-1 worried .. 1 angry), up, wide, open, big, smile, grin, sweat` |
| `engine/src/toon.js` | `toon(colour)`, `M` / `box` / `ball` / `cyl` / `pill` with ink outlines, `tex` (drawn textures), `glow` |
| `engine/src/hud.js` | title, sticker, meter, share, captions, endcard, vignette |
| `engine/src/anim.js` | `kf`, `prog`, `ease`, `wob`, `shake`, `blink`, `talk` (mouth from word times) |
| `engine/src/main.js` | renderer; a shot returning `peep: true` is seen through a door peephole (`dark: 1` = covered) |
| `engine/sfx`, `engine/tools/mix.py` | effects, plus doorbell, running feet and music made in code |

## Never
Copy a reference's plot, characters, names, logo or footage. Give a safety rule without an official source. Get round YouTube's sign-in check to download a video.
