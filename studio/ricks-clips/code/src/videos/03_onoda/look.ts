// LOOK - "Onoda": tropical daylight on Lubang; dusk for Suzuki's camp (1974); the bookshop is a lamp-lit interior;
// golden hour for the last scene (the surrender).
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
import {COUNTER} from '../../engine/kits/lubang/lubangData';
export const TOD: [number, Tod][] = [[0, 'day'], [R.pahunche - 0.04, 'golden']];
const [cx, , cz] = COUNTER;
export const INTERIOR = {shots: ['lauta'], centre: [cx, cz + 0.6] as [number, number], pool: [cx, 0, cz + 0.6] as [number, number, number],
  lamp: [cx + 0.8, 3.1, cz + 1.4] as [number, number, number], lampPt: [cx + 0.75, 1.5, cz - 0.1] as [number, number, number], cool: [cx + 3.5, 2.4, 4.5] as [number, number, number], warm: [cx, 2.8, cz + 0.8] as [number, number, number]};
/** night mood 0..1: a soft dusk while Suzuki waits by his campfire */
export const MOOD = (f: number) => { const t = f / 30; return t >= R.y74 && t < R.lauta ? 0.28 : 0; };
/** not the grocery store - no store lamp glows / light shafts */
export const STORE_FX = false;
