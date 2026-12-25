// STAGE - "Sindoor wala gaon": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// Scenes come from the beat name (shotAt), so set and camera switch on the same frame. Kavya's look follows her maang:
// kavya (empty) -> kavya_s (sindoor, from "bhar") -> kavya (wiped, from "poonch") -> kavya_k (blood, from beat "bhari").
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {GaonFx} from '../../engine/kits/gaon/gaon';
import {KUAN, RDOOR, AAN, CHARPAI} from '../../engine/kits/gaon/gaonData';
import {SHOT_REAL} from './timeline';
export {TOTAL, shotAt};
const R0 = (n: string) => SHOT_REAL[n];   // beat start (seconds)
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: GaonFx};

const F = (s: number) => Math.round(s * 30);
/** frame at which word n of `word` in beat `shot` starts */
export const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const k01 = (f: number, a: number, b: number) => cl((f - a) / Math.max(1, b - a));
const ease = (x: number) => x * x * (3 - 2 * x);
type Act = Parameters<typeof seq>[1];

/** where people stand */
export const AT_MIRROR: V3 = [-8.0, 0, -0.3];        // Kavya in front of the mirror (faces -z)
export const GHOST_MIRROR: V3 = [-8.4, 0, 0.6];    // the bride right behind her
export const AT_DOOR_IN: V3 = [-7.2, 0, 0.6];        // Kavya inside the room, near the door (x = -5)
export const SAAS_C: V3 = [-1.4, 0, 0.3], KAVYA_C: V3 = [0.0, 0, 0.65];   // courtyard (day)
export const BY_WELL: V3 = [KUAN[0] - 1.3, 0, KUAN[2] + 0.75];         // the bride beside the well
export const AT_GATE: V3 = [-7.4, 0, 6.1];            // the bride beside the village board (lane side)
export const WOMEN: [string, V3][] = [['gramin3', [-2.9, 0, 7.4]], ['maa', [-1.75, 0, 7.8]], ['gramin5', [1.6, 0, 7.3]], ['patni', [2.8, 0, 7.7]]];
export const SPILL: V3 = [CHARPAI[0] + 0.45, 0.46, CHARPAI[2] + 0.04];
/** the three knocks (seconds; knock3.wav hits at +0.03, +0.34, +0.66 s) */
export const KNOCK0 = () => T('dastak', 'teen');
export const KNOCKS = () => [0.03, 0.34, 0.66].map((d) => KNOCK0() + d);

const BEAT_SCENE: Record<string, string> = {hook: 'aangan', milti: 'aangan', kavya: 'lane', aurat: 'lane', saas: 'aangan', hans: 'aangan',
  bhar: 'room', payal: 'room', dastak: 'room', didi: 'room', aaina: 'room', uske: 'room', khoon1: 'room', poonch: 'room', door: 'aangan',
  subah: 'aangan', flash: 'aangan', maangti: 'aangan', chhui: 'aangan', ungli: 'aangan', bhari: 'aangan', khoon2: 'aangan', kuen: 'aangan', end: 'lane'};
const beat = (f: number) => shotAt(f).name;

export function stage(f: number): Stage {
  const P: PersonP[] = [], t = f / 30, bt = beat(f), sc = BEAT_SCENE[bt], extra: string[] = [];
  const DAYB = ['kavya', 'aurat', 'saas', 'hans', 'subah', 'maangti', 'chhui', 'ungli', 'bhari', 'khoon2'];
  const fx: GaonFx = {night: !DAYB.includes(bt) && bt !== 'kuen', door: 0, knock: 0};
  const add = (who: string, p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: who as any, p, ...seq(f, list), ...o});
  /** Kavya's maang state at this frame */
  const kv = () => f >= F(T('bhari', 'Maang')) ? 'kavya_k' : f >= w('poonch', 'poonch') + 4 ? 'kavya' : f >= w('bhar', 'bhar') ? 'kavya_s' : 'kavya';
  switch (sc) {
    case 'lane': {
      if (bt === 'kavya') {   // the new bride arrives: Kavya walks down the lane behind her saas, past the village board
        const u = t - T('kavya', 'Kavya'), x = -12.8 + 1.15 * u;
        add('saas', [x + 1.3, 0, 9.0], [[0, 'walk', 'neutral']], {view: 'side', dir: 1, pace: 0.9});
        add('kavya', [x, 0, 9.3], [[0, 'walk', 'happy']], {view: 'side', dir: 1, pace: 0.9});
      }
      if (bt === 'aurat') for (const [who, p] of WOMEN) add(who, p, [[0, 'idle', 'neutral']], {view: 'front', gaze: 'cam'});
      if (bt === 'end') { fx.night = true; add('dulhan_s', AT_GATE, [[0, 'idle', 'smirk']], {view: 'front', gaze: 'cam'}); }
      break;
    }
    case 'room': {
      fx.dibbi = true;
      if (bt === 'bhar') {   // at the mirror: she fills her maang (hand up from "apni"; the sindoor shows on "bhar")
        add(kv(), AT_MIRROR, [[0, 'idle', 'happy'], [w('bhar', 'apni'), 'maang', 'happy'], [w('bhar', 'li.') + 6, 'idle', 'happy']], {view: 'front', gaze: 'cam'});
      }
      if (bt === 'dastak' || bt === 'payal') {   // she turns to the door; it shakes with each knock
        const ex = bt === 'payal' ? 'worried' : 'shock';
        add(kv(), AT_DOOR_IN, [[0, 'idle', ex]], {view: 'front', gaze: [AAN.x0, 1.2, 0]});
        for (const k of KNOCKS()) { const d = t - k; if (d >= 0 && d < 0.3) fx.knock = Math.max(fx.knock ?? 0, 1 - d / 0.3); }
      }
      if (bt === 'didi') add(kv(), AT_DOOR_IN, [[0, 'idle', 'shock']], {view: 'front', gaze: [AAN.x0, 1.5, (RDOOR.z0 + RDOOR.z1) / 2]});
      if (bt === 'aaina' || bt === 'uske' || bt === 'khoon1' || bt === 'poonch') {
        const ex = bt === 'aaina' ? 'worried' : 'shock';
        const acts: Act = bt === 'poonch' ? [[0, 'idle', 'shock'], [w('poonch', 'kaanpte'), 'maang', 'shock'], [w('poonch', 'diya.') + 4, 'idle', 'shock']] : [[0, 'idle', ex]];
        add(kv(), AT_MIRROR, acts, {view: 'front', gaze: 'cam'});
        if (f >= w('uske', 'peechhe')) add('dulhan', GHOST_MIRROR, [[0, 'idle', 'neutral']], {view: 'front', gaze: [AT_MIRROR[0], 1.55, AT_MIRROR[2]]});
      }
      break;
    }
    case 'aangan': {
      if (bt === 'hook') fx.spill = true;
      if (bt === 'saas' || bt === 'hans') {   // the saas warns her; Kavya laughs it off
        const talking = bt === 'saas' && f >= w('saas', '"Bahu,');
        add('saas', SAAS_C, [[0, 'idle', 'worried']], {view: 'front', talk: talking, gaze: KAVYA_C});
        add('kavya', KAVYA_C, bt === 'hans' ? [[0, 'shrug', 'happy']] : [[0, 'idle', 'neutral']], {view: 'front', gaze: bt === 'hans' ? 'cam' : SAAS_C});
      }
      if (bt === 'door') {   // the bride walks away across the courtyard to the old well (her payal fading)
        const u = k01(f, F(R0('door')), F(R0('subah')) - 4), a: V3 = [AAN.x0 + 0.9, 0, 0.1];
        add('dulhan', [a[0] + (BY_WELL[0] - a[0]) * u, 0, a[2] + (BY_WELL[2] - a[2]) * u], [[0, 'walk', 'neutral']], {view: 'back', pace: 0.7});
      }
      if (bt === 'subah' || bt === 'maangti') {
        add('saas', SAAS_C, [[0, 'idle', bt === 'maangti' ? 'sad' : 'worried']], {view: 'front', talk: true, gaze: KAVYA_C});
        add('kavya', KAVYA_C, [[0, 'idle', 'worried']], {view: 'front', gaze: SAAS_C});
      }
      if (bt === 'flash') {   // 100 years ago: the bride on her wedding night, the courtyard lit by fire
        extra.push('dark:0.12'); fx.fire = 0.4 + 0.6 * ease(k01(f, w('flash', 'jala'), w('flash', 'tha.') + 6)); fx.embers = f >= w('flash', 'jala');
        add('dulhan_j', [0.6, 0, -0.6], [[0, 'idle', 'worried'], [w('flash', 'jala'), 'cross', 'shock']], {view: 'front', gaze: 'cam'});
      }
      if (bt === 'chhui' || bt === 'ungli' || bt === 'bhari' || bt === 'khoon2') {
        const acts: Act = bt === 'chhui' ? [[0, 'idle', 'happy'], [w('chhui', 'apni'), 'maang', 'happy']]
          : bt === 'ungli' ? [[0, 'phone', 'surprised']] : [[0, 'idle', 'shock']];
        add(kv(), KAVYA_C, acts, {view: 'front', gaze: 'cam'});
      }
      if (bt === 'kuen') add('dulhan_s', BY_WELL, [[0, 'idle', 'smirk']], {view: 'front', gaze: 'cam'});
      break;
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0, fx};
}
