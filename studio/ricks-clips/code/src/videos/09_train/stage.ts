// STAGE - "Aakhri local train": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// Scenes come from the beat name (shotAt), so set and camera switch on the same frame. The coach lights go out three times
// (stage extra 'dark:<k>'); each time the man behind the newspaper has moved one seat closer when they come back.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {TrainFx, Paper} from '../../engine/kits/train/train';
import {RAVI_SEAT, MAN_SEAT, AT_DOOR, BEHIND, PAPER_SEAT, RAKE_DOOR_X, DOOR, LOOP} from '../../engine/kits/train/trainData';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: TrainFx};

const F = (s: number) => Math.round(s * 30);
/** frame at which word n of `word` in beat `shot` starts */
export const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const k01 = (f: number, a: number, b: number) => cl((f - a) / Math.max(1, b - a));
const ease = (x: number) => x * x * (3 - 2 * x);
type Act = Parameters<typeof seq>[1];

const BEAT_SCENE: Record<string, string> = {hook: 'platform', dibba: 'coach', chadha: 'platform', aadmi: 'coach', earphone: 'coach', station1: 'coach',
  light1: 'coach', paas1: 'coach', station2: 'coach', saamne: 'coach', ghutne: 'coach', nazar: 'coach', khabar: 'coach', tasveer: 'coach', utha: 'coach',
  rukna: 'coach', stations: 'coach', aakhri: 'coach', peeche: 'coach', neeche: 'coach', chehra: 'coach', subah: 'morning', photo: 'morning',
  harraat: 'platform', seat: 'coach'};
const beat = (f: number) => shotAt(f).name;

/** held newspaper heights (centre): in front of a seated / a standing man's face */
export const PAPER_SIT = 1.16, PAPER_STAND = 1.1, PAPER_OUT = 0.3, PAPER_OUT_STAND = 0.15;   // PAPER_OUT: how far in front of his hip/body it is held
/** the three lights-out moments: [dark from, lights back] (frames) */
export const OUTS = () => [[w('light1', 'gayi...'), w('light1', 'laut')], [w('station2', 'gayi.'), F(T('saamne', 'Ab'))], [w('aakhri', 'gayi.'), w('peeche', 'lauti,')]] as [number, number][];
/** where the man sits: before the first lights-out seat 0, then 1, then 2 */
const manSeat = (f: number) => { const o = OUTS(); return f < o[0][0] ? 0 : f < o[1][0] ? 1 : 2; };

// ---- the scenery outside the windows: speed profile (m/s) integrated per frame, plus a phase per beat so the platforms
// are in Ravi's window exactly when the voice says "agla station" ----
const V = (t: number) => {
  const st1 = T('station1', 'Agla'), st2 = T('station2', 'Agla'), fast = T('stations', 'Station'), out = T('rukna', 'Par');
  if (t >= T('subah', 'Agli') && t < T('harraat', 'Par')) return 0;          // the morning: parked
  if (t >= fast && t < T('subah', 'Agli')) return t < T('aakhri', 'Phir') ? 34 : 18;
  if (t >= out) return 24;
  const slow = (a: number) => t >= a && t < a + 3.2 ? 3 + 9 * Math.max(cl(1 - (t - a) / 0.8), cl((t - a - 2.4) / 0.8)) : null;
  return slow(st1) ?? slow(st2) ?? 12;
};
let RUN: Float32Array | null = null;
const base = (f: number) => { if (!RUN) { RUN = new Float32Array(TOTAL + 2); for (let i = 1; i < RUN.length; i++) RUN[i] = RUN[i - 1] + V(i / 30) / 30; } return RUN[Math.max(0, Math.min(RUN.length - 1, Math.round(f)))]; };
/** platform centre in the loop is at 15 m; the left windows show c = (x + 3) + run: Ravi's window x 5.7 -> run = 6.3 */
const PHASE_AT: Record<string, [number, number]> = {};
const phase = (b: string) => {
  if (PHASE_AT[b]) return PHASE_AT[b][1];
  const ref: Record<string, [number, number]> = {station1: [T('station1', 'aaya.'), 6.3], light1: [T('station1', 'aaya.'), 6.3], station2: [T('station2', 'station.'), 6.3],
    stations: [T('stations', 'Station') + 0.45, 6.3 - 9], subah: [T('subah', 'Agli'), 6.3], photo: [T('subah', 'Agli'), 6.3]};
  let ph = 0; const r = ref[b]; if (r) { const s = base(F(r[0])); ph = r[1] - s; ph -= Math.floor(ph / LOOP) * LOOP; }
  PHASE_AT[b] = [0, ph]; return ph;
};

export function stage(f: number): Stage {
  const P: PersonP[] = [], t = f / 30, bt = beat(f), sc = BEAT_SCENE[bt], extra: string[] = [];
  const fx: TrainFx = {lights: 1, run: base(f) + phase(bt), papers: []};
  const papers = fx.papers as Paper[];
  const add = (who: string, p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: who as any, p, ...seq(f, list), ...o});
  // lights out (with a short stutter before each)
  for (const [a, b] of OUTS()) if (f >= a - 7 && f < b) {
    const d = f >= a ? 0.95 : [0, 0.7, 0.7, 0, 0.85, 0, 0.5][f - (a - 7)] ?? 0; if (d > 0) extra.push('dark:' + d); fx.lights = f >= a ? 0 : d > 0 ? 0.1 : 1; }
  /** the man on a seat, newspaper up in front of his face (facing -x, toward Ravi) */
  const manSat = (k: number, o: Partial<PersonP> = {}, out: 'front' | 'back' = f >= OUTS()[1][1] ? 'front' : 'back') => { const p = MAN_SEAT[k];
    add('hamshakal', p, [[0, 'type', 'neutral']], {sit: true, view: 'front', gaze: [p[0] - 2, 1.0, p[2]], ...o});
    papers.push({p: [p[0] - PAPER_OUT, PAPER_SIT, p[2]], yaw: -Math.PI / 2, out}); };
  const raviSat = (list: Act, o: Partial<PersonP> = {}) => add('ravi', RAVI_SEAT, list, {sit: true, ...o});
  switch (sc) {
    case 'platform': {
      if (bt === 'chadha') {   // he sprints down the platform and jumps into the last car's door
        const t0 = T('chadha', 'Ravi'), u = t - t0, run = 4.2, d0 = 6.0, along = Math.min(d0, u * run);
        const x = RAKE_DOOR_X - d0 + along, z = 0.9 - 2.1 * k01(u * 30, 0.9 * 30, 1.6 * 30);
        const zz = u < 1.6 ? z : -1.2 - 0.9 * (u - 1.6);   // he steps in through the door (the car body hides him)
        add('ravi', [x, 0, zz], [[0, 'walk', 'worried']], {view: 'side', dir: 1, pace: 1.9});
      }
      if (bt === 'harraat') fx.rakeDx = 0;
      break;
    }
    case 'coach': {
      if (bt === 'dibba') { manSat(0); break; }   // the empty coach: only the man with his newspaper
      if (['aadmi', 'earphone', 'station1', 'light1', 'paas1', 'station2', 'saamne', 'ghutne', 'nazar', 'khabar', 'tasveer'].includes(bt)) {
        const k = manSeat(f); manSat(k);
        const look: V3 = bt === 'earphone' || bt === 'station1' ? [RAVI_SEAT[0] + 0.3, 1.3, -2.2] : [MAN_SEAT[k][0], 1.0, MAN_SEAT[k][2]];
        const ex = ['aadmi', 'earphone', 'station1'].includes(bt) ? 'neutral' : ['light1', 'paas1', 'station2'].includes(bt) ? 'worried' : 'shock';
        const view = ['nazar', 'saamne'].includes(bt) ? 'front' : bt === 'station1' ? 'back' : bt === 'earphone' ? 'front' : 'back';
        const pov = (bt === 'nazar' && f >= w('nazar', 'Taareekh')) || bt === 'khabar' || bt === 'tasveer';   // his point of view: not drawn
        if (!pov) raviSat([[0, bt === 'earphone' ? 'phone' : 'idle', ex]], {view, gaze: look, item: ['earphone', 'station1'].includes(bt) ? 'phone' : undefined});
      }
      if (bt === 'utha') {   // he gets up and runs down the aisle to the open door
        const t0 = T('utha', 'utha,'), u = t - t0;
        manSat(2);
        const up = F(t0 + 0.35), acts: Act = [[0, 'idle', 'shock'], [up, 'walk', 'shock']];
        if (u < 0.35) raviSat(acts, {view: 'front', gaze: [MAN_SEAT[2][0], 1.0, MAN_SEAT[2][2]]});
        else { const s = (u - 0.35) * 4.6, x = RAVI_SEAT[0] + Math.max(0, s - 1.1), z = RAVI_SEAT[2] + Math.min(1.1, s);
          add('ravi', [Math.min(AT_DOOR[0], x), 0, Math.min(0, z)], acts, {view: 'front', pace: 1.8}); }
      }
      if (bt === 'rukna' || bt === 'stations' || bt === 'aakhri') {   // at the open door: the platforms fly past, the train will not stop
        add('ravi', AT_DOOR, [[0, 'pull', bt === 'aakhri' ? 'shock' : 'worried']], {view: 'back', gaze: [AT_DOOR[0], 1.4, -3]});
        if (bt !== 'aakhri' || f < OUTS()[2][0]) manSat(2);
      }
      if (bt === 'peeche' || bt === 'neeche' || bt === 'chehra') {   // the lights come back: he is standing right behind Ravi
        const turned = bt !== 'peeche' || f >= w('peeche', 'peechhe') + 6;
        add('ravi', AT_DOOR, [[0, 'idle', turned ? 'shock' : 'worried']], turned ? {view: 'back', gaze: [BEHIND[0], 1.6, BEHIND[2]]} : {view: 'front', gaze: [AT_DOOR[0], 1.4, -3]});
        const lift = bt === 'peeche' ? 0 : bt === 'neeche' ? 0.14 * ease(k01(f, w('neeche', 'Akhbaar'), w('neeche', 'neeche') + 8)) : 0.14 + 0.44 * ease(k01(f, w('chehra', 'Uske'), w('chehra', 'Ravi')));
        add('hamshakal', BEHIND, [[0, 'type', bt === 'chehra' && f >= w('chehra', 'Ravi') ? 'smug' : 'neutral']], {view: 'front', gaze: [AT_DOOR[0], 1.6, AT_DOOR[2]]});
        papers.push({p: [BEHIND[0], PAPER_STAND, BEHIND[2] - PAPER_OUT_STAND], yaw: Math.PI, lift});
      }
      if (bt === 'seat') {   // every night, 12:40: someone sits on the seat opposite, face behind a newspaper (Ravi's seat is the camera)
        manSat(2);
      }
      break;
    }
    case 'morning': {
      fx.day = true; fx.lights = 0.5;
      papers.push({p: PAPER_SEAT, yaw: 0.12, flat: true});
      break;
    }
  }
  void DOOR;
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0, fx};
}
