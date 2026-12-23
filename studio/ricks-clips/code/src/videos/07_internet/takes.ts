// CAMERA - "Agar 1 din internet band ho jaye": one continuous take per beat; cuts on beat changes. Open-front rooms face +z,
// so the camera mostly sits on +z (az near 0). Phone inserts look down at the phone on the table.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {PHONE_T, ROUTER, QR, ATM_MACHINE, OFFICE_TV, DESKS, DEP_BOARD, CHECKIN, HDESK, MONITOR, BILLBOARD, EARTH, EARTH_R, TAXI, SWING, CHARPAI, DADI_CHAIR} from '../../engine/kits/internet/internetData';
const t = T;
const E = EARTH;
export const PROPS: Props = {
  phone: [[PHONE_T[0], PHONE_T[1] + 0.01, PHONE_T[2]], [0.06, 0.01, 0.09]],
  router: [[ROUTER[0], ROUTER[1] + 0.05, ROUTER[2] + 0.08], [0.16, 0.1, 0.02]],
  qr: [[QR[0], QR[1] + 0.17, QR[2]], [0.15, 0.17, 0.02]],
  atm: [[ATM_MACHINE[0], 1.25, ATM_MACHINE[2] + 0.4], [0.45, 0.4, 0.02]],
  tv: [[OFFICE_TV[0], OFFICE_TV[1], 0.1], [1.35, 0.8, 0.02]],
  desks: [[(DESKS[0][0] + DESKS[2][0]) / 2, 1.0, DESKS[0][2] + 0.3], [5.4, 0.8, 0.3]],
  board: [[DEP_BOARD[0], DEP_BOARD[1] + 0.35, 0.1], [3.7, 1.4, 0.02]],
  checkin: [[(CHECKIN[0][0] + CHECKIN[1][0]) / 2, 1.3, CHECKIN[0][2]], [3.4, 0.4, 0.3]],
  rec: [[HDESK[0], 1.07, HDESK[2] - 0.15], [0.3, 0.2, 0.02]],
  vital: [[MONITOR[0], MONITOR[1], MONITOR[2]], [0.24, 0.18, 0.02]],
  bill: [[BILLBOARD[0], BILLBOARD[1], BILLBOARD[2]], [2.7, 1.5, 0.02]],
  earth: [E, [EARTH_R * 1.12, EARTH_R * 1.12, EARTH_R * 1.12]],
  india: [[E[0], E[1] + 1.6, E[2] + EARTH_R], [1.6, 1.6, 0.4]],
  taxi: [[TAXI[0], 1.0, TAXI[2]], [2.0, 0.8, 0.9]],
  swing: [[SWING[0], 1.2, SWING[2]], [1.2, 1.2, 1.0]],
  roof: [[(CHARPAI[0] + DADI_CHAIR[0]) / 2, 1.0, 1.8], [3.2, 0.9, 0.8]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'the bedroom: he sits up on the bed edge, grabs his phone - the router blinks red behind him', keys: [
    K(R.hook, ['yuva', 'prop:router'], 'FS', 14, 6, 40, {push: 1.05})]},
  {name: 'gayab', why: 'cut: insert - his phone: full signal bars... then "No internet"', keys: [
    K(R.gayab, 'prop:phone', 'CU', 0, 72, 34, {push: 1.08, ecu: true})]},
  {name: 'duniya', why: 'cut: space - the whole Earth lit with internet links; they go dark across the world', keys: [
    K(R.duniya, 'prop:earth', 'FS', 0, 4, 40, {push: 1.06})]},
  {name: 'yaad', why: 'cut (memory, sepia): the 2021 outage - people on the pavement stuck on "Connecting..."', keys: [
    K(R.yaad, ['youngman', 'maa', 'gramin4'], 'FS', 6, 5, 42, {push: 1.04}),
    K(t('yaad', 'duniya') - 0.2, ['maa', 'gramin4'], 'MS', -10, 4, 38, {move: 'dolly', lead: 0.2, dur: 1.0})]},
  {name: 'kalpana', why: 'cut: space - the Earth fully connected; on "band" every light goes out', keys: [
    K(R.kalpana, 'prop:earth', 'WS', -14, 6, 40, {push: 1.0}),
    K(t('kalpana', 'poora') - 0.2, 'prop:india', 'FS', -4, 6, 40, {move: 'dolly', lead: 0.2, dur: 1.6})]},
  {name: 'subah', why: 'cut: 8 AM at the chai stall - he scans the QR to pay', keys: [
    K(R.subah, ['yuva', 'chacha'], 'FS', 24, 10, 42, {push: 1.04}),
    K(t('subah', 'upi') - 0.2, ['yuva', 'prop:qr'], 'MS', 40, 9, 38, {move: 'dolly', lead: 0.2, dur: 1.0})]},
  {name: 'fail', why: 'cut: insert - PAYMENT FAILED', keys: [
    K(R.fail, 'prop:phone', 'CU', 8, 70, 34, {push: 1.1, ecu: true})]},
  {name: 'atm', why: 'cut: the long ATM queue... the screen flips to OUT OF SERVICE', keys: [
    K(R.atm, ['gramin1', 'gramin4', 'prop:atm'], 'WS', 30, 7, 44, {push: 1.03}),
    K(t('atm', 'jawaab') - 0.25, ['prop:atm'], 'MS', 0, 4, 38, {move: 'dolly', lead: 0.2, dur: 0.6})]},
  {name: 'udhar', why: 'cut: chacha pulls out the old copy - "udhaar likh deta hoon"', keys: [
    K(R.udhar, ['chacha', 'yuva'], 'FS', -6, 10, 40, {push: 1.04}),
    K(t('udhar', 'udhaar') - 0.2, 'chacha', 'MS', 6, 8, 36, {move: 'dolly', lead: 0.2, dur: 0.8})]},
  {name: 'office', why: 'cut: the office - every screen says it cannot connect; the video call on the wall is stuck', keys: [
    K(R.office, ['babu', 'youngwoman', 'pos:64.4,1.0,1.8,0.8'], 'FS', 10, 12, 42, {push: 1.03}),
    K(t('office', 'video') - 0.2, ['prop:tv', 'babuji'], 'FS', -12, 4, 40, {move: 'dolly', lead: 0.2, dur: 0.9}),
    K(t('office', 'cloud') - 0.2, ['gramin4', 'pos:71,1.05,1.8,0.9'], 'MS', 14, 14, 38, {move: 'pullpush', bump: 0.06, lead: 0.15, dur: 0.9})]},
  {name: 'rukta', why: 'cut: they get up from their dead screens and give up, facing us', keys: [
    K(R.rukta, ['babu', 'youngwoman', 'gramin4'], 'FS', 6, 6, 42, {push: 1.05})]},
  {name: 'airport', why: 'cut: the airport - check-in screens SYSTEM DOWN, the board all DELAYED', keys: [
    K(R.airport, ['youngwoman', 'pilot1', 'gramin2'], 'FS', 8, 8, 42, {push: 1.04}),
    K(t('airport', 'flights') - 0.25, ['prop:board', 'pilot2'], 'FS', 4, 6, 42, {move: 'dolly', lead: 0.2, dur: 1.0})]},
  {name: 'hospital', why: 'cut: the hospital - RECORDS OFFLINE; the doctor cannot open the file', keys: [
    K(R.hospital, ['vigyani', 'lalbihari'], 'FS', 10, 6, 42, {push: 1.03}),
    K(t('hospital', 'record') - 0.2, ['prop:rec', 'vigyani'], 'MS', 22, 4, 38, {move: 'dolly', lead: 0.2, dur: 0.9})]},
  {name: 'kagaz', why: 'cut: but treatment goes on - the doctor turns to the clipboard: paper and pen again', keys: [
    K(R.kagaz, ['vigyani', 'lalbihari'], 'MS', -12, 4, 40, {push: 1.04}),
    K(t('kagaz', 'kaagaz') - 0.2, 'vigyani', 'MCU', -4, 3, 36, {move: 'dolly', lead: 0.2, dur: 0.8})]},
  {name: 'cab', why: 'cut: the street - the taxi standing, the delivery rider stuck with a dead app', keys: [
    K(R.cab, ['jaanch1'], 'FS', 24, 5, 40, {push: 1.05})]},
  {name: 'gps', why: 'cut: space - a GPS satellite sails past the dark Earth and beams down to India', keys: [
    K(R.gps, ['prop:earth'], 'FS', 30, 10, 42, {push: 1.1}),
    K(t('gps', 'satellite') - 0.25, ['prop:earth'], 'FS', 18, 14, 40, {move: 'arc', lead: 0.2, dur: 1.4})]},
  {name: 'map', why: 'cut: insert - the offline map still shows the route', keys: [
    K(R.map, 'prop:phone', 'CU', -6, 72, 34, {push: 1.08, ecu: true})]},
  {name: 'call', why: 'cut: insert - a normal phone call going through', keys: [
    K(R.call, 'prop:phone', 'CU', 4, 70, 34, {push: 1.08, ecu: true})]},
  {name: 'baat', why: 'cut: the pavement - people talking on calls again, smiling', keys: [
    K(R.baat, ['youngman', 'maa', 'gramin4'], 'FS', -8, 5, 42, {push: 1.04}),
    K(t('baat', 'baat') - 0.2, ['youngman', 'maa'], 'MS', 8, 4, 38, {move: 'dolly', lead: 0.2, dur: 1.0})]},
  {name: 'shaam', why: 'cut: evening - kids in the park, the swing going', keys: [
    K(R.shaam, ['bachchi', 'bachcha', 'pos:170.4,0.6,2.9,1.9'], 'FS', 14, 6, 42, {push: 1.05})]},
  {name: 'chhat', why: 'cut: the rooftop - neighbours on the charpai, Dadi says her line to us', keys: [
    K(R.chhat, ['gramin2', 'gramin5', 'dadi'], 'FS', 8, 6, 42, {push: 1.03}),
    K(t('chhat', 'hamaare') - 0.2, 'dadi', 'MS', 12, 3, 38, {move: 'dolly', lead: 0.2, dur: 1.0})]},
  {name: 'nuksaan', why: 'cut: the street billboard flips from a 5G ad to the world losing billions', keys: [
    K(R.nuksaan, 'prop:bill', 'FS', -6, -4, 42, {push: 1.05})]},
  {name: 'sukoon', why: 'cut: the rooftop at sunset - the family at ease', keys: [
    K(R.sukoon, ['yuva', 'dadi', 'gramin5', 'bachcha'], 'FS', -18, 6, 42, {push: 1.05})]},
  {name: 'agli', why: 'cut: the next morning - router LEDs green, he grabs the phone; what do we do first?', keys: [
    K(R.agli, ['yuva', 'prop:router'], 'FS', -10, 6, 40, {push: 1.03}),
    K(t('agli', 'kya') - 0.2, 'yuva', 'MS', 4, 4, 38, {move: 'dolly', lead: 0.2, dur: 0.9})]},
  {name: 'status', why: 'cut: close - he types the status, grinning', keys: [
    K(R.status, 'yuva', 'MCU', 10, 4, 36, {push: 1.05})]},
  {name: 'maza', why: 'cut: insert - the status: "Kal internet band tha... bada maza aaya!"', keys: [
    K(R.maza, 'prop:phone', 'CU', 0, 74, 34, {push: 1.1, ecu: true})]},
];
export const KICKS: Kick[] = [{t: T('fail', 'payment') + 0.02, a: 0.2, z: 0.006}, {t: T('kalpana', 'band') + 0.02, a: 0.2, z: 0.006}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
