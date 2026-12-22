// STAGE - "Black box": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// Scenes are chosen from the beat name (shotAt), so the set and the camera switch on the same frame.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {BlackBoxFx, BoxP} from '../../engine/kits/blackbox/blackbox';
import {BOX_CRASH, FUSE_B, PLANE_P, TAIL_BOXES, PILOT_L, PILOT_R, BENCH, CANNON, TARGET, FURNACE, TANK, DESK2, DESK2_H, SHIP_P, DECK_Y, BOX_DEEP, CKP} from '../../engine/kits/blackbox/blackboxData';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: BlackBoxFx};

const F = (s: number) => Math.round(s * 30);
/** frame at which word n of `word` in beat `shot` starts */
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
type Act = Parameters<typeof seq>[1];

const BEAT_SCENE: Record<string, string> = {hook: 'crash', dibba: 'crash', naam: 'crash', do: 'apron', cvr: 'cockpit', fdr: 'cockpit', poonch: 'apron', kyunki: 'crash',
  chip: 'bench', kavach: 'bench', satana: 'test', takkar: 'test', aag: 'test', dabaav: 'test', samudra: 'deep', beacon: 'deep', search: 'ship', kahani: 'readout',
  sabak: 'apron', twist: 'crash', orange: 'crash'};
const sceneOf = (f: number) => BEAT_SCENE[shotAt(f).name];
const beat = (f: number) => shotAt(f).name;

// ---- fixed marks ----
const J1: V3 = [-39.9, 0, 2.35], J2: V3 = [-37.1, 0, 2.45];                 // investigators at the wreck
const BOX_G: BoxP = {p: BOX_CRASH, ry: 0.35, s: 0.75, soot: 0.6};             // the box as found
/** box carried in front of someone at p, facing the camera (+z) */
const held = (p: V3, dir = 0): V3 => [p[0] + 0.12 * dir, 0.42, p[2] + 0.3];
const VIG_BENCH: V3 = [83.0, 0, 2.0];
const VIG_CAN: V3 = [88.3, 0, 2.3], MUZZLE: V3 = [CANNON[0] + 0.1, 0.84, CANNON[2]], HIT: V3 = [TARGET[0] - 0.35, 0.84, TARGET[2]], REST: V3 = [TARGET[0] - 0.75, 0, TARGET[2] + 0.35];
const VIG_FUR: V3 = [98.2, 0, 2.2], VIG_TANK: V3 = [103.2, 0, 2.2];
const DECK = (x: number): V3 => [SHIP_P[0] + x, DECK_Y, SHIP_P[2] + 1.7];
const SEAT_L: V3 = [DESK2[0] - 0.45, 0, DESK2[2] - 0.82], SEAT_R: V3 = [DESK2[0] + 0.45, 0, DESK2[2] - 0.82];
const CARD_Z = CKP.wz + 0.2;

export function stage(f: number): Stage {
  const P: PersonP[] = [], fx: BlackBoxFx = {}, t = f / 30, sc = sceneOf(f), bt = beat(f), extra: string[] = [];
  const B: BoxP[] = [], cards: NonNullable<BlackBoxFx['cards']> = [];
  const add = (who: string, p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: who as any, p, ...seq(f, list), ...o});
  const card = (id: string, p: V3, f0: number, f1 = 1e9, s?: number) => { if (f >= f0 && f < f1) cards.push({id, p, k: k01(f, f0, f0 + 9), s}); };
  switch (sc) {
    case 'crash': {   // the broken plane, smoke; the box found intact; later: it isn't black, it's orange
      fx.smoke = bt === 'hook' || bt === 'dibba' || bt === 'naam' ? 1 : 0.6;
      if (bt === 'hook' || bt === 'dibba') {
        const spot = w('dibba', 'dibba') - 4;
        B.push({...BOX_G, glow: bt === 'dibba' ? 0.8 * Math.max(0, Math.sin(Math.PI * k01(f, spot, spot + 40))) : 0});
        add('jaanch1', J1, [[0, 'lookSide', 'worried'], [F(2.04), 'think', 'worried'], [spot, 'point', 'surprised'], [w('dibba', 'bilkul') - 2, 'eureka', 'happy']], {gaze: f < F(2.04) ? undefined : [BOX_CRASH[0], 0.2, BOX_CRASH[2]]});
        add('jaanch2', J2, [[0, 'think', 'worried'], [F(1.2), 'lookSide', 'worried'], [w('dibba', 'bilkul') + 2, 'idle', 'surprised']], {gaze: f < spot ? undefined : [BOX_CRASH[0], 0.2, BOX_CRASH[2]]});
      } else if (bt === 'naam') {   // he lifts it: "ise kehte hain BLACK BOX"
        const lift = w('naam', 'Ise') + 2, k = ease(k01(f, lift, lift + 12)), H = held(J1);
        B.push({...BOX_G, p: lerp3(BOX_CRASH, H, k), ry: 0.35 * (1 - k)});
        add('jaanch1', J1, [[0, 'eureka', 'happy'], [F(5.51), 'present', 'happy'], [w('naam', 'black') - 2, 'present', 'proud']], {gaze: f < w('naam', 'hain') ? [H[0], 0.5, H[2]] : 'cam'});
        add('jaanch2', J2, [[F(5.51), 'idle', 'surprised'], [w('naam', 'black'), 'cheer', 'happy']], {gaze: [H[0], 0.6, H[2]]});
        card('title', [J1[0], 1.85, J1[2] + 0.45], w('naam', 'black') - 2);
      } else if (bt === 'kyunki') {   // the tail chunk is the least broken part
        B.push(BOX_G);
        add('jaanch2', [-33.2, 0, 1.4], [[F(22.74), 'lookSide', 'neutral'], [w('kyunki', 'poonch') - 3, 'point', 'surprised'], [w('kyunki', 'toot-ti') + 4, 'proud', 'proud']], {gaze: [FUSE_B[0] - 4, 3.2, FUSE_B[2]]});
        add('jaanch1', [-35.4, 0, 1.9], [[F(22.74), 'think', 'neutral'], [w('kyunki', 'sabse'), 'point', 'happy']], {gaze: [FUSE_B[0] - 4, 3.2, FUSE_B[2]]});
        card('poonch', [FUSE_B[0] - 2.2, 4.4, FUSE_B[2] + 2.2], w('kyunki', 'poonch') - 2, 1e9, 1.3);
      } else if (bt === 'twist') {   // she holds it up - not black
        const H = held(J2);
        B.push({...BOX_G, p: H, ry: 0});
        add('jaanch2', J2, [[F(75.33), 'present', 'smug'], [w('twist', 'black', 2) - 2, 'present', 'smirk']], {gaze: 'cam'});
        add('jaanch1', J1, [[F(75.33), 'idle', 'happy'], [w('twist', 'Black') - 2, 'shrug', 'surprised']], {gaze: [H[0], 0.6, H[2]]});
        card('notblack', [J2[0] + 0.1, 1.9, J2[2] + 0.5], w('twist', 'black', 2) - 2);
      } else {   // orange: she sets it back in the wreck; it glows orange, seen from far
        const k = ease(k01(f, F(79.47), F(79.47) + 14)), from = held(J2), to: V3 = [BOX_CRASH[0], 0, BOX_CRASH[2]];
        B.push({...BOX_G, p: lerp3(from, to, k), ry: 0.35 * k, glow: f > w('orange', 'orange') - 3 ? 0.9 + 0.25 * Math.sin(f * 0.25) : 0});
        add('jaanch2', J2, [[F(79.47), 'present', 'happy'], [F(79.47) + 16, 'point', 'proud'], [w('orange', 'door') - 2, 'proud', 'proud']], {gaze: [BOX_CRASH[0], 0.2, BOX_CRASH[2]]});
        add('jaanch1', J1, [[F(79.47), 'idle', 'happy'], [w('orange', 'orange'), 'cheer', 'happy']], {gaze: [BOX_CRASH[0], 0.2, BOX_CRASH[2]]});
        card('orangec', [BOX_CRASH[0] + 1.2, 2.2, BOX_CRASH[2] + 0.2], w('orange', 'orange') - 2);
      }
      break;
    }
    case 'apron': {   // the whole plane: x-ray tail shows the two boxes; later it takes off
      if (bt === 'sabak') {   // rolls, rotates and climbs away; two of the team wave in the foreground
        const roll = w('sabak', 'Yahin'), u = k01(f, roll, F(75.3)), x = PLANE_P[0] + 46 * u * u, lift = k01(f, w('sabak', 'surakshit') - 8, F(75.3));
        fx.plane = {p: [x, 7 * lift * lift, PLANE_P[2]], pitch: 0.18 * ease(Math.min(1, lift * 3))};
        add('vigyani', [39.4, 0, 3.4], [[F(71.05), 'idle', 'happy'], [w('sabak', 'sabak') - 2, 'wave', 'happy'], [w('sabak', 'surakshit'), 'cheer', 'proud']], {gaze: [x, 2.5, PLANE_P[2]]});
        add('jaanch1', [41.0, 0, 3.7], [[F(71.05), 'idle', 'happy'], [w('sabak', 'agli') - 2, 'wave', 'happy']], {gaze: [x, 2.5, PLANE_P[2]]});
        card('sabak', [40.2, 2.3, 4.0], w('sabak', 'surakshit') - 2);
        break;
      }
      const xo = bt === 'do' ? w('do', 'do') - 3 : F(19.9);
      fx.plane = {p: PLANE_P, xray: k01(f, xo, xo + 10)};
      if (f >= xo + 4) TAIL_BOXES.forEach((p, i) => B.push({p: [p[0], p[1] - 0.15, p[2]], ry: 0, s: 0.8, glow: bt === 'do' ? 0.6 * Math.max(0, Math.sin(Math.PI * k01(f, xo + 4 + i * 6, xo + 34 + i * 6))) : 0}));
      add('vigyani', [7.2, 0, 1.9], bt === 'do' ? [[F(7.75), 'idle', 'happy'], [xo - 2, 'point', 'proud'], [w('do', 'hote') + 2, 'present', 'happy']] : [[F(19.9), 'present', 'happy'], [w('poonch', 'poonch') - 3, 'point', 'proud']],
        {gaze: [TAIL_BOXES[0][0] + 0.4, TAIL_BOXES[0][1], TAIL_BOXES[0][2]]});
      break;
    }
    case 'cockpit': {   // seen through the windscreen: two pilots; the CVR hears them, the FDR logs speed / height / engine
      const talk1 = bt === 'cvr' && f >= w('cvr', 'cockpit') && f < w('cvr', 'hai') + 6, talk2 = bt === 'cvr' && f >= w('cvr', 'awaaz') - 4;
      add('pilot1', PILOT_L, bt === 'cvr' ? [[F(10.79), 'idle', 'happy'], [w('cvr', 'cockpit') - 2, 'talk', 'happy'], [w('cvr', 'record'), 'point', 'happy']] : [[0, 'point', 'happy'], [F(14.05), 'idle', 'neutral'], [w('fdr', 'speed') - 3, 'point', 'proud'], [w('fdr', 'saikdon') - 2, 'proud', 'proud']],
        {sit: true, talk: talk1, gaze: bt === 'cvr' ? [PILOT_R[0], 1.0, PILOT_R[2]] : 'cam'});
      add('pilot2', PILOT_R, bt === 'cvr' ? [[F(10.79), 'idle', 'neutral'], [w('cvr', 'awaaz') - 3, 'talk', 'happy'], [w('cvr', 'hai') + 4, 'idle', 'happy']] : [[F(14.05), 'idle', 'happy'], [w('fdr', 'oonchai') - 3, 'think', 'neutral'], [w('fdr', 'engine') - 2, 'present', 'happy'], [w('fdr', 'second') - 2, 'proud', 'proud']],
        {sit: true, talk: talk2, gaze: bt === 'cvr' ? [PILOT_L[0], 1.0, PILOT_L[2]] : 'cam'});
      if (bt === 'cvr') card('cvr', [CKP.cx, 2.75, CARD_Z], w('cvr', 'cockpit') - 2);
      else {
        card('fdr', [CKP.cx, 2.75, CARD_Z], F(14.05) + 7, w('fdr', 'speed') - 2);
        card('speed', [CKP.cx - 1.5, 2.75, CARD_Z], w('fdr', 'speed') - 2); card('alt', [CKP.cx, 2.75, CARD_Z], w('fdr', 'oonchai') - 2); card('engine', [CKP.cx + 1.5, 2.75, CARD_Z], w('fdr', 'engine') - 2);
        card('sec', [CKP.cx, 3.55, CARD_Z], w('fdr', 'saikdon') - 2);
      }
      break;
    }
    case 'bench': {   // the board above the bench: memory chip -> insulation -> steel shell
      const st = bt === 'chip' ? 1 : f >= w('kavach', 'steel') - 2 ? 3 : f >= w('kavach', 'insulation') - 2 ? 2 : 1;
      const lb = bt === 'chip' ? (f >= w('chip', 'memory') - 2 ? 1 : 0) : st;
      fx.layers = {p: [BENCH[0] + 0.4, 1.95, BENCH[2] + 0.4], k: k01(f, F(26.81) + 2, F(26.81) + 11), stage: st, labels: lb};
      B.push({p: [BENCH[0] + 0.55, 0.92, BENCH[2] + 0.05], ry: -0.4, s: 0.6});
      add('vigyani', VIG_BENCH, [[F(26.81), 'present', 'happy'], [w('chip', 'memory') - 3, 'point', 'proud'], [w('kavach', 'insulation') - 3, 'present', 'happy'], [w('kavach', 'steel') - 3, 'flex', 'proud'], [w('kavach', 'kavach') + 4, 'proud', 'proud']],
        {gaze: t < 28.4 || (t > 30.4 && t < 34) ? [BENCH[0] + 0.4, 1.9, BENCH[2] + 0.4] : 'cam'});
      break;
    }
    case 'test': {   // the lab: tortured before it flies - the cannon slam, the fire, the pressure
      if (bt === 'satana') {
        const H = held(VIG_CAN);
        B.push({p: H, s: 0.6});
        add('vigyani', VIG_CAN, [[F(36.09), 'present', 'happy'], [w('satana', 'sataya') - 3, 'present', 'smug']], {gaze: t < 37.6 ? [H[0], 0.5, H[2]] : 'cam'});
      } else if (bt === 'takkar') {   // loaded; fires on "takraya"; slams into the plate, drops out intact
        const fire = w('takkar', 'takraya'), fl = ease(k01(f, fire, fire + 4)), drop = k01(f, fire + 4, fire + 16);
        if (f >= fire) { const p = f < fire + 4 ? lerp3(MUZZLE, HIT, fl) : lerp3(HIT, REST, ease(drop)); if (f >= fire + 4) p[1] = HIT[1] * (1 - drop) * (1 - drop) + Math.sin(Math.PI * drop) * 0.25 * (1 - drop);
          B.push({p, s: 0.6, ry: f < fire + 4 ? 0 : 0.6 * drop, rz: f < fire + 4 ? 0 : -0.5 * Math.sin(Math.PI * drop)}); }
        if (f >= fire - 2 && f < fire + 3) fx.puff = {p: [MUZZLE[0] + 0.2, 0.95, MUZZLE[2]], k: k01(f, fire - 2, fire + 10)};
        else if (f >= fire + 3 && f < fire + 20) fx.puff = {p: [TARGET[0] - 0.2, 0.95, TARGET[2]], k: k01(f, fire + 3, fire + 20)};
        add('vigyani', VIG_CAN, [[0, 'present', 'smug'], [F(39.09), 'push', 'smug'], [fire - 2, 'push', 'surprised'], [fire + 8, 'idle', 'surprised'], [w('takkar', 'gravity') - 2, 'point', 'proud'], [w('takkar', 'guna') - 2, 'cheer', 'happy']],
          {gaze: f < fire ? [CANNON[0], 0.9, CANNON[2]] : f < w('takkar', 'gravity') ? [TARGET[0], 0.8, TARGET[2]] : 'cam'});
        card('g3400', [TARGET[0] - 1.6, 2.25, TARGET[2] + 0.6], w('takkar', 'gravity') - 2);
      } else if (bt === 'aag') {   // an hour in 1100 degree fire: it blackens but holds
        fx.fire = k01(f, F(44.99), F(44.99) + 10);
        B.push({p: [FURNACE[0], 0.62, FURNACE[2] + 0.62], s: 0.6, soot: k01(f, F(45.5), F(48.5))});
        add('vigyani', VIG_FUR, [[F(44.99), 'idle', 'surprised'], [w('aag', 'ghante') - 2, 'tired', 'tired'], [w('aag', 'aag') - 2, 'point', 'worried']], {gaze: [FURNACE[0], 0.9, FURNACE[2] + 0.6], sweat: true});
        card('c1100', [FURNACE[0] + 1.7, 2.3, FURNACE[2] + 1.4], w('aag', '1100') - 2);
      } else {   // the pressure tank: the gauge climbs to 6000 m
        fx.gauge = ease(k01(f, F(48.93), w('dabaav', 'dabaav'))); fx.bubbles = 1;
        add('vigyani', VIG_TANK, [[F(48.93), 'think', 'neutral'], [w('dabaav', '6000') - 2, 'point', 'surprised'], [w('dabaav', 'dabaav') - 2, 'cross', 'proud']], {gaze: t < 51.6 ? [TANK[0] + 0.55, 2.2, TANK[2] + 0.7] : 'cam'});
        card('m6000', [TANK[0] - 1.6, 2.4, TANK[2] + 1.6], w('dabaav', '6000') - 2);
      }
      break;
    }
    case 'deep': {   // the seabed: the box sinks to the bottom; the beacon wakes and pings
      extra.push('underwater'); fx.bubbles = bt === 'samudra' ? 1 : 0.5;
      if (bt === 'samudra') { const k = k01(f, F(53.07), F(55.4)); B.push({p: [BOX_DEEP[0] - 0.6 * (1 - k), 6.5 * (1 - ease(k)), BOX_DEEP[2]], s: 0.85, ry: 0.5 + 1.2 * (1 - k), rz: 0.4 * (1 - k)}); }
      else {
        const wake = w('beacon', 'jaag') - 2;
        B.push({p: BOX_DEEP, s: 0.85, ry: 0.5, blink: f >= wake});
        fx.pings = f >= w('beacon', 'ping') - 2 ? [{p: [BOX_DEEP[0] + 0.4, 0.5, BOX_DEEP[2]], t0: w('beacon', 'ping') - 2}] : [];
        card('din30', [BOX_DEEP[0] - 1.4, 2.0, BOX_DEEP[2] + 0.4], w('beacon', '30') - 2);
      }
      break;
    }
    case 'ship': {   // the search ship follows the ping: hydrophone line down, rings on the water
      fx.line = ease(k01(f, F(63.41), F(65.6)));
      fx.pings = [{p: [SHIP_P[0] - 13, 0.06, SHIP_P[2] + 4], t0: F(63.41), flat: true}];
      add('jaanch1', DECK(-3.0), [[F(63.41), 'lookSide', 'neutral'], [w('search', 'peecha') - 2, 'point', 'happy'], [w('search', 'dhoondhti') - 2, 'think', 'neutral']], {gaze: [SHIP_P[0] - 13, 0.1, SHIP_P[2] + 4]});
      add('nauka', DECK(-1.4), [[F(63.41), 'pull', 'neutral'], [w('search', 'dibba') - 2, 'push', 'happy']], {gaze: [SHIP_P[0] - 7.5, 2, SHIP_P[2]]});
      add('jaanch2', DECK(0.4), [[F(63.41), 'think', 'neutral'], [w('search', 'awaaz') - 2, 'point', 'surprised']], {gaze: [SHIP_P[0] - 13, 0.1, SHIP_P[2] + 4]});
      break;
    }
    case 'readout': {   // back in the lab: the box on the desk, the last moments play on the laptop
      fx.screen = k01(f, w('kahani', 'aakhri') - 2, w('kahani', 'aakhri') + 8);
      B.push({p: [DESK2[0] + 0.55, DESK2_H, DESK2[2] + 0.05], s: 0.55, ry: -0.3, soot: 0.6});
      add('jaanch1', SEAT_L, [[F(67.57), 'think', 'neutral'], [w('kahani', 'kahani') - 2, 'idle', 'sad']], {sit: true, gaze: [DESK2[0] - 0.3, 0.95, DESK2[2] - 0.1]});
      add('jaanch2', SEAT_R, [[F(67.57), 'idle', 'neutral'], [w('kahani', 'sunti') - 2, 'think', 'worried']], {sit: true, gaze: [DESK2[0] - 0.3, 0.95, DESK2[2] - 0.1]});
      break;
    }
  }
  fx.boxes = B; fx.cards = cards;
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0, fx};
}
