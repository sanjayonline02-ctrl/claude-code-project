// SOUND EFFECTS - "Aakhri local train": every cue starts on the exact frame of its on-screen event (taken from stage.ts / the
// camera cuts; whooshes start 0.12 s before the cut). Mixed at 30 % of the voice level by tools/mix_sfx.py.
// Extra library files (synthesised by videos/train/sfxsynth/synth.py): horn (the local's horn), flicker (tube lights stutter).
import {type Sfx, cue} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';
import {T} from '../../engine/core/clock';
import {w, OUTS} from './stage';
const fr = (f: number) => f / 30;
const L = 0.12;
const cut = (n: string, why: string, g = 0.2, s: 'whoosh_soft' | 'whoosh' = 'whoosh_soft') => cue(R[n] - L, s, why, g);
const O = OUTS();
export const SFX: Sfx[] = [
  cue(T('hook', 'Aakhri') + 0.1, 'horn', 'the camera finds the last local standing at the platform', 0.24),
  cut('dibba', 'cut inside the empty last coach'),
  cut('chadha', 'cut to the platform: Ravi sprints for the door'),
  cut('aadmi', 'cut to the man behind the newspaper'),
  cut('earphone', 'cut to Ravi with his phone'),
  cut('station1', 'cut behind him at the window'),
  cut('light1', 'cut to the whole bay'),
  cue(fr(O[0][0] - 7), 'flicker', 'the tube lights stutter and go out', 0.26),
  cue(fr(O[0][1]), 'click', 'the lights come back on', 0.22),
  cut('paas1', 'cut to the man, one seat closer'),
  cut('station2', 'cut to the window'),
  cue(fr(O[1][0] - 7), 'flicker', 'the lights stutter and go out again', 0.26),
  cut('saamne', 'lights back: the newspaper right in front of him', 0.22, 'whoosh'),
  cut('ghutne', 'cut low on the newspaper'),
  cut('nazar', "cut to Ravi's face"),
  cue(T('nazar', 'Taareekh') - L, 'whoosh_soft', 'cut to his point of view: the date', 0.2),
  cut('khabar', 'cut to the headline'),
  cut('tasveer', 'cut to the photo'),
  cue(T('tasveer', 'Tasveer', 2) - 0.15, 'impact', 'the camera pushes in on the photo: it is Ravi', 0.26),
  cut('utha', 'cut down the aisle'),
  cue(T('utha', 'utha,') + 0.35, 'thud', 'he jumps up and starts to run', 0.22),
  cut('rukna', 'cut to him at the open door'),
  cut('stations', 'a platform flies past the open door', 0.26, 'whoosh'),
  cut('aakhri', 'cut close on him'),
  cue(fr(O[2][0] - 7), 'flicker', 'the lights stutter - and go out, the last time', 0.28),
  cue(fr(O[2][1]), 'impact', 'the lights come back: the man stands right behind him', 0.28),
  cue(fr(w('peeche', 'peechhe') + 6), 'swish', 'Ravi turns round', 0.22),
  cut('neeche', 'cut over his shoulder to the newspaper'),
  cue(T('neeche', 'Akhbaar') + 0.3, 'paper', 'the newspaper starts to come down', 0.26),
  cut('chehra', 'cut to the man'),
  cue(fr(w('chehra', 'Ravi')), 'chime_down', "Ravi's own face, smiling", 0.24),
  cut('subah', 'cut to the next morning'),
  cut('photo', 'cut to the front page on the seat'),
  cut('harraat', 'cut: night again, the platform clock'),
  cue(T('harraat', 'local') + 0.1, 'horn', 'the camera finds the last local again', 0.24),
  cut('seat', 'cut inside: someone on the seat opposite'),
];
