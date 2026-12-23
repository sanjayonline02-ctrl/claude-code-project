// SOLIDS for the checkers - "CCTV ki ladki" (mall kit) + gate waivers (every waiver needs a reason the user accepted).
import {mallSolids} from '../../engine/kits/mall/mallData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = mallSolids();
// the walls of the closed guard room and the corridor are where the CCTV cameras hang, not floor obstacles for the logic check
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].includes('wall'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'cam50', kind: 'FLOOR', why: 'she is climbing the stairs: her feet stand on the steps (y = stairY(z)), which the flat-floor check does not know'},
];
