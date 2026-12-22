// STAGE - "Highway ki lift": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// Scenes are chosen from the beat name (shotAt), so the set and the camera switch on the same frame.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {HighwayFx, TruckFx} from '../../engine/kits/highway/highway';
import {LANE, WOMAN, STOP_X, CAB, BOARD_STOP, DHABA_TRUCK, CHARPAI, COUNTER, FB_X, DRIVER_L, BACK_L, MIRROR_L, tw} from '../../engine/kits/highway/highwayData';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: HighwayFx};

const F = (s: number) => Math.round(s * 30);
/** frame at which word n of `word` in beat `shot` starts */
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const k01 = (f: number, a: number, b: number) => cl((f - a) / Math.max(1, b - a));
type Act = Parameters<typeof seq>[1];

const BEAT_SCENE: Record<string, string> = {hook: 'road', ramu: 'drive', saal: 'cab', aurat: 'pickup', suit: 'pickup', akeli: 'cab', rok: 'pickup', kahan: 'pickup',
  seat: 'cab', sheesha: 'cab', thand: 'cab', board: 'board', lo: 'cab', jawab: 'cab', khaali: 'cab', dupatta: 'cab', dhaba: 'dhaba', boodha: 'dhaba',
  pehle: 'fb', hadsa: 'fb', ghar: 'fb', harsaal: 'harsaal', ant: 'dhaba', koi: 'dhaba'};
const sceneOf = (f: number) => BEAT_SCENE[shotAt(f).name];
const beat = (f: number) => shotAt(f).name;

// ---- truck motion (x of the truck origin; heading -x in the near lane) ----
const T_STOP = 24.85;
/** the pickup approach: far up the road at 'aurat', braking to a stop beside her */
export const pickupX = (t: number) => { const u = cl((T_STOP - t) / (T_STOP - 11.99)); return STOP_X + 42 * Math.pow(u, 1.7); };
export const DRIVE_X = (t: number) => 104 - 9 * (t - 6.52);
const T_BSTOP = 49.9;
export const boardX = (t: number) => { const u = cl((T_BSTOP - t) / (T_BSTOP - 45.89)); return BOARD_STOP + 44 * u * u; };
const FB_WALK = (t: number) => FB_X + 6 - 1.0 * (t - 71.6);   // she walks toward -x on the near shoulder
const CAR_FB = (t: number) => FB_X + 45 - 22 * (t - 75.1);    // the car comes up behind her
const CAR_HS = (t: number) => WOMAN[0] + 60 - 17 * (t - 84.3);   // a car passes her by (harsaal)

export function stage(f: number): Stage {
  const P: PersonP[] = [], fx: HighwayFx = {}, t = f / 30, sc = sceneOf(f), bt = beat(f), extra: string[] = [];
  const add = (who: string, p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: who as any, p, ...seq(f, list), ...o});
  /** the truck with the driver (and the woman in the back seat) */
  const truck = (x: number, z: number, o: Partial<TruckFx> = {}) => { const p: V3 = [x, 0, z]; fx.truck = {p, lights: 1, dash: 1, radio: 1, inner: 0.6, ...o}; return p; };
  const ramuIn = (tp: V3, list: Act, o: Partial<PersonP> = {}) => add('ramu', tw(tp, DRIVER_L), list, {sit: true, inCar: true, view: 'front', gaze: 'cam', ...o});
  const her = (tp: V3, list: Act = [[0, 'idle', 'neutral']], o: Partial<PersonP> = {}) => add('aurat', tw(tp, BACK_L), list, {sit: true, inCar: true, view: 'front', ...o});
  switch (sc) {
    case 'road': break;   // the empty highway, the moon
    case 'drive': {
      const tp = truck(DRIVE_X(t), LANE);
      ramuIn(tp, [[0, 'idle', 'tired']], {gaze: [tp[0] - 30, 1.5, LANE]});
      break;
    }
    case 'cab': {   // the parked cab truck (every in-cab shot): Ramu in front, her on the back seat
      const tp = CAB, o: Partial<TruckFx> = {};
      const radioOff = w('thand', 'band');
      if (bt === 'thand') { o.frost = k01(f, w('thand', 'thand') - 6, w('thand', 'lagi') + 10); o.breath = tw(tp, [DRIVER_L[0] - 0.16, DRIVER_L[1] + 1.0, DRIVER_L[2]]); o.radio = f < radioOff ? 1 : 0; }
      if (['lo', 'jawab', 'khaali', 'dupatta'].includes(bt)) { o.radio = 0; o.frost = 0.85; o.breath = tw(tp, [DRIVER_L[0] - 0.16, DRIVER_L[1] + 1.0, DRIVER_L[2]]); }
      if (bt === 'sheesha') { o.mirror = 1; o.mirrorWho = true; }
      if (['khaali', 'dupatta'].includes(bt)) { o.dupatta = 1; o.drips = true; }
      truck(tp[0], tp[2], o);
      if (bt === 'saal') ramuIn(tp, [[0, 'idle', 'tired']], {gaze: 'cam'});
      if (bt === 'akeli') ramuIn(tp, [[0, 'think', 'worried']], {gaze: [tp[0] - 8, 1.6, tp[2] + 3]});
      if (bt === 'seat') { ramuIn(tp, [[0, 'idle', 'worried']], {gaze: 'cam'}); her(tp); }
      if (bt === 'sheesha') { ramuIn(tp, [[0, 'idle', 'worried'], [w('sheesha', 'chehra') - 3, 'idle', 'surprised']], {gaze: tw(tp, MIRROR_L)}); her(tp); }
      if (bt === 'thand') { ramuIn(tp, [[0, 'idle', 'worried'], [w('thand', 'thand') - 2, 'tired', 'worried'], [radioOff - 1, 'tired', 'shock']], {gaze: 'cam'}); her(tp); }
      if (bt === 'lo') { ramuIn(tp, [[0, 'tired', 'worried'], [w('lo', 'lo') - 4, 'talk', 'fake']], {gaze: 'cam'}); her(tp); }
      if (bt === 'jawab') { const turn = w('jawab', 'peechhe') - 4;
        ramuIn(tp, [[0, 'talk', 'fake'], [w('jawab', 'koi') - 2, 'idle', 'worried'], [turn, 'lookSide', 'worried']], f < turn ? {gaze: 'cam'} : {view: 'side', dir: -1, gaze: tw(tp, BACK_L)});
        her(tp); }
      if (bt === 'khaali' || bt === 'dupatta') ramuIn(tp, [[0, 'lookSide', 'shock']], {view: 'side', dir: -1, gaze: tw(tp, [BACK_L[0], 1.7, BACK_L[2]])});
      break;
    }
    case 'pickup': {   // she stands at the roadside with her hand up; the truck brakes beside her
      const x = bt === 'rok' ? STOP_X + 7 * Math.pow(cl((T_STOP - t) / (T_STOP - 23.63)), 2) : bt === 'kahan' ? STOP_X : pickupX(t);
      const tp = truck(x, LANE, {radio: 1});
      const near = bt === 'kahan' || (bt === 'rok' && t > 24.2);
      const list: Act = bt === 'kahan' ? [[0, 'hail', 'neutral'], [F(25.2), 'idle', 'neutral']] : [[0, 'hail', 'neutral']];
      add('aurat', WOMAN, list, {view: near ? 'side' : 'front', dir: near ? 1 : undefined, gaze: near ? tw(tp, [DRIVER_L[0], 2.0, DRIVER_L[2]]) : [WOMAN[0] + 20, 1.4, LANE]});
      if (bt === 'rok' || bt === 'kahan') ramuIn(tp, bt === 'kahan' ? [[0, 'idle', 'worried'], [w('kahan', 'kahaan') - 4, 'talk', 'worried'], [w('kahan', 'aurat') - 2, 'idle', 'worried']] : [[0, 'idle', 'worried']],
        {view: 'side', dir: 1, gaze: [WOMAN[0], 1.4, WOMAN[2]]});
      break;
    }
    case 'board': {   // forty minutes later: the SONPUR board comes up in the headlights; the truck stops
      const tp = truck(boardX(t), LANE, {radio: 0, frost: 0.6});
      ramuIn(tp, [[0, 'tired', 'worried']], {view: 'side', dir: 1, gaze: [tp[0] - 20, 1.6, LANE]});
      her(tp, [[0, 'idle', 'neutral']], {view: 'side', dir: 1});
      break;
    }
    case 'dhaba': {   // the village dhaba: warm bulbs; his truck parked beside it
      fx.bulbs = 1;
      const tp = DHABA_TRUCK; fx.truck = {p: tp, lights: 0, dash: 0, radio: 0, inner: bt === 'koi' ? 0.9 : 0.25};
      if (bt === 'koi') her(tp, [[0, 'idle', 'neutral']], {view: 'front', gaze: 'cam'});
      const RAMU_C: V3 = [CHARPAI[0] - 0.4, 0, CHARPAI[2] + 0.42], OLD: V3 = [COUNTER[0] + 1.9, 0, COUNTER[2] + 1.25];
      if (bt === 'dhaba') { add('ramu', RAMU_C, [[0, 'tired', 'shock'], [w('dhaba', 'aur') - 4, 'talk', 'worried']], {sit: true, gaze: [OLD[0], 1.5, OLD[2]]});
        add('dhabewala', OLD, [[0, 'idle', 'neutral'], [w('dhaba', 'poori') - 2, 'think', 'worried']], {gaze: [RAMU_C[0], 1.0, RAMU_C[2]]}); }
      if (bt === 'boodha') { add('ramu', RAMU_C, [[0, 'talk', 'worried'], [w('boodha', 'boodha') - 2, 'idle', 'worried']], {sit: true, gaze: [OLD[0], 1.5, OLD[2]]});
        add('dhabewala', OLD, [[0, 'think', 'worried'], [w('boodha', 'chup') - 2, 'idle', 'sad'], [w('boodha', 'phir') - 3, 'talk', 'sad']], {gaze: [RAMU_C[0], 1.0, RAMU_C[2]]}); }
      if (bt === 'ant' || bt === 'koi') { const STAND: V3 = [-104.2, 0, -3.2];
        add('ramu', STAND, [[0, 'idle', 'worried'], [w('ant', 'truck') - 3, 'idle', 'shock']], {view: 'side', dir: 1, gaze: tw(tp, [-2.6, 2.0, 0])});
        add('dhabewala', [-108.6, 0, -4.9], [[0, 'idle', 'sad']], {gaze: STAND, bg: true}); }
      break;
    }
    case 'fb': {   // flashback (sepia): she walks home along the highway; a car's lights come up behind her; only her dupatta is left
      extra.push('sepia');
      const hit = w('hadsa', 'accident') + 3;   // under the white flash
      if (bt === 'pehle' || (bt === 'hadsa' && f < hit)) add('aurat', [FB_WALK(t), 0, 4.6], [[0, 'walk', 'neutral']], {view: 'side', dir: -1});
      if (bt === 'hadsa' && f < hit) fx.car = {p: [CAR_FB(t), 0, LANE], dir: -1, lights: 1};
      if (bt === 'hadsa' && f >= hit) fx.roadDup = [FB_WALK(T('hadsa', 'accident')) - 0.3, 0, 3.9];
      if (bt === 'ghar') fx.houseLight = f < w('ghar', 'pahunch') ? 1 : 0;
      break;
    }
    case 'harsaal': {   // every year, this night: she raises her hand again; a car's lights sweep past
      add('aurat', WOMAN, [[0, 'idle', 'neutral'], [w('harsaal', 'isi') - 2, 'hail', 'neutral']], {view: 'front', gaze: [WOMAN[0] + 20, 1.4, LANE]});
      if (t > 84.3) fx.car = {p: [CAR_HS(t), 0, LANE], dir: -1, lights: 1};
      break;
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0, fx};
}
