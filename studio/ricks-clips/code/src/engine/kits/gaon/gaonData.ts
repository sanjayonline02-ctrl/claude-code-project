// Gaon kit layout (engine v3) - "Sindoor wala gaon": a village house in Kesharpur (made-up village). Pure data, no three/React:
// used by gaon.tsx (render), the story's stage.ts / takes.ts and the checkers.
// World: the house's open courtyard (aangan) is x -5..5, z -5..5 (old well, tulsi chaura, charpai). Kavya's room is to its west
// (x -11..-5, z -3..3; door in its east wall at x -5). The main gate (south wall z = 5) opens onto the village lane (z 5..21), with
// the opposite houses at z 21..26. +y up. Camera in the lane looks -z at the house front.
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];   // x0,x1,y0,y1,z0,z1,name
export const AAN = {x0: -5, x1: 5, z0: -5, z1: 5};             // courtyard
export const WALL_H = 3.1, T = 0.18;                            // wall height, thickness
export const RM = {x0: -11, x1: -5, z0: -3, z1: 3, h: 3.0};      // Kavya's room
export const RDOOR = {z0: -0.55, z1: 0.55, h: 2.15};            // room door in the wall x = -5 (hinged at z0)
export const GATE = {x0: -0.85, x1: 0.85, h: 2.4};              // main gate in the south wall z = 5
export const LANE = {x0: -40, x1: 40, z0: 5, z1: 21};
export const KUAN: V3 = [2.6, 0, -2.4];                         // the old well (round brick wall)
export const KUAN_R = 0.85, KUAN_H = 0.78;
export const TULSI: V3 = [-2.2, 0, -3.2];                       // tulsi chaura (planter)
export const CHARPAI: V3 = [-2.6, 0, 2.6];                      // string cot (long side along x)
export const MIRROR: V3 = [-8.0, 1.45, -2.97];                  // the mirror on the room's north wall (centre of the glass)
export const TABLE: V3 = [-8.0, 0, -2.76];                      // dressing table under it
export const BED: V3 = [-9.6, 0, 1.6];                          // palang
export const CLOCK: V3 = [-10.98, 2.15, -0.6];                  // wall clock on the room's west wall (faces +x)
export const LANTERN_A: V3 = [0.0, 2.35, -4.86];                // courtyard lantern (north wall)
export const LANTERN_R: V3 = [-8.75, 1.02, -2.7];               // the diya-lantern on the dressing table
export const BOARD: V3 = [-9.0, 0, 6.4];                        // village name board KESHARPUR (faces +z, two posts)
export const TREES: V3[] = [[-14, 0, 19.6], [9.5, 0, 19.8], [-24, 0, 7.8], [21, 0, 8.4], [-4, 0, -9.5], [6, 0, -10.5], [-15, 0, -8]];
export const NEIGH: [number, number, number, string][] = [      // lane-side houses (x0, x1, height, wall colour) on the north side (z -2..5)
  [-30, -19, 3.4, '#d8b88a'], [-19, -11.2, 3.0, '#c9a7a0'], [5.3, 13, 3.3, '#b8c8b0'], [13, 24, 3.7, '#d8c49a'], [24, 34, 3.1, '#c8b0c8']];
export const OPP: [number, number, number, string][] = [        // opposite houses (z 21..26)
  [-34, -24, 3.3, '#c8b494'], [-24, -15, 3.8, '#b8c4cc'], [-15, -6, 3.2, '#d6b8a0'], [-6, 3, 3.6, '#c4c09c'], [3, 12, 3.0, '#d0b0a8'], [12, 22, 3.5, '#b8ccbc'], [22, 34, 3.2, '#ccbc9a']];
export function gaonSolids(): Box[] {
  const o: Box[] = [], {x0, x1, z0, z1} = AAN;
  // courtyard walls (doorways left open)
  o.push([RM.x0 - T, x1 + T, 0, WALL_H, z0 - T, z0, 'north wall']);
  o.push([x1, x1 + T, 0, WALL_H, z0, z1, 'east wall']);
  o.push([RM.x0 - T, GATE.x0, 0, WALL_H, z1, z1 + T, 'south wall'], [GATE.x1, x1 + T, 0, WALL_H, z1, z1 + T, 'south wall'], [GATE.x0, GATE.x1, GATE.h, WALL_H, z1, z1 + T, 'gate lintel']);
  o.push([x0 - T, x0, 0, WALL_H, z0, RDOOR.z0, 'room wall E'], [x0 - T, x0, 0, WALL_H, RDOOR.z1, z1, 'room wall E'], [x0 - T, x0, RDOOR.h, WALL_H, RDOOR.z0, RDOOR.z1, 'room door lintel']);
  o.push([RM.x0 - T, RM.x0, 0, WALL_H, z0, z1, 'room wall W'], [RM.x0, x0 - T, 0, WALL_H, RM.z0 - T, RM.z0, 'room wall N'], [RM.x0, x0 - T, 0, WALL_H, RM.z1, RM.z1 + T, 'room wall S']);
  o.push([KUAN[0] - KUAN_R, KUAN[0] + KUAN_R, 0, KUAN_H, KUAN[2] - KUAN_R, KUAN[2] + KUAN_R, 'well']);
  o.push([TULSI[0] - 0.4, TULSI[0] + 0.4, 0, 0.9, TULSI[2] - 0.4, TULSI[2] + 0.4, 'tulsi chaura']);
  o.push([CHARPAI[0] - 0.95, CHARPAI[0] + 0.95, 0, 0.45, CHARPAI[2] - 0.45, CHARPAI[2] + 0.45, 'charpai']);
  o.push([TABLE[0] - 0.55, TABLE[0] + 0.55, 0, 0.8, TABLE[2] - 0.22, TABLE[2] + 0.22, 'dressing table']);
  o.push([BED[0] - 1.0, BED[0] + 1.0, 0, 0.55, BED[2] - 0.95, BED[2] + 0.95, 'bed']);
  for (const [a, b, h] of NEIGH) o.push([a, b, 0, h, -2, 5, 'house']);
  for (const [a, b, h] of OPP) o.push([a, b, 0, h, 21, 26, 'house']);
  for (const t of TREES) o.push([t[0] - 0.35, t[0] + 0.35, 0, 6, t[2] - 0.35, t[2] + 0.35, 'tree']);
  o.push([BOARD[0] - 0.9, BOARD[0] + 0.9, 0, 2.2, BOARD[2] - 0.08, BOARD[2] + 0.08, 'board']);
  return o;
}
