// CAMERA - "Black box": one continuous take per location; inside a take the camera travels subject to subject on the word
// (push-in default, pull-back as reveal). Cuts on location changes.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {BOX_CRASH, FUSE_B, PLANE_P, CKP, BENCH, TARGET, FURNACE, TANK, DESK2, DESK2_H, SHIP_P, BOX_DEEP} from '../../engine/kits/blackbox/blackboxData';
export const PROPS: Props = {
  wreck: [[-38, 2.2, -2.6], [9, 2.4, 2]],
  boxC: [[BOX_CRASH[0], 0.2, BOX_CRASH[2]], [0.35, 0.2, 0.2]],
  title: [[-39.9, 1.85, 2.8], [0.75, 0.25, 0.02]],
  tailChunk: [[FUSE_B[0] - 3, 3.0, FUSE_B[2] + 1.75], [3.2, 3.0, 0.1]],
  poonchCard: [[FUSE_B[0] - 2.2, 4.4, FUSE_B[2] + 2.2], [1.3, 0.85, 0.03]],
  plane: [[PLANE_P[0], 3.0, PLANE_P[2] + 1.75], [11, 3.0, 0.1]],
  tail: [[9.0, 2.6, -1.1], [1.5, 0.9, 0.3]],
  cardsTop: [[CKP.cx, 2.75, CKP.wz + 0.2], [0.65, 0.36, 0.03]],
  cardsRow: [[CKP.cx, 2.75, CKP.wz + 0.2], [1.85, 0.36, 0.03]],
  secCard: [[CKP.cx, 3.55, CKP.wz + 0.2], [0.5, 0.28, 0.03]],
  board: [[BENCH[0] + 0.4, 1.95, BENCH[2] + 0.4], [0.75, 0.75, 0.03]],
  cannonRig: [[92.6, 0.95, 1.3], [2.4, 0.95, 0.9]],
  g3400: [[TARGET[0] - 1.6, 2.25, TARGET[2] + 0.6], [0.58, 0.36, 0.03]],
  furnace: [[FURNACE[0], 1.4, FURNACE[2] + 1.1], [1.4, 1.4, 0.05]],
  c1100: [[FURNACE[0] + 1.7, 2.3, FURNACE[2] + 1.4], [0.58, 0.36, 0.03]],
  tank: [[TANK[0], 1.6, TANK[2] + 1.0], [0.9, 1.4, 0.05]],
  m6000: [[TANK[0] - 1.6, 2.4, TANK[2] + 1.6], [0.58, 0.36, 0.03]],
  deepAll: [[BOX_DEEP[0], 1.4, BOX_DEEP[2]], [1.8, 1.4, 0.5]],
  deepBox: [[BOX_DEEP[0] + 0.1, 0.3, BOX_DEEP[2]], [0.4, 0.3, 0.3]],
  din30: [[BOX_DEEP[0] - 1.4, 2.0, BOX_DEEP[2] + 0.4], [0.75, 0.47, 0.03]],
  ship: [[SHIP_P[0] - 2, 2.4, SHIP_P[2]], [8.5, 2.6, 2.3]],
  pingWater: [[SHIP_P[0] - 13, 0.2, SHIP_P[2] + 4], [2.4, 0.3, 2.4]],
  desk: [[DESK2[0], 0.95, DESK2[2]], [1.1, 0.5, 0.5]],
  screen: [[DESK2[0] - 0.05, DESK2_H + 0.2, DESK2[2]], [0.65, 0.22, 0.2]],
  sabakCard: [[40.2, 2.3, 4.0], [0.75, 0.5, 0.03]],
  notblack: [[-37.0, 1.9, 2.95], [0.75, 0.5, 0.03]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'the crash field: wide on the broken plane and smoke; push to the investigators and the box; he lifts it - BLACK BOX', keys: [
    K(R.hook, ['prop:wreck'], 'WS', 70, 12, 44, {push: 1.03}),
    K(t('dibba', 'ek') - 0.1, ['jaanch1', 'prop:boxC'], 'FS', 30, 8, 40, {move: 'dolly', lead: 0.2, dur: 0.9}),
    K(R.naam, ['jaanch1', 'prop:title'], 'MS', 10, 5, 38, {move: 'pullpush', bump: 0.12, lead: 0.1, dur: 0.8, push: 1.03})]},
  {name: 'do', why: 'cut: the whole plane on the apron; the tail x-rays open - two boxes', keys: [
    K(R.do, 'prop:plane', 'WS', -62, 8, 42, {push: 1.02}),
    K(t('do', 'do') - 0.2, ['prop:tail', 'vigyani'], 'FS', -10, 6, 40, {move: 'dolly', lead: 0.2, dur: 0.9})]},
  {name: 'cvr', why: 'cut: through the windscreen - two pilots talk; CVR; then the FDR gauges and 100s per second', keys: [
    K(R.cvr, ['pilot1', 'pilot2'], 'MS', 0, 4, 38, {push: 1.03}),
    K(t('cvr', 'cockpit') - 0.1, ['pilot1', 'pilot2', 'prop:cardsTop'], 'MS', 4, 5, 38, {move: 'pullpush', bump: 0.1, lead: 0.15, dur: 0.7}),
    K(t('fdr', 'speed') - 0.2, ['prop:cardsRow', 'pilot1', 'pilot2'], 'FS', -4, 6, 40, {move: 'dolly', lead: 0.2, dur: 0.8}),
    K(t('fdr', 'saikdon') - 0.2, ['prop:secCard', 'prop:cardsRow'], 'MS', 0, 6, 38, {move: 'pullpush', bump: 0.1, lead: 0.15, dur: 0.7, push: 1.03})]},
  {name: 'poonch', why: 'cut: back to the plane - the boxes sit in the tail', keys: [
    K(R.poonch, ['prop:tail', 'vigyani'], 'FS', -8, 6, 40, {push: 1.04}),
    K(t('poonch', 'poonch') - 0.2, 'prop:tail', 'MS', 0, 4, 36, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.03})]},
  {name: 'kyunki', why: 'cut: the crash field - the tail chunk is the least broken part', keys: [
    K(R.kyunki, ['prop:tailChunk', 'jaanch2'], 'WS', 12, 8, 42, {push: 1.03}),
    K(t('kyunki', 'sabse') - 0.2, ['prop:poonchCard', 'prop:tailChunk'], 'FS', 4, 6, 40, {move: 'dolly', lead: 0.2, dur: 0.8})]},
  {name: 'chip', why: 'cut: the lab bench - the board builds: chip, insulation, steel', keys: [
    K(R.chip, ['vigyani', 'prop:board'], 'MS', 6, 5, 38, {push: 1.03}),
    K(t('chip', 'memory') - 0.2, 'prop:board', 'CU', 0, 3, 36, {move: 'dolly', lead: 0.2, dur: 0.7}),
    K(R.kavach, ['prop:board', 'vigyani'], 'MS', 8, 5, 38, {move: 'pullpush', bump: 0.1, lead: 0.15, dur: 0.8}),
    K(t('kavach', 'steel') - 0.2, 'prop:board', 'CU', -4, 3, 36, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.03})]},
  {name: 'satana', why: 'cut: the test lab - one long travel: the cannon slam, the furnace, the pressure tank', keys: [
    K(R.satana, 'vigyani', 'MCU', 10, 4, 36, {push: 1.04}),
    K(R.takkar, ['vigyani', 'prop:cannonRig'], 'FS', -50, 8, 40, {move: 'pullpush', bump: 0.12, lead: 0.1, dur: 0.8}),
    K(t('takkar', 'gravity') - 0.2, ['prop:cannonRig', 'prop:g3400'], 'FS', -35, 6, 40, {move: 'dolly', lead: 0.2, dur: 0.8}),
    K(R.aag, ['prop:furnace', 'vigyani'], 'FS', -6, 6, 40, {move: 'dolly', lead: 0.1, dur: 1.0}),
    K(t('aag', '1100') - 0.2, ['prop:furnace', 'prop:c1100'], 'FS', 2, 6, 40, {move: 'dolly', lead: 0.2, dur: 0.7}),
    K(R.dabaav, ['prop:tank', 'vigyani'], 'FS', 6, 6, 40, {move: 'dolly', lead: 0.1, dur: 1.0}),
    K(t('dabaav', '6000') - 0.2, ['prop:tank', 'prop:m6000'], 'FS', 0, 6, 40, {move: 'pullpush', bump: 0.1, lead: 0.15, dur: 0.8})]},
  {name: 'samudra', why: 'cut: underwater - the box sinks to the seabed; the beacon wakes; pings; 30 days', keys: [
    K(R.samudra, 'prop:deepAll', 'FS', 0, 6, 40, {push: 1.03}),
    K(t('beacon', 'jaag') - 0.2, 'prop:deepBox', 'MCU', 8, 4, 36, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.03}),
    K(t('beacon', 'ping') - 0.2, 'prop:deepAll', 'FS', -6, 5, 40, {move: 'pullpush', bump: 0.1, lead: 0.15, dur: 0.8}),
    K(t('beacon', '30') - 0.2, ['prop:din30', 'prop:deepBox'], 'FS', -4, 6, 40, {move: 'dolly', lead: 0.2, dur: 0.7})]},
  {name: 'search', why: 'cut: the search ship on the sea - rings on the water, the line goes down', keys: [
    K(R.search, ['prop:ship', 'prop:pingWater'], 'WS', -62, 12, 42, {push: 1.03}),
    K(t('search', 'dibba') - 0.2, ['jaanch1', 'nauka', 'jaanch2'], 'FS', 6, 6, 40, {move: 'dolly', lead: 0.2, dur: 0.9})]},
  {name: 'kahani', why: 'cut: the read-out desk - the last moments play on the laptop', keys: [
    K(R.kahani, ['jaanch1', 'jaanch2', 'prop:desk'], 'MS', 0, 6, 38, {push: 1.04}),
    K(t('kahani', 'phir') - 0.2, 'prop:screen', 'CU', 4, 10, 34, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.03})]},
  {name: 'sabak', why: 'cut: the apron - the plane takes off behind the waving team; SABAK = safer flights', keys: [
    K(R.sabak, ['vigyani', 'jaanch1', 'pos:33,2.6,-1,2'], 'FS', 60, 6, 44, {push: 1.02}),
    K(t('sabak', 'surakshit') - 0.3, ['vigyani', 'jaanch1', 'prop:sabakCard'], 'MS', 50, 8, 44, {move: 'pullpush', bump: 0.1, lead: 0.2, dur: 1.0})]},
  {name: 'twist', why: 'cut: back at the wreck - not black; it is orange, seen from far (pull back to the wide)', keys: [
    K(R.twist, ['jaanch2', 'jaanch1'], 'FS', -4, 6, 40, {push: 1.03}),
    K(t('twist', 'black', 2) - 0.2, ['jaanch2', 'prop:notblack'], 'MS', 4, 5, 38, {move: 'pullpush', bump: 0.12, lead: 0.15, dur: 0.8}),
    K(R.orange, ['jaanch2', 'prop:boxC'], 'FS', 8, 8, 40, {move: 'dolly', lead: 0.1, dur: 0.9}),
    K(t('orange', 'door') - 0.3, ['prop:boxC', 'jaanch2', 'jaanch1'], 'WS', 14, 20, 44, {move: 'pullpush', bump: 0.05, lead: 0.1, dur: 1.2})]},
];
export const KICKS: Kick[] = [{t: T('takkar', 'takraya') + 0.14, a: 0.4, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
