# Freesound sounds (CC0)

Found through the Openverse API on 2026-12-27. Openverse lists all five as
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/): free for commercial use and editing, no credit needed.
Creators are listed anyway so every file can be traced to its source.

The MP3s here are Freesound's high-quality preview files, unedited, not the original uploads.

| File | Original title | Creator | Length | Source |
|---|---|---|---|---|
| `swipe_fs.mp3` | Swipe Whoosh | qubodup | 0.4 s | https://freesound.org/people/qubodup/sounds/60007 |
| `swoosh_fs.mp3` | Swosh swoosh whoosh air sound, free, high quality | qubodup | 0.5 s | https://freesound.org/people/qubodup/sounds/60026 |
| `whoosh_deep_fs.mp3` | Deep Whoosh #1 | Kinoton | 3.2 s | https://freesound.org/people/Kinoton/sounds/351256 |
| `suspense_motif_fs.mp3` | Suspense Motif | jhumbucker | 15 s | https://freesound.org/people/jhumbucker/sounds/250542 |
| `horror_ambience_fs.mp3` | Scary Horror suspense Ambiance | justinrpg | 5 min 44 s | https://freesound.org/people/justinrpg/sounds/169028 |

## Use in a video

- The three whooshes are also in `code/public/sfx/` as WAVs, levelled with `sfx_synth.py --level`. In `sfx.ts` use them
  by name: `swipe_fs`, `swoosh_fs`, `whoosh_deep_fs`.
- The two suspense beds are kept as MP3 only and are not levelled: `suspense_motif_fs` is very quiet (peak -24 dB) and
  `horror_ambience_fs` is loud (peak 0 dB). Set their level before mixing them under a voice.
