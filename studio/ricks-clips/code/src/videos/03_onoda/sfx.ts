// SOUND EFFECTS - "Onoda": every cue starts on the exact frame of its on-screen event (taken from stage.ts / the camera cuts;
// whooshes start 0.12 s before the cut). Mixed at 30 % of the voice level by tools/mix_sfx.py.
import {type Sfx, cue} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';
import {T} from '../../engine/core/clock';
const F = (s: number) => Math.round(s * 30), fr = (f: number) => f / 30;
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));   // same frame helper as stage.ts
const L = 0.12;
export const SFX: Sfx[] = [
  cue(fr(w('hook', 'aadmi') - 2), 'pop_soft', 'Onoda crosses his arms and faces us', 0.25),
  cue(fr(F(5.3)), 'pop', 'the 1944 card pops beside the LUBANG ISLAND sign', 0.3),
  cue(R.sent - L, 'whoosh_soft', 'cut to the landing boat', 0.2),
  cue(fr(w('order', 'Order') - 2), 'paper', 'the ORDER paper pops in the major\'s hand', 0.25),
  cue(fr(F(22.42) + 3), 'paper', 'the WAR OVER newspaper pops over the beach', 0.3),
  cue(T('warend', 'diya.') + 0.1, 'chime_down', 'push in on the newspaper as the sentence ends', 0.2),
  cue(fr(F(27.5)), 'paper', 'leaflets start falling from the sky', 0.25),
  cue(29.2, 'paper', 'more leaflets flutter down past the soldiers', 0.2),
  cue(fr(F(32.69)), 'paper', 'the leaflet pops up in his hand', 0.25),
  cue(fr(w('reads', 'chaal')), 'paper', 'he tears the leaflet in two', 0.3),
  cue(R.years - L, 'whoosh_soft', 'cut to the camp', 0.2),
  cue(fr(F(37.43)) + 0.3, 'tick', 'the year plank starts counting up', 0.25),
  cue(fr(w('saathi', 'Ek') + 12), 'pop_soft', 'a comrade walks off with his hands up (surrender)', 0.25),
  cue(fr(F(43.9)), 'thud', 'the first helmet grave pops up on the trail', 0.25),
  cue(R.akele - L, 'whoosh_soft', 'cut back to the camp, Onoda alone', 0.2),
  cue(fr(w('akele', 'Kele') - 1), 'pop', 'bananas and coconuts pop in by the hut', 0.25),
  cue(R.villagers - L, 'whoosh_soft', 'cut to the village (sepia)', 0.2),
  cue(T('villagers', 'gayi.') + 0.15, 'chime_down', 'the grieving villagers as the sentence ends', 0.2),
  cue(R.y74 - L, 'whoosh', 'cut to Suzuki\'s camp at dusk', 0.25),
  cue(fr(w('y74', '1974')), 'pop', 'the 1974 card pops by the tent', 0.3),
  cue(fr(w('y74', 'pahuncha') - 3), 'pop_soft', 'Suzuki bounces happily by his tent', 0.25),
  cue(fr(w('mile', 'mil') - 24), 'swish', 'Onoda steps out of the jungle', 0.25),
  cue(fr(w('mile', 'mil') - 2), 'thud', 'Suzuki jumps back in shock', 0.25),
  cue(fr(w('bole', 'main') - 3), 'pop_soft', 'Onoda crosses his arms: "main nahi hatunga"', 0.25),
  cue(R.lauta - L, 'whoosh', 'cut to the Tokyo bookshop', 0.25),
  cue(fr(w('lauta', 'commander') - 2), 'pop_soft', 'the old commander looks up, surprised', 0.25),
  cue(R.pahunche - L, 'whoosh_soft', 'cut to golden hour at the camp', 0.2),
  cue(fr(w('pahunche', 'order') - 2), 'paper', 'the final ORDER pops in the old commander\'s hand', 0.3),
  cue(fr(w('pahunche', 'Mission') + 2), 'impact', 'Onoda reels in shock: "Mission khatm"', 0.3),
  cue(fr(w('rifle', 'rakh') + 6), 'thud', 'the rifle lands on the ground', 0.3),
  cue(fr(w('end', 'zinda') - 3), 'chime_up', 'Onoda stands proud at sunset', 0.2),
];
