---
name: sanjay-sketch-film
description: Makes finished vertical story videos (YouTube Shorts, Reels, 9:16) in code, in Sanjay's own look - warm pencil-sketch characters that draw themselves, a split-screen with a big countdown, and a 3D relief map with a glowing route - with Sanjay's own cloned ElevenLabs voice "Sanjay sahu" in one take, ElevenLabs music and sound effects, word-by-word Hindi captions and a full mix. Use it whenever the user asks for a video, short, reel or kahani about a historical figure, freedom fighter, battle, biography, journey, invention or any true story, or says "video banao", "Rani Lakshmibai jaisi video", "wahi style", "sketch wali video", "meri awaaz mein", "3D map wali video", "वीडियो बनाओ", "मेरी स्किल यूज़ करो", even if they name only a topic. Also use it to change a film made with it. Not for trimming or converting an existing video file.
---

# Sanjay's sketch film

Turns a topic into a finished vertical film: 1080x1920, 24 fps, 30-60 s, with voice, music, effects and captions. Everything on screen is drawn by code, so pictures cost nothing. Only the sound uses ElevenLabs credits (about 850 for a 48 s film).

Three looks, mixed in one film:

| Look | What it is for |
|---|---|
| **Pencil sketch** (Lemo-Opuscar 19) | People, feelings, the hero. The main look, over half of the film |
| **Countdown split-screen** (Lemo-Opuscar 3) | Danger and deadlines: several things at once, a clock running out |
| **3D map** (Lemo-Opuscar 98) | Journeys and places, once or twice, only when the story really travels |

## How the user likes to work

- Answer in the user's own words: simple Hinglish or Hindi, short, no technical terms.
- Write the script first and wait for a yes. After that make everything without more questions.
- Voice is always "Sanjay sahu", the user's own cloned voice, in **one take**, unless the user names another or sends a recording.
- Every finished film is **60 to 75 seconds** long and always has all three: the Sanjay sahu voice, sound effects, and background music made for that story (all from ElevenLabs). About 150-170 Hindi words fit.
- The user cares about good sound effects and music as much as pictures.
- Do not make AI images or AI video without asking: those cost far more credits. Voice, music and effects need no question. Never repeat a generation just to retry, because each one is charged.

## Files

`K` = this skill's folder.

- `scripts/` tools (below). `assets/template/` the drawing kit and a 15 s starter film. `assets/sfx/` 13 effects and `assets/music/` one heroic Indian score, all free to use again.
- `assets/example-rani/` the finished Rani Lakshmibai film as an example of pacing, shots and mixing. Read it for ideas; it uses an older layout of the kit and does not run by itself.
- `references/drawing.md` **read before drawing**: every function, colours, rules of the three looks.
- `references/sound.md` **read before generating sound**: voice settings, tags, music and effect prompts, attack times, mix.
- `references/lessons.md` read before the final check: mistakes already made once.
- `references/lemo-opuscar/` the original guides of the three styles, for deeper art direction. Optional.

## Steps

### 1. Set up (about a minute)

```
sh K/scripts/setup.sh                 # prints the python to use; call it PY below
sh K/scripts/new_film.sh my-film      # inside the user's project folder
```

If the ElevenLabs tools are missing, say so now: the voice needs the user's own ElevenLabs connector in this session. Meanwhile the script and pictures can go on, or the user can record the voice and send the file.

### 2. Facts, then script

Check names, dates and numbers on the web in at least two sources. Where historians disagree, use a careful word ("कहते हैं") and tell the user. Write 100-125 Hindi words for 45-50 s:

1. **0-4 s, the hook:** a question or a shock, no introduction.
2. **The loss:** what was taken, who did it.
3. **The refusal:** one line of dialogue, the loudest moment.
4. **The danger:** a clock or a siege (split-screen fits here).
5. **The bold act:** a journey or an escape (the map fits here).
6. **The price:** quiet, almost no music.
7. **Last line:** one that turns the first line around.

Short spoken sentences, one idea each. Write years and numbers in words, because the voice reads digits badly. Show the script with a one-line picture idea for each part, and **wait for the user's yes**.

### 3. Voice

`references/sound.md` has the exact call. One generation, whole script, emotion tags. Save as `my-film/voice/voice.mp3`. Listen by measuring: `PY K/scripts/measure.py`, and if speech recognition is available, transcribe it and compare with the script.

### 4. Timing

Write the script without tags into `my-film/script.txt`, one caption per line (1-4 words). Set `dur` (voice length + 0.6 at the start + about 3 s of ending) and `voice_at` in `timeline.json`, then

```
PY K/scripts/captions.py my-film voice/voice.mp3 script.txt
```

It writes captions with word times (usually within 0.1 s) and prints every phrase and pause. Now fill in `timeline.json`:

- `shots`: `{"name": [start, end], ...}` without gaps, 2-5 s each, cuts just before a new sentence. 12-16 shots for 48 s.
- `hits`: moments the picture and the sound both use, such as `"stamp": 5.2` or `"cells": [18.1, 18.5]`. Take them from the word times, so the blow falls on the word.
- `hide`: `[[from, to]]` where captions step aside (big title, slammed words). `poster`: time of the best picture.

### 5. Draw

Replace the shots in `film.js`: one function for each name in `shots`. For a map: `PY K/scripts/relief.py my-film "a=lat,lon" "b=lat,lon"` (order = route). Look at stills early and often:

```
node K/scripts/still.cjs my-film /tmp/s every:1        # or times, or shot names
PY K/scripts/sheet.py /tmp/s.jpg /tmp/s/*.jpg          # then look at the picture
```

Give each shot one idea, something that moves all the time, and a different distance from the shot before (face, figure, wide). Dress people right for their time and place; faces are imagined, so say that to the user.

### 6. Music and effects

Generate a score for this story with section times from the measured voice, or use the bundled one. Generate only the effects that are missing. Then write `mix.py` (the starter shows how) and run it. Its table shows each layer's level per shot; where someone speaks, the voice should lead the music by 4 dB or more.

### 7. Build and check

```
PY K/scripts/build.py my-film rani-film                # sound, picture, join, poster, subtitles, checks
PY K/scripts/build.py my-film rani-film --only stamp,end   # only changed shots are drawn again
PY K/scripts/sheet.py /tmp/cuts.jpg my-film/rani-film.mp4 0 12 4    # every quarter second, 12 s at a time
```

A 48 s film takes 2-3 minutes to draw, so run it in the background. If a shot's times change, every shot after it moves too: build without `--only`. Look at the whole film in sheets, compare with `references/lessons.md`, fix, build again.

### 8. Deliver

Send the mp4 (and `poster.jpg`, `subtitles.srt`). Say in simple words: length, credits used, what is imagined, which facts are uncertain. If it has a map, the video description needs the credit line from `references/drawing.md`.
