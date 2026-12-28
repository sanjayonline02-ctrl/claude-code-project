# Characters, expressions, hands, sets

Contents: cast | face shapes | expressions | new character | poses | sets and props

## Cast (each in `library/characters/`)
| Function | Who | Eyebrow / eye / mouth |
|---|---|---|
| `amma` | chai-wali dadi, pink saree | kamaan / badam / hont |
| `chhotu` | naughty schoolboy, spiky hair | motti / gol / daant |
| `bhola` | round milkman, green turban | jhaadi / chhoti / moonchh |
| `kaiser` | curly-haired footballer | lehar / lambi / safed |
| `don` | heavy club owner, gold chain, dark glasses | patti / goli / sona |
| `referee` | thin, bald, whistle | dhaaga / gol / saada |
| `coach` | short, round, tracksuit | motti / goli / saada |
| `doctor` | white coat, big glasses | kamaan / gol / saada |
| `fan` | three different fans, chosen by `p.rang` 0/1/2 | each different |
| `guard` | square bodyguard | motti / chhoti / saada |

**Look in the engine before drawing**: `skills/historias-em-codigo/referencias/PECAS.md` lists what is ready, for example `Emu` and `bando` (a flock), `caminhao` truck, `trigo` wheat, `cerca` fence, `arvore` trees, `confete`, `poeira`. `grep` the name in `cpp/` and `modelos/` for a usage example. Reusing these objects is fine. Copying the shots, script or ending of the sample films (`modelos/otis`, `modelos/emus`) is not: if the user picks one of those two stories, tell them a sample film of it already exists and stage it differently.

Reuse a cast member if one fits. A new person needs a **combination of three shapes nobody in the same video has**, plus a silhouette you can tell apart in black.

## Face shapes (`Shakl`)
- Eyebrow: `kamaan` arch, `motti` thick, `jhaadi` bushy, `lehar` wavy, `patti` flat bar, `dhaaga` thread-thin
- Eye: `badam` almond, `gol` round, `chhoti` small, `lambi` tall, `goli` dot-like
- Mouth: `hont` lips, `daant` teeth, `moonchh` moustache, `safed` bright smile, `sona` gold tooth, `saada` plain

**Animals**: the face system is made for people. Keep separate eyebrows and eyes (they carry the feeling) and add a beak or muzzle as a new mouth shape in `parts/mouths.hpp`, with at least closed, open and smiling versions.

## Expressions (`library/parts/expressions.hpp`)
Six basics every character sheet shows: `shaant` neutral, `khush` happy, `gussa` angry, `darr` scared, `udaas` sad, `shak` suspicious.

More: `hairaan` surprised, `ghamand` smug, `jalan` jealous, `laalach` greedy (drools), `lalchi` greedy without drool, `jal_gaya` burnt tongue, `thahaka` roaring laugh, `aankh_maar` wink, `jhootha_dard` fake pain, `jhaank` peeking with one eye, `chupi_khushi` sad outside and happy inside, `dahad` roar, `pighla` heart melted, `zor` running strain.

One expression is one line: `{brow L, brow R}, {eye L, eye R}, {mouth}, red cheeks, tears, sweat`. Brow is `{lift, tilt, curve}` (positive tilt = angry). Eye is `{type, look x, look y, size}`. Making the left and right sides different is what makes `shak`, `jhaank` and `aankh_maar` funny.

Exaggerate. If you cannot read it at 540x960 in half a second, push it further.

## New character
1. Copy the nearest file in `library/characters/` (all from the Kaiser set use the good hands), and change `Shakl`, hair, clothes, build.
2. Units: 1 = one head width, feet at y = 0, up is negative, head centre near y = -2.3. About 3.2 heads tall.
3. Draw back to front: far arm, legs, clothes, head, near arm, then `bahar(c)` last.
4. Draw parts with `cheia(c, path, paint)` for the thin inner line. Fabric uses `kapda({light, colour, shade})` so there is light on one side.
5. Arms: `bazu(...)` (sleeve joined to the shoulder, white hand). `baanh` is the old arm, kept only for the approved chai-tapri trio.
6. Support `p.vira` (0 front, 1 three-quarter) so one file gives both views.
7. Show a sheet: six basics, front and three-quarter, with eyebrow/eye/mouth also exported alone. `sh library/render.sh sheets` does it, `SIRF=name` in front builds only that one. Add the character to `library/sheets/characters.cpp` (include + one row; the last number is the full height with hat, too small crops the hat). A moustache drawn in the character's own file is not in the separate mouth picture.
8. Hats: raised eyebrows slide under a brim. Use a small `Shakl` lift and a higher brim, and check `darr` and `hairaan`. A moustache needs the same check against the open mouth and the pupils.
9. Register it in `library/README.md` and `library/catalog.json`; mark it as waiting for approval until the user has seen it.

## Poses
`Mudra p = P0(q)` is a breathing neutral pose. Then:
- `bhav(p, q, "shaant", 129, "hairaan")` changes the expression at frame 129 with a bounce and a small squash.
- `haath(p, elbowL, handL, elbowR, handR, u)` moves both arms to a pose. Useful spots: hand on chest `{±.14, -1.24}`, on hip `{±.34, -.92}`, raised `{±.66, -1.95}`, hanging `{±.40, -.86}`. Elbows go further out than hands.
- `mola1(q, a)` is a spring starting at frame a; `sobe(q, a, d)` is a smooth ramp over d frames.
- `ghumao(p)` turns to three-quarter view; `p.pE`/`p.pD` lift a foot; `p.jhuk` leans the body, `p.tilt` the head.
- `mila(a, b, u)` blends two poses. Always blend when the body changes: a jump from one pose to another looks like a missing frame.
- `p.E` / `p.D` draw something in the left / right hand at the hand's position, so it cannot float.
- The prop is painted over the hand. To look held, redraw the hand on top with `panja`.
- Pointing: `ungli(c, h, {dx, dy})` in `p.D` / `p.E` draws a closed fist with one finger. A white bar over an open hand reads as a cigarette.
- Something that must be read on a phone (stamp, card) goes near the lens for a moment, 50-60 % of the width: see `naya` and `cardPaas` in `scenes/kaiser/shots.hpp`.
- Held in **both** hands (letter, newspaper): `p.E` is painted before the right arm, so the right sleeve would cover it. Draw the prop in `p.D`, then redraw both hands with `panja`. Hand positions in `haath` get each character's own offset (`dy` in its file: Kaiser -.26, coach -.06, guard -.40 and x × 1.15); add it when you compute the second hand.
- Running, jumping and glints: `library/base/harkat.hpp`.
- `rakho3(Q, q, position, size, character, p, mirrored)` puts the character in the scene. Size about .50.

## Sets and props
Objects are 3D (`library/objects/`) and props in the hand are 2D (`library/props/`); see `library/README.md`. For a set:
- Give it something near the lens, something in the middle, something far, and one living thing (crowd, flag, grass, smoke).
- Build walls taller and wider than you think: the camera moves, and sky over a room wall gives it away.
- Keep furniture away from the hands and check it at the widest camera position.
- Dark rooms still need the face lit: check the draft on a phone-sized image.
