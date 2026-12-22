// SOUND EFFECTS - "Black box": every cue starts on the exact frame of its on-screen event (taken from stage.ts / the camera
// cuts; whooshes start 0.12 s before the cut). Mixed at 30 % of the voice level by tools/mix_sfx.py.
import {type Sfx, cue} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';
import {T} from '../../engine/core/clock';
const F = (s: number) => Math.round(s * 30), fr = (f: number) => f / 30;
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));   // same frame helper as stage.ts
const L = 0.12;
const fire = w('takkar', 'takraya');
export const SFX: Sfx[] = [
  cue(fr(w('dibba', 'dibba') - 4), 'ding', 'the box in the wreck glows - he spots it', 0.25),
  cue(fr(w('naam', 'black') - 2), 'stamp', 'the BLACK BOX title pops', 0.3),
  cue(R.do - L, 'whoosh_soft', 'cut to the whole plane on the apron', 0.2),
  cue(fr(w('do', 'do') - 3), 'chime_up', 'the tail x-rays open: two boxes', 0.25),
  cue(R.cvr - L, 'whoosh', 'cut into the cockpit', 0.22),
  cue(fr(w('cvr', 'cockpit') - 2), 'pop', 'the CVR card pops', 0.28),
  cue(fr(w('fdr', 'speed') - 2), 'tick', 'SPEED gauge pops', 0.25),
  cue(fr(w('fdr', 'engine') - 2), 'tick', 'ENGINE gauge pops', 0.25),
  cue(fr(w('fdr', 'saikdon') - 2), 'pop', 'the 100s PER SECOND card pops', 0.28),
  cue(R.poonch - L, 'whoosh_soft', 'cut back to the plane tail', 0.2),
  cue(R.kyunki - L, 'whoosh', 'cut to the crash field', 0.22),
  cue(fr(w('kyunki', 'poonch') - 2), 'pop', 'the POONCH card pops', 0.28),
  cue(R.chip - L, 'whoosh_soft', 'cut to the lab bench', 0.2),
  cue(fr(w('chip', 'memory') - 2), 'click', 'MEMORY CHIP label pops', 0.25),
  cue(fr(w('kavach', 'insulation') - 2), 'pop_soft', 'the insulation layer wraps the chip', 0.25),
  cue(fr(w('kavach', 'steel') - 2), 'stamp', 'the steel shell closes around it', 0.28),
  cue(R.satana - L, 'whoosh', 'cut to the test lab', 0.22),
  cue(fr(fire + 4), 'impact', 'the box slams into the steel plate', 0.3),
  cue(fr(fire + 16), 'thud', 'the box drops to the floor intact', 0.25),
  cue(fr(w('takkar', 'gravity') - 2), 'pop', 'the 3400 G card pops', 0.28),
  cue(fr(F(44.99)), 'whoosh_soft', 'the furnace flames flare up', 0.22),
  cue(fr(w('aag', '1100') - 2), 'pop', 'the 1100 C card pops', 0.28),
  cue(fr(F(48.93) + 6), 'tick', 'the pressure gauge needle starts to climb', 0.22),
  cue(fr(w('dabaav', '6000') - 2), 'pop', 'the 6000 M card pops', 0.28),
  cue(R.samudra - L, 'whoosh', 'cut under the sea', 0.22),
  cue(fr(F(55.4)), 'thud', 'the box lands on the seabed', 0.25),
  cue(fr(w('beacon', 'jaag') - 2), 'ding', 'the beacon light starts blinking', 0.25),
  cue(fr(w('beacon', 'ping') - 2), 'chime_up', 'the first ping ring goes out', 0.22),
  cue(fr(w('beacon', '30') - 2), 'pop', 'the 30 DIN card pops', 0.28),
  cue(R.search - L, 'whoosh_soft', 'cut to the search ship', 0.2),
  cue(R.kahani - L, 'whoosh_soft', 'cut to the read-out desk', 0.2),
  cue(fr(w('kahani', 'aakhri') - 2), 'click', 'the laptop screen lights with the waveform', 0.25),
  cue(R.sabak - L, 'whoosh', 'cut to the apron', 0.22),
  cue(fr(w('sabak', 'surakshit') - 2), 'pop', 'the SABAK card pops', 0.28),
  cue(R.twist - L, 'whoosh_soft', 'cut back to the wreck', 0.2),
  cue(fr(w('twist', 'black', 2) - 2), 'buzz_wrong', 'BLACK crossed out - NAHI!', 0.25),
  cue(fr(w('orange', 'orange') - 2), 'ding', 'ORANGE card pops, the box glows orange', 0.28),
];
