// SOLIDS for the checkers - "Black box" (black box kit) + gate waivers (every waiver needs a reason the user accepted).
import {blackboxSolids} from '../../engine/kits/blackbox/blackboxData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...blackboxSolids()];
export const LOGIC_SOLIDS: Box[] = blackboxSolids().filter((b) => b[2] < 1.0);
const DECK = 'the search team stands on the ship deck (y = DECK_Y 1.2), not on the sea floor; the hull solid ends at the deck';
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'search0', kind: 'FLOOR', why: DECK}, {key: 'search1', kind: 'FLOOR', why: DECK}, {key: 'search1~', kind: 'FLOOR', why: DECK},
  {key: 'search', kind: 'LOGIC', why: DECK},
];
