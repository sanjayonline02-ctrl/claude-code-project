// LOOK - "Agar 1 din internet band ho jaye": daylight (bedroom, market, office, airport, hospital), golden hour from 'shaam'
// (park, rooftop, sunset), then day again for the next morning ('agli'). Space shots carry their own unlit star sphere.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [[0, 'day'], [R.shaam, 'golden'], [R.agli, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
/** not the grocery store - no store lamp glows / light shafts */
export const STORE_FX = false;
