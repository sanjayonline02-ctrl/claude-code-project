// Highway kit - pure layout data (no three/React): used by highway.tsx (render), the story stage and the checkers.
// World: a two-lane night highway along x (road z -3.5..3.5). Traffic in the near (+z) lane drives toward -x (left-hand
// traffic: the near side of a -x truck is its LEFT = passenger side, the driver sits on the far side).
// x zones: dhaba -125..-90 | Sonpur board -55..-25 | pickup spot 15..50 | milestone + open road 55..110 | parked cab 150..170 |
//          flashback road + house 200..265
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];   // x0,x1,y0,y1,z0,z1,name

export const ROAD = {x0: -220, x1: 320, hw: 3.5};
export const LANE = 1.75;                  // near lane centre (z) - traffic toward -x
export const LANE_FAR = -1.75;

// ---- the truck, local frame: heading -x, origin on the ground under the truck centre ----
export const TRK = {front: -4.2, cabBack: -1.6, back: 4.6, hw: 1.25, floorY: 1.1, roofY: 3.2,
  wsY0: 1.75, wsY1: 2.85,                  // windscreen opening (front wall x = front)
  winY0: 1.8, winY1: 2.85, winA: [-3.95, -2.8] as [number, number], winB: [-2.7, -1.75] as [number, number]};   // near-side windows: front door, rear quarter
export const DRIVER_L: V3 = [-3.25, 1.1, -0.45];    // driver (seated) - far side
export const BACK_L: V3 = [-2.1, 1.2, 0.3];         // back seat passenger (seated)
export const MIRROR_L: V3 = [-4.02, 2.66, 0.12];    // rear-view mirror centre (face toward +x)
export const RADIO_L: V3 = [-4.0, 1.82, 0.3];
export const DUP_L: V3 = [-2.05, 1.66, 0.3];        // the wet dupatta on the back seat
/** truck local -> world (truck yaw 0 only: heading -x) */
export const tw = (t: V3, l: V3): V3 => [t[0] + l[0], t[1] + l[1], t[2] + l[2]];

// ---- places ----
export const MILE: V3 = [62, 0, 4.5];               // milestone SONPUR 40 KM
export const WOMAN: V3 = [30, 0, 4.45];             // where she stands with her hand up
export const STOP_X = 33.4;                         // truck origin when it stops beside her (window A at her)
export const CAB: V3 = [160, 0, LANE];              // the parked truck used for every in-cab shot
export const BOARD: V3 = [-40, 0, 5.4];             // SONPUR board (faces +z)
export const BOARD_STOP = -36.5;
export const DHABA = {x0: -117, x1: -103, z0: -12.5, z1: -6.2, h: 3.2};   // building; front (verandah edge) at z1
export const DHABA_TRUCK: V3 = [-95.5, 0, LANE_FAR];   // the truck parked beside the dhaba (near side faces +z)
export const COUNTER: V3 = [-112.6, 0, -7.4];       // tea counter (front face at z ~ -6.9)
export const CHARPAI: V3 = [-107.0, 0, -4.3];       // rope cot in the yard
export const HOUSE: V3 = [252, 0, -9.0];            // her home in Sonpur (flashback): front faces +z
export const FB_X = 225;                            // flashback stretch of road

export function highwaySolids(): Box[] {
  const o: Box[] = [];
  o.push([DHABA.x0, DHABA.x1, 0, DHABA.h, DHABA.z0, DHABA.z0 + 0.3, 'dhaba back wall']);
  o.push([DHABA.x0, DHABA.x0 + 0.3, 0, DHABA.h, DHABA.z0, DHABA.z1 - 1.2, 'dhaba side wall']);
  o.push([DHABA.x1 - 0.3, DHABA.x1, 0, DHABA.h, DHABA.z0, DHABA.z1 - 1.2, 'dhaba side wall']);
  o.push([COUNTER[0] - 1.4, COUNTER[0] + 1.4, 0, 1.0, COUNTER[2] - 0.45, COUNTER[2] + 0.45, 'tea counter']);
  o.push([CHARPAI[0] - 1.0, CHARPAI[0] + 1.0, 0, 0.45, CHARPAI[2] - 0.5, CHARPAI[2] + 0.5, 'charpai']);
  o.push([BOARD[0] - 1.7, BOARD[0] + 1.7, 1.3, 2.7, BOARD[2] - 0.1, BOARD[2] - 0.02, 'Sonpur board']);
  for (const e of [-1.3, 1.3]) o.push([BOARD[0] + e - 0.07, BOARD[0] + e + 0.07, 0, 1.3, BOARD[2] - 0.13, BOARD[2], 'board post']);
  o.push([HOUSE[0] - 3, HOUSE[0] + 3, 0, 3.4, HOUSE[2] - 2.5, HOUSE[2] + 2.5, 'house']);
  return o;
}
/** truck solids at a world origin p (cab walls are thin slabs around the openings, so the inside is seen) */
export function truckSolids(p: V3, name = 'truck'): Box[] {
  const T = TRK, x = p[0], z = p[2], o: Box[] = [];
  o.push([x + T.cabBack + 0.1, x + T.back, 1.0, 3.6, z - T.hw, z + T.hw, name + ' cargo']);
  o.push([x + T.front, x + T.back, 0.0, 1.0, z - T.hw + 0.2, z + T.hw - 0.2, name + ' chassis']);
  o.push([x + T.front, x + T.front + 0.12, 1.0, T.wsY0, z - T.hw, z + T.hw, name + ' cab front']);
  o.push([x + T.front, x + T.cabBack, T.roofY - 0.1, T.roofY + 0.05, z - T.hw, z + T.hw, name + ' cab roof']);
  o.push([x + T.front, x + T.cabBack, 1.0, T.roofY, z - T.hw, z - T.hw + 0.08, name + ' cab far wall']);
  return o;
}
