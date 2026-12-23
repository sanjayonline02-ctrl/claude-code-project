// STAGE - "Agar 1 din internet band ho jaye": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// Scenes are chosen from the beat name (shotAt), so the set and the camera switch on the same frame. All of it is "kalpana":
// a made-up day, generic apps, fictional flight codes, no real brands.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {InternetFx, ScreenK} from '../../engine/kits/internet/internet';
import {HERO_BED, ROUTER, COUNTER, CHAIWALA, CUSTOMER, QUEUE, ATM_DOOR, CALLERS, DESKS, OFFICE_TV, CHECKIN, SEATS_Z, DEP_BOARD, HBED, HDESK,
  SWING, SLIDE, BENCH, DADI_CHAIR, CHARPAI, SCOOTER, ROOF, BILLBOARD} from '../../engine/kits/internet/internetData';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: InternetFx};

const F = (s: number) => Math.round(s * 30);
/** frame at which word n of `word` in beat `shot` starts */
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const k01 = (f: number, a: number, b: number) => cl((f - a) / Math.max(1, b - a));
type Act = Parameters<typeof seq>[1];

export const BEAT_SCENE: Record<string, string> = {hook: 'home', gayab: 'insert', duniya: 'space', yaad: 'street', kalpana: 'space', subah: 'chai', fail: 'insert',
  atm: 'atm', udhar: 'chai', office: 'office', rukta: 'office', airport: 'airport', hospital: 'hosp', kagaz: 'hosp', cab: 'road', gps: 'space', map: 'insert',
  call: 'insert', baat: 'street', shaam: 'park', chhat: 'roof', nuksaan: 'bill', sukoon: 'roof', agli: 'home', status: 'home', maza: 'insert'};
const sceneOf = (f: number) => BEAT_SCENE[shotAt(f).name];
const beat = (f: number) => shotAt(f).name;
/** the swing angle (rad) at frame f; the kid on it rides the seat */
export const swingA = (f: number) => 0.5 * Math.sin(f * 0.14);

export function stage(f: number): Stage {
  const P: PersonP[] = [], fx: InternetFx = {taxi: true, scooter: true}, sc = sceneOf(f), bt = beat(f), extra: string[] = [];
  const add = (who: string, p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: who as any, p, ...seq(f, list), ...o});
  const scr = (k: ScreenK) => { fx.screen = k; };
  switch (sc) {
    case 'home': {   // the bedroom: the hero sits up on the bed edge with his phone; the router on the side table
      const morning2 = bt !== 'hook';
      fx.router = morning2 ? 'on' : 'off';
      const gz: V3 = [HERO_BED[0], 1.0, HERO_BED[2] + 0.6];
      if (bt === 'hook') add('yuva', HERO_BED, [[0, 'tired', 'tired'], [w('hook', 'uthe') - 2, 'phone', 'neutral']], {sit: true, item: 'phone', gaze: gz});
      if (bt === 'agli') add('yuva', HERO_BED, [[0, 'tired', 'tired'], [w('agli', 'lautta') - 4, 'phone', 'surprised'], [w('agli', 'kya') - 4, 'think', 'smirk']],
        {sit: true, item: 'phone', gaze: f < w('agli', 'kya') - 4 ? gz : 'cam'});
      if (bt === 'status') add('yuva', HERO_BED, [[0, 'type', 'grin'], [w('status', 'daalte') + 6, 'type', 'happy']], {sit: true, item: 'phone', gaze: gz});
      break;
    }
    case 'insert': {   // the phone on the table, screen up
      if (bt === 'gayab') scr(f < w('gayab', 'lekin') ? 'home' : 'nonet');
      if (bt === 'fail') scr('upi');
      if (bt === 'map') scr('map');
      if (bt === 'call') scr('call');
      if (bt === 'maza') scr('status');
      break;
    }
    case 'space': {   // the Earth: city lights + the links between them
      if (bt === 'duniya') fx.net = 1 - k01(f, w('duniya', 'poori') - 4, w('duniya', 'ka') + 8);
      if (bt === 'kalpana') fx.net = f < w('kalpana', 'band') ? 1 : 1 - k01(f, w('kalpana', 'band') - 2, w('kalpana', 'band') + 10);
      if (bt === 'gps') { fx.net = 0; const a0 = 0.9; fx.sat = {a: a0 - 0.006 * (f - w('gps', 'lekin')), beam: k01(f, w('gps', 'satellite') - 2, w('gps', 'satellite') + 8)}; }
      break;
    }
    case 'street': {   // the market pavement: people stare at their phones (yaad: the 2021 outage, a memory -> sepia) / talk on calls (baat)
      fx.taxi = false; fx.scooter = false;
      if (bt === 'yaad') { extra.push('sepia');
        add('youngman', CALLERS[0], [[0, 'phone', 'worried'], [w('yaad', 'pareshaan') - 3, 'shrug', 'worried']], {item: 'phone', gaze: [CALLERS[0][0], 1.0, CALLERS[0][2] + 0.6]});
        add('maa', CALLERS[1], [[0, 'phone', 'worried']], {item: 'phone', gaze: [CALLERS[1][0], 1.0, CALLERS[1][2] + 0.6]});
        add('gramin4', CALLERS[2], [[0, 'phone', 'neutral'], [w('yaad', 'band') - 2, 'phone', 'angry']], {item: 'phone', gaze: [CALLERS[2][0], 1.0, CALLERS[2][2] + 0.6]}); }
      if (bt === 'baat') {
        add('youngman', CALLERS[0], [[0, 'call', 'happy']], {item: 'phone', talk: true, gaze: 'cam'});
        add('maa', CALLERS[1], [[0, 'call', 'happy']], {item: 'phone', talk: f > w('baat', 'baat') - 6, gaze: [CALLERS[1][0] - 3, 1.6, CALLERS[1][2] + 2]});
        add('gramin4', CALLERS[2], [[0, 'call', 'grin']], {item: 'phone', talk: true, gaze: [CALLERS[2][0] + 3, 1.6, CALLERS[2][2] + 2]}); }
      break;
    }
    case 'chai': {   // the chai stall: the hero pays by QR (subah) / chacha opens the old udhaar copy (udhar)
      const C: V3 = CUSTOMER, K: V3 = CHAIWALA;
      if (bt === 'subah') { add('yuva', C, [[0, 'idle', 'happy'], [w('subah', 'upi') - 4, 'phone', 'neutral']], {item: f >= w('subah', 'upi') - 4 ? 'phone' : undefined, view: 'side', dir: 1, gaze: [6.0, 1.05, 1.05]});
        add('chacha', K, [[0, 'idle', 'happy']], {gaze: C}); }
      if (bt === 'udhar') { add('yuva', C, [[0, 'shrug', 'worried'], [w('udhar', 'likh') - 4, 'idle', 'happy']], {gaze: K});
        add('chacha', K, [[0, 'idle', 'neutral'], [w('udhar', 'copy') - 4, 'phone', 'neutral'], [w('udhar', 'udhaar') - 4, 'talk', 'grin']], {item: f >= w('udhar', 'copy') - 4 ? 'copy' : undefined, gaze: f < w('udhar', 'udhaar') - 4 ? [K[0] + 0.2, 1.2, K[2] + 0.6] : C}); }
      break;
    }
    case 'atm': {   // the ATM queue; the machine gives up on 'jawaab'
      fx.atmOff = f >= w('atm', 'jawaab'); fx.taxi = false; fx.scooter = false;
      const who = ['gramin1', 'maa', 'gramin3', 'babuji', 'gramin6', 'youngwoman', 'gramin4'];
      QUEUE.forEach((q, i) => add(who[i], q, f >= w('atm', 'jawaab') + 4 + i * 2 ? [[0, 'idle', 'neutral'], [w('atm', 'jawaab') + 4 + i * 2, 'shrug', 'angry']] : [[0, i % 2 ? 'tired' : 'idle', 'tired']],
        {view: 'side', dir: -1, gaze: [ATM_DOOR[0], 1.4, ATM_DOOR[2]], seed: i}));
      break;
    }
    case 'office': {   // people at their desks in front of error screens; the wall TV video call is stuck
      const sit = (who: string, d: V3, list: Act) => add(who, [d[0], 0, d[2] + 0.62], list, {sit: true, view: 'back', gaze: [d[0], 1.1, d[2] - 0.3]});
      if (bt === 'office') { sit('babu', DESKS[0], [[0, 'type', 'neutral'], [w('office', 'email') - 2, 'idle', 'worried']]);
        sit('youngwoman', DESKS[1], [[0, 'type', 'neutral'], [w('office', 'video') - 2, 'think', 'worried']]);
        sit('gramin4', DESKS[2], [[0, 'type', 'neutral'], [w('office', 'cloud') - 2, 'idle', 'worried']]);
        add('babuji', [OFFICE_TV[0] - 1.6, 0, 1.6], [[0, 'idle', 'neutral'], [w('office', 'video') - 2, 'point', 'worried']], {view: 'side', dir: 1, gaze: [OFFICE_TV[0], OFFICE_TV[1], 0.1]}); }
      if (bt === 'rukta') {   // the camera turns round: they give up, facing us
        for (const [i, who] of (['babu', 'youngwoman', 'gramin4'] as const).entries()) add(who, [65.3 + i * 1.5, 0, 3.35 + (i === 1 ? 0.2 : 0)], [[0, 'slump', 'tired'], [w('rukta', 'ruk') - 2 + i * 3, 'shrug', 'tired']], {view: 'front', gaze: 'cam'});
        add('babuji', [OFFICE_TV[0] - 1.6, 0, 1.6], [[0, 'tired', 'sad']], {gaze: 'cam', bg: true}); }
      break;
    }
    case 'airport': {   // check-in screens frozen; passengers stuck; departures all DELAYED
      add('youngwoman', [CHECKIN[0][0], 0, 1.6], [[0, 'type', 'worried'], [w('airport', 'atki') - 2, 'shrug', 'worried']], {gaze: [CHECKIN[0][0], 1.3, 2.3]});
      add('patni', [CHECKIN[1][0], 0, 1.6], [[0, 'type', 'worried']], {gaze: [CHECKIN[1][0], 1.3, 2.3]});
      add('pilot1', [CHECKIN[1][0] - 0.4, 0, 3.6], [[0, 'idle', 'neutral'], [w('airport', 'atki') + 4, 'think', 'worried']], {view: 'back', gaze: [CHECKIN[1][0], 1.3, 2.3]});
      add('gramin2', [CHECKIN[0][0] + 0.3, 0, 3.7], [[0, 'idle', 'worried'], [w('airport', 'late') - 2, 'shrug', 'angry']], {view: 'back', gaze: [CHECKIN[0][0], 1.3, 2.3]});
      add('pilot2', [DEP_BOARD[0] + 1.5, 0, 5.4], [[0, 'idle', 'neutral'], [w('airport', 'flights') - 2, 'tired', 'tired']], {view: 'back', gaze: [DEP_BOARD[0], DEP_BOARD[1], 0.1]});
      for (const [i, who] of (['gramin1', 'gramin6', 'babuji', 'gramin3'] as const).entries()) add(who, [92 + i * 2.25 + (i > 1 ? 9 : 0), 0, SEATS_Z + 0.05], [[0, i % 2 ? 'tired' : 'phone', 'tired']], {sit: true, item: i % 2 ? undefined : 'phone', bg: true, seed: i});
      break;
    }
    case 'hosp': {   // the doctor can't open the online record; treatment goes on - on paper
      const D: V3 = [HDESK[0] - 1.0, 0, HDESK[2] + 0.7];
      add('lalbihari', [HBED[0] + 0.35, 0.2, HBED[2] + 0.5], [[0, 'idle', 'worried'], ...(bt === 'kagaz' ? [[w('kagaz', 'ilaaj') - 2, 'idle', 'happy']] as Act : [])], {sit: true, gaze: D});
      if (bt === 'hospital') add('vigyani', D, [[0, 'idle', 'neutral'], [w('hospital', 'record') - 4, 'point', 'worried'], [w('hospital', 'khol') - 2, 'shrug', 'worried']],
        {view: 'side', dir: 1, gaze: [HDESK[0], 1.1, HDESK[2] - 0.2]});
      if (bt === 'kagaz') add('vigyani', D, [[0, 'idle', 'neutral'], [w('kagaz', 'kaagaz') - 6, 'phone', 'happy']], {item: f >= w('kagaz', 'kaagaz') - 6 ? 'clip' : undefined, view: 'front',
        gaze: f >= w('kagaz', 'kaagaz') - 6 ? [D[0] + 0.2, 1.2, D[2] + 0.6] : [HBED[0] + 0.35, 1.2, HBED[2] + 0.5]});
      break;
    }
    case 'road': {   // the stuck rider on the delivery scooter, the taxi standing with its app down
      add('jaanch1', [SCOOTER[0] - 0.25, 0.3, SCOOTER[2] + 0.34], [[0, 'phone', 'worried'], [w('cab', 'sab') - 2, 'shrug', 'angry']], {sit: true, inCar: true, item: f < w('cab', 'sab') - 2 ? 'phone' : undefined, view: 'front', gaze: 'cam'});
      break;
    }
    case 'park': {   // evening: kids out in the park - one on the swing, one going down the slide... one cheering
      fx.swing = true;
      const a = swingA(f);
      add('bachchi', [SWING[0], 2.45 - 1.9 * Math.cos(a) - 0.3, SWING[2] + 1.9 * Math.sin(a)], [[0, 'cheer', 'happy']], {sit: true, inCar: true, gaze: 'cam'});
      add('bachcha', [SWING[0] + 2.0, 0, SWING[2] + 1.5], [[0, 'cheer', 'happy']], {gaze: 'cam'});
      add('kid', [SLIDE[0] + 0.9, 0, SLIDE[2] + 2.3], [[0, 'bounce', 'happy']], {gaze: [SWING[0] + 2.0, 1.0, SWING[2] + 1.5]});
      add('patni', [BENCH[0] - 0.4, 0, BENCH[2] + 0.12], [[0, 'idle', 'happy']], {sit: true, gaze: [SWING[0], 1.0, SWING[2]], bg: true});
      break;
    }
    case 'roof': {   // the rooftop: neighbours on the charpai, Dadi in her chair (chhat) / everyone at ease at sunset (sukoon)
      const DADI: V3 = [DADI_CHAIR[0], 0, DADI_CHAIR[2] + 0.12];
      const N1: V3 = [CHARPAI[0] - 0.5, 0, CHARPAI[2] + 0.25], N2: V3 = [CHARPAI[0] + 0.5, 0, CHARPAI[2] + 0.25];
      if (bt === 'chhat') {
        add('dadi', DADI, [[0, 'idle', 'happy'], [w('chhat', 'dadi') - 2, 'talk', 'happy'], [w('chhat', 'roz') - 2, 'present', 'smug']], {sit: true, talk: f >= w('chhat', 'hamaare') - 2, gaze: f >= w('chhat', 'hamaare') - 2 ? 'cam' : N2});
        add('gramin2', N1, [[0, 'talk', 'happy'], [w('chhat', 'dadi') - 2, 'idle', 'happy']], {sit: true, gaze: f < w('chhat', 'dadi') - 2 ? N2 : DADI});
        add('gramin5', N2, [[0, 'idle', 'happy'], [w('chhat', 'roz') + 4, 'cheer', 'happy']], {sit: true, gaze: f < w('chhat', 'dadi') - 2 ? N1 : DADI}); }
      if (bt === 'sukoon') {
        add('dadi', DADI, [[0, 'idle', 'happy']], {sit: true, gaze: [ROOF.x1, 2, -10]});
        add('yuva', N1, [[0, 'idle', 'happy'], [w('sukoon', 'sukoon') - 2, 'idle', 'closed']], {sit: true, gaze: [ROOF.x1, 2, -10]});
        add('gramin5', N2, [[0, 'idle', 'happy']], {sit: true, gaze: DADI});
        add('bachcha', [CHARPAI[0] + 2.2, 0, CHARPAI[2] + 1.2], [[0, 'wave', 'happy']], {gaze: DADI}); }
      break;
    }
    case 'bill': {   // the big street billboard: the 5G ad flips to a falling loss graph
      fx.bill = f < w('nuksaan', 'nuksaan') - 2 ? 'ad' : 'loss';
      add('gramin3', [BILLBOARD[0] - 2.0, 0, 3.4], [[0, 'idle', 'neutral'], [w('nuksaan', 'arabon') - 2, 'shrug', 'shock']], {view: 'back', gaze: [BILLBOARD[0], BILLBOARD[1], BILLBOARD[2]], bg: true});
      break;
    }
  }
  void ROUTER; void k01;
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0, fx};
}
