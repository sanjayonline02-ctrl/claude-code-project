// LOOK - "Aakhri local train": night (blue night rig, MOOD 1) on the platform and in the coach, lit by its own tube lights
// (train kit practicals); the next morning (beats subah, photo) is day (MOOD 0).
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
import {shotAt} from '../../engine/core/clock';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
/** night mood 0..1: night outside (1); in the coach its own tube lights carry the image (0.45); the morning is day (0) */
const OUTSIDE = ['hook', 'chadha', 'harraat'];
export const MOOD = (f: number) => (f >= Math.round(R.subah * 30) && f < Math.round(R.harraat * 30) ? 0 : OUTSIDE.includes(shotAt(f).name) ? 1 : 0.45);
export const STORE_FX = false;
