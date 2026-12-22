// SOLIDS for the checkers - "Mumbai ke Dabbawale" (Mumbai kit) + gate waivers (every waiver needs a reason the user accepted).
import {mumbaiSolids} from '../../engine/kits/mumbai/mumbaiData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...mumbaiSolids()];
export const LOGIC_SOLIDS: Box[] = mumbaiSolids().filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
