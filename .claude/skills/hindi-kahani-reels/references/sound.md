# Sound: natural foley and quiet music, all code

The user asked for **no generic sound effects** and for **music far below their voice**. A "ding", "boing" or "pop" says "stock cartoon"; the sound of the actual object says "this is happening".

## Process
1. List the visible events with their frames (read `shots.hpp`, not the script).
2. For each, ask what it is made of and what it hits, then build that sound.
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
Quiet, few instruments, tied to the place (Kaiser: nylon guitar, bass, shaker, light surdo, a whistled phrase). It **stops** on a shock or before the last answer, changes for a mood (cello for fake tears), and returns for the ending.

## Levels
| | Setting |
|---|---|
| Voice | -16 LUFS, timing untouched |
| Effects | `M.vol_efeitos = -25.5` |
| Music | `M.vol_musica = -30`, and it ducks further under speech |
| Whole mix | about -14 LUFS, peak under -1.5 dB |

The mixer prints how far the voice sits above everything else, phrase by phrase. Aim for **11 dB or more in every phrase**. Tell the user the numbers and that you cannot listen, so they should.

Changing sound never needs a new picture render: mix again and copy the video stream (`-c:v copy`) with the new audio.
