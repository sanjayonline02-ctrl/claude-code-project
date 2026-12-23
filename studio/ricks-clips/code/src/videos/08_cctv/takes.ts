// CAMERA - "CCTV ki ladki": one take per beat; cuts on beat changes. Real-room shots move (push / dolly / whip); the CCTV
// feeds are locked-off high-angle cameras (fixed 'pos:' framing, no push) - the only motion in them is the people.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {ENTRY, GLASS, MON, monAt, LATCH, CAP_FLOOR, SEC_DOOR} from '../../engine/kits/mall/mallData';
const t = T;
const mons: Props = {}; for (let i = 0; i < 8; i++) mons['mon' + (i + 1)] = [monAt(i), [MON.w / 2, MON.h / 2, 0.02]];
export const PROPS: Props = {
  ...mons,
  facade: [[ENTRY[0], 6.0, 0], [11, 5.5, 0.5]],
  shutter: [[ENTRY[0], 2.4, 0.1], [4.6, 2.4, 0.1]],
  wall: [[MON.cx, MON.y0 + MON.h + MON.gap / 2, MON.z], [1.75, 0.62, 0.02]],
  glass: [[GLASS[0], 1.5, 0.05], [1.8, 1.5, 0.05]],
  latch: [LATCH, [0.12, 0.1, 0.12]],
  cap: [[CAP_FLOOR[0] - 0.25, 0.1, CAP_FLOOR[2] + 0.1], [0.5, 0.15, 0.3]],
  secdoor: [[SEC_DOOR[0], 1.3, 0.05], [0.8, 1.3, 0.05]],
};
// the locked-off CCTV views (same framing every time a camera comes back)
const CAM1 = 'pos:-10,1.0,2.6,1.75', CAM8 = 'pos:93.3,0.95,2.05,1.55';
export const TAKES: Take[] = [
  {name: 'hook', why: '3 a.m.: the mall front, shutter down, the sign lit, the empty street; push to the shutter', keys: [
    K(R.hook, 'prop:facade', 'FS', -8, 5, 46, {push: 1.12})]},
  {name: 'guard', why: 'cut inside: the night guard alone at his desk, the monitor glow on his face', keys: [
    K(R.guard, 'ramesh', 'MS', 160, 16, 72, {push: 1.05})]},
  {name: 'screens', why: 'cut behind him: 8 screens, 8 cameras, all quiet', keys: [
    K(R.screens, ['prop:wall', 'ramesh'], 'FS', 10, 10, 80, {push: 1.05})]},
  {name: 'hila', why: 'something moves on camera 1: push in to that screen', keys: [
    K(R.hila, 'prop:mon1', 'MS', 4, 6, 70, {push: 1.02}),
    K(t('hila', 'kuch') - 0.25, 'prop:mon1', 'MCU', 4, 4, 50, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.04})]},
  {name: 'ladki', why: 'the CAM 1 feed full-screen: a girl in the GATE 1 hall, long open hair, her back to the camera', keys: [
    K(R.ladki, CAM1, 'FS', 14, 17, 74, {push: 1.0})]},
  {name: 'wireless', why: 'cut: he grabs the wireless - Gate number 1, is someone inside?', keys: [
    K(R.wireless, 'ramesh', 'MS', 160, 16, 72, {push: 1.03}),
    K(t('wireless', '"gate') - 0.2, 'ramesh', 'MCU', 165, 14, 70, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'khar', why: 'only static answers: the screens break up, the tube light stutters', keys: [
    K(R.khar, ['ramesh', 'prop:mon1'], 'MS', 18, 8, 66, {push: 1.04})]},
  {name: 'khaali', why: 'he looks again (over his shoulder to screen 1) - cut to the CAM 1 feed: the hall is empty', keys: [
    K(R.khaali, ['prop:mon1', 'ramesh'], 'MS', 10, 8, 64, {push: 1.04})]},
  {name: 'khaali_b', why: 'cut to the CAM 1 feed: the hall is empty', keys: [
    K(t('khaali', 'camera'), CAM1, 'FS', 14, 17, 74, {push: 1.0})]},
  {name: 'cam3', why: 'CAM 3: the food court - she walks slowly away between the tables', keys: [
    K(R.cam3, 'pos:31.5,1.1,7.6,3.0', 'FS', 0, 22, 74, {push: 1.0})]},
  {name: 'cam5', why: 'CAM 5: the stairs - she is climbing', keys: [
    K(R.cam5, 'pos:56,1.7,4.4,2.6', 'FS', 0, 12, 70, {push: 1.0})]},
  {name: 'cam7', why: 'CAM 7: the corridor outside the guard room - she walks toward the SECURITY door', keys: [
    K(R.cam7, 'pos:72,1.2,5.4,2.8', 'FS', 0, 18, 70, {push: 1.0})]},
  {name: 'saans', why: 'cut: his breath stops', keys: [
    K(R.saans, 'ramesh', 'MCU', 162, 14, 70, {push: 1.08})]},
  {name: 'paas', why: 'screen 3, screen 5, screen 7 - closer every time', keys: [
    K(R.paas, 'prop:mon3', 'MCU', 4, 3, 40, {push: 1.02}),
    K(t('paas', 'wo') - 0.15, 'prop:mon5', 'MCU', 4, 3, 40, {move: 'dolly', lead: 0.15, dur: 0.6}),
    K(t('paas', 'paas') - 0.15, 'prop:mon7', 'MCU', 4, 3, 38, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.05})]},
  {name: 'kundi', why: 'cut: he slams the latch on the door - then, shaking, back at the screens', keys: [
    K(R.kundi, ['ramesh', 'prop:latch'], 'MS', 0, 4, 66, {push: 1.04})]},
  {name: 'kundi_b', why: 'cut on action: shaking, back in his chair, he turns to the screens', keys: [
    K(t('kundi', 'kaanpte'), 'pos:93.2,0.82,1.68,0.6', 'FS', 160, 14, 72, {push: 1.05})]},
  {name: 'cam8', why: 'camera number 8: push in to that screen', keys: [
    K(R.cam8, 'prop:mon8', 'MS', 2, 4, 40, {push: 1.08})]},
  {name: 'andar', why: 'the CAM 8 feed: the guard room itself, from the high corner - him at the desk', keys: [
    K(R.andar, CAM8, 'FS', -35, 24, 72, {push: 1.0})]},
  {name: 'peeche', why: 'same feed: a glitch - and the girl stands right behind his chair', keys: [
    K(R.peeche, CAM8, 'FS', -35, 24, 72, {push: 1.0})]},
  {name: 'muda', why: 'cut: he whips round in the chair - the room behind him is empty (whip pan)', keys: [
    K(R.muda, 'ramesh', 'MS', 6, 6, 66, {push: 1.04})]},
  {name: 'muda_b', why: 'cut to his eyeline: the room behind him - empty, the door latched', keys: [
    K(t('muda', 'kamra'), 'pos:95.0,0.8,3.6,1.2', 'FS', 240, 12, 80, {push: 1.04})]},
  {name: 'dheere', why: 'slowly he turns back to the screen (over his shoulder, slow push to screen 8)', keys: [
    K(R.dheere, ['ramesh', 'prop:mon8'], 'MS', 4, 8, 66, {push: 1.1})]},
  {name: 'chehra', why: 'the CAM 8 feed: this time her face is turned to the camera', keys: [
    K(R.chehra, 'ladki', 'MS', -35, 24, 60, {push: 1.0})]},
  {name: 'muskura', why: 'and she is smiling (digital zoom in)', keys: [
    K(R.muskura, 'ladki', 'MCU', -35, 24, 56, {push: 1.08})]},
  {name: 'kursi', why: 'zoom back out: his chair is empty, turning by itself; the feed breaks up', keys: [
    K(R.kursi, CAM8, 'FS', -35, 24, 72, {push: 1.0})]},
  {name: 'subah', why: 'cut: the next morning - the day guard comes down the corridor and bangs on the door', keys: [
    K(R.subah, ['dinguard', 'prop:secdoor'], 'FS', 0, 16, 50, {push: 1.04})]},
  {name: 'band', why: 'inside: the latch is shut from the inside - but the room is empty', keys: [
    K(R.band, 'prop:latch', 'CU', -90, 2, 60, {push: 1.04}),
    K(t('band', 'par') - 0.2, 'pos:93.0,0.9,1.9,1.4', 'FS', 24, 14, 80, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.03})]},
  {name: 'mila', why: 'his cap and wireless on the floor; push in', keys: [
    K(R.mila, 'prop:cap', 'MCU', 30, 34, 50, {push: 1.1})]},
  {name: 'harraat', why: 'cut: night again, the empty room, the screens - push in to camera 1', keys: [
    K(R.harraat, 'prop:wall', 'FS', 0, 8, 82, {push: 1.02}),
    K(t('harraat', 'camera') - 0.2, 'prop:mon1', 'MCU', 2, 4, 50, {move: 'dolly', lead: 0.2, dur: 1.0, push: 1.05})]},
  {name: 'do', why: 'the CAM 1 feed: two people walk away, their backs to the camera', keys: [
    K(R.do, CAM1, 'FS', 14, 17, 74, {push: 1.0})]},
];
export const KICKS: Kick[] = [{t: T('muda', 'jhatke') + 0.02, a: 0.3, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
