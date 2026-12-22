// CAMERA - "Mumbai ke Dabbawale": one continuous take per location; inside a take the camera travels subject to subject on
// the word (push-in default, pull-back as reveal, arcs between people). Cuts on location / time jumps.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {DESK, DESK_H, TRAIN_A_STOP, SIGN_A, SIGN_C} from '../../engine/kits/mumbai/mumbaiData';
export const PROPS: Props = {
  icons: [[5.0, 1.45, 1.6], [0.31, 1.01, 0.025]],
  lakhon: [[5.3, 2.6, 1.95], [0.675, 0.45, 0.025]],
  rowsA: [[5.2, 0.15, 0.5], [1.5, 0.15, 0.4]],
  deskT: [[DESK[0] + 0.15, DESK_H + 0.15, DESK[2] + 0.12], [0.15, 0.15, 0.1]],
  openT: [[DESK[0] + 0.15, DESK_H + 0.06, DESK[2] + 0.2], [0.35, 0.075, 0.175]],
  clock9: [[-33.0, 2.35, 1.3], [0.36, 0.45, 0.025]],
  clock1230: [[119.55, 1.85, 1.9], [0.36, 0.45, 0.025]],
  relay: [[-32.4, 2.35, 1.7], [1.2, 0.49, 0.025]],
  cycleL: [[-33.65, 0.6, 0.6], [0.7, 0.5, 0.25]],
  signA: [[SIGN_A[0], SIGN_A[1], SIGN_A[2]], [1.5, 0.375, 0.025]],
  signC: [[SIGN_C[0], SIGN_C[1], SIGN_C[2]], [1.5, 0.375, 0.025]],
  lid: [[5.3, 1.45, 1.95], [0.75, 0.75, 0.025]],
  lugDoor: [[TRAIN_A_STOP, 1.2, -1.45], [0.7, 1.2, 0.05]],
  kg60: [[7.0, 2.15, 1.8], [0.475, 0.31, 0.025]],
  galti: [[52.05, 2.6, 1.9], [0.65, 0.435, 0.025]],
  saal: [[4.8, 2.75, 1.95], [0.65, 0.435, 0.025]],
  officeDoor: [[96, 1.2, 0.1], [0.7, 1.2, 0.05]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'Andheri platform: the dabbawala, then no app / no GPS / no scanner pop beside him', keys: [
    K(R.hook, 'dabba1', 'MCU', -8, 4, 36, {push: 1.04}),
    K(t('hook', 'na', 1) - 0.1, ['dabba1', 'prop:icons'], 'MS', 6, 5, 38, {move: 'pullpush', bump: 0.12, lead: 0.15, dur: 0.8, push: 1.03})]},
  {name: 'lakhon', why: 'cut: wide on the platform - rows of tiffins, the gang, LAAKHON TIFFIN pops', keys: [
    K(R.lakhon, ['dabba2', 'dabba3', 'dabba4', 'prop:rowsA'], 'FS', 0, 12, 42, {push: 1.03}),
    K(t('lakhon', 'laakhon') - 0.1, ['dabba3', 'prop:lakhon'], 'FS', 8, 10, 40, {move: 'dolly', lead: 0.2, dur: 0.8})]},
  {name: 'mez', why: 'cut: the office - a tiffin lands on the right desk', keys: [
    K(R.mez, 'babuji', 'MS', 6, 8, 38, {push: 1.04}),
    K(t('mez', 'mez') - 0.2, ['prop:deskT', 'babuji'], 'MS', 14, 12, 36, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.03})]},
  {name: 'nau', why: 'cut: the Andheri lane at 9 am - clock pops; maa packs the tiffin; the dabbawala walks up and takes it; the relay card', keys: [
    K(R.nau, ['prop:clock9', 'maa'], 'FS', -6, 7, 40, {push: 1.04}),
    K(t('maa', 'Andheri'), ['maa'], 'MS', -10, 5, 38, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.03}),
    K(t('darwaza', 'aur'), ['maa', 'dabba1'], 'FS', 10, 6, 40, {move: 'pullpush', bump: 0.15, lead: 0.15, dur: 0.9}),
    K(t('darwaza', 'safed') - 0.1, 'dabba1', 'MCU', 14, 3, 36, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04}),
    K(t('darwaza', 'dabbawala') - 0.2, ['dabba1', 'maa'], 'MS', 4, 5, 38, {move: 'pullpush', bump: 0.12, lead: 0.15, dur: 0.7}),
    K(R.relay, ['prop:relay', 'dabba1'], 'FS', 6, 6, 40, {move: 'pullpush', bump: 0.15, lead: 0.1, dur: 0.9}),
    K(R.gali, 'dabba1', 'FS', 6, 7, 42, {move: 'dolly', lead: 0.1, dur: 1.0, track: 12}),
    K(t('gali', 'jama') - 0.3, ['dabba1', 'gramin5'], 'MS', 10, 5, 38, {move: 'arc', lead: 0.2, dur: 0.8})]},
  {name: 'cycle', why: 'cut: Andheri station - he wheels the full cycle along the platform (tracked)', keys: [
    K(R.cycle, 'dabba1', 'WS', 14, 6, 42, {push: 1.02}),
    K(R.cycle + 0.4, 'dabba1', 'FS', 12, 6, 40, {move: 'dolly', lead: 0.1, dur: 0.6, track: 14}),
    K(t('cycle', 'pahunchta'), 'dabba1', 'FS', 8, 6, 40, {move: 'dolly', lead: 0.2, dur: 0.8, track: 12})]},
  {name: 'zameen', why: 'cut: the tiffins go down in rows on the platform; the sorting shuffles them by colour', keys: [
    K(R.zameen, ['dabba2', 'dabba3', 'prop:rowsA'], 'FS', -10, 16, 40, {push: 1.03}),
    K(t('zameen', 'sorting') - 0.1, ['prop:rowsA', 'dabba3'], 'FS', 10, 20, 40, {move: 'arc', lead: 0.2, dur: 0.9})]},
  {name: 'dhakkan', why: 'cut: the lid close-up board - colour, letters, numbers paint on; then the four labels', keys: [
    K(R.dhakkan, ['prop:lid'], 'CU', 0, 4, 36, {push: 1.04}),
    K(R.address, ['prop:lid', 'dabba3'], 'CU', 10, 5, 38, {move: 'pullpush', bump: 0.12, lead: 0.15, dur: 0.8}),
    K(t('address', 'Kaun', 1) - 0.1, 'prop:lid', 'CU', -6, 3, 34, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'train', why: 'cut: wide on the platform - the local rolls in; the crates go in at the luggage door; 60 kg on the head', keys: [
    K(R.train, ['dabba2', 'dabba3', 'dabba4'], 'WS', 22, 8, 44, {push: 1.02}),
    K(R.crates, ['prop:lugDoor', 'dabba2', 'dabba4'], 'FS', 12, 9, 40, {move: 'arc', lead: 0.2, dur: 1.0}),
    K(t('crates', 'chadhaaye') - 0.2, ['prop:lugDoor', 'dabba4'], 'MS', 18, 7, 38, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.03}),
    K(R.wazan, ['dabba3', 'prop:kg60'], 'FS', -6, 6, 40, {move: 'pullpush', bump: 0.15, lead: 0.15, dur: 0.9}),
    K(t('wazan', 'sir') - 0.2, ['dabba3', 'pos:5.3,1.75,1.9,0.45'], 'FS', 4, 4, 38, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'church', why: 'cut: Churchgate - the parked rake, sorting again', keys: [
    K(R.church, ['dabba2', 'dabba3', 'dabba4'], 'FS', -6, 10, 42, {push: 1.03})]},
  {name: 'daud', why: 'cut: Fort office street - the new dabbawalas hurry to the offices (tracked)', keys: [
    K(R.daud, ['dabba3', 'dabba4'], 'WS', 4, 8, 44, {push: 1.02}),
    K(R.daud + 0.5, ['dabba3', 'dabba4'], 'FS', 10, 7, 42, {move: 'dolly', lead: 0.1, dur: 0.6, track: 14}),
    K(t('daud', 'daud') - 0.4, ['dabba3', 'prop:officeDoor'], 'FS', 6, 7, 40, {move: 'dolly', lead: 0.2, dur: 0.9, track: 12})]},
  {name: 'barah', why: 'cut: the office at 12:30 - the tiffin lands, opens: hot home food', keys: [
    K(R.barah, ['prop:clock1230', 'babuji'], 'MS', -10, 6, 38, {push: 1.03}),
    K(t('barah', 'Tiffin'), ['prop:deskT', 'babuji'], 'MS', 8, 12, 36, {move: 'arc', lead: 0.2, dur: 0.7}),
    K(t('barah', 'Garam') - 0.1, 'prop:openT', 'MCU', 0, 30, 34, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.04}),
    K(t('barah', 'ghar'), 'babuji', 'MCU', 6, 3, 36, {move: 'pullpush', bump: 0.12, lead: 0.15, dur: 0.7, push: 1.03})]},
  {name: 'haath', why: 'cut: Churchgate - one tiffin goes down a line of four hands (the camera follows it)', keys: [
    K(R.haath, ['dabba1', 'dabba2'], 'MS', -10, 5, 38, {push: 1.02}),
    K(t('haath', 'kai'), ['dabba2', 'dabba3', 'dabba4'], 'MS', 8, 5, 38, {move: 'dolly', lead: 0.2, dur: 1.0}),
    K(R.galti, ['dabba1', 'dabba2', 'dabba3', 'dabba4'], 'FS', 0, 7, 40, {move: 'pullpush', bump: 0.15, lead: 0.15, dur: 0.9}),
    K(t('galti', 'galti') - 0.1, ['prop:galti', 'dabba1', 'dabba4'], 'FS', 4, 8, 42, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'padhe', why: 'cut: back on the Andheri platform - "not educated", no computer / no app; then colour, number, timetable', keys: [
    K(R.padhe, 'dabba1', 'MCU', 8, 3, 36, {push: 1.04}),
    K(t('padhe', 'computer') - 0.1, ['dabba1', 'prop:icons'], 'MS', 2, 5, 38, {move: 'pullpush', bump: 0.12, lead: 0.15, dur: 0.8}),
    K(t('bas', 'timetable') - 0.2, ['dabba1', 'prop:icons'], 'MS', -8, 4, 38, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'saal', why: 'cut: the whole gang with crates on their heads, train behind - 130+ years', keys: [
    K(R.saal, ['dabba2', 'dabba1', 'dabba3', 'dabba4', 'prop:saal'], 'FS', 0, 8, 42, {push: 1.03}),
    K(t('saal', 'aaj'), ['dabba1', 'dabba3'], 'MS', 8, 5, 38, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.03})]},
  {name: 'shaam', why: 'cut: golden hour in the lane - the empty tiffin comes back to maa; wide ending', keys: [
    K(R.shaam, ['dabba1', 'maa'], 'FS', 12, 7, 40, {push: 1.02, track: 12}),
    K(t('shaam', 'haathon') - 0.3, ['dabba1', 'maa'], 'MS', 6, 5, 38, {move: 'dolly', lead: 0.2, dur: 0.8}),
    K(t('shaam', 'wapas'), ['maa', 'dabba1', 'prop:cycleL'], 'WS', 0, 9, 42, {move: 'pullpush', bump: 0.1, lead: 0.1, dur: 1.4})]},
];
export const KICKS: Kick[] = [{t: T('crates', 'chadhaaye') + 0.6, a: 0.3, z: 0.006}, {t: T('wazan', 'uthaya') + 0.2, a: 0.35, z: 0.008}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
