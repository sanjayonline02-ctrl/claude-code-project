// SOLIDS for the checkers - "Highway ki lift" (highway kit) + gate waivers (every waiver needs a reason the user accepted).
import {highwaySolids, truckSolids, CAB, DHABA_TRUCK} from '../../engine/kits/highway/highwayData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...highwaySolids(), ...truckSolids(CAB, 'cab truck'), ...truckSolids(DHABA_TRUCK, 'dhaba truck')];
// people sit IN the truck cab (above the chassis) and ON the charpai: those two are not floor obstacles for the logic check
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].includes('truck') && b[6] !== 'charpai');
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
