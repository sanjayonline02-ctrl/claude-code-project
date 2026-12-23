// STAGE - "CCTV ki ladki": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// Scenes are chosen from the beat name (shotAt) - and, inside a few beats, from the word where the camera cuts - so the set
// and the camera switch on the same frame. CCTV feeds are the real 3D mall seen from a high camera + the 'cctv' extra.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {MallFx, Feed} from '../../engine/kits/mall/mall';
import {GIRL1, FOOD_LANE, STAIR, stairY, COR, CHAIR, AT_DOOR, GIRL8, monAt, SEC_DOOR} from '../../engine/kits/mall/mallData';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: MallFx};

const F = (s: number) => Math.round(s * 30);
/** frame at which word n of `word` in beat `shot` starts */
export const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const k01 = (f: number, a: number, b: number) => cl((f - a) / Math.max(1, b - a));
type Act = Parameters<typeof seq>[1];

const BEAT_SCENE: Record<string, string> = {hook: 'facade', guard: 'room', screens: 'room', hila: 'room', ladki: 'cctv1', wireless: 'room', khar: 'room',
  khaali: 'room', cam3: 'cctv3', cam5: 'cctv5', cam7: 'cctv7', saans: 'room', paas: 'room', kundi: 'room', cam8: 'room', andar: 'cctv8', peeche: 'cctv8',
  muda: 'room', dheere: 'room', chehra: 'cctv8', muskura: 'cctv8', kursi: 'cctv8', subah: 'corridor', band: 'room', mila: 'room', harraat: 'room', do: 'cctv1'};
/** cuts inside a beat (same frames as the camera keys in takes.ts) */
export const CUT_KHAALI = () => w('khaali', 'camera');
export const SEEN8 = () => w('peeche', 'ladki');        // she appears behind him on the feed
export const GLITCH_END = () => F(T('kursi', 'thi.') + 0.25);
const sceneOf = (f: number) => { const b = shotAt(f).name; if (b === 'khaali' && f >= CUT_KHAALI()) return 'cctv1'; return BEAT_SCENE[b]; };
const beat = (f: number) => shotAt(f).name;

/** CCTV clock on the feeds: the story starts at 03:00:40 */
export const camClock = (f: number) => 40 + f / 30;

export function stage(f: number): Stage {
  const P: PersonP[] = [], t = f / 30, sc = sceneOf(f), bt = beat(f), extra: string[] = [];
  const fx: MallFx = {night: 1, tube: 1, walkieDesk: true, feeds: ['', '', '', '', '', '', '', ''], hi: -1};
  const add = (who: string, p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: who as any, p, ...seq(f, list), ...o});
  const feeds = fx.feeds as Feed[];
  const cctv = (n: number) => { const c = Math.floor(camClock(f)), hh = (x: number) => String(x).padStart(2, '0');
    extra.push('cctv', 'cam' + n, `osd:03:${hh(Math.floor(c / 60))}:${hh(c % 60)}`); };
  /** Ramesh in his chair (facing the monitors, -z) */
  const seated = (list: Act, o: Partial<PersonP> = {}) => add('ramesh', [CHAIR[0], 0, CHAIR[2] - 0.04], list, {sit: true, view: 'back', ...o});
  switch (sc) {
    case 'facade': break;   // outside: the mall front at 3 a.m., shutter down, sign lit, nobody
    case 'room': {
      if (['guard', 'screens', 'hila'].includes(bt)) {
        if (bt === 'hila') { const k = w('hila', '1'); if (f >= k) { feeds[0] = 'g'; fx.hi = 0; } }
        seated(bt === 'guard' ? [[0, 'idle', 'tired']] : [[0, 'idle', 'neutral']], bt === 'guard' ? {view: 'front', gaze: [93.0, 1.6, 0.0]} : {gaze: monAt(0)});
      }
      if (bt === 'wireless' || bt === 'khar') {
        feeds[0] = 'g'; fx.hi = 0; fx.walkieDesk = false;
        const up = w('wireless', 'wireless');
        if (bt === 'wireless') seated([[0, 'idle', 'worried'], [up - 2, 'call', 'worried'], [w('wireless', '"gate') - 2, 'call', 'worried']],
          {view: 'front', gaze: monAt(0), item: f >= up ? 'walkie' : undefined, talk: f >= w('wireless', '"gate')});
        else { const n0 = w('khar', 'udhar'), n1 = F(T('khar', 'aayi.') + 0.5);
          if (f >= n0 && f < n1) { for (let i = 0; i < 8; i++) feeds[i] = (Math.floor(f / 4) + i) % 3 === 0 ? 'noise' : feeds[i]; fx.tube = 0.55 + 0.45 * (Math.floor(f / 3) % 2); }
          seated([[0, 'call', 'worried'], [w('khar', 'kharkharahat') - 2, 'call', 'shock']], {view: 'back', gaze: monAt(0), item: 'walkie'}); }
      }
      if (bt === 'khaali') { feeds[0] = ''; fx.hi = 0; seated([[0, 'idle', 'worried']], {gaze: monAt(0)}); }
      if (bt === 'saans') { feeds[2] = 'g'; feeds[4] = 'g'; feeds[6] = 'gn'; seated([[0, 'idle', 'shock'], [w('saans', 'atak') - 2, 'tired', 'shock']], {view: 'front', gaze: monAt(6)}); }
      if (bt === 'paas') { feeds[2] = 'g'; feeds[4] = 'g'; feeds[6] = 'gn';
        const k5 = w('paas', 'wo'), k7 = w('paas', 'paas'); fx.hi = f < k5 ? 2 : f < k7 ? 4 : 6;
        seated([[0, 'idle', 'shock']], {gaze: monAt(fx.hi)}); }
      if (bt === 'kundi') { feeds[6] = 'gn'; const back = w('kundi', 'kaanpte');
        if (f < back) add('ramesh', AT_DOOR, [[0, 'idle', 'shock'], [w('kundi', 'kundi') - 6, 'pull', 'worried'], [w('kundi', 'lagaayi,') + 4, 'idle', 'worried']], {view: 'side', dir: 1, gaze: [96, 1.2, 1.62]});
        fx.latched = f >= w('kundi', 'lagaayi,') - 2;
        if (f >= back) seated([[0, 'tired', 'worried']], {view: 'front', gaze: monAt(7)}); }
      if (['cam8', 'muda', 'dheere'].includes(bt)) { fx.latched = true; feeds[6] = ''; feeds[7] = bt === 'cam8' ? 'r' : bt === 'dheere' ? 'noise' : 'r'; if (bt === 'cam8') fx.hi = 7; }
      if (bt === 'cam8') seated([[0, 'tired', 'worried']], {gaze: monAt(7)});
      if (bt === 'muda' && f >= w('muda', 'kamra')) break;   // his eyeline (POV): the camera is at his head, he is not drawn
      if (bt === 'muda') { const turn = w('muda', 'jhatke');
        seated([[0, 'idle', 'worried'], [turn, 'lookSide', 'shock']], f < turn ? {gaze: monAt(7)} : {view: 'front', gaze: [93.2, 1.3, 4.5]}); }
      if (bt === 'dheere') seated([[0, 'tired', 'shock']], {gaze: monAt(7)});
      if (bt === 'band' || bt === 'mila') { fx.night = 0; fx.latched = true; fx.cap = true; fx.walkieDesk = false; fx.chairYaw = 2.2;
        feeds.forEach((_, i) => { feeds[i] = ''; }); }
      if (bt === 'harraat') { fx.latched = true; fx.chairYaw = 2.2; fx.walkieDesk = false; feeds[0] = 'two'; fx.hi = 0; }
      break;
    }
    case 'cctv1': {
      cctv(1);
      if (bt === 'ladki') add('ladki', GIRL1, [[0, 'idle', 'neutral']], {view: 'back'});
      if (bt === 'do') { const u = (t - T('do', 'do')) * 0.55;
        add('ladki', [GIRL1[0] - 0.45, 0, GIRL1[2] + 1.6 - u], [[0, 'walk', 'neutral']], {view: 'back', pace: 0.9});
        add('ramesh', [GIRL1[0] + 0.45, 0, GIRL1[2] + 1.75 - u], [[0, 'walk', 'neutral']], {view: 'back', pace: 0.9}); }
      break;
    }
    case 'cctv3': { cctv(3); const z = 10.2 - 0.62 * (t - T('cam3', 'ab'));
      add('ladki', [FOOD_LANE, 0, z], [[0, 'walk', 'neutral']], {view: 'back', pace: 0.95}); break; }
    case 'cctv5': { cctv(5); const z = 5.6 - 0.75 * (t - T('cam5', 'phir'));
      add('ladki', [(STAIR.x0 + STAIR.x1) / 2, stairY(z), z], [[0, 'walk', 'neutral']], {view: 'back', pace: 0.95}); break; }
    case 'cctv7': { cctv(7); const z = 9.0 - 0.95 * (t - T('cam7', 'phir'));
      add('ladki', [SEC_DOOR[0], 0, z], [[0, 'walk', 'neutral']], {view: 'back', pace: 1.0}); break; }
    case 'cctv8': {
      cctv(8); fx.latched = true; fx.walkieDesk = false;
      if (bt === 'andar' || bt === 'peeche') {
        seated([[0, 'tired', 'worried']], {gaze: monAt(7)});
        if (bt === 'peeche' && f >= SEEN8()) add('ladki', GIRL8, [[0, 'idle', 'neutral']], {view: 'back'});
        if (bt === 'peeche' && f >= SEEN8() - 2 && f < SEEN8() + 4) extra.push('glitch');
      }
      if (bt === 'chehra' || bt === 'muskura' || bt === 'kursi') {
        fx.chairYaw = 0.6 * k01(f, w('chehra', 'is'), w('kursi', 'khaali'));
        add('ladki', GIRL8, bt === 'chehra' ? [[0, 'idle', 'neutral']] : [[0, 'idle', 'neutral'], [bt === 'muskura' ? w('muskura', 'muskura') - 3 : 0, 'idle', 'smug']], {view: 'front', gaze: 'cam'});
        if (bt === 'kursi' && f >= GLITCH_END() - 8) extra.push('glitch');
        if (bt === 'kursi' && f >= GLITCH_END()) extra.push('static');
      }
      break;
    }
    case 'corridor': {   // the next morning: the day guard comes down the corridor and bangs on the SECURITY door
      fx.night = 0; const z = Math.max(1.0, 6.5 - 1.3 * (t - T('subah', 'agli')));
      add('dinguard', [SEC_DOOR[0] + 0.2, 0, z], z > 1.05 ? [[0, 'walk', 'neutral']] : [[0, 'idle', 'worried'], [w('subah', 'aaya.') - 14, 'pull', 'worried']], {view: 'back', pace: 1.2});
      break;
    }
  }
  void COR;
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0, fx};
}
