// SOUND EFFECTS - "Agar 1 din internet band ho jaye": every cue starts on the exact frame of its on-screen event (taken from
// stage.ts / the camera cuts; whooshes start 0.12 s before a scene cut). Phone inserts cut hard, with the screen's own sound.
// Mixed at 20-30 % of the voice level by tools/mix_sfx.py.
import {type Sfx, cue} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';
import {T} from '../../engine/core/clock';
const F = (s: number) => Math.round(s * 30), fr = (f: number) => f / 30;
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));   // same frame helper as stage.ts
const L = 0.12;
const cut = (n: string, why: string, g = 0.2, s: 'whoosh_soft' | 'whoosh' = 'whoosh_soft') => cue(R[n] - L, s, why, g);
export const SFX: Sfx[] = [
  cue(fr(w('hook', 'uthe') - 2), 'pop_soft', 'he grabs the phone off the bed', 0.2),
  cue(R.gayab, 'click', 'hard cut: the phone screen lights up', 0.2),
  cue(fr(w('gayab', 'lekin')), 'buzz_wrong', 'the screen flips to "No internet"', 0.22),
  cut('duniya', 'cut to the Earth from space'),
  cue(fr(w('duniya', 'poori') - 4), 'chime_down', 'the lights and links start going out across the world', 0.2),
  cut('yaad', 'cut to the 2021 memory on the pavement'),
  cut('kalpana', 'cut back to the lit-up Earth'),
  cue(fr(w('kalpana', 'band') - 2), 'impact', 'every light on the Earth goes out at once (camera kick)', 0.22),
  cut('subah', 'cut to the chai stall'),
  cue(fr(w('subah', 'upi') - 4), 'pop_soft', 'he raises the phone to the QR', 0.2),
  cue(R.fail, 'buzz_wrong', 'hard cut: PAYMENT FAILED', 0.25),
  cut('atm', 'cut to the ATM queue'),
  cue(fr(w('atm', 'jawaab')), 'chime_down', 'the ATM screen flips to OUT OF SERVICE', 0.22),
  cut('udhar', 'cut back to the stall'),
  cue(fr(w('udhar', 'copy') - 4), 'paper', 'chacha pulls out the old udhaar copy', 0.25),
  cut('office', 'cut to the office'),
  cue(R.office + 0.4, 'type', 'they type at their desks', 0.2),
  cut('rukta', 'cut: they get up and give up'),
  cut('airport', 'cut to the airport hall'),
  cue(R.airport + 0.45, 'ding', 'the hall announcement chime over the frozen check-in screens', 0.2),
  cut('hospital', 'cut to the hospital room'),
  cut('kagaz', 'cut: treatment goes on'),
  cue(fr(w('kagaz', 'kaagaz') - 6), 'paper', 'the doctor brings up the paper clipboard', 0.25),
  cut('cab', 'cut to the stuck delivery rider'),
  cut('gps', 'cut to space: the satellite', 0.22, 'whoosh'),
  cue(fr(w('gps', 'satellite') - 2), 'chime_up', 'the satellite beam reaches India', 0.22),
  cue(R.map, 'pop_soft', 'hard cut: the offline map', 0.2),
  cue(R.call + 0.2, 'ding', 'hard cut: the call screen rings', 0.2),
  cut('baat', 'cut to people on calls'),
  cut('shaam', 'cut to the park at evening'),
  cut('chhat', 'cut to the rooftop'),
  cut('nuksaan', 'cut to the billboard'),
  cue(fr(w('nuksaan', 'nuksaan') - 2), 'chime_down', 'the billboard flips to the falling loss graph', 0.22),
  cut('sukoon', 'cut to the rooftop at sunset'),
  cut('agli', 'cut: the next morning'),
  cue(fr(w('agli', 'lautta') - 4), 'chime_up', 'the router LEDs are green: internet is back', 0.22),
  cue(R.status + 0.3, 'type', 'he types the status', 0.2),
  cue(R.maza + 0.25, 'pop', 'hard cut: the posted status', 0.22),
];
