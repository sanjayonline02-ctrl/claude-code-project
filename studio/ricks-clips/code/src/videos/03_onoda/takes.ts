// CAMERA - "Onoda": one continuous take per location; inside a take the camera travels subject to subject on the word
// (push-in default, pull-back as reveal, arcs between people). Cuts on location / time jumps.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {BEACH_SIGN, BOAT, TALLY, GRAVES, FOOD, COUNTER} from '../../engine/kits/lubang/lubangData';
export const PROPS: Props = {
  sign: [[BEACH_SIGN[0], 1.45, BEACH_SIGN[2]], [0.8, 0.45, 0.1]],
  ycard44: [[BEACH_SIGN[0] + 1.7, 1.75, BEACH_SIGN[2] + 0.45], [0.8, 0.45, 0.05]],
  boat: [[BOAT[0], 1.0, BOAT[2] + 0.95], [2.2, 0.35, 0.05]],
  order1: [[-26.38, 0.85, 1.1], [0.26, 0.33, 0.05]],
  news: [[BEACH_SIGN[0] + 3.2, 1.55, 0.8], [0.75, 0.95, 0.05]],
  held: [[12.3, 0.8, 1.18], [0.2, 0.25, 0.05]],
  plank: [[TALLY[0], 1.55, TALLY[2] + 0.26], [0.4, 0.22, 0.05]],
  graves: [[GRAVES[0], 0.55, GRAVES[2]], [1.0, 0.5, 0.4]],
  food: [[FOOD[0] + 0.2, 0.15, FOOD[2]], [0.5, 0.15, 0.25]],
  rifleTree: [[TALLY[0] + 0.33, 0.6, TALLY[2] + 0.32], [0.25, 0.62, 0.1]],
  ycard74: [[-12.6, 1.7, 0.2], [0.8, 0.45, 0.05]],
  counter: [[COUNTER[0], 1.0, COUNTER[2]], [1.1, 0.5, 0.3]],
  order2: [[0.27, 0.85, 1.77], [0.26, 0.33, 0.05]],
  rifleDown: [[-0.45, 0.05, 1.62], [0.65, 0.1, 0.18]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'his jungle camp: MS on the soldier watching the trees -> push in as he turns to us on "is aadmi"', keys: [
    K(R.hook, 'onoda', 'MS', 22, 6, 38, {push: 1.05}),
    K(t('hook', 'is'), 'onoda', 'MCU', 6, 3, 36, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.05})]},
  {name: 'y44', why: 'cut: the beach - LUBANG ISLAND sign, the 1944 card pops', keys: [
    K(R.y44, ['prop:sign', 'prop:ycard44'], 'MS', 8, 6, 38, {push: 1.06})]},
  {name: 'sent', why: 'the landing boat; he walks up the beach (tracked), arc to the major; the order; the promise', keys: [
    K(R.sent, ['onoda', 'prop:boat'], 'WS', -22, 8, 40, {push: 1.03, track: 12}),
    K(t('sent', 'Hiroo'), 'onoda', 'MS', -14, 5, 38, {move: 'dolly', lead: 0.2, dur: 0.8, track: 12}),
    K(t('sent', 'Lubang'), ['onoda', 'taniguchi'], 'FS', 10, 7, 40, {move: 'arc', lead: 0.2, dur: 0.9}),
    K(t('order', 'Order'), ['taniguchi', 'prop:order1'], 'MS', 18, 5, 38, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.04}),
    K(t('order', 'surrender'), ['taniguchi', 'prop:order1'], 'MS', 22, 3, 36, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.03}),
    K(t('order', 'jaan'), 'onoda', 'MCU', -20, 3, 36, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04}),
    K(t('promise', 'Hum'), ['taniguchi', 'onoda'], 'MS', 6, 5, 38, {move: 'pullpush', bump: 0.15, lead: 0.15, dur: 0.8, push: 1.04})]},
  {name: 'warend', why: 'cut (sepia): the newspaper WAR OVER pops over the empty beach; push in on "Japan ne surrender"', keys: [
    K(R.warend, 'prop:news', 'MS', 0, 2, 38, {push: 1.05}),
    K(t('warend', 'Japan'), 'prop:news', 'MCU', 8, 2, 34, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'leaflets', why: 'cut: the trail - four soldiers look up as leaflets rain down; travel to Onoda', keys: [
    K(R.leaflets, ['onoda', 'sipahi2'], 'MS', 6, 16, 38, {push: 1.04}),
    K(t('leaflets', 'War'), ['onoda', 'sipahi2'], 'MS', 14, 12, 38, {move: 'arc', lead: 0.2, dur: 0.9}),
    K(t('leaflets', 'ghar'), 'onoda', 'MCU', 8, 6, 36, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.03})]},
  {name: 'reads', why: 'cut: the leaflet in his hand -> his face, thinking -> he tears it: "a trick of the enemy"', keys: [
    K(R.reads, ['prop:held', 'onoda'], 'MCU', 4, 8, 36, {push: 1.05}),
    K(t('reads', 'socha'), 'onoda', 'MCU', 12, 3, 36, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.03}),
    K(t('reads', 'chaal') - 0.1, ['onoda', 'sipahi1', 'sipahi2'], 'MS', 0, 6, 38, {move: 'pullpush', bump: 0.15, lead: 0.15, dur: 0.7})]},
  {name: 'years', why: 'cut: the camp - the year plank counts up; his comrades leave one by one', keys: [
    K(R.years, ['prop:plank', 'onoda'], 'MS', 24, 6, 38, {push: 1.04}),
    K(t('saathi', 'Saathi'), ['onoda', 'sipahi3', 'sipahi1'], 'FS', 4, 8, 40, {move: 'pullpush', bump: 0.15, lead: 0.15, dur: 0.9, track: 12}),
    K(t('saathi', 'surrender') - 0.2, 'sipahi1', 'MS', -24, 5, 38, {move: 'arc', lead: 0.2, dur: 0.9, track: 12})]},
  {name: 'maare', why: 'cut: two helmets on sticks on the trail; he stands over them', keys: [
    K(R.maare, ['prop:graves', 'onoda'], 'FS', 14, 10, 40, {push: 1.05})]},
  {name: 'akele', why: 'cut: alone at the camp - food -> the rifle against the tree -> his proud face', keys: [
    K(R.akele, 'onoda', 'MS', 0, 5, 38, {push: 1.04}),
    K(t('akele', 'Kele') - 0.1, ['prop:food', 'onoda'], 'MS', 14, 18, 36, {move: 'arc', lead: 0.2, dur: 0.8}),
    K(t('akele', 'rifle') - 0.1, 'prop:rifleTree', 'MCU', -18, 8, 34, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03}),
    K(t('akele', 'chaalu'), 'onoda', 'MCU', 10, 3, 36, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'villagers', why: 'cut (sepia): the village - grieving families of Lubang, slow push', keys: [
    K(R.villagers, ['pinoy1', 'pinoy2', 'pinoy3'], 'FS', 0, 6, 40, {push: 1.04}),
    K(t('villagers', 'kai'), ['pinoy2', 'pinoy1'], 'MS', 12, 4, 38, {move: 'dolly', lead: 0.2, dur: 1.0, push: 1.03})]},
  {name: 'y74', why: 'cut: dusk, 1974 card by the tent -> Suzuki walks in (tracked) -> Onoda steps out of the jungle -> the stand-off', keys: [
    K(R.y74, 'prop:ycard74', 'MS', 0, 4, 38, {push: 1.05}),
    K(t('y74', 'Ek'), 'suzuki', 'FS', -22, 6, 40, {move: 'pullpush', bump: 0.15, lead: 0.15, dur: 0.9, track: 12}),
    K(t('y74', 'Norio'), 'suzuki', 'MS', -10, 4, 38, {move: 'dolly', lead: 0.2, dur: 0.8, track: 12}),
    K(t('mile', 'Aur'), ['suzuki', 'onoda'], 'FS', 22, 6, 40, {move: 'arc', lead: 0.2, dur: 1.0, track: 10}),
    K(t('mile', 'Onoda'), 'onoda', 'MCU', -12, 3, 36, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.04}),
    K(t('kaha', 'Suzuki'), 'suzuki', 'MCU', 26, 3, 36, {move: 'arc', lead: 0.2, dur: 0.8}),
    K(t('bole', 'Onoda'), 'onoda', 'MCU', -22, 3, 36, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03}),
    K(t('bole', 'main'), 'onoda', 'CU', -12, 2, 34, {move: 'dolly', lead: 0.15, dur: 0.5, push: 1.04})]},
  {name: 'lauta', why: 'cut: Tokyo, the bookshop - Suzuki walks in; the old commander behind the counter', keys: [
    K(R.lauta, ['suzuki', 'prop:counter'], 'FS', -16, 6, 40, {push: 1.03, track: 12}),
    K(t('lauta', 'commander'), ['sensei', 'suzuki'], 'MS', -22, 4, 38, {move: 'arc', lead: 0.2, dur: 0.8}),
    K(t('lauta', 'Wo'), ['sensei', 'suzuki'], 'MS', 0, 6, 38, {move: 'pullpush', bump: 0.15, lead: 0.15, dur: 0.9})]},
  {name: 'pahunche', why: 'cut: golden hour at the camp - the old commander walks in, reads the order; Onoda in shock; the rifle goes down', keys: [
    K(R.pahunche, ['sensei', 'onoda'], 'FS', 24, 6, 40, {push: 1.03, track: 12}),
    K(t('pahunche', 'order'), ['sensei', 'prop:order2'], 'MS', 16, 4, 36, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.04}),
    K(t('pahunche', 'Mission'), 'onoda', 'MCU', -16, 3, 34, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.05}),
    K(t('rifle', '29'), 'onoda', 'MS', -4, 8, 38, {move: 'pullpush', bump: 0.15, lead: 0.15, dur: 0.8}),
    K(t('rifle', 'rakh') - 0.2, ['prop:rifleDown', 'onoda'], 'MS', 6, 20, 36, {move: 'dolly', lead: 0.2, dur: 0.7}),
    K(t('end', 'Jis'), ['onoda', 'sensei'], 'FS', 0, 7, 40, {move: 'pullpush', bump: 0.15, lead: 0.15, dur: 1.0}),
    K(t('end', 'har'), ['onoda', 'sensei', 'prop:plank'], 'WS', 0, 9, 42, {move: 'pullpush', bump: 0.1, lead: 0.1, dur: 1.6})]},
];
export const KICKS: Kick[] = [{t: T('rifle', 'rakh') + 0.2, a: 0.4, z: 0.008}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
