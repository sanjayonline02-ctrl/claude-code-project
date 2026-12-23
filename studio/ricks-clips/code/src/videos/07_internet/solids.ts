// SOLIDS for the checkers - "Agar 1 din internet band ho jaye" (internet kit) + gate waivers (every waiver needs a reason the user accepted).
import {internetSolids} from '../../engine/kits/internet/internetData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = internetSolids();
// people sit ON beds, chairs, the bench, the charpai and the swing: those are not floor obstacles for the logic check
const SIT = ['bed', 'hospital bed', 'bench', 'charpai', 'chai bench'];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !SIT.includes(b[6]));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
