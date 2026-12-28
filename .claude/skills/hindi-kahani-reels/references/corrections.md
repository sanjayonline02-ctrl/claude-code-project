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

## Found by the four reviewers on the first Kaiser draft
- One face held for 3 s in the opening. The first 3 s need the most changes, not the fewest, and the hook object (the red card) belongs in the first frame.
- A joke gesture (crossed fingers) had left the frame before the line it belongs to was spoken.
- The hero was cropped at the punch line, and the prop with the punch line on it was too small to read on a phone.
- Every character raised both hands beside the head for shock, anger and fear alike. Give each person their own, asymmetric gesture.
- In three-quarter view the far arm is painted behind the body, so a hand brought to the chest or chin disappears and leaves a stump. When that hand is in front of the torso, paint the arm last.
- A character lying down sank into the ground: raise the body until the whole head outline is clear, and give it a long contact shadow.
- Depth blur wiped the face off characters who were in frame but not in focus. Keep any visible face in focus, or keep it out of frame.
- A thrown character spun across the referee and the card on the very word "red card". Check the path against whatever the word names.
- With the sound off, a thought bubble did not say who was being called a thief. Put the person it is about inside the bubble.

## Found in the second and last review
- The hook object left the frame after half a second. Keep it until the first caption has been read (about 1.5 s), and keep the hero close.
- A raised card must clear the head: hand well outside and above it, checked at the settled pose and not at the overshoot.
- A folded forearm vanished under the sleeve (fixed in `bazu`: the forearm is painted again over the sleeve).
- A character must not jump from one place to another at a throw: slide to the launch point, sink, change face, then fly.
- The big prop at the punch line may cover one face, never the one that reacts.
- The threat gesture goes on the side away from the other character, or it covers their face.
- The music's last chord needs 1 s or more to ring. Put it on the last visible hit (the SUBSCRIBE tap), not at the very end.
- Loop: the last shot ends on the first shot's camera, pose and prop.
