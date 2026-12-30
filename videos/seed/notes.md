# Who grows it? (IMPATIENT vs PATIENT) - v1, 35 s, 60 fps, English, no voiceover

Story: both plant a seed. Impatient keeps digging it up and starting again (99 holes, all drawn). Patient waters one spot.
Viewers see the root grow underground while nothing shows above. Sprout, storm, lightning kills it, one last drop runs down
the root, the root reaches hidden water, the tree erupts on day 365. Patient brings Impatient a new seed.

| Video time | Beat |
|---|---|
| 0.0-1.9 | Both plant and water. "WHO GROWS IT?" |
| 1.9-4.3 | Day 2: Impatient digs it up. "NOTHING?!" |
| 4.3-7.3 | Holes pile up, Patient fetches water |
| 7.3-9.6 | He cuts a sprout that was about to surface. "TOO SLOW." |
| 9.6-13.7 | Heat. Patient gives his drinking water. "IT'S DEAD." |
| 13.8-16.7 | Sprout. "WHAT?!" "FASTER!" |
| 16.8-21.0 | Storm, Patient shields it, lightning hits |
| 21.0-23.9 | Silence. "TOLD YOU." One last drop |
| 23.9-27.0 | Down the root to the water, light races back up |
| 27.0-29.5 | Day 365: the tree erupts |
| 29.5-32.5 | Patient hands over a new seed, it goes into an old hole |
| 32.5-35.0 | "1 TREE. 99 HOLES. HOW MANY HAVE YOU DUG?" |

Titles:
1. 1 Tree. 99 Holes.
2. Impatient vs Patient: Who Grows It?
3. It Was Growing The Whole Time.

Rebuild: `node anim/render.js <frames> all 4`, `python3 anim/audio.py <frames>/cues.json mix.wav`, then ffmpeg (60 fps, x264 crf 23 maxrate 18M; audio: lowpass 16.5k, +1.6 dB, limiter 0.74).
