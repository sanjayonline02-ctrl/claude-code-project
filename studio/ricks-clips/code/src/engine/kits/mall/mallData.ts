// Mall kit - pure layout data (no three/React): used by mall.tsx (render), the story stage and the checkers.
// A big city mall at night, laid out as separate open-front zones along x (camera on +z looking -z, back walls at z -0.25..0):
//   facade (outside, the street) -84..-36 | GATE 1 hall -20..0 | food court 18..46 | stairs 52..60 | corridor 70..74 |
//   guard room 90..96 (closed box: four walls and a ceiling; the cameras stand inside it)
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];   // x0,x1,y0,y1,z0,z1,name

export const H = 3.2;                                   // interior wall height
// ---- outside ----
export const FACADE = {x0: -84, x1: -36, h: 12, z0: -10};   // front face at z 0
export const ENTRY: V3 = [-60, 0, 0];                   // main entrance (shutter down), sign above
export const PAVE = 4, ROAD_Z1 = 14;
// ---- GATE 1 hall (CCTV cam 1) ----
export const GATE = {x0: -20, x1: 0};
export const GLASS: V3 = [-10, 0, 0];                   // the glass doors in the back wall (3.2 wide, 2.8 tall)
export const GIRL1: V3 = [-10, 0, 2.6];                 // where she stands, facing the doors
export const PILLAR: V3 = [-15.5, 0, 3.2];
// ---- food court (cam 3) ----
export const FOOD = {x0: 18, x1: 46};
export const STALLS: [number, string][] = [[21.5, 'CHAAT'], [27.5, 'DOSA'], [33.5, 'PIZZA'], [39.5, 'CHAI'], [44.0, 'JUICE']];
export const TABLES: [number, number][] = [[23, 4.2], [28, 4.2], [35, 4.2], [40, 4.2], [23, 7.8], [28, 7.8], [35, 7.8], [40, 7.8]];
export const FOOD_LANE = 31.5;                          // she walks down the aisle between the tables (x)
// ---- stairs (cam 5) ----
export const STAIR = {x0: 54.5, x1: 57.5, zb: 7.0, zt: 1.0, top: 3.0, n: 12};   // bottom edge zb (y 0) -> top edge zt (y top)
export const stairY = (z: number) => z >= STAIR.zb ? 0 : z <= STAIR.zt ? STAIR.top : STAIR.top * Math.ceil((STAIR.zb - z) / ((STAIR.zb - STAIR.zt) / STAIR.n) - 1e-6) / STAIR.n;
// ---- corridor to the guard room (cam 7) ----
export const COR = {x0: 70.5, x1: 73.5, z1: 15};
export const SEC_DOOR: V3 = [72, 0, 0];                 // SECURITY door at the corridor's end (1.1 wide)
// ---- guard room (cam 8) ----
export const ROOM = {x0: 90, x1: 96, z0: 0, z1: 5.6};
export const MON = {cx: 93.0, y0: 1.32, w: 0.8, h: 0.54, gap: 0.06, z: 0.09};   // 2 x 4 monitor wall on the back wall (row 0 on top)
/** centre of monitor i (0..7: cam 1..8, top row 1-4) */
export const monAt = (i: number): V3 => { const c = i % 4, r = Math.floor(i / 4), W = MON.w + MON.gap;
  return [MON.cx + (c - 1.5) * W, MON.y0 + (1 - r) * (MON.h + MON.gap) + MON.h / 2, MON.z]; };
export const DESK = {x0: 91.0, x1: 95.0, z0: 0.3, z1: 1.05, y: 0.76};
export const CHAIR: V3 = [93.2, 0, 1.75];                // his chair (he sits facing the monitors, -z)
export const DOOR = {x: 96, z0: 1.55, z1: 2.55, h: 2.2};  // the room door in the right wall; the latch (kundi) on the inside
export const LATCH: V3 = [95.93, 1.2, 1.62];
export const AT_DOOR: V3 = [95.5, 0, 2.05];              // where he stands to latch the door
export const GIRL8: V3 = [93.25, 0, 2.55];               // right behind his chair
export const CAP_FLOOR: V3 = [93.9, 0.04, 2.35];         // his cap + wireless on the floor (morning)
export const CCTV8: V3 = [91.0, 2.75, 4.9];              // the room's own camera (high front-left corner)
export const CLOCK: V3 = [90.03, 2.45, 2.6];             // wall clock on the left wall (faces +x)

export function mallSolids(): Box[] {
  const o: Box[] = [];
  o.push([FACADE.x0, FACADE.x1, 0, FACADE.h, FACADE.z0, 0, 'mall facade']);
  o.push([GATE.x0, GATE.x1, 0, H, -0.25, 0, 'gate hall back wall']);
  o.push([PILLAR[0] - 0.35, PILLAR[0] + 0.35, 0, H, PILLAR[2] - 0.35, PILLAR[2] + 0.35, 'pillar']);
  o.push([FOOD.x0, FOOD.x1, 0, H, -0.25, 0, 'food court back wall']);
  for (const [x] of STALLS) o.push([x - 2.4, x + 2.4, 0, 1.05, 0, 1.0, 'stall counter']);
  for (const [x, z] of TABLES) o.push([x - 0.5, x + 0.5, 0, 0.75, z - 0.5, z + 0.5, 'table']);
  o.push([STAIR.x0 - 0.2, STAIR.x0, 0, STAIR.top + 1, STAIR.zt, STAIR.zb, 'stair rail']);
  o.push([STAIR.x1, STAIR.x1 + 0.2, 0, STAIR.top + 1, STAIR.zt, STAIR.zb, 'stair rail']);
  o.push([COR.x0 - 0.25, COR.x0, 0, H, 0, COR.z1, 'corridor wall']);
  o.push([COR.x1, COR.x1 + 0.25, 0, H, 0, COR.z1, 'corridor wall']);
  o.push([COR.x0, COR.x1, 0, H, -0.25, 0, 'corridor end wall']);
  o.push([ROOM.x0, ROOM.x1, 0, H, ROOM.z0 - 0.25, ROOM.z0, 'guard room back wall']);
  o.push([ROOM.x0 - 0.25, ROOM.x0, 0, H, ROOM.z0, ROOM.z1, 'guard room left wall']);
  o.push([ROOM.x1, ROOM.x1 + 0.25, 0, H, ROOM.z0, ROOM.z1, 'guard room right wall']);
  o.push([ROOM.x0, ROOM.x1, 0, H, ROOM.z1, ROOM.z1 + 0.25, 'guard room front wall']);
  o.push([DESK.x0, DESK.x1, 0, DESK.y, DESK.z0, DESK.z1, 'desk']);
  return o;
}
