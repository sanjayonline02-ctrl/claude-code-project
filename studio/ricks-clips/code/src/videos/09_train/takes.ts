// CAMERA - "Aakhri local train": one take per beat; cuts on beat changes. Inside the coach the camera stays close and low
// (fov 60-75: it is a narrow box); the newspaper inserts are Ravi's point of view. az 0 = camera on +z looking -z,
// az -90 = camera on -x looking +x (Ravi's side of the bay), az 90 = on +x looking -x, 180 = on -z looking +z.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {RAKE_X0, RAKE_Z, RAKE_W, PCLOCK, BOARD, MAN_SEAT, RAVI_SEAT, AT_DOOR, BEHIND, PAPER_SEAT} from '../../engine/kits/train/trainData';
import {PAPER_SIT, PAPER_STAND, PAPER_OUT, PAPER_OUT_STAND} from './stage';
const t = T;
const M3 = MAN_SEAT[2], PX = M3[0] - PAPER_OUT;   // the newspaper right in front of Ravi (front page toward -x)
export const PROPS: Props = {
  rake: [[RAKE_X0, 1.6, RAKE_Z + RAKE_W / 2], [6.8, 1.7, 0.1]],
  clock: [PCLOCK, 0.32],
  board: [BOARD, [1.3, 0.33, 0.05]],
  paper0: [[MAN_SEAT[0][0] - PAPER_OUT, PAPER_SIT, MAN_SEAT[0][2]], [0.02, 0.24, 0.32]],
  paper1: [[MAN_SEAT[1][0] - PAPER_OUT, PAPER_SIT, MAN_SEAT[1][2]], [0.02, 0.24, 0.32]],
  paper: [[PX, PAPER_SIT, M3[2]], [0.02, 0.24, 0.32]],
  date: [[PX, PAPER_SIT + 0.15, M3[2] - 0.2], [0.02, 0.05, 0.12]],
  headline: [[PX, PAPER_SIT + 0.065, M3[2]], [0.02, 0.07, 0.28]],
  photo: [[PX, PAPER_SIT - 0.1, M3[2] - 0.196], [0.02, 0.11, 0.1]],
  window: [[RAVI_SEAT[0] + 0.2, 1.38, -1.45], [0.4, 0.38, 0.02]],
  door: [[AT_DOOR[0], 1.1, -1.45], [0.65, 1.05, 0.02]],
  standpaper: [[BEHIND[0], PAPER_STAND, BEHIND[2] - PAPER_OUT_STAND], [0.32, 0.24, 0.02]],
  flatpaper: [PAPER_SEAT, [0.2, 0.02, 0.15]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: '12:40 at night: the platform clock - then the last local standing at the empty platform', keys: [
    K(R.hook, 'prop:clock', 'MCU', -8, 2, 46, {push: 1.04}),
    K(t('hook', 'Aakhri') - 0.2, ['prop:rake', 'prop:board'], 'FS', -18, 6, 56, {move: 'dolly', lead: 0.2, dur: 1.0, push: 1.04})]},
  {name: 'dibba', why: 'cut inside the last coach: empty benches down the aisle, one man behind a newspaper', keys: [
    K(R.dibba, ['prop:paper0', 'hamshakal'], 'FS', -88, 6, 70, {push: 1.06})]},
  {name: 'chadha', why: 'cut outside: Ravi sprints down the platform and jumps into the last door', keys: [
    K(R.chadha, 'ravi', 'FS', -28, 6, 66, {push: 1.0})]},
  {name: 'aadmi', why: 'over his shoulder: on the seat opposite, a man - face hidden behind the newspaper', keys: [
    K(R.aadmi, 'prop:paper0', 'MS', -120, 6, 70, {push: 1.05})]},
  {name: 'earphone', why: 'he does not care: earphones in, phone in hand, looking out of the window', keys: [
    K(R.earphone, 'ravi', 'MCU', 70, 4, 58, {push: 1.05})]},
  {name: 'station1', why: 'behind him at the window: the next station slides past, slowing', keys: [
    K(R.station1, ['ravi', 'prop:window'], 'MS', 12, 6, 64, {push: 1.04})]},
  {name: 'light1', why: 'the whole bay from the aisle: the lights stutter and go out - and come back', keys: [
    K(R.light1, 'pos:6.2,0.85,-0.25,0.75', 'FS', -25, 10, 84, {push: 1.03})]},
  {name: 'paas1', why: 'over his shoulder: the man is one seat closer now, the newspaper still up', keys: [
    K(R.paas1, 'prop:paper1', 'MS', -78, 10, 72, {push: 1.08})]},
  {name: 'station2', why: 'the window again: the next station - and the lights go out', keys: [
    K(R.station2, ['ravi', 'prop:window'], 'MS', 12, 6, 64, {push: 1.04})]},
  {name: 'saamne', why: 'lights back: the newspaper is right in front of him - his face from behind it', keys: [
    K(R.saamne, 'prop:paper', 'MS', -70, 8, 70, {push: 1.05})]},
  {name: 'ghutne', why: 'so close the paper touches his knees (low, over his shoulder)', keys: [
    K(R.ghutne, 'prop:paper', 'MCU', -60, -8, 72, {push: 1.08})]},
  {name: 'nazar', why: 'his eyes drop to the newspaper - cut to his point of view: the date is today', keys: [
    K(R.nazar, 'ravi', 'MCU', 60, 6, 60, {push: 1.05})]},
  {name: 'nazar_b', why: 'his point of view: the date is today', keys: [
    K(t('nazar', 'Taareekh'), 'prop:date', 'CU', -90, 0, 60, {push: 1.06})]},
  {name: 'khabar', why: 'the front page headline', keys: [
    K(R.khabar, 'prop:headline', 'MCU', -90, 0, 62, {push: 1.03}),
    K(t('khabar', '"aakhri') - 0.15, 'prop:headline', 'CU', -90, 0, 60, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.04})]},
  {name: 'tasveer', why: 'below it a photo - push in: it is Ravi', keys: [
    K(R.tasveer, 'prop:photo', 'MCU', -90, 0, 60, {push: 1.02}),
    K(t('tasveer', 'Tasveer', 2) - 0.15, 'prop:photo', 'CU', -90, 0, 56, {move: 'dolly', lead: 0.15, dur: 0.7, push: 1.06})]},
  {name: 'utha', why: 'down the aisle: he jumps up and runs for the open door toward camera', keys: [
    K(R.utha, 'pos:9.5,1.0,-0.3,1.6', 'FS', 90, 6, 72, {push: 1.0})]},
  {name: 'rukna', why: 'at the open door: the train is not stopping', keys: [
    K(R.rukna, ['ravi', 'prop:door'], 'MS', -28, 6, 66, {push: 1.04})]},
  {name: 'stations', why: 'the platforms fly past the open door, one after another', keys: [
    K(R.stations, 'prop:door', 'MS', 24, 4, 70, {push: 1.03})]},
  {name: 'aakhri', why: 'close on him at the door: the lights stutter - and go out, the last time', keys: [
    K(R.aakhri, 'ravi', 'MCU', -20, 4, 58, {push: 1.04})]},
  {name: 'peeche', why: 'from outside the doorway: the lights are back - the man stands right behind him', keys: [
    K(R.peeche, ['ravi', 'hamshakal'], 'MS', 180, 6, 64, {push: 1.04})]},
  {name: 'neeche', why: 'over his shoulder: the newspaper comes down, slowly', keys: [
    K(R.neeche, 'prop:standpaper', 'MS', 180, 4, 56, {push: 1.06})]},
  {name: 'chehra', why: 'behind it - Ravi\'s own face', keys: [
    K(R.chehra, 'hamshakal', 'MCU', 150, 4, 70, {push: 1.1})]},
  {name: 'subah', why: 'cut: the next morning, the parked empty coach - one newspaper lying on his seat', keys: [
    K(R.subah, 'pos:5.5,0.5,-1.1,0.9', 'FS', 40, 28, 70, {push: 1.06})]},
  {name: 'photo', why: 'top down on the front page: Ravi\'s photo', keys: [
    K(R.photo, 'prop:flatpaper', 'MCU', 0, 80, 48, {push: 1.08})]},
  {name: 'harraat', why: 'night again: the platform clock at 12:40, the last local waiting', keys: [
    K(R.harraat, 'prop:clock', 'MCU', -8, 2, 46, {push: 1.04}),
    K(t('harraat', 'local') - 0.2, ['prop:rake', 'prop:board'], 'FS', -18, 6, 56, {move: 'dolly', lead: 0.2, dur: 1.0, push: 1.03})]},
  {name: 'seat', why: 'from his seat: on the seat right opposite, someone sits, face behind a newspaper (slow push)', keys: [
    K(R.seat, 'prop:paper', 'MS', -90, 6, 72, {push: 1.12})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
