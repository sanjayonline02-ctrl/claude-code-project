// LOOK - "Mumbai ke Dabbawale": Mumbai daylight; the office is a lamp-lit interior; golden hour when the tiffin comes home.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
import {DESK} from '../../engine/kits/mumbai/mumbaiData';
export const TOD: [number, Tod][] = [[0, 'day'], [R.shaam - 0.04, 'golden']];
const [cx, , cz] = DESK;
export const INTERIOR = {shots: ['mez', 'barah'], centre: [cx, cz + 0.4] as [number, number], pool: [cx, 0, cz + 0.4] as [number, number, number],
  lamp: [cx + 0.8, 3.1, cz + 1.4] as [number, number, number], lampPt: [cx + 0.75, 1.5, cz - 0.1] as [number, number, number], cool: [cx - 3.0, 2.4, 1.0] as [number, number, number], warm: [cx, 2.8, cz + 0.8] as [number, number, number]};
export const MOOD = (_f: number) => 0;
/** not the grocery store - no store lamp glows / light shafts */
export const STORE_FX = false;
