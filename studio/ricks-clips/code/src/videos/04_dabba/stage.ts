// STAGE - "Mumbai ke Dabbawale": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// Scenes are chosen from the beat name (shotAt), so the set and the camera switch on the same frame.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {MumbaiFx, Tiffin, Crate} from '../../engine/kits/mumbai/mumbai';
import {DESK, DESK_H, TRAIN_A_STOP} from '../../engine/kits/mumbai/mumbaiData';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: MumbaiFx};

const F = (s: number) => Math.round(s * 30);
/** frame at which word n of `word` in beat `shot` starts */
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
type Act = Parameters<typeof seq>[1];

const BEAT_SCENE: Record<string, string> = {hook: 'icons', lakhon: 'platA', mez: 'office', nau: 'lane', maa: 'lane', darwaza: 'lane', relay: 'lane', gali: 'lane',
  cycle: 'arrive', zameen: 'platA', dhakkan: 'lid', address: 'lid', train: 'platA', crates: 'platA', wazan: 'platA', church: 'platC', daud: 'street',
  barah: 'office', haath: 'platC', galti: 'platC', padhe: 'icons', bas: 'icons', saal: 'platA', shaam: 'lane'};
const sceneOf = (f: number) => BEAT_SCENE[shotAt(f).name];
const beat = (f: number) => shotAt(f).name;

// ---- fixed marks ----
const HERO_A: V3 = [4.2, 0, 1.5];                                   // dabba1 on the Andheri platform (hook / padhe / bas)
const ICON_P = (i: number): V3 => [5.0, 2.15 - i * 0.7, 1.6];   // a column of icons to his right
const D2: V3 = [3.4, 0, 1.75], D3: V3 = [5.3, 0, 1.9], D4: V3 = [7.1, 0, 1.7];   // the sorting gang (Andheri)
const C_OFF = 48;                                                  // Churchgate offset from Andheri marks
const MAA: V3 = [-35.2, 0, 0.75], AT_DOOR: V3 = [-34.0, 0, 1.2], CYC_L: V3 = [-32.5, 0, 0.75];
const NEIGH: V3 = [-29.4, 0, 0.75], AT_NEIGH: V3 = [-30.5, 0, 1.25];
/** the cycle he wheels: just behind him, to his right */
const bike = (p: V3, n: number) => ({p: [p[0] + 0.35, 0, p[2] - 0.6] as V3, ry: 0, n});
const BABU: V3 = [DESK[0], 0, DESK[2] - 0.82];
const DESK_T: V3 = [DESK[0] + 0.15, DESK_H, DESK[2] + 0.12];
/** hand-held tiffin in front of someone standing at p, facing +x (dir 1) / -x (dir -1) */
const held = (p: V3, dir = 1): V3 => [p[0] + 0.3 * dir, 0.5, p[2] + 0.28];
const COLS = ['#c8202a', '#2a5f9a', '#3f8a5a', '#f2b234'];

/** platform tiffin rows (sorted by lid colour); n = how many are down yet; x0 shifts to Churchgate */
function rows(x0: number, n = 999, f = 0, sortAt = -1): Tiffin[] {
  const out: Tiffin[] = []; let i = 0;
  for (let r = 0; r < 3; r++) for (let x = 2.2; x < 8.2; x += 0.3) { if (i >= n) break;
    const seedC = COLS[(r + Math.floor(x * 3)) % 4], col = sortAt >= 0 ? COLS[r] : seedC;
    let p: V3 = [x0 + x, 0, 0.15 + r * 0.36];
    if (sortAt >= 0 && seedC !== col) { const k = ease(k01(f, sortAt + (i % 9) * 4, sortAt + (i % 9) * 4 + 14)); const from: V3 = [x0 + x, 0, 0.15 + ((r + 1) % 3) * 0.36];
      p = lerp3(from, p, k); p[1] = Math.sin(Math.PI * k) * 0.25; out.push({p, c: k < 0.5 ? seedC : col, ry: x}); }
    else out.push({p, c: col, ry: x * 1.7});
    i++; }
  return out;
}

export function stage(f: number): Stage {
  const P: PersonP[] = [], fx: MumbaiFx = {}, t = f / 30, sc = sceneOf(f), bt = beat(f), extra: string[] = [];
  const T_: Tiffin[] = [], C_: Crate[] = [], cards: NonNullable<MumbaiFx['cards']> = [];
  const add = (who: string, p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: who as any, p, ...seq(f, list), ...o});
  const card = (id: string, p: V3, f0: number, f1 = 1e9, s?: number) => { if (f >= f0 && f < f1) cards.push({id, p, k: k01(f, f0, f0 + 9), s}); };
  switch (sc) {
    case 'icons': {   // dabba1 on the Andheri platform; icons pop beside him (no app / no GPS / no scanner; no computer / no app; colour / number / timetable)
      T_.push(...rows(0)); fx.trainX = bt === 'hook' ? undefined : TRAIN_A_STOP;
      if (bt === 'hook') {
        add('dabba1', HERO_A, [[0, 'idle', 'smug'], [w('hook', 'na', 1) - 2, 'shrug', 'neutral'], [w('hook', 'scanner') - 3, 'cross', 'smug']], {gaze: 'cam'});
        card('nope_app', ICON_P(0), 2); card('nope_gps', ICON_P(1), w('hook', 'GPS') - 2); card('nope_scan', ICON_P(2), w('hook', 'scanner') - 2);
      } else if (bt === 'padhe') {
        add('dabba1', HERO_A, [[F(73.05), 'idle', 'neutral'], [w('padhe', 'padhe-likhe') - 3, 'shrug', 'happy'], [w('padhe', 'computer') - 3, 'idle', 'smug']], {gaze: t < 75.6 ? 'cam' : [ICON_P(0)[0], 1.2, ICON_P(0)[2]]});
        card('nope_pc', ICON_P(0), w('padhe', 'computer') - 2); card('nope_app', ICON_P(1), w('padhe', 'app') - 2);
      } else {
        add('dabba1', HERO_A, [[F(73.05), 'idle', 'smug'], [F(77.86), 'point', 'happy'], [w('bas', 'timetable') - 3, 'proud', 'proud']], {gaze: t < 80 ? [ICON_P(1)[0], 1.2, ICON_P(1)[2]] : 'cam'});
        card('ok_rang', ICON_P(0), w('bas', 'rang') - 2); card('ok_num', ICON_P(1), w('bas', 'number') - 2); card('ok_time', ICON_P(2), w('bas', 'timetable') - 2);
      }
      break;
    }
    case 'platA': {   // Andheri platform: tiffins on the ground, the sorting gang, the train, the crates, 60 kg on the head, 130 years
      if (bt === 'lakhon') {
        T_.push(...rows(0));
        add('dabba2', D2, [[F(3.69), 'think', 'neutral'], [w('lakhon', 'laakhon') - 3, 'present', 'happy']]);
        add('dabba3', D3, [[F(3.69), 'point', 'neutral'], [w('lakhon', 'laakhon') - 2, 'proud', 'proud']]);
        add('dabba4', D4, [[F(3.69), 'idle', 'happy'], [w('lakhon', 'laakhon'), 'cheer', 'happy']]);
        card('lakhon', [5.3, 2.6, 1.95], w('lakhon', 'laakhon') - 2);
      } else if (bt === 'zameen') {
        const down = Math.floor(60 * k01(f, F(26.63), F(29.4)));
        T_.push(...rows(0, down, f, f >= w('zameen', 'sorting') - 4 ? w('zameen', 'sorting') - 4 : -1));
        add('dabba2', D2, [[F(26.63), 'present', 'neutral'], [w('zameen', 'sorting') - 3, 'point', 'happy']]);
        add('dabba3', D3, [[F(26.63), 'think', 'neutral'], [w('zameen', 'sorting') - 2, 'point', 'proud']]);
        add('dabba4', D4, [[F(26.63), 'present', 'happy'], [w('zameen', 'shuru') - 2, 'bounce', 'happy']]);
      } else if (bt === 'train' || bt === 'crates' || bt === 'wazan') {
        T_.push(...rows(0, 999, 1e9, 0).slice(0, 46));
        const arr = k01(f, F(42.74), F(44.1)); fx.trainX = bt === 'train' ? -44 + (TRAIN_A_STOP + 44) * (1 - Math.pow(1 - arr, 3)) : TRAIN_A_STOP;
        if (bt === 'train') {
          add('dabba2', [TRAIN_A_STOP - 0.75, 0, 1.05], [[F(42.74), 'lookSide', 'surprised'], [F(43.9), 'point', 'happy'], [F(44.23), 'push', 'proud']], {gaze: [0, 1.6, -2]});
          add('dabba3', D3, [[F(42.74), 'idle', 'neutral'], [F(43.7), 'proud', 'proud']], {gaze: [0, 1.6, -2]});
          add('dabba4', [TRAIN_A_STOP + 1.95, 0, 1.15], [[F(42.74), 'lookSide', 'happy'], [F(43.8), 'cheer', 'happy'], [F(44.23), 'idle', 'happy']], {gaze: [-2, 1.6, -2]});
          C_.push({p: [TRAIN_A_STOP, 0, 0.45], ry: Math.PI / 2, n: 12}, {p: [TRAIN_A_STOP + 1.2, 0, 0.45], ry: Math.PI / 2, n: 12});
        } else if (bt === 'crates') {
          const c1 = ease(k01(f, w('crates', 'crates') - 2, w('crates', 'crates') + 34)), c2 = ease(k01(f, w('crates', 'chadhaaye') - 6, w('crates', 'chadhaaye') + 26));
          C_.push({p: lerp3([TRAIN_A_STOP, 0, 0.45], [TRAIN_A_STOP, 0, -2.6], c1), ry: Math.PI / 2, n: 12});
          C_.push({p: lerp3([TRAIN_A_STOP + 1.2, 0, 0.45], [TRAIN_A_STOP, 0.16, -2.6], c2), ry: Math.PI / 2, n: 12});
          add('dabba2', [TRAIN_A_STOP - 0.75, 0, 1.05], [[F(43.9), 'point', 'happy'], [F(44.23), 'push', 'proud'], [w('crates', 'chadhaaye') + 10, 'proud', 'happy']], {gaze: [TRAIN_A_STOP, 0.6, -1.5]});
          add('dabba4', [TRAIN_A_STOP + 1.95, 0, 1.15], [[F(43.8), 'cheer', 'happy'], [F(44.23), 'idle', 'happy'], [w('crates', 'chadhaaye') - 8, 'push', 'proud'], [F(47.4), 'idle', 'happy']], {gaze: [TRAIN_A_STOP, 0.6, -1.5]});
          add('dabba3', D3, [[F(43.7), 'proud', 'proud'], [F(44.23), 'point', 'neutral']], {gaze: [TRAIN_A_STOP, 1.2, -1.5]});
        } else {   // wazan: dabba3 lifts a full crate onto his head; the other two watch
          const H: V3 = D3, up = ease(k01(f, w('wazan', 'sir') - 8, w('wazan', 'uthaya') + 4));
          C_.push({p: [H[0], 1.4 * up, H[2] + 0.55 * (1 - up)], ry: 0, n: 12});
          add('dabba3', H, [[F(47.5), 'point', 'neutral'], [F(48.09), 'idle', 'proud'], [w('wazan', '60') - 3, 'flex', 'proud'], [w('wazan', 'sir') - 8, 'cheer', 'tired'], [w('wazan', 'uthaya') + 6, 'cheer', 'proud']], {gaze: 'cam'});
          add('dabba2', [TRAIN_A_STOP - 0.75, 0, 1.05], [[F(47.4), 'proud', 'happy'], [w('wazan', 'kilo') - 3, 'point', 'surprised']], {gaze: [H[0], 1.3, H[2]]});
          add('dabba4', [TRAIN_A_STOP + 1.95, 0, 1.15], [[F(47.4), 'idle', 'happy'], [w('wazan', 'uthaya'), 'cheer', 'happy']], {gaze: [H[0], 1.3, H[2]]});
          card('kg60', [7.0, 2.15, 1.8], w('wazan', '60') - 2);
        }
      } else {   // saal: the whole gang, crates on their heads, train behind: 130+ years
        fx.trainX = TRAIN_A_STOP; T_.push(...rows(0, 999, 1e9, 0).slice(23));
        const G: [string, V3][] = [['dabba2', [2.4, 0, 1.6]], ['dabba1', [4.0, 0, 1.75]], ['dabba3', [5.6, 0, 1.75]], ['dabba4', [7.2, 0, 1.6]]];
        G.forEach(([who, p], i) => { add(who, p, [[F(81.52), 'cheer', 'proud'], [w('saal', 'aaj') + i * 3, 'cheer', 'happy'], [w('saal', 'chalta') + i * 2, 'proud', 'proud']], {gaze: 'cam'});
          C_.push({p: [p[0], 1.4, p[2]], ry: 0, n: 12}); });
        card('saal130', [4.8, 2.75, 1.95], w('saal', '130') + 7);
      }
      break;
    }
    case 'lid': {   // close-up board: the painted lid code, then its four meanings
      T_.push(...rows(0, 999, 1e9, 0));
      const st = f >= w('dhakkan', 'number') - 2 || bt === 'address' ? 3 : f >= w('dhakkan', 'akshar') - 2 ? 2 : f >= w('dhakkan', 'rang') - 2 ? 1 : 0;
      const lb = bt !== 'address' ? 0 : f >= w('address', 'manzil') - 2 ? 4 : f >= w('address', 'building') - 2 ? 3 : f >= w('address', 'dabbawala') - 2 ? 2 : f >= w('address', 'station') - 2 ? 1 : 0;
      fx.lid = {p: [5.3, 1.45, 1.95], k: k01(f, F(31.27), F(31.27) + 9), stage: st, labels: lb};
      add('dabba3', [3.95, 0, 1.85], [[F(31.27), 'present', 'happy'], [w('dhakkan', 'number') - 2, 'point', 'proud'], [w('address', 'Yahi') - 2, 'proud', 'proud'], [w('address', 'Kaun', 1) - 3, 'point', 'happy'], [w('address', 'manzil') + 6, 'proud', 'proud']],
        {gaze: t < 35 || t > 37 ? [5.3, 1.45, 1.95] : 'cam'});
      break;
    }
    case 'office': {   // the office: a tiffin lands on the right desk (mez) / 12:30, it opens - hot home food (barah)
      fx.fan = 1;
      if (bt === 'mez') {
        const land = w('mez', 'mez') - 2, k = k01(f, land - 10, land);
        if (f >= land - 10) T_.push({p: [DESK_T[0], DESK_T[1] + 0.9 * (1 - ease(k)), DESK_T[2]], c: '#c8202a'});
        add('babuji', BABU, [[F(7.12), 'think', 'neutral'], [land + 2, 'cheer', 'happy']], {sit: true, gaze: f < land ? 'cam' : [DESK_T[0], 0.9, DESK_T[2]]});
      } else {
        const open = w('barah', 'Garam') - 3;
        card('clock1230', [119.55, 1.85, 1.9], F(58.63) + 7);
        if (f >= w('barah', 'Tiffin') - 2) T_.push({p: DESK_T, c: '#c8202a', open: f >= open, s: f >= open ? 1.15 : 1});
        if (f >= open) fx.steam = k01(f, open, open + 15);
        add('babuji', BABU, [[F(58.63), 'idle', 'tired'], [w('barah', 'Tiffin') - 2, 'lookSide', 'surprised'], [open, 'eureka', 'happy'], [w('barah', 'ghar') - 2, 'proud', 'happy']],
          {sit: true, gaze: f < w('barah', 'Tiffin') ? 'cam' : f < w('barah', 'ghar') ? [DESK_T[0], 0.9, DESK_T[2]] : 'cam'});
      }
      break;
    }
    case 'lane': {   // Andheri lane: 9 am, maa packs the tiffin, the dabbawala at the door, the relay starts, house to house; evening: the tiffin comes back
      const golden = bt === 'shaam';
      if (bt !== 'gali') add('gramin5', NEIGH, [[0, golden ? 'wave' : 'idle', 'happy']], {gaze: [-33, 1.2, 1.2]});   // the neighbour is always at her door
      if (bt === 'nau') { card('clock9', [-33.0, 2.35, 1.3], F(10.0) + 7); add('maa', MAA, [[F(10.0), 'idle', 'happy']]); fx.cycle = bike([-28.6, 0, 1.6], 0);
        add('dabba1', [-28.6, 0, 1.6], [[F(10.0), 'idle', 'neutral']], {gaze: [-35, 1.2, 1]}); break; }
      if (bt === 'maa') {   // maa holds up the packed tiffin; the dabbawala walks up from the right
        add('maa', MAA, [[F(11.87), 'idle', 'happy'], [w('maa', 'tiffin') - 3, 'present', 'happy']], {gaze: 'cam'});
        if (f >= w('maa', 'tiffin') - 3) T_.push({p: held(MAA), c: '#c8202a', s: 1.0});
        const [x, z] = pathAt([[F(12.4), -28.6, 1.6], [F(14.8), AT_DOOR[0] + 0.9, AT_DOOR[2]]], f);
        add('dabba1', [x, 0, z], [[F(11.87), 'idle', 'neutral'], [F(12.4), 'walk', 'happy'], [F(14.8), 'idle', 'happy']]);
        fx.cycle = bike([x, 0, z], 0); break; }
      if (bt === 'darwaza' || bt === 'relay') {   // he stands at the door; the tiffin changes hands on "dabbawala"; on "relay" it goes onto the cycle
        const give = w('darwaza', 'dabbawala') - 2, hang = bt === 'relay' ? w('relay', 'relay') - 8 : 1e9;
        const [x, z] = pathAt([[F(14.97), AT_DOOR[0] + 0.9, AT_DOOR[2]], [F(15.9), AT_DOOR[0], AT_DOOR[2]], [hang + 8, AT_DOOR[0], AT_DOOR[2]], [F(23.0), AT_NEIGH[0], AT_NEIGH[2]]], f), me: V3 = [x, 0, z];
        add('dabba1', me, [[F(14.97), 'walk', 'happy'], [F(15.9), 'idle', 'happy'], [w('darwaza', 'safed') - 2, 'proud', 'proud'], [give - 4, 'present', 'happy'], [give + 14, 'idle', 'happy'], [hang + 8, 'walk', 'happy']],
          {gaze: f < give - 10 ? 'cam' : [MAA[0], 1.2, MAA[2]]});
        add('maa', MAA, [[F(14.97), 'present', 'happy'], [give + 10, 'wave', 'happy']], {gaze: me});
        if (f < give) T_.push({p: held(MAA), c: '#c8202a'});
        else if (f < hang) T_.push({p: lerp3(held(MAA), held(me, -1), ease(k01(f, give, give + 8))), c: '#c8202a'});
        fx.cycle = bike(me, f >= hang + 4 ? 1 : 0);
        if (bt === 'relay') card('relay', [-32.4, 2.35, 1.7], F(19.16) + 3, 1e9, 1.25);
        break; }
      if (bt === 'gali') {   // he pushes the cycle to the neighbour's door; she hands over another tiffin; the cycle fills up
        const hang = w('relay', 'relay') - 8, [x, z] = pathAt([[hang + 8, AT_DOOR[0], AT_DOOR[2]], [F(23.0), AT_NEIGH[0], AT_NEIGH[2]]], f), me: V3 = [x, 0, z], take = w('gali', 'jama') - 2;
        add('dabba1', me, [[F(21.53), 'walk', 'happy'], [F(23.0), 'idle', 'happy'], [take - 2, 'present', 'happy'], [take + 12, 'proud', 'proud']], {gaze: f > F(22.6) ? [NEIGH[0], 1.2, NEIGH[2]] : undefined});
        add('gramin5', NEIGH, [[0, 'idle', 'happy'], [F(21.53), 'present', 'happy'], [take + 10, 'wave', 'happy']], {gaze: me});
        if (f < take + 8) T_.push({p: lerp3(held(NEIGH), held(me, -1), ease(k01(f, take, take + 8))), c: '#2a5f9a'});
        fx.cycle = bike(me, f < take + 8 ? 1 + Math.floor(3 * k01(f, F(21.53), F(23))) : 5 + Math.floor(3 * k01(f, take + 8, take + 30)));
        break; }
      // shaam: golden hour - he wheels back with the empty tiffins and hands this one to maa
      const [x, z] = pathAt([[F(86.88), -28.8, 1.5], [F(89.2), AT_DOOR[0], AT_DOOR[2]]], f), me: V3 = [x, 0, z], give = w('shaam', 'haathon') - 4;
      add('dabba1', me, [[F(86.88), 'walk', 'happy'], [F(89.2), 'idle', 'happy'], [give - 6, 'present', 'happy'], [give + 12, 'proud', 'proud'], [w('shaam', 'pahunch') - 2, 'wave', 'happy']],
        {gaze: f > F(89) ? [MAA[0], 1.2, MAA[2]] : undefined});
      add('maa', MAA, [[F(86.88), 'idle', 'happy'], [give - 2, 'present', 'happy'], [w('shaam', 'ghar') - 2, 'proud', 'happy']], {gaze: me});
      T_.push({p: f < give ? held(me, -1) : lerp3(held(me, -1), held(MAA), ease(k01(f, give, give + 8))), c: '#c8202a'});
      fx.cycle = bike(me, 6);
      void golden; break;
    }
    case 'arrive': {   // Andheri station: he wheels the full cycle along the platform
      const [x, z] = pathAt([[F(24.3), -5.8, 1.5], [F(26.4), 0.4, 1.5]], f);
      add('dabba1', [x, 0, z], [[F(24.3), 'walk', 'happy'], [F(26.4), 'proud', 'proud']]);
      fx.cycle = {p: [x + 0.35, 0, z - 0.62], ry: 0, n: 8};
      break;
    }
    case 'platC': {   // Churchgate: sorting again / the tiffin passes from hand to hand / a mistake? maybe one in lakhs
      T_.push(...rows(C_OFF, 999, bt === 'church' ? f : 1e9, bt === 'church' ? w('church', 'sorting') - 6 : 0).slice(0, bt === 'church' ? 69 : 40));
      if (bt === 'church') {
        add('dabba2', [D2[0] + C_OFF, 0, D2[2]], [[F(52.89), 'think', 'neutral'], [w('church', 'sorting') - 2, 'point', 'happy']]);
        add('dabba3', [D3[0] + C_OFF, 0, D3[2]], [[F(52.89), 'present', 'happy']]);
        add('dabba4', [D4[0] + C_OFF, 0, D4[2]], [[F(52.89), 'point', 'neutral'], [w('church', 'sorting'), 'bounce', 'happy']]);
      } else {
        const G: [string, V3][] = [['dabba1', [50.3, 0, 1.6]], ['dabba2', [51.45, 0, 1.65]], ['dabba3', [52.6, 0, 1.6]], ['dabba4', [53.75, 0, 1.65]]];
        if (bt === 'haath') {   // one tiffin goes down the line: dabba1 -> 2 -> 3 -> 4
          const hops = [w('haath', 'Ek'), w('haath', 'din'), w('haath', 'kai'), w('haath', 'guzarta')];
          let tp = held(G[0][1]);
          for (let i = 0; i < 3; i++) { const a = hops[i] + 4, k = ease(k01(f, a, a + 10)); if (f >= a) tp = lerp3(held(G[i][1]), held(G[i + 1][1]), k); }
          T_.push({p: tp, c: '#c8202a', s: 1.1});
          G.forEach(([who, p], i) => add(who, p, [[F(64.23), 'idle', 'happy'], [hops[Math.max(0, i - 1)] + (i ? 10 : 0), 'present', 'happy'], [hops[Math.min(3, i + 1)] + 12, 'proud', 'proud']],
            {gaze: [G[Math.min(3, i + 1)][1][0], 1.1, 1.6]}));
        } else {   // galti
          const k = w('galti', 'galti') - 2;
          G.forEach(([who, p], i) => add(who, p, [[F(67.63), 'proud', 'proud'], [w('galti', 'kaha') - 2 + i * 2, 'shrug', 'smug'], [w('galti', 'ek') - 2 + i * 2, 'cheer', 'happy'], [w('galti', 'hai', 2) + 6, 'proud', 'proud']], {gaze: 'cam'}));
          card('galti', [52.05, 2.6, 1.9], k);
        }
      }
      break;
    }
    case 'street': {   // Fort: the new dabbawalas hurry to the offices, one with a crate on his head
      const [x3, z3] = pathAt([[F(54.68), 86.4, 2.2], [F(58.4), 95.0, 1.7]], f), [x4, z4] = pathAt([[F(54.68), 85.1, 1.95], [F(58.4), 93.3, 1.5]], f);
      add('dabba3', [x3, 0, z3], [[F(54.68), 'walk', 'proud'], [F(58.4), 'cheer', 'proud']], {pace: 1.35});
      C_.push({p: [x3, 1.4, z3], ry: 0, n: 12});
      add('dabba4', [x4, 0, z4], [[F(54.68), 'walk', 'happy'], [F(58.4), 'idle', 'happy']], {pace: 1.4});
      T_.push({p: held([x4, 0, z4], 1), c: '#2a5f9a'});
      break;
    }
  }
  fx.tiffins = T_; fx.crates = C_; fx.cards = cards;
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0, fx};
}
