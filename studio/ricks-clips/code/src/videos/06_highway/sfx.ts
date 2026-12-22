// SOUND EFFECTS - "Highway ki lift": every cue starts on the exact frame of its on-screen event (taken from stage.ts / the camera
// cuts; whooshes start 0.12 s before the cut). Mixed at 30 % of the voice level by tools/mix_sfx.py.
import {type Sfx, cue} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';
import {T} from '../../engine/core/clock';
const F = (s: number) => Math.round(s * 30), fr = (f: number) => f / 30;
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));   // same frame helper as stage.ts
const L = 0.12;
const cut = (n: string, why: string, g = 0.2, s: 'whoosh_soft' | 'whoosh' = 'whoosh_soft') => cue(R[n] - L, s, why, g);
export const SFX: Sfx[] = [
  cut('ramu', 'cut to the truck coming down the road'),
  cue(7.2, 'car_horn', 'the truck honks as it comes at us, headlights on', 0.2),
  cut('saal', 'cut in through the windscreen'),
  cut('aurat', 'cut to his view down the road'),
  cut('suit', 'cut close on her'),
  cut('akeli', 'cut to Ramu frowning'),
  cut('rok', 'cut wide on the braking truck'),
  cue(24.25, 'slide', 'the truck brakes to a stop beside her', 0.2),
  cut('kahan', 'cut to the cab window'),
  cut('seat', 'cut: she is in the back seat'),
  cut('sheesha', 'cut to the rear-view mirror'),
  cue(fr(w('sheesha', 'chehra') - 2), 'chime_down', 'the push lands on the mirror: no face under the dupatta', 0.2),
  cut('thand', 'cut back to the windscreen'),
  cue(fr(w('thand', 'thand') - 4), 'swish', 'frost creeps over the windscreen', 0.2),
  cue(fr(w('thand', 'band')), 'click', 'the radio goes dead by itself', 0.3),
  cut('board', 'cut to the SONPUR board'),
  cue(49.25, 'slide', 'the truck stops at the board', 0.2),
  cut('lo', 'cut to the windscreen'),
  cut('jawab', 'cut: no answer'),
  cut('khaali', 'cut: the back seat is empty', 0.22, 'whoosh'),
  cut('dupatta', 'cut close on the wet dupatta'),
  cue(60.3, 'tick', 'a drop falls from the dupatta', 0.2),
  cue(61.6, 'tick', 'another drop falls', 0.2),
  cut('dhaba', 'cut to the dhaba'),
  cut('boodha', 'cut to the old man'),
  cut('pehle', 'cut to the flashback road'),
  cut('hadsa', 'cut: lights come up behind her'),
  cue(76.1, 'car_horn', 'the car behind her honks, lights growing', 0.2),
  cue(fr(w('hadsa', 'accident')), 'impact', 'the white flash', 0.22),
  cut('ghar', 'cut to her house in Sonpur'),
  cue(fr(w('ghar', 'pahunch')), 'chime_down', 'the lamp in her window goes out', 0.2),
  cut('harsaal', 'cut back to tonight'),
  cue(87.45, 'whoosh', 'a car sweeps past her without stopping', 0.2),
  cut('ant', 'cut to the dhaba yard'),
  cut('koi', 'cut to the back-seat window', 0.22, 'whoosh'),
  cue(fr(w('koi', 'koi') - 2), 'thud', 'the push lands on the faceless hood', 0.2),
];
