// LOOK - "Sindoor wala gaon": night (blue night rig, MOOD 1) lit by the lanterns (gaon kit practicals) for the night beats;
// the arrival and the next morning are day (MOOD 0); the flashback is a warm half-night (sepia extra + fire glow);
// the final well shot is dusk.
import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
const DAY = ['kavya', 'aurat', 'saas', 'hans', 'subah', 'maangti', 'chhui', 'ungli', 'bhari', 'khoon2'];
const MOODS: Record<string, number> = {flash: 1, kuen: 0.6};
export const MOOD = (f: number) => { const n = shotAt(f).name.replace(/_b$/, ''); return MOODS[n] ?? (DAY.includes(n) ? 0 : 1); };
export const STORE_FX = false;
