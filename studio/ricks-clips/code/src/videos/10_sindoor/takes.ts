// CAMERA - "Sindoor wala gaon": one take per beat; cuts on beat changes. The mirror shots are the mirror's point of view (camera
// just in front of the glass on the room's north wall, looking +z at Kavya), so the bride appears right behind her.
// az 0 = camera on +z looking -z, az -90 = camera on -x looking +x, 90 = on +x looking -x, 180 = on -z looking +z.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {KUAN, KUAN_H, BOARD, CLOCK, RDOOR, AAN} from '../../engine/kits/gaon/gaonData';
import {SPILL, AT_MIRROR, GHOST_MIRROR} from './stage';
const t = T;
export const PROPS: Props = {
  spill: [[SPILL[0] + 0.15, SPILL[1] + 0.03, SPILL[2]], [0.3, 0.05, 0.15]],
  kuan: [[KUAN[0], KUAN_H / 2 + 0.6, KUAN[2]], [1.0, 1.2, 1.0]],
  board: [[BOARD[0], 1.71, BOARD[2]], [0.9, 0.4, 0.05]],
  clock: [CLOCK, 0.26],
  door: [[AAN.x0 - 0.09, 1.1, (RDOOR.z0 + RDOOR.z1) / 2], [0.05, 1.08, 0.56]],
  pair: [[(AT_MIRROR[0] + GHOST_MIRROR[0]) / 2, 1.0, (AT_MIRROR[2] + GHOST_MIRROR[2]) / 2], [0.45, 0.35, 0.7]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'night, the courtyard: a sindoor dibbi lies spilled on the charpai', keys: [
    K(R.hook, 'prop:spill', 'MCU', 25, 32, 50, {push: 1.08})]},
  {name: 'milti', why: 'the empty courtyard at night, the old well waiting under the lantern', keys: [
    K(R.milti, 'prop:kuan', 'FS', -20, 8, 62, {push: 1.06})]},
  {name: 'kavya', why: 'day: the new bride walks down the lane of Kesharpur behind her saas, past the village board', keys: [
    K(R.kavya, ['kavya', 'saas'], 'MS', 18, 6, 56, {push: 1.03})]},
  {name: 'aurat', why: 'the village women: every maang is empty', keys: [
    K(R.aurat, ['gramin3', 'maa'], 'MS', 6, 4, 54, {push: 1.04}),
    K(t('aurat', 'maang') - 0.15, 'maa', 'CU', 4, 6, 48, {move: 'dolly', lead: 0.15, dur: 0.5, push: 1.04})]},
  {name: 'saas', why: 'the courtyard: the saas warns her new bahu', keys: [
    K(R.saas, ['saas', 'kavya'], 'MS', 14, 6, 56, {push: 1.03}),
    K(t('saas', '"Bahu,') - 0.15, 'saas', 'MCU', 20, 4, 52, {move: 'dolly', lead: 0.15, dur: 0.5, push: 1.06})]},
  {name: 'hans', why: 'Kavya laughs it off', keys: [
    K(R.hans, 'kavya', 'MCU', -10, 4, 52, {push: 1.04})]},
  {name: 'bhar', why: 'that night, from the mirror: she fills her maang with red sindoor', keys: [
    K(R.bhar, 'kavya', 'MCU', 180, 4, 50, {push: 1.03}),
    K(t('bhar', 'bhar'), 'kavya_s', 'MCU', 180, 4, 50, {push: 1.03})]},
  {name: 'payal', why: '12 o\'clock on the wall clock', keys: [
    K(R.payal, 'prop:clock', 'MCU', 90, 0, 46, {push: 1.05})]},
  {name: 'payal_b', why: 'Kavya listening near the door: payal from the courtyard', keys: [
    K(t('payal', 'aangan'), ['kavya_s', 'prop:door'], 'MS', -55, 6, 58, {push: 1.04})]},
  {name: 'dastak', why: 'the door, from inside: three knocks shake it', keys: [
    K(R.dastak, ['kavya_s', 'prop:door'], 'MS', -70, 4, 56, {push: 1.07})]},
  {name: 'didi', why: 'her face: a woman\'s whisper from the other side', keys: [
    K(R.didi, 'pos:-7.2,1.02,0.6,0.42', 'MCU', 70, 4, 52, {push: 1.06})]},
  {name: 'aaina', why: 'she looks into the mirror (the mirror\'s view): only her', keys: [
    K(R.aaina, 'kavya_s', 'MCU', 180, 4, 52, {push: 1.03})]},
  {name: 'uske', why: 'same view - and right behind her stands a bride in a red joda', keys: [
    K(R.uske, 'prop:pair', 'MS', 182, 4, 52, {push: 1.06})]},
  {name: 'uske_b', why: 'the bride, close', keys: [
    K(t('uske', 'dulhan'), 'dulhan', 'MCU', 186, 2, 48, {push: 1.06})]},
  {name: 'khoon1', why: 'her empty maang - blood running down from it', keys: [
    K(R.khoon1, 'dulhan', 'CU', 184, 2, 44, {push: 1.1})]},
  {name: 'poonch', why: 'Kavya, shaking, wipes the sindoor off - the bride still behind her', keys: [
    K(R.poonch, 'prop:pair', 'MS', 178, 4, 54, {push: 1.04})]},
  {name: 'door', why: 'the courtyard: the bride walks away to the old well', keys: [
    K(R.door, 'pos:-1.0,0.8,-0.8,1.3', 'FS', 28, 16, 66, {push: 1.03})]},
  {name: 'subah', why: 'morning in the courtyard: the saas tells her', keys: [
    K(R.subah, ['saas', 'kavya'], 'MS', 14, 6, 56, {push: 1.03})]},
  {name: 'flash', why: 'flashback, 100 years ago: a bride in this courtyard, firelight', keys: [
    K(R.flash, 'dulhan_j', 'MS', 0, 6, 56, {push: 1.08})]},
  {name: 'maangti', why: 'the saas: ever since she asks every bride for sindoor', keys: [
    K(R.maangti, 'saas', 'MCU', 20, 4, 52, {push: 1.05})]},
  {name: 'chhui', why: 'Kavya, relieved, touches her maang', keys: [
    K(R.chhui, 'kavya', 'MCU', -6, 4, 52, {push: 1.04})]},
  {name: 'ungli', why: 'she looks at her finger: red', keys: [
    K(R.ungli, 'kavya', 'MCU', -6, 10, 52, {push: 1.06})]},
  {name: 'bhari', why: 'her maang is full again', keys: [
    K(R.bhari, 'kavya_k', 'CU', -4, 4, 48, {push: 1.04})]},
  {name: 'khoon2', why: 'push in: it is not sindoor - it is blood', keys: [
    K(R.khoon2, 'kavya_k', 'CU', -4, 4, 40, {push: 1.12})]},
  {name: 'kuen', why: 'the old well in the courtyard: the bride stands by it, smiling', keys: [
    K(R.kuen, ['dulhan_s', 'prop:kuan'], 'FS', 12, 6, 58, {push: 1.05})]},
  {name: 'kuen_b', why: 'close: her maang is full now', keys: [
    K(t('kuen', 'Uski'), 'dulhan_s', 'MCU', 6, 2, 46, {push: 1.08})]},
  {name: 'end', why: 'night, the lane: the Kesharpur board - and the bride waiting at the gate', keys: [
    K(R.end, ['prop:board', 'dulhan_s'], 'FS', 16, 6, 58, {push: 1.06})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
