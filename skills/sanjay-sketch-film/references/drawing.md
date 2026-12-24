# Drawing: the kit and the rules of the three looks

Contents: 1 Page and shots · 2 Pen · 3 People · 4 Things and places · 5 Split-screen and words · 6 Map · 7 Colours and rules

## 1. Page and shots

The page is 1080 x 1920. `film.js` calls `start({ shotName(t, k) {...} })`; `t` is film time in seconds and every shot must draw any moment on its own (no memory between frames, no `Math.random`). `k` holds:

- `k.S` the pen, `k.u` a plain canvas for screen graphics, `k.H` the hits, `k.TL` the timeline, `k.a`/`k.b` start and end of the shot, `k.p` 0..1 through it, `k.C` colours.
- `k.shake = k.pulse(t, hitOrList, decay)` then `k.cam(t, x, y, zoom, turn)`. Call `k.cam` first in every sketch shot: it places the page under the camera. `k.whip(t)` as the x gives the usual cut, a fast slide from the right.
- `k.ui(f)` draws after the paper, clean and without grain: chips, clocks, titles.
- Return the paper: `{ paper: DARK | NIGHT | RED (leave out for cream), vig: .2, flash: 0..1 }`; the three colours come from `./engine.js`. Return `null` for a map shot.

Import helpers from `./pen.js`: `lin(t,a,b)` 0..1 clamped, `io` smooth, `out`, `inn`, `back` overshoot, `mix(a,b,k)`, `cl(v,lo,hi)`, `nz(t,seed)` smooth noise.

## 2. Pen (`k.S`)

- `S.grp('unique name', p, () => {...})` draws its content on: p 0 = nothing, about .5 = pencil line, 1 = coloured. Use `lin(t, k.a - .4, k.a + .9)`: starting before the cut means something is already there on the first frame.
- `S.at(x, y, scale, f, { r: turn, fx: -1 to mirror, sy })` moves and scales.
- `S.shape(path, fill, { sh: shadow path, shc: shadow colour, w: line weight, line: colour or null, a })` filled shape with pencil outline; the colour sits a little off the line. Always give big shapes a shadow side (right).
- `S.line(path, w, colour)`, `S.dot(x, y, r, fill, {})`, `S.flat(path, fill, a)` no outline, `S.block(path, fill, a)` a colour patch, `S.clip(path, f)`, `S.hide(S.pts(path))` erases what is below, `S.text(txt, x, y, size, { font: 'Kalam' | 'Caveat', al, col, r })`.
- Paths are SVG with **M L C Q Z and a**, large and small letters. Coordinates are around the thing's own zero point.

## 3. People

`person(S, options)` from `person.js`: front view, feet at 0,0, 560 high. `S.at(540, 1330, 1.7, () => person(S, {...}))` is a hero, .9 a crowd member.

- `dress`: `kurta` `shirt` `coat` (uniform, suit) `sari` `robe` `shawl` (bare chest, dhoti). Colours `top`, `bottom`, `trim`, `blouse`, `shoes`, `belt`.
- `hat`: `turban` `topi` `veil` `crown` `cap` `helmet` + `hatCol`. `hairdo`: `short` `side` `long` `bun` `bald` + `hair` colour. `tache: true | 'big'`, `beard`, `glasses`, `bindi`, `tilak`, `rings`. `skin`, `headSize` 1.35 for a child.
- `mood`: `calm` `happy` `sad` `angry` `shout` `shock`. `blink` 0..1.
- Arms `L`, `R` = `[upper, bend]` in radians: `[.22,.1]` hanging, `[1.57,0]` sideways, `[2.4,.4]` raised. `holdL`/`holdR`: `S => ...` drawn in the hand. `walk: t * 8` walks.
- `head(S, options)` alone, about 180 high: scale 3-4 for a close-up.

For the hero, add two or three things only they have (a stick, a book, a scarf) in `film.js` on top of `person`. That is what makes them recognisable.

Rani and riders from `rani.js`: `front(S, mood, raisedArm)`, `side`, `back`, `headFront`, `mount(S, { legs, rider, m, sw })` a horse with rider, moods `shaant krodh dukh josh`; `sword(S,x,y,turn,scale)`, `shield`.

## 4. Things and places

`scenery.js`: `band` (warm colour patch), `sun moon stars birds hills floor shadow sea(S,t,y) tree palm hut house fire crowd(S,t,y,{raise,hold}) book newspaper(S,x,y,s,headline)`.
`props.js`: `wall flag fort gwalior soldier(S,phase) cannon(S,recoil) boom(S,x,y,u 0..1) bigHand(S) raja garland lamp boy letter stamp(S,x,y,'words',u 0..1,turn,colour,size) general quill bowed hussar`; colours in `K`.
`k.` helpers: `rays(x,y,colour,alpha,radius,turn)` `petals(t)` `speed(t)` `dust(t,x,y,dir)` `ground(x0,x1,y)`.

Draw what is missing the same way: 3-6 shapes, one shadow each, a few thin lines. Look at it large before using it.

## 5. Split-screen and words

- `k.cells(t, GRID3 | GRID4 | GRID5, times, [ (w,h) => {...}, ... ])` cream picture cells; each `(w,h)` draws from the middle of its cell. Return `{ paper: DARK, vig: .1 }`. Grids are lists of `[x,y,w,h]` in `graphics.js`; make your own freely, straight edges, 16 px gaps, nothing below y 1440.
- `k.clockCell(box, value, { total, unit: 'दिन', label, pre: 'T−' })` a cell with a big countdown; `k.clock(756, 30, value, { total })` small one top right, which can run on through later shots.
- `k.chip(x, y, 'CAM 1', 'name')` label in a cell corner. `k.shatter(t, h, box, (w,h) => ...)` a cell breaks into falling pieces.
- `k.slam(t, h, 'word', 540, 420, 200)` one huge word. `k.title(t, h, 'Big name', 'small line')` the ending.
- Only true numbers in the countdown. All of these except cells and shatter go inside `k.ui(() => ...)`.

## 6. Map

`relief.py` makes the ground from real heights. Then

```js
map(t, k) { k.mapShot(t, { stops: [['pin', 'Name', '12 मार्च'], ...], name: 'chip text', sprite: S => person(S, {...}), size: .5, z: [4.6, 3.1] }); return null; }
```

`z` is camera distance from start to end (small = near). For a horse use `size: .36` and a wider `back` path. Three or four stops, 3-5 s. Credit line for the video description: **Map relief: Terrain Tiles (Mapzen/Tilezen, on AWS Open Data); SRTM/GMTED2010 data courtesy of the U.S. Geological Survey; ETOPO1 from NOAA.**

## 7. Colours and rules

Sketch: paper `#F3EADB`, pencil `#43362E`, light line `#A8998A`, coral `#DC6A4C`, mustard `#F1C04F`, red `#C8453A`, gold `#E3A93A`, green `#6E8B63`, blue `#6E8FA6`, skin `#D59B6E`/`#B5764E`. Never pure black or pure white. Lines shiver 8 times a second; that is the hand-made feeling.
Screen: near-black `#06080A`/`#0B0E11`, orange `#FF5B1F`, white `#F2F5F7`, grey `#7C878D`. Hard corners, no gradients, no glass effects.
Paper changes with the mood: cream for normal, night blue for secrets and flight, deep red for one moment of rage only.

- Captions are drawn for you at y 1474: 84 px, the spoken word in mustard. Keep faces and hands above 1440 and nothing important below 1640 or above 110, where apps put their buttons.
- One thing to look at in each shot. The eye should land in the same area across a cut.
- Something moves in every frame: camera drift, cloth, dust, a blink.
