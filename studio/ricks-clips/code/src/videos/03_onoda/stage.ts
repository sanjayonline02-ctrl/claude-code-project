// STAGE - "Onoda" (Lubang Island 1944-1974): who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// Scenes are chosen from the beat name (shotAt), so the set and the camera switch on the same frame.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {LubangFx, Rifle} from '../../engine/kits/lubang/lubang';
import {TALLY, GRAVES, BEACH_SIGN} from '../../engine/kits/lubang/lubangData';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: LubangFx};

const F = (s: number) => Math.round(s * 30);
/** frame at which word n of `word` in beat `shot` starts */
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (t: number) => t * t * (3 - 2 * t);
type Act = Parameters<typeof seq>[1];

const BEAT_SCENE: Record<string, string> = {hook: 'hook', y44: 'beach', sent: 'beach', order: 'beach', promise: 'beach', warend: 'news', leaflets: 'trail', reads: 'trail',
  years: 'camp', saathi: 'camp', maare: 'graves', akele: 'alone', villagers: 'village', y74: 'scamp', mile: 'scamp', kaha: 'scamp', bole: 'scamp', lauta: 'shop',
  pahunche: 'final', rifle: 'final', end: 'final'};
const sceneOf = (f: number) => BEAT_SCENE[shotAt(f).name];

/** rifle slung across the back of someone standing at p (diagonal, peeking over the shoulder) */
const sling = (p: V3, side = 1): Rifle => ({p: [p[0] + 0.04 * side, 1.0, p[2] - 0.17], r: [0, 0, side * 1.05]});
const lerpR = (a: Rifle, b: Rifle, t: number): Rifle => ({p: a.p.map((v, i) => v + (b.p[i] - v) * t) as V3, r: a.r.map((v, i) => v + (b.r[i] - v) * t) as V3});

// fixed marks
const CAMP_ON: V3 = [-0.7, 0, 0.9];                 // Onoda at his camp
const B_ON: V3 = [-27.3, 0, 0.8], B_TA: V3 = [-26.0, 0, 0.7];   // beach: Onoda / Major Taniguchi
const TR_ON: V3 = [12, 0, 0.8];                     // trail
const SZ: V3 = [-10.3, 0, 1.15], SC_ON: V3 = [-11.9, 0, 0.75];  // Suzuki's camp: Suzuki / Onoda
const SH_SZ: V3 = [39.3, 0, 2.7], SH_SE: V3 = [38.4, 0, 0.85];  // bookshop: Suzuki / the old commander behind the counter
const FIN_ON: V3 = [-0.8, 0, 1.0], FIN_SE: V3 = [0.65, 0, 1.35];

export function stage(f: number): Stage {
  const P: PersonP[] = [], fx: LubangFx = {}, t = f / 30, sc = sceneOf(f), extra: string[] = [], R: Rifle[] = [];
  const ON = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'onoda', p, ...seq(f, list), ...o});
  switch (sc) {
    case 'hook': {   // his jungle camp: still in uniform, rifle on his back, watching the trees
      ON(CAMP_ON, [[0, 'lookSide', 'angry'], [w('hook', 'lekin') - 3, 'idle', 'neutral'], [w('hook', 'aadmi') - 2, 'cross', 'smug']],
        {gaze: t < 2.6 ? [4, 1.3, -2] : 'cam'});
      R.push(sling(CAMP_ON)); fx.year = '1945'; fx.fire = 1; break;
    }
    case 'beach': {   // 1944: the landing boat; Onoda walks up the beach to Major Taniguchi, who gives the order
      const y44 = shotAt(f).name === 'y44';
      if (y44) { fx.ycard = k01(f, F(5.3), F(5.3) + 9); fx.ycardAt = [BEACH_SIGN[0] + 1.7, 1.75, BEACH_SIGN[2] + 0.45]; fx.ycardTxt = '1944'; break; }
      const keys: Key[] = [[F(7.14), -29.8, -2.7], [F(10.6), B_ON[0], B_ON[2]]];
      const [x, z] = pathAt(keys, f), walking = f < F(10.6), pos: V3 = [x, 0, z];
      ON(pos, [[F(7.14), 'walk', 'proud'], [F(10.6), 'idle', 'proud'], [w('sent', 'Lubang') - 2, 'proud', 'proud'], [w('order', 'surrender') - 3, 'idle', 'neutral'],
        [w('promise', 'Hum') - 3, 'idle', 'happy']], walking ? {} : {gaze: [B_TA[0], 1.5, B_TA[2]]});
      R.push(sling(pos));
      P.push({who: 'taniguchi', p: B_TA, ...seq(f, [[F(7.14), 'idle', 'neutral'], [w('sent', 'Lubang') - 4, 'point', 'proud'], [w('order', 'Order') - 3, 'present', 'neutral'],
        [w('order', 'surrender') - 2, 'talk', 'angry'], [w('order', 'jaan') - 3, 'point', 'angry'], [w('promise', 'Hum') - 3, 'present', 'happy']]),
        gaze: walking ? [x, 1.5, z] : [B_ON[0], 1.5, B_ON[2]]});
      fx.order = k01(f, w('order', 'Order') - 2, w('order', 'Order') + 8) * (f < w('order', 'jaan') - 8 ? 1 : 0);
      fx.orderAt = [B_TA[0] - 0.38, 0.85, B_TA[2] + 0.4]; fx.orderTxt = 'stay';
      break;
    }
    case 'news': {   // 1945: the war ends - a newspaper board pops over the empty beach
      fx.news = k01(f, F(22.42) + 3, F(22.42) + 12); fx.newsAt = [BEACH_SIGN[0] + 3.2, 1.55, 0.8];
      extra.push('sepia'); break;
    }
    case 'trail': {   // leaflets rain on the jungle trail; Onoda reads one and tears it: "a trick of the enemy"
      const reads = shotAt(f).name === 'reads', tear = w('reads', 'chaal');
      ON(TR_ON, reads
        ? [[F(32.69), 'think', 'neutral'], [w('reads', 'socha') - 3, 'think', 'smirk'], [tear - 4, 'shrug', 'angry']]
        : [[F(27.37), 'lookSide', 'surprised'], [w('leaflets', 'War') - 3, 'point', 'surprised']],
        {gaze: reads ? (f < tear ? [TR_ON[0] + 0.3, 0.8, TR_ON[2] + 0.38] : 'cam') : [TR_ON[0], 4, TR_ON[2] + 0.5]});
      R.push(sling(TR_ON));
      const mates: [string, V3][] = [['sipahi1', [10.5, 0, 0.3]], ['sipahi2', [13.5, 0, 0.35]], ['sipahi3', [9.5, 0, 1.3]]];
      mates.forEach(([who, p], i) => { P.push({who: who as any, p, ...seq(f, reads ? [[F(32.69), 'idle', 'worried'], [tear - 2 + i * 2, 'cross', 'smirk']] : [[F(27.37) + i * 3, 'lookSide', 'surprised'], [w('leaflets', 'ghar') + i * 2, 'think', 'worried']]),
        gaze: reads ? [TR_ON[0], 1.4, TR_ON[2]] : [p[0], 4, p[2] + 0.4]}); R.push(sling(p, i % 2 ? -1 : 1)); });
      fx.leaf = reads ? 1 : k01(f, F(27.5), F(31.5)); fx.leafAt = [TR_ON[0], 0, TR_ON[2]];
      if (reads) { fx.held = [TR_ON[0] + 0.3, 0.8, TR_ON[2] + 0.38]; fx.heldK = k01(f, F(32.69), F(32.69) + 8); fx.torn = ease(k01(f, tear, tear + 8)); }
      break;
    }
    case 'camp': {   // the years go by (the plank counts up); his comrades leave one by one
      const leave = (who: string, p: V3, f0: number, dir: number, list: Act, to?: [number, number], len = 75) => { const [x, z] = pathAt([[f0, p[0], p[2]], [f0 + len, to ? to[0] : p[0] + dir * 7.5, to ? to[1] : p[2] + 1.0]], f);
        P.push({who: who as any, p: [x, 0, z], ...seq(f, list)}); R.push(sling([x, 0, z], dir)); };
      ON(CAMP_ON, [[F(37.43), 'idle', 'neutral'], [w('saathi', 'ek-ek') - 2, 'lookSide', 'sad'], [w('saathi', 'surrender') - 2, 'slump', 'sad']], {gaze: [CAMP_ON[0] + 2, 1.4, CAMP_ON[2] + 1]});
      R.push(sling(CAMP_ON));
      const s3 = w('saathi', 'ek-ek'), s1 = w('saathi', 'Ek', 1);
      leave('sipahi3', [0.9, 0, 1.6], s3, 1, [[F(37.43), 'idle', 'tired'], [s3, 'tiredWalk', 'tired']], [5.2, -1.2], 60);
      leave('sipahi1', [-1.9, 0, 1.4], s1, -1, [[F(37.43), 'idle', 'worried'], [s1, 'walk', 'worried'], [s1 + 12, 'cheer', 'worried']]);
      const yr = Math.min(1971, 1946 + Math.floor(Math.max(0, f - F(37.43)) / 7));
      fx.year = String(yr); fx.fire = 1; break;
    }
    case 'graves': {   // two of them did not come back: two helmets on sticks on the trail
      ON([GRAVES[0] - 0.2, 0, GRAVES[2] + 2.0], [[F(43.88), 'slump', 'sad']], {gaze: [GRAVES[0], 0.8, GRAVES[2]]});
      R.push(sling([GRAVES[0] - 0.2, 0, GRAVES[2] + 2.0]));
      fx.graves = k01(f, F(43.9), F(43.9) + 14); break;
    }
    case 'alone': {   // alone: bananas, coconuts and a rifle that still works
      ON(CAMP_ON, [[F(45.65), 'tired', 'sad'], [w('akele', 'Kele') - 2, 'present', 'neutral'], [w('akele', 'rifle') - 3, 'proud', 'proud'], [w('akele', 'chaalu') - 2, 'cross', 'smug']],
        {gaze: t > 49.4 && t < 51.4 ? [TALLY[0] + 0.4, 0.9, TALLY[2] + 0.4] : undefined});
      R.push({p: [TALLY[0] + 0.33, 0.6, TALLY[2] + 0.32], r: [0, 0.3, 1.38]});
      fx.food = k01(f, w('akele', 'Kele') - 1, w('akele', 'Kele') + 9); fx.year = '1972'; fx.fire = 1; break;
    }
    case 'village': {   // the war was real for the villagers too: the people of Lubang, grieving
      const V: [string, V3, Act][] = [['pinoy1', [25.7, 0, 0.9], [[F(53.3), 'idle', 'worried'], [w('villagers', 'begunah') - 2, 'slump', 'sad']]],
        ['pinoy2', [26.8, 0, 1.25], [[F(53.3), 'idle', 'sad'], [w('villagers', 'jaan') - 2, 'tired', 'sad']]],
        ['pinoy3', [24.5, 0, 1.45], [[F(53.3), 'think', 'worried'], [w('villagers', 'saalon') - 2, 'slump', 'sad']]]];
      V.forEach(([who, p, list]) => P.push({who: who as any, p, ...seq(f, list)}));
      extra.push('sepia'); break;
    }
    case 'scamp': {   // 1974: Norio Suzuki pitches his tent; Onoda steps out of the jungle
      const keys: Key[] = [[F(60.34), -15.8, 1.7], [F(64.6), SZ[0], SZ[2]]];
      const [x, z] = pathAt(keys, f), sWalk = f < F(64.6), sp: V3 = [x, 0, z], meet = w('mile', 'mil');
      P.push({who: 'suzuki', p: sp, ...seq(f, [[F(60.34), 'walk', 'happy'], [F(64.6), 'idle', 'happy'], [w('y74', 'pahuncha') - 3, 'bounce', 'happy'], [meet - 2, 'slump', 'shock'],
        [w('kaha', 'War') - 3, 'talk', 'worried'], [w('kaha', 'khatm') - 2, 'present', 'happy'], [w('bole', 'Jab') - 2, 'idle', 'worried'], [w('bole', 'hatunga') - 2, 'shrug', 'surprised']]),
        gaze: sWalk ? undefined : f < meet - 6 ? 'cam' : [SC_ON[0], 1.5, SC_ON[2]]});
      if (f >= meet - 24) { const [ox, oz] = pathAt([[meet - 24, -13.4, -0.4], [meet + 6, SC_ON[0], SC_ON[2]]], f), op: V3 = [ox, 0, oz];
        ON(op, [[meet - 24, 'walk', 'angry'], [meet + 6, 'idle', 'angry'], [w('kaha', 'War') - 2, 'cross', 'neutral'], [w('bole', 'Jab') - 3, 'talk', 'angry'], [w('bole', 'commander') - 2, 'point', 'angry'], [w('bole', 'main') - 3, 'cross', 'proud']],
          {gaze: [SZ[0], 1.5, SZ[2]]});
        R.push(sling(op)); }
      fx.ycard = shotAt(f).name === 'y74' ? k01(f, w('y74', '1974'), w('y74', '1974') + 9) : 0; fx.ycardAt = [-12.6, 1.7, 0.2]; fx.ycardTxt = '1974';
      fx.sfire = 1; break;
    }
    case 'shop': {   // Tokyo: the old commander now runs a bookshop; Suzuki walks in
      const keys: Key[] = [[F(78.81), 41.6, 5.0], [F(81.6), SH_SZ[0], SH_SZ[2]]];
      const [x, z] = pathAt(keys, f), walking = f < F(81.6);
      P.push({who: 'suzuki', p: [x, 0, z], ...seq(f, [[F(78.81), 'walk', 'happy'], [F(81.6), 'idle', 'happy'], [w('lauta', 'nikaala') - 2, 'point', 'grin'], [w('lauta', 'dukaan') - 2, 'present', 'happy']]),
        gaze: walking ? undefined : [SH_SE[0], 1.5, SH_SE[2]]});
      P.push({who: 'sensei', p: SH_SE, ...seq(f, [[F(78.81), 'think', 'neutral'], [w('lauta', 'commander') - 2, 'idle', 'surprised'], [w('lauta', 'kitaabon') - 2, 'present', 'happy']]),
        gaze: t < 80.5 ? [SH_SE[0] - 0.4, 1.0, SH_SE[2] + 0.6] : [x, 1.5, z]});
      break;
    }
    case 'final': {   // the old commander comes to the jungle, reads the order; after 29 years the rifle goes down
      const keys: Key[] = [[F(85.51), 3.9, 2.4], [F(87.4), FIN_SE[0], FIN_SE[2]]];
      const [x, z] = pathAt(keys, f), walking = f < F(87.4), sp: V3 = [x, 0, z], rd = w('pahunche', 'Mission'), down = w('rifle', 'rakh');
      P.push({who: 'sensei', p: sp, ...seq(f, [[F(85.51), 'walk', 'neutral'], [F(87.4), 'idle', 'neutral'], [w('pahunche', 'order') - 2, 'present', 'neutral'], [rd + 30, 'idle', 'sad'],
        [down + 10, 'idle', 'happy'], [w('end', 'har') - 2, 'proud', 'proud']]), gaze: walking ? undefined : [FIN_ON[0], 1.5, FIN_ON[2]]});
      ON(FIN_ON, [[F(85.51), 'idle', 'surprised'], [F(87.6), 'proud', 'proud'], [rd + 2, 'slump', 'shock'], [w('rifle', 'Onoda') - 2, 'tired', 'sad'], [down - 18, 'present', 'sad'],
        [down + 8, 'proud', 'proud'], [w('end', 'Jis') + 20, 'idle', 'sad'], [w('end', 'zinda') - 3, 'proud', 'proud']],
        {gaze: t > 96.4 ? 'cam' : [x, 1.5, z]});
      const from = sling(FIN_ON), to: Rifle = {p: [FIN_ON[0] + 0.35, 0.045, FIN_ON[2] + 0.62], r: [0, 0.25, 0]};
      R.push(lerpR(from, to, ease(k01(f, down - 14, down + 6))));
      fx.order = k01(f, w('pahunche', 'order') - 2, w('pahunche', 'order') + 8) * (f < down - 20 ? 1 : 0); fx.orderAt = [FIN_SE[0] - 0.38, 0.85, FIN_SE[2] + 0.42]; fx.orderTxt = 'end';
      fx.year = '1974'; fx.fire = 1; break;
    }
  }
  fx.rifles = R;
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0, fx};
}
