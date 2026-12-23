// SOUND EFFECTS - "CCTV ki ladki": every cue starts on the exact frame of its on-screen event (taken from stage.ts / the
// camera cuts; whooshes start 0.12 s before the cut). Mixed at 30 % of the voice level by tools/mix_sfx.py.
// Extra library files (synthesised): static, static_short (feed / radio break-up), knock (fist on the door), latch (metal bolt).
import {type Sfx, cue} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';
import {T} from '../../engine/core/clock';
import {w, CUT_KHAALI, SEEN8, GLITCH_END} from './stage';
const fr = (f: number) => f / 30;
const L = 0.12;
const cut = (n: string, why: string, g = 0.2, s: 'whoosh_soft' | 'whoosh' = 'whoosh_soft') => cue(R[n] - L, s, why, g);
export const SFX: Sfx[] = [
  cut('guard', 'cut inside to the guard at his desk'),
  cut('screens', 'cut behind him to the monitor wall'),
  cue(fr(w('hila', '1')), 'tick', 'the red ring lights up around screen 1', 0.22),
  cut('ladki', 'cut to the CAM 1 feed', 0.22, 'whoosh'),
  cut('wireless', 'cut to him grabbing the wireless'),
  cue(fr(w('wireless', 'wireless')), 'click', 'he keys the wireless at his mouth', 0.22),
  cut('khar', 'cut behind him'),
  cue(fr(w('khar', 'udhar')), 'static', 'the screens break up into static, the tube light stutters', 0.26),
  cut('khaali', 'cut back over his shoulder'),
  cue(fr(CUT_KHAALI()) - L, 'whoosh_soft', 'cut to the CAM 1 feed: the hall is empty', 0.2),
  cut('cam3', 'cut to the CAM 3 feed'),
  cut('cam5', 'cut to the CAM 5 feed'),
  cut('cam7', 'cut to the CAM 7 feed'),
  cut('saans', 'cut to his face', 0.22, 'whoosh'),
  cut('paas', 'cut to screen 3'),
  cue(T('paas', 'wo') - L, 'swish', 'the camera hops to screen 5', 0.2),
  cue(T('paas', 'paas') - L, 'swish', 'the camera hops to screen 7', 0.2),
  cut('kundi', 'cut to him at the door'),
  cue(fr(w('kundi', 'lagaayi,') - 2), 'latch', 'he slams the latch shut', 0.28),
  cue(T('kundi', 'kaanpte') - L, 'whoosh_soft', 'cut to his face at the screens', 0.2),
  cut('cam8', 'cut to screen 8'),
  cut('andar', 'cut to the CAM 8 feed', 0.22, 'whoosh'),
  cue(fr(SEEN8() - 2), 'static_short', 'the feed glitches - and she is standing behind him', 0.26),
  cut('muda', 'cut to him in the chair'),
  cue(fr(w('muda', 'jhatke')), 'swish', 'he whips round in the chair', 0.24),
  cue(T('muda', 'kamra') - L, 'whoosh', 'whip pan to the empty room', 0.22),
  cut('dheere', 'cut over his shoulder'),
  cut('chehra', 'cut to the CAM 8 feed: her face', 0.22, 'whoosh'),
  cue(fr(w('muskura', 'muskura') - 3), 'chime_down', 'she smiles at the camera', 0.22),
  cut('kursi', 'zoom out on the feed'),
  cue(fr(GLITCH_END() - 8), 'static', 'the feed breaks up into static', 0.28),
  cut('subah', 'cut to the morning corridor', 0.2),
  cue(fr(w('subah', 'aaya.') - 14), 'knock', 'the day guard bangs on the door', 0.26),
  cue(fr(w('subah', 'aaya.') - 2), 'knock', 'he bangs again', 0.24),
  cut('band', 'cut to the latch inside'),
  cut('mila', 'cut to the cap on the floor'),
  cut('harraat', 'cut: night again, the screens'),
  cut('do', 'cut to the CAM 1 feed', 0.22, 'whoosh'),
];
