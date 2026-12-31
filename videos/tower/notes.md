# The one at the bottom - v1, 36.4 s, 60 fps, 3D, no text, no voiceover

Same story concept and beat order as the reference short the user uploaded. Everything on screen and in the sound is made here:
own sandstone wall with carvings, own cast (ivory hero with a red sash, slate crowd, leader with a teal and gold cape), mirrored staging, own music.

| Time | Beat |
|---|---|
| 0.0-1.6 | Someone jumps at a giant wall and falls |
| 1.6-3.9 | The hero walks up, kneels, offers his back |
| 3.9-6.3 | The first man climbs on to him |
| 6.3-8.9 | A tower of 67 people stands on him, runners keep climbing |
| 8.9-11.8 | The leader reaches the edge |
| 11.8-14.1 | The feet lift away. He is alone, hand still up |
| 14.1-17.1 | Party on top. The leader looks down and sees him |
| 17.1-19.2 | The leader turns and walks away |
| 19.2-23.6 | The hero gives up in the dark. A hand comes down. He takes it |
| 24.2-28.7 | Drop: a human chain down the whole wall, everyone pulls |
| 28.7-33.2 | He rises and is lifted over the edge |
| 33.2-36.4 | The leader gives him his cape, everyone kneels |

Titles: 1. **They Forgot Who Was At The Bottom** 2. He Held Everyone Up. Then They Left. 3. Never Forget Who Lifted You

Rebuild (from `anim/`): `python3 textures.py tex`; `npm i three` somewhere and `export THREE_DIR=<...>/node_modules/three`;
`node render.js <frames> all 4` (about 30 min on 4 CPU cores, finished frames are skipped); `python3 audio.py <frames>/cues.json mix.wav`; ffmpeg at 60 fps.
Stills: `node render.js <dir> 12.5,20 0 1`.
