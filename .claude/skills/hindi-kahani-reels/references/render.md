# Rendering

Still frames: `prova` deletes the previous stills, so zoom before the next run. 6 or 12 frames fill the sheet.

```sh
sh library/render.sh prova NAME A:20,60 B:150     # a few frames -> scenes/NAME/prova.jpg (seconds)
sh library/render.sh medir NAME                    # does the camera ever stop?
sh library/render.sh som NAME                      # mix voice + effects + music
sh library/render.sh rascunho NAME                 # half size, whole film
sh library/render.sh final NAME --fps 24           # 1080x1920
sh library/render.sh final NAME --fps 24 --so F,H  # redo only these scenes
```

- Compiled optimised, on all cores: `render.sh` renders one frame per core, faster than several cores on one frame. To leave the computer usable, set `NUCLEOS=6` in front.
- It resumes after a crash with the same command. Changing `--fps` clears that mode's frames, since the frame numbers mean different moments.
- After the full film, each scene is written to `scenes/NAME/alag/<mode>/`, following `scenes.tsv` (`name  first frame  frame after the last`, in 30ths of a second).
- Kaiser measured on 4 cores: about 1 s per draft frame. The final took 5335 s for 880 frames (about 6 s per frame, 1.5 hours for 36.7 s of film). Run it in the background, and do not edit any library `.hpp` until it ends.
- About 1.5 GB of frames per 40 s film. After approval, `_obra/` can go; ask first.

**Frame rate.** Scene code counts `q` in 30ths of a second. At 24 fps the engine asks for q = 0, 1.25, 2.5 ... so functions must take **`double q`**; an `int q` makes motion judder. Never make 24 fps by dropping frames from a 30 fps video.

## Before sending
1. `ffprobe`: 1080x1920, right frame rate, length = voice + 3 s, H.264 + AAC.
2. Contact sheet every half second; look at all of it.
3. Each cut at -4, 0, +4 frames.
4. Loudness about -14 LUFS, peak below -1 dB.
5. Send the video, then commit code, captions and notes. Videos and `_obra/` stay out of git. If the repo is public, never commit frames from someone else's video.
