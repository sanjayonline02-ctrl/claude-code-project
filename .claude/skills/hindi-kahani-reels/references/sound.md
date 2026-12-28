# Sound: real recordings, natural foley, quiet music

The user asked for **no generic sound effects** and for **music far below their voice**. A "ding", "boing" or "pop" says "stock cartoon"; the sound of the actual object says "this is happening".

## Where sounds come from
1. **Sound effects: ElevenLabs** (the user's choice, after code-made effects and after Openverse's search limit got in the way). Model `eleven_text_to_sound_v3`, one take each. A whole film costs about 90 credits for 17 sounds, so no need to ask, but check the balance once.
2. **Code-made foley** for tiny things a recording does badly at that size: comb, straw sip, drip, tongue click, soft pat.
3. **Music: one ElevenLabs track cut on its beats**, plus short code-made passages for a mood change (see Music). At -30 LUFS the first, fully code-made score was so quiet that the user asked for background music to be added; it now sits at -25.

Openverse is the fallback when ElevenLabs is not connected: `scripts/openverse.py` (run it without arguments for help; about 10 searches a day without an account, only licences allowed in monetised videos).

### Making and using them
- One physical event per prompt: thing + material + what it hits + place + "close-mic, dry". Say what must not be there ("no voices, no music, no movie punches"). `prompt_influence` 0.6, `duration_seconds` close to the real event.
- For anything that repeats (steps, cloth, paper) ask for 5 s with **separate** events and cut each one out: seven different steps from one 8-credit sound.
- Save as `videos/NAME/el/thing.mp3` from `fallback_download_url`, and note prompt and session in `videos/NAME/el/sources.txt`. The mp3 files stay out of git (public repo: loose effects should not be handed out); the finished video is fine. `sync.py` copies them to the scene. Lost files can be downloaded again free with `creative_get_flow_run_status`, never by generating again.
- Print loudness every 50 ms to find where each event starts, then in the scene's `som.hpp`:

```cpp
#include "../../base/asli.hpp"      // inline Asli A;  in som(): A.ghar = M.pasta / "som" / "el";
X(A.kaato("darwaza", 0, 1.1), 751, -15, -.15);                 // file, start s, length s -> frame, dB, side
X(A.ek("tile_kadam", {.72, 1.28, 1.81}, .36, q), q, -15);      // a different cut and pitch per q
```
- A recording is longer and denser than a synthetic hit, so it needs 3-6 dB less at the same spot. Doors and crowd groans over speech are the usual offenders.
- The loudest point of a recording is rarely its first sample. Check that the **peak** lands on the frame of the hit: the fall first sounded 3 frames late.
- A recording with room echo in it gets little extra reverb.

## Process
1. List the visible events with their frames (read `shots.hpp`, not the script).
2. For each, ask what it is made of and what it hits, then find or build that sound.
3. Write `library/scenes/NAME/som.hpp`; `library/scenes/kaiser/som.hpp` is the worked example. Copy its helper functions.
4. `sh library/render.sh som NAME` mixes voice, effects and music into `som/mix.wav`.

| Seen | Instead of | Use |
|---|---|---|
| steps | a click | `kadamGhaas` (thud + blades), `kadamTile` (heel + room) with a new seed each step |
| shirt changes, turning, waving | whoosh | `pano` cloth, pitch varies with the fabric |
| paper, card, contract | swipe | `kaagaz`, and `penGhisaav` for signing |
| fence | metal clang | `jaaliKhanak`, many thin wires ringing |
| door | boom | wood + low thud + a little hinge |
| fall | cartoon crash | `baque` body thud + `capim` grass + cloth |
| crowd | laugh track | `bheedOh`, `espanto`, `viva` that rise and fall |
| wipe object | whoosh | the object itself: curtain cloth, leaves, brick rumble |
| wink, thought, idea | sparkle, pop | mostly silence, or a tiny mouth "tk" |

Also:
- A place always has air: a quiet bed per scene (wind and crowd, room tone, night insects), crossfaded at the wipe.
- The frame of the sound is the frame of the picture. No sound for something off screen.
- Not everything needs one. Leave gaps, above all before the punch line.
- Repeats get a different seed, level and side. Two identical sounds in a row are what gives synthesis away.
- Same place, same echo: dry outdoors (-26), livelier in a tiled room (-15).

## Music
Quiet, few instruments, tied to the place (Kaiser: samba-choro with nylon guitar, cavaquinho, pandeiro, clarinet). It **stops** on a shock or before the last answer, changes for a mood (cello for fake tears), and returns for the ending.

1. One track, one take: `creative_generate_in_flow`, node `music`, `eleven_music_v2_5`, `duration_seconds` = film length, `instrumental: true`. About 280 credits for 37 s. Describe sound only: genre, bpm, instruments, "plenty of space in the middle for a narrator", "ends on one clean final chord".
2. Do not trust the requested sections. Measure: tempo, first beat, loudness per second, where the last chord lands (it came 6 s early for Kaiser). At 112 bpm one beat is exactly 16 story frames, so cuts land on beats.
3. Cut it in `som.hpp` with `A.gaana("sangeet", start_s, length_s)`: start each piece on a beat, end it on the event that stops it (whistle, fall, red card). Work backwards from the end so that the final chord falls inside the end card.
4. Pieces between, where the mood is different, stay code-made (`fagote`, `arco`, `pizz`).

## Levels
| | Setting |
|---|---|
| Voice | -16 LUFS, timing untouched |
| Effects | `M.vol_efeitos = -25.5` |
| Music | `M.vol_musica = -25`, and it ducks about 5 dB further under speech |
| Whole mix | about -14 LUFS, peak under -1.5 dB |

The mixer prints how far the voice sits above everything else, phrase by phrase. Aim for **11 dB or more in every phrase**. It then checks word by word and lowers only the background under any word with less than 8.5 dB: a phrase average once hid a thud sitting on top of "jao". If a word starts near 0, move or lower that effect instead of leaving it to the mixer. A single weak word in the voice can be lifted a few dB with `M.voz = {{from, to, dB}}`; the recording itself stays untouched. Tell the user the numbers and that you cannot listen, so they should.

Changing sound never needs a new picture render: mix again and copy the video stream (`-c:v copy`) with the new audio.
