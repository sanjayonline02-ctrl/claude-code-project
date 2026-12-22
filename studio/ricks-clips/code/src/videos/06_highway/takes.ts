// CAMERA - "Highway ki lift": one continuous take per beat; cuts on beat changes. In-cab shots look in through the windscreen
// (camera on -x of the parked cab truck) or through the near-side windows (camera on +z).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {CAB, MILE, BOARD, DHABA, DHABA_TRUCK, HOUSE, MIRROR_L, RADIO_L, DUP_L, WOMAN, tw} from '../../engine/kits/highway/highwayData';
const at = (p: [number, number, number]): [number, number, number] => p;
export const PROPS: Props = {
  mile: [[MILE[0], 0.42, MILE[2] + 0.12], [0.28, 0.42, 0.02]],
  mirror: [at(tw(CAB, [MIRROR_L[0] + 0.035, MIRROR_L[1], MIRROR_L[2]])), [0.02, 0.075, 0.2]],
  radio: [at(tw(CAB, [RADIO_L[0] + 0.1, 1.84, RADIO_L[2]])), [0.1, 0.06, 0.17]],
  seatB: [at(tw(CAB, [-2.1, 1.95, 0.3])), [0.45, 0.45, 0.02]],
  dupL: [at(tw(CAB, [DUP_L[0], DUP_L[1] + 0.05, DUP_L[2]])), [0.35, 0.08, 0.02]],
  board: [[BOARD[0], 2.0, BOARD[2] - 0.01], [1.7, 0.7, 0.02]],
  dhaba: [[(DHABA.x0 + DHABA.x1) / 2, 2.0, DHABA.z1 + 1.3], [7.2, 2.0, 0.05]],
  dtruck: [at(tw(DHABA_TRUCK, [0.2, 1.9, 1.27])), [4.4, 1.7, 0.02]],
  dWinB: [at(tw(DHABA_TRUCK, [-2.2, 2.3, 1.27])), [0.45, 0.5, 0.02]],
  house: [[HOUSE[0], 1.7, HOUSE[2] + 2.55], [3.0, 1.7, 0.05]],
  houseWin: [[HOUSE[0] + 1.4, 1.75, HOUSE[2] + 2.55], [0.6, 0.45, 0.02]],
};
const t = T;
const FLASH_T = T('hadsa', 'accident');
export const TAKES: Take[] = [
  {name: 'hook', why: 'the empty night highway under the moon; the milestone SONPUR 40 KM; back out to the empty road', keys: [
    K(R.hook, ['pos:80,1.0,0,7'], 'WS', -62, 5, 44, {push: 1.04}),
    K(t('hook', 'national') - 0.2, ['prop:mile'], 'FS', 18, 6, 40, {move: 'dolly', lead: 0.2, dur: 1.0}),
    K(t('hook', 'bilkul') - 0.2, ['prop:mile', 'pos:50,1.2,0,6'], 'WS', 40, 8, 44, {move: 'pullpush', bump: 0.08, lead: 0.15, dur: 1.1})]},
  {name: 'ramu', why: 'cut: the truck comes down the road at us, headlights on', keys: [
    K(R.ramu, ['pos:88,1.7,1.75,4.5'], 'WS', -42, 6, 42, {push: 1.04})]},
  {name: 'saal', why: 'cut: in through the windscreen - Ramu at the wheel, tired, 20 years on this road', keys: [
    K(R.saal, ['ramu', 'pos:155.8,2.3,1.75,1.1'], 'MS', -90, 5, 38, {push: 1.05})]},
  {name: 'aurat', why: 'cut: his view down the road - the headlights find a woman at the roadside', keys: [
    K(R.aurat, ['aurat', 'pos:36,0.2,2.4,1.2'], 'FS', 84, 5, 42, {push: 1.03}),
    K(t('aurat', 'aurat') - 0.3, 'aurat', 'FS', 76, 4, 40, {move: 'dolly', lead: 0.2, dur: 1.0})]},
  {name: 'suit', why: 'cut: close on her - white suit, dupatta over the head, hand up', keys: [
    K(R.suit, 'aurat', 'MS', 38, 3, 38, {push: 1.03}),
    K(t('suit', 'sir') - 0.2, 'aurat', 'MCU', 28, 2, 36, {move: 'dolly', lead: 0.2, dur: 0.8}),
    K(t('suit', 'haath') - 0.2, 'aurat', 'MS', 42, 4, 38, {move: 'pullpush', bump: 0.08, lead: 0.15, dur: 0.8})]},
  {name: 'akeli', why: 'cut: Ramu frowns - this late, alone?', keys: [
    K(R.akeli, 'ramu', 'MS', -78, 3, 36, {push: 1.05})]},
  {name: 'rok', why: 'cut: wide - the truck brakes beside her', keys: [
    K(R.rok, ['aurat', 'pos:31,1.9,1.75,3.8'], 'WS', 32, 6, 42, {push: 1.03})]},
  {name: 'kahan', why: 'cut: at the cab window - he asks, she says one word: Sonpur', keys: [
    K(R.kahan, ['aurat', 'ramu'], 'MS', 22, 4, 40, {push: 1.03}),
    K(t('kahan', 'sonpur') - 0.3, 'aurat', 'MCU', 58, 2, 36, {move: 'dolly', lead: 0.2, dur: 0.8})]},
  {name: 'seat', why: 'cut: through the windscreen - she sits on the back seat behind him, still', keys: [
    K(R.seat, ['ramu', 'aurat'], 'MS', -90, 4, 38, {push: 1.03}),
    K(t('seat', 'na') - 0.2, ['aurat', 'ramu'], 'MS', -78, 3, 36, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.04})]},
  {name: 'sheesha', why: 'cut: inside - the rear-view mirror: under the dupatta there is no face', keys: [
    K(R.sheesha, ['prop:mirror'], 'MCU', 104, -4, 38, {push: 1.03}),
    K(t('sheesha', 'dupatte') - 0.3, 'prop:mirror', 'CU', 94, -2, 36, {move: 'dolly', lead: 0.2, dur: 1.4, push: 1.05})]},
  {name: 'thand', why: 'cut: the windscreen frosts over, his breath shows; the radio goes dead by itself', keys: [
    K(R.thand, ['ramu', 'aurat'], 'MS', -88, 4, 38, {push: 1.03}),
    K(t('thand', 'radio') - 0.3, ['prop:radio', 'ramu'], 'MS', -64, 12, 38, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'board', why: 'cut: forty minutes later - the SONPUR board comes up in the headlights; the truck stops at it', keys: [
    K(R.board, ['prop:board'], 'FS', -42, 5, 42, {push: 1.03}),
    K(t('board', 'ramu') - 0.2, ['prop:board', 'pos:-39.5,1.9,1.75,2.2'], 'FS', -58, 6, 42, {move: 'dolly', lead: 0.2, dur: 1.0})]},
  {name: 'lo', why: 'cut: windscreen - he forces a smile: here is Sonpur', keys: [
    K(R.lo, ['ramu', 'aurat'], 'MS', -88, 4, 38, {push: 1.04})]},
  {name: 'jawab', why: 'no answer; he slowly turns to look back (camera swings round to the side window)', keys: [
    K(R.jawab, ['ramu', 'aurat'], 'MS', -88, 4, 38, {push: 1.03}),
    K(t('jawab', 'peechhe') - 0.3, 'ramu', 'MS', 2, 4, 38, {move: 'arc', lead: 0.2, dur: 1.4, push: 1.04})]},
  {name: 'khaali', why: 'cut: the back seat through the side window - empty', keys: [
    K(R.khaali, 'prop:seatB', 'MS', -4, 12, 40, {push: 1.04})]},
  {name: 'dupatta', why: 'only a wet white dupatta lies on the seat, dripping', keys: [
    K(R.dupatta, 'prop:dupL', 'MCU', -4, 28, 38, {push: 1.03}),
    K(t('dupatta', 'geela') - 0.2, 'prop:dupL', 'CU', 2, 34, 36, {move: 'dolly', lead: 0.2, dur: 1.0, push: 1.04})]},
  {name: 'dhaba', why: 'cut: the dhaba under warm bulbs - Ramu shaking on the charpai tells the old owner everything', keys: [
    K(R.dhaba, ['ramu', 'dhabewala'], 'FS', 16, 6, 42, {push: 1.03}),
    K(t('dhaba', 'aur') - 0.2, ['ramu', 'dhabewala'], 'MS', 24, 5, 38, {move: 'dolly', lead: 0.2, dur: 1.0})]},
  {name: 'boodha', why: 'the old man goes quiet, then speaks', keys: [
    K(R.boodha, 'dhabewala', 'MCU', 22, 3, 36, {push: 1.05}),
    K(t('boodha', 'phir') - 0.2, ['dhabewala', 'ramu'], 'MS', 34, 4, 38, {move: 'pullpush', bump: 0.08, lead: 0.15, dur: 0.9})]},
  {name: 'pehle', why: 'cut (sepia): ten years ago, this night - a woman walking home along the highway', keys: [
    K(R.pehle, ['aurat'], 'FS', -55, 4, 40, {push: 1.03})]},
  {name: 'hadsa', why: 'lights come up behind her; white flash; only her dupatta is left on the road', keys: [
    K(R.hadsa, ['aurat'], 'FS', -72, 4, 40, {push: 1.02}),
    K(FLASH_T + 0.12, ['pos:225.4,0.1,3.9,0.7'], 'MS', -30, 30, 38, {move: 'dolly', lead: 0, dur: 0.2, push: 1.04})]},
  {name: 'ghar', why: 'her home in Sonpur, a lamp in the window - she never got there: the lamp goes out', keys: [
    K(R.ghar, 'prop:house', 'FS', 14, 5, 42, {push: 1.03}),
    K(t('ghar', 'par') - 0.3, 'prop:house', 'MS', 6, 4, 40, {move: 'dolly', lead: 0.2, dur: 0.9})]},
  {name: 'harsaal', why: 'cut: back to tonight - she stands at the roadside, hand up; a car passes her by', keys: [
    K(R.harsaal, 'aurat', 'FS', 12, 4, 40, {push: 1.03}),
    K(t('harsaal', 'vo') - 0.2, ['aurat', 'pos:36,0.8,1.75,1.5'], 'FS', 46, 6, 42, {move: 'pullpush', bump: 0.06, lead: 0.15, dur: 1.0})]},
  {name: 'ant', why: 'cut: outside the dhaba Ramu turns to look at his truck', keys: [
    K(R.ant, ['ramu', 'prop:dWinB'], 'FS', 14, 6, 42, {push: 1.03}),
    K(t('ant', 'truck') - 0.2, ['ramu', 'prop:dWinB'], 'FS', -16, 5, 40, {move: 'dolly', lead: 0.2, dur: 1.0, push: 1.04})]},
  {name: 'koi', why: 'cut: the back-seat window - someone is sitting there again; push in to the faceless hood', keys: [
    K(R.koi, 'prop:dWinB', 'MS', 8, 4, 40, {push: 1.03}),
    K(t('koi', 'koi') - 0.2, 'aurat', 'MCU', 4, 3, 36, {move: 'dolly', lead: 0.2, dur: 1.2, push: 1.06})]},
];
void WOMAN;
export const KICKS: Kick[] = [{t: T('thand', 'band') + 0.02, a: 0.25, z: 0.008}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: FLASH_T, a: 1}];
