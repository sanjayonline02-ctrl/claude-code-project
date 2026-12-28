# Library: characters, objects aur scenes (C++)

Har character aur har cheez apni alag file me hai. Sab kuch original hai, code se bana hua.

| Folder | Kya hai |
|---|---|
| `characters/` | `amma`, `chhotu`, `bhola`: ek file = ek character. Kaiser ki kahani ke: `kaiser`, `don`, `referee`, `coach`, `doctor`, `fan` (3 alag log), `guard` |
| `parts/` | `eyebrows`, `eyes`, `mouths` alag files; `expressions` me har bhaav ke numbers; `head`, `face` jodte hain |
| `objects/` | 12 cheezein 3D me: deewar, chhat, zameen, counter, shelf, takhti, bulb, maala, matka, kulhad, bharni, peti. Kahani ke set: `maidan`, `darshak` (uchhalti bheed), `stadium` (goal, jhanda, batti, scoreboard, bench, jaali), `kamra` (locker room, office, balcony) |
| `props/` | haath me pakadne wali 2D cheezein: ketli, kulhad_haath, dhaar, bhaap, `khel` (card, football, contract, kalam, kanghi, juice), `jhagda` (dhool ka gola) |
| `base/` | `outline` (bahar moti, andar patli line), `pose` (haath, jhukaav, 3/4 view, animation helpers, `bole` = awaaz se muh), `body` (kapde, dhad, taangein, `bazu` = judi hui aasteen aur safed haath), `camera` (`raah`: camera jo kabhi nahi rukta), `asli` (recording se tukde kaat kar sound), `harkat` (`daud` daudna, `uchh` uchhalna, `chaka` chamak) |
| `scenes/chai-tapri/` | manzoor kiya hua scene: 8 shots, 12 s, 1 se 2 s ka har shot |
| `scenes/kaiser/` | Carlos Kaiser: 8 scenes, 36.7 s, har scene me ek lagataar camera, awaaz ke shabdon se bandha. Pehle `python3 .claude/skills/hindi-kahani-reels/scripts/sync.py videos/kaiser library/scenes/kaiser --card 3.067` (captions, muh, awaaz), phir `sh library/render.sh som kaiser` (music aur sound), phir `sh library/render.sh rascunho kaiser` |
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
- **Naya character**: apni file, aur `Shakl` me teen shapes. Bhaunh: `kamaan motti jhaadi lehar patti dhaaga`. Aankh: `badam gol chhoti lambi goli`. Muh: `hont daant moonchh safed sona saada`.

## Credit
Engine "Histórias em código", Copyright (c) 2026 LABS, github.com/paullabs. Free use, monetised videos bhi; bechna mana hai. Niyam: `skills/historias-em-codigo/LICENSE`. `objects/peti.hpp` ki peti aur laaltern, aur ped/ghar/baad engine ke apne objects hain.
