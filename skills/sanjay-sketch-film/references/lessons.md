# Lessons: check these before delivering

**Pictures**
- A figure still drawing itself at the cut appears without a head for a moment. Start its `grp` 0.4-0.6 s before the shot, or finish it early.
- Look at every cut at 4 pictures a second (`sheet.py film.mp4 start 12 4`), then at doubtful ones at 24.
- Hands: the held thing must sit in the hand at every angle. Look at it large.
- Captions and the big title at the same time look broken: use `hide`.
- On maps, town names go above the traveller, never behind (the kit does this). Do not zoom so far out that names touch.
- Erase with `S.hide`, not with a paper-coloured patch: the patch leaves old pencil lines visible.
- Every face in a scene must have a mood that fits the line being spoken.

**Sound**
- A hit that lands 0.1 s late feels wrong. Trust measured attack times.
- Joining music anywhere but on a strong beat is audible. Use the loop length and a loud beat.
- The first second needs sound at once: voice at 0.5-0.6 s, music from 0.

**Facts and people**
- Real people deserve care: no invented quotes as fact, no gore, death shown by a symbol (a fallen sword, a lamp going out).
- Say which parts are legend. Tell the user that faces are imagined.
- No real person's photo is needed; do not copy a film's or painter's picture of them.

**Working**
- Change one shot, build with `--only`. Do not draw the whole film again for one fix.
- When times move, move `shots`, `hits` and `mix.py` together: that is why the mix reads `timeline.json`.
- Finished mp4 files are 30-50 MB: send them to the user, do not commit them.
