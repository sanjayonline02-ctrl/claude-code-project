// SOUND EFFECTS - "Sindoor wala gaon": ElevenLabs sound effects (videos/sindoor/el -> public/sfx, leading silence trimmed);
// every cue starts on the exact frame of its on-screen event (stage.ts / the camera cuts); whooshes start 0.12 s before a cut.
// Mixed at 30 % of the voice level by tools/mix_sfx.py.
import {type Sfx, cue} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';
import {T} from '../../engine/core/clock';
import {w, KNOCK0} from './stage';
const fr = (f: number) => f / 30;
const L = 0.12;
const cut = (n: string, why: string, g = 0.2, s = 'whoosh_el') => cue(R[n] - L, s as any, why, g);
export const SFX: Sfx[] = [
  cue(0.0, 'sindoor_box', 'the spilled sindoor dibbi on the charpai', 0.2),
  cut('milti', 'cut to the empty courtyard and the well'),
  cut('kavya', 'cut to the lane: the bride arrives', 0.2),
  cut('saas', 'cut to the courtyard', 0.2),
  cue(fr(w('bhar', 'apni')), 'sindoor_box', 'her fingers in the sindoor dibbi', 0.22),
  cut('payal', 'cut to the clock at 12', 0.2),
  cue(T('payal', 'aangan'), 'payal', 'payal from the courtyard (she turns to the door)', 0.3),
  cue(KNOCK0(), 'knock3', 'three knocks shake the door', 0.3),
  cut('aaina', 'cut to the mirror', 0.2),
  cue(fr(w('uske', 'peechhe')), 'stinger', 'the bride appears right behind her', 0.3),
  cue(T('khoon1', 'khoon'), 'drip', 'blood drips from her maang', 0.3),
  cue(fr(w('poonch', 'kaanpte')), 'wipe', 'she wipes the sindoor off', 0.26),
  cue(R.door, 'payal', 'the bride walks away, payal fading', 0.2),
  cut('subah', 'cut to the morning', 0.2),
  cue(fr(w('flash', 'jala')), 'boom', 'the fire flares up', 0.22),
  cut('maangti', 'out of the flashback', 0.2),
  cue(T('ungli', 'Ungli'), 'drip', 'her finger is red', 0.24),
  cue(T('khoon2', 'khoon'), 'boom', 'it is blood', 0.3),
  cue(R.kuen, 'well', 'the old well creaks', 0.26),
  cue(T('kuen', 'Uski') - L, 'stinger', 'cut close: her maang is full', 0.24),
  cut('end', 'cut to the night lane', 0.2),
];
