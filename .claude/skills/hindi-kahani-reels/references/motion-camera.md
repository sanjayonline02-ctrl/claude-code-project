# Movement and camera

Contents: rhythm | acting | camera rule | writing it | wipes | checking

## Rhythm
Every 1-2 s: a new pose **and** a new expression. List the event frames from the word times first, then write poses to them. Events the voice names (card, fall, door) happen **on** the word or up to 3 frames before it, never after.

## Acting
- Order inside a change: eyes, then head, then body, then hands, 2-4 frames apart.
- Anticipation 4-8 frames the other way before a jump, throw or shout; overshoot after (`mola1` does it).
- Nobody freezes: background people breathe (`P0`), blink (`jhap`), and react a few frames after the hero, each with a different phase.
- Ready-made moves are in `library/base/harkat.hpp`: `daud(p, q)` running, `uchh(q, start, length, height)` jumping, `chaka` a glint for a wink, `cheez` a loose 2D object in the 3D world. Entering: run in over 12-16 frames instead of popping up.
- Weight: squash on landing, dust (`poeira`), 5-6 frames of camera shake.

## The camera rule
Position is a sum, not a list of stops:

`camera(q) = start + slow drift * q + each move * its curve`

Moves **overlap**: the next one starts 9-39 frames before the previous one ends. So the speed dips and rises but never reaches zero. Inside a shot the slowest moment should be **10-85 %** of the neighbouring peak. Near 100 % is a constant conveyor belt and feels dead. Under 10 % feels like a stop.

- A move **arrives** on the important word; it does not start there.
- Moves take 35-60 frames. Quick whips 20-35.
- Zoom changes slowly and mixes with a real move forward.
- Vary side, height and distance: low by the ground, over a shoulder, close on a face.
- Shake (`Tranco`) only on hits, .01-.03 strong, 5-7 frames.

## Short test scenes
A few seconds without voice need no captions, end card or sound: one clip, `.emendas = {}` in `historia.cpp`, one line in `scenes.tsv`. If the brief leaves out *why* something happens (what is in the letter?), choose something simple, show it, and say it was your idea.

## Writing it (`library/base/camera.hpp`)
```cpp
raah(0, 242, {
  //arrive, frames, camera position, looks at, lens
  {0,   0,  {-2.4, -4.4, 3.0}, {.2, 1.2, 1.2}, 1000},   // start
  {32,  50, {-.55, -2.25, 1.28}, {0, .15, 1.02}, 1100}, // lands on "1988"
  {60,  40, {.14, -1.62, 1.08}, {0, .15, 1.04}, 1200},
})
```
x is right, y is away from the camera, z is up, in metres. Characters are about 1.3 m tall and stand near y = 0 to 1. The camera has negative y. Framing at lens 1100: 1.9-2.2 m away = whole body with air, 1.5 m = whole body tight, 1.2 m = head to knees, 1.0 m = face and chest. Decide from the first frame how big the hero is: at least 40 % of the height, a small person in a big lawn does not stop anyone. Put the last arrival slightly after the scene's end so it is still moving into the wipe. Clips built from `raah` need `.mac = .5`.

## Wipes
```cpp
{{"A", "B", 233, 1, 0, "poste"}}   // from, to, frame, dx, dy, object
```
- Objects moving sideways (`dx`): `poste cortina tronco tronco2 trelica coluna sacos barris caixotes trigo`. Vertical (`dy`): `viga tijolo`.
- The object covers 8 frames each side, so **each clip runs 8-9 frames past the cut** at both ends, with characters still acting there.
- Choose an object that belongs to the place (curtain in a changing room, tree outdoors) and a direction that matches the camera's.

## Checking
```sh
sh library/render.sh medir NAME      # reports any place where the camera stands still
```
It prints "ok" as long as nothing stops completely, so compare the numbers yourself: slowest under 10 % of the peak usually means two moves in opposite directions; overlap them more or turn the first one's end.

**Crop check along the whole shot**, not only at arrivals: whoever is acting or reacting must be fully in frame while their line is spoken, and a gesture that carries the joke must stay visible until the words it belongs to have ended.

Then look at the frames one before, on and one after each arrival, and at each cut -4, 0, +4. A flying or rotating character needs large sprite bounds and a pivot at the body centre, or it gets cropped.
