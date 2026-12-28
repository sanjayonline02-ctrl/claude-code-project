# Library: characters, objects aur scenes (C++)

Har character aur har cheez apni alag file me hai. Sab kuch original hai, code se bana hua.

| Folder | Kya hai |
|---|---|
| `characters/` | `amma`, `chhotu`, `bhola`: ek file = ek character |
| `parts/` | `eyebrows`, `eyes`, `mouths` alag files; `expressions` me har bhaav ke numbers; `head`, `face` jodte hain |
| `objects/` | 12 cheezein 3D me: deewar, chhat, zameen, counter, shelf, takhti, bulb, maala, matka, kulhad, bharni, peti |
| `props/` | haath me pakadne wali 2D cheezein: ketli, kulhad_haath, dhaar, bhaap |
| `base/` | `outline` (bahar moti, andar patli line), `pose` (haath, jhukaav, 3/4 view, animation helpers) |
| `scenes/chai-tapri/` | manzoor kiya hua scene: 8 shots, 12 s, 1 se 2 s ka har shot |
| `sheets/`, `previews/` | character sheets, transparent PNG, object photos |
| `estilo.md` | style ke saare numbers |
| `catalog.json` | poori list |

## Chalana
```sh
sh library/render.sh prova chai-tapri S3:125 S8:345   # kuch frames
sh library/render.sh final chai-tapri                 # 1080x1920 video
sh library/render.sh sheets                           # character sheets + PNG
sh library/render.sh sheets-objects                   # object photos
```
Chahiye: C++20 compiler (g++ par test hua) aur FFmpeg. Engine: `skills/historias-em-codigo`.

## Naye scene me use karna
```cpp
#include "../../characters/amma.hpp"
#include "../../objects/all.hpp"
Mudra p = P0(q); bhav(p, q, "shaant", 20, "gussa");   // frame 20 par gussa, bounce ke saath
ghumao(p);                                            // teen-chauthai view (hatao to saamne se)
poe(Q, q, V3(0, 0, 0), .50, amma, p);                 // jagah, size, character
```

- **Naya expression**: `parts/expressions.hpp` me ek line (bhaunh, aankh, muh).
- **Naya character**: apni file, aur `Shakl` me teen shapes. Bhaunh: `kamaan motti jhaadi`. Aankh: `badam gol chhoti`. Muh: `hont daant moonchh`.

## Credit
Engine "Histórias em código", Copyright (c) 2026 LABS, github.com/paullabs. Free use, monetised videos bhi; bechna mana hai. Niyam: `skills/historias-em-codigo/LICENSE`. `objects/peti.hpp` ki peti aur laaltern, aur ped/ghar/baad engine ke apne objects hain.
