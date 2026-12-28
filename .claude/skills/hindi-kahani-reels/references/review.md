# Critique: two rounds at most

The user wants honest, picky feedback before the final, and also wants it to end. Two rounds, then deliver and say what is left.

## Round 0: yourself
```sh
python3 SKILL/scripts/zoom.py library/scenes/NAME out.png 4 A/150:130:140:270 B/290:60:200:300
```
Each item is `CLIP/frame:x:y:width` in 540x960 pixels. Zoom on faces, hands, feet and held objects at every event frame, fix the ugliest thing first, look again.

## Round 1: other eyes, at the same time
Use separate agents when the user has asked for agents or for a multi-agent review; otherwise do the four passes yourself, one at a time. Give each agent the draft video, the frame folder, `scenes.md` and `words.tsv`. They only report; they don't edit files.

1. **Grumpy animation director** - "Tum 30 saal ke chidchide animation director ho. Kuch bhi pasand nahi aata. Har shikayat ke saath frame number aur theek karne ka tareeka do." Weight, poses, dead moments, camera, staging.
2. **Sync** - every caption against its word, every named event against its frame, lip sync, length.
3. **Story and hook** - first 2 s without sound, whether each picture says what the voice says, whether the ending lands.
4. **Drawing** - outlines, hands, sleeves, feet, cropping, things passing through each other, caption collisions, text spelling.

Ask each for: frame, what is wrong, how bad (must fix / should fix / taste), the smallest fix. At most 8 items each.

## Fixing
Merge duplicates and **check each complaint on the frame yourself**, because reviewers misread stills. Fix every "must", then the cheap "should". A taste note that contradicts something the user asked for loses. Re-render only the scenes touched: `sh library/render.sh rascunho NAME --so B,F`.

## Round 2
Same reviewers, only the fixed scenes plus "did this break anything?". Fix what is left, stop, and send the draft with three short lists: fixed, not fixed and why, needs your eye.
