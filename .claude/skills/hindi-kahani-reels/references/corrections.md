# Corrections: asked for once, applied always

Add a line whenever the user corrects something. Keep the reason: it helps with cases the line does not mention.

## What the user asked for
| Request | Why it matters |
|---|---|
| Eyebrow, eye and mouth shaped differently for every character | expressions come out clearer, and characters don't look like copies |
| New movement every 1-2 s, a different expression each time | a held face loses the viewer |
| Outer outline thick, inner lines thin | otherwise flat; this gives the 3D feel |
| Each character and object in its own file | reuse and change one without touching the rest |
| Sheet with front and three-quarter views, six expressions, parts separate | approve the design before animating |
| Up to 90 words, absurd first sentence, place and year, growing problem, twist, surprise ending | the format that works for these reels |
| Scenes of 2-3 s with picture, expression and camera written for each | approve on paper first |
| Scenes tied to the second of each word | the picture must land with the voice |
| Half-size draft before the final | cheap to correct |
| Camera that flows continuously (movimento.md) | the first version moved at one constant speed between hard cuts |
| Zoom in, fix the worst, grumpy director, two rounds at most | quality without endless loops |
| All cores, one file per scene | speed, and scenes can be edited separately |
| 24 fps vertical, music much lower than the voice, natural and not generic effects | the voice tells the story |
| Sound effects from ElevenLabs (first asked: Openverse) | code-made effects did not sound real enough |
| One voice take only | credits |

## What went wrong before
| Seen | Cause | Do this |
|---|---|---|
| Hands looked like black dots | hand drawn in line colour | `bazu` / `panja`: white hand, three fingers and thumb |
| Sleeve looked detached | outline across the shoulder | no line at the shoulder join (`bazu`) |
| Drool looked like a cigarette | small light shape at the mouth | `lalchi` instead of `laalach` for adults |
| Choppy film | 21 hard cuts, camera at constant speed | few long shots, `raah`, object wipes |
| Sky above a room | walls too short for the moving camera | taller, wider rooms; check the widest view |
| Office too dark, balcony lamp too bright | lit for one angle | check faces at each arrival |
| Desk hid the hands | furniture in front | lower it or raise the hands |
| Crossed fingers not visible | too small, behind the body | make the secret gesture big and near the lens |
| Fight cloud was only dust | limbs hidden behind it | fists, shoe and cap stick out of the edge |
| Flying character cropped, orbiting its feet | small sprite bounds, pivot at the feet | larger bounds, pivot at the centre |
| Thought cloud or contract cut by the frame | placed for one moment only | check first, middle and last frame of anything held up |
| Voice 3 dB quieter in the film | mono to stereo in ffmpeg | `volume=3dB` (already in `sync.py`) |
| Draft frames lost | a library file was edited, so it recompiled | finish edits first, or use `--so` |
| "1988" recorded, sources unsure | fact checked after the voice | settle disputed facts before recording |
