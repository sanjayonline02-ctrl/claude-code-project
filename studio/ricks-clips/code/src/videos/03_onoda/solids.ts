// SOLIDS for the checkers - "Onoda" (Lubang kit) + gate waivers (every waiver needs a reason the user accepted).
import {lubangSolids} from '../../engine/kits/lubang/lubangData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...lubangSolids()];
export const LOGIC_SOLIDS: Box[] = lubangSolids().filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
