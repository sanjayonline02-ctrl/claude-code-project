// SOLIDS for the checkers - "Sindoor wala gaon" (gaon kit) + gate waivers (every waiver needs a reason the user accepted).
import {gaonSolids} from '../../engine/kits/gaon/gaonData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = gaonSolids();
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => !b[6].includes('wall') && !b[6].includes('lintel'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'uske0', kind: 'FGBLOCK', why: "the mirror's view: Kavya in the foreground on purpose, the bride appears right behind her; checked on the frames (f1030, f1060): both faces clear"},
  {key: 'poonch0', kind: 'FGBLOCK', why: "the mirror's view: Kavya wipes her maang in the foreground, the bride behind her; checked on the frame (f1260): both faces clear"},
];
