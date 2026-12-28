---
name: hindi-kahani-reels
description: Makes vertical Hindi/Hinglish story reels (true, absurd stories in at most 90 words) as code-drawn animation in C++ - 2D cartoon characters with thick outer and thin inner outlines inside a lit 3D world, a camera that never stops, word-synced Roman Hindi captions, the Sanjay voice, natural ElevenLabs sound effects on exact frames, quiet background music, and a LIKE/SHARE/SUBSCRIBE end card. Ships the character/object library, expressions, camera moves, story structure, checks and every correction already asked for. Use it whenever the user wants a kahani reel, short or animated story, asks for true stories to turn into a video, splits a script into scenes, adds or changes a character, expression, set, prop, camera move or sound effect, syncs scenes to a voiceover, asks for a draft, critique or final render, or mentions the library, Kaiser, Don, chai tapri, Amma, Chhotu or "same style as last time", even if they never say "skill" or "C++".
---

# Hindi kahani reels

One story goes in, one 1080x1920 reel comes out. Everything visible is written as code, and sound and music are cut to exact frames, so any single thing (one eyebrow, one footstep) can be changed later without redoing the rest.

Reply to the user in **Hinglish (Roman Hindi)**, short and plain: they paste prompts in Hindi or machine-translated Portuguese and work one step at a time. Show a picture or video at each step rather than describing it.

## Setup

`SKILL` below is this file's folder. The commands expect a project that contains `library/` and `skills/historias-em-codigo/` side by side.

```sh
sh SKILL/scripts/setup.sh PROJECT     # copies library + engine if missing, never overwrites; then checks g++ and FFmpeg
```

Inside the original repo both already exist and setup only runs the check. Read `library/README.md` once: it lists every character, object and prop.

## The steps

The user normally asks for these one at a time. Do the step asked, show it, and stop where it says **wait**. If they ask for several at once, keep this order: a mistake caught in the draft costs minutes, the same mistake after the final costs an hour.

| # | Step | What you deliver | Read first |
|---|---|---|---|
| 1 | Find stories | 10 true stories, one source link each, funniest first. **Wait** for a pick | `references/story.md` |
| 2 | Script | at most 90 spoken words, Roman Hindi, plus `notes.md` with what is and is not confirmed. **Wait** | `references/story.md` |
| 3 | Scene table | one row per 2-3 s: voice, picture, expression, camera | `references/story.md` |
| 4 | Voice and word times | one take, then the second of every word | `references/voice-captions.md` |
| 5 | Cast and sets | new characters/objects in their own files, with a sheet to look at | `references/characters.md` |
| 6 | Scenes | `library/scenes/NAME/` moving to the word times | `references/motion-camera.md` |
| 7 | Draft | 540x960 video with voice and captions | `references/render.md` |
| 8 | Critique | two rounds at most, then the fixed draft. **Wait** | `references/review.md` |
| 9 | Sound | ElevenLabs effects on the exact frames, quiet background music | `references/sound.md` |
| 10 | Final | 1080x1920, plus one file per scene | `references/render.md` |

Before steps 5, 6 and 8, also read `references/corrections.md`: it lists what the user already had to correct and what went wrong before. Repeating one of those is the most annoying thing you can do to them.

New scene: `sh SKILL/scripts/new_scene.sh NAME` copies a small working scene (two shots, a wipe, a pose change) to build from.

## Settled choices: use them, don't ask

- **Voice**: Sanjay sahu, `eleven_v4`, **one take only**. Every generation costs credits, so never repeat a call to "retry". Details in `references/voice-captions.md`.
- **Captions**: Roman Hindi as people type it, digits for numbers, 1-3 words, centred, white with a black outline.
- **The voice is the master.** Scenes move to fit it; its timing is never edited, only its level.
- **End card**: 3 s after the last word, LIKE / SHARE / SUBSCRIBE appearing one after another.
- **Size**: 1080x1920. **24 fps** for these reels. This is the user's later request, so it wins over the 30 fps in the project notes; use another rate if they name one.
- **Music clearly audible but far below the voice**; effects and the music track come from ElevenLabs, one take each, cut and placed on the exact frame, with code-made foley only for tiny gaps; never stock cartoon noises.
- **Original only**: no real logos, no likeness of a real face, no frames or characters from a reference video. Measure a reference in numbers and draw something new.
- **Keep every version**; never overwrite an approved scene or a sent video.

## The look, in one screen

Numbers are in `library/estilo.md`. The rules behind them:

1. **Thick outside, thin inside.** The outline around the whole silhouette is about twice the inner lines, and heavier at the bottom right. That difference is what stops the character looking flat. `cheia()` draws the inner line and `bahar(c)`, called last, adds the outer one.
2. **Face in separate parts.** Eyebrow, eye and mouth are separate drawings, and each character has its own combination of shapes. People recognise a character by its face shapes, and an expression can then change one part alone.
3. **Something new every 1-2 seconds**: a new pose *and* a different expression, with a small bounce. A face held for 3 s reads as a still image.
4. **The camera never stops**, and it arrives on the word that matters.
5. **Scenes change behind an object** that passes close to the lens (pole, curtain, tree), not with a hard cut.
6. **Hands are readable**: white, three fingers and a thumb, joined to a sleeve that is joined to the shoulder.
7. **It must read without sound on a phone**: hero in a colour the background does not have, head clear of the top edge, nothing important behind the caption (y 1323-1376 of 1920).

## Before you show anything

Open the image yourself and zoom in on faces, hands and feet at the frames where something changes. Then ask:

- Can I tell what is happening with the sound off?
- Does each hand touch the thing it holds? Are the feet on the ground? Is anything cropped?
- Did the expression change within the last 2 s, and does it fit the word being spoken?
- Is the wipe object covering the switch, and is the camera still moving on both sides of it?
- Does the video length equal voice + 3 s, and do captions land on their words?

Say what you checked and what you could not. You can measure sound but not hear it, so say that and ask the user to listen.

## Long renders

Renders run in the background and resume where they stopped. Test single frames with `prova` first (seconds), then the draft, then the final. Editing any library `.hpp` makes the next render start again from zero unless `--so` names the scenes to redo, so finish edits before starting. Give a time only after measuring one frame.

## Growing the library

When the user approves something new, give it its own file under `library/`, add a line to `library/README.md` and `library/catalog.json`, and check that an older scene still compiles. When they correct something, add a line to `references/corrections.md` with the reason, so that the next reel starts from there.

## Credit and licence

The engine is "Histórias em código", Copyright (c) 2026 LABS, github.com/paullabs. It is free to use, including in monetised videos, and free to share with credit. It may **not** be sold, alone or inside a course, skill or template, and that covers any package containing it. Keep its `LICENSE` file. If the user mentions selling this skill, tell them this first.
