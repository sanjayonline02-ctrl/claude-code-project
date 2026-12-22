// Mumbai (dabbawala relay) set layout - pure data (no three/React): used by mumbai.tsx (render), stage.ts and the checkers.
// World: facades / train face +z; the camera usually sits on +z looking toward -z.
// x zones: Andheri lane (homes) -46..-12 | Andheri platform -8..26 | Churchgate platform 38..72 | office street 84..108 | office interior 116..126
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];   // x0,x1,y0,y1,z0,z1,name
export type House = {x0: number; x1: number; h: number; wall: string; trim: string; door?: number; balc?: boolean; sign?: string; signBg?: string; signFg?: string};
// Andheri lane: two-storey chawl houses with balconies
export const HOUSES: House[] = [
  {x0: -46, x1: -40, h: 6.4, wall: '#e9c27a', trim: '#f6eedc', door: -43, balc: true},
  {x0: -40, x1: -32, h: 6.8, wall: '#9ec3d6', trim: '#f4ead6', door: -35.2, balc: true},   // HOME (maa's door)
  {x0: -32, x1: -27, h: 6.2, wall: '#e8b0a0', trim: '#f8efe0', door: -29.4, balc: true},   // NEIGHBOUR door
  {x0: -27, x1: -20, h: 4.4, wall: '#a9cfae', trim: '#f4ead6', door: -23.6, sign: 'KIRANA STORE', signBg: '#2a5f9a', signFg: '#f6e7b4'},
  {x0: -20, x1: -12, h: 6.0, wall: '#f2d27a', trim: '#7a3b22', door: -16, balc: true},
];
export const HDEPTH = 6;
export const HOME_DOOR: V3 = [-35.2, 0, 0], NEIGH_DOOR: V3 = [-29.4, 0, 0];
// stations: platform floor = ground (y 0) for z > EDGE; track bed below for z < EDGE; train body centred at TRAIN_Z
export const EDGE = -1.2, TRAIN_Z = -3.0, TRAIN_W = 3.0, TRAIN_H = 3.3, CAR_L = 14, CARS = 3;
export const STA_A = {x0: -8, x1: 26, name: 'ANDHERI'};
export const STA_C = {x0: 38, x1: 72, name: 'CHURCHGATE'};
export const SIGN_A: V3 = [6.5, 3.0, -0.75], SIGN_C: V3 = [55, 3.0, -0.75];
export const PILLARS_A = [-4, 18.5], PILLARS_C = [42, 66];
/** Andheri train: x offset of the first car's centre when stopped (stage animates trainX toward this) */
export const TRAIN_A_STOP = 2;
export const TRAIN_C_X = 52;   // Churchgate train (parked)
export const LUG_DOOR_DX = 4.2;  // luggage door offset from the car centre (x)
// office street (Fort / Nariman Point style)
export const BLDGS: House[] = [
  {x0: 84, x1: 92, h: 11, wall: '#e8dcc4', trim: '#b8a888', door: 88},
  {x0: 92, x1: 100, h: 13, wall: '#d8c8b0', trim: '#8a6a4a', door: 96, sign: 'SAGAR HOUSE  OFFICES', signBg: '#2f4f6a', signFg: '#f6eedc'},
  {x0: 100, x1: 108, h: 10, wall: '#c8d0d4', trim: '#5a6a7a', door: 104},
];
export const OFFICE_DOOR: V3 = [96, 0, 0];
// office interior (back wall z = 0, left wall x = OFF.x0)
export const OFF = {x0: 116, x1: 126, z1: 9, h: 4.0};
export const DESK: V3 = [121, 0, 2.2];
export const DESK_W = 1.8, DESK_D = 0.85, DESK_H = 0.78;
export const FAN: V3 = [121, 3.4, 2.6];

export function mumbaiSolids(): Box[] {
  const o: Box[] = [];
  for (const s of HOUSES) o.push([s.x0, s.x1, 0, s.h, -HDEPTH, 0.05, 'house']);
  for (const s of BLDGS) o.push([s.x0, s.x1, 0, s.h, -HDEPTH, 0.05, 'office bldg']);
  for (const st of [STA_A, STA_C]) o.push([st.x0, st.x1, -1.2, TRAIN_H, TRAIN_Z - TRAIN_W / 2 - 3, EDGE - 0.05, 'track / train']);
  for (const x of [...PILLARS_A, ...PILLARS_C]) o.push([x - 0.18, x + 0.18, 0, 5.9, -1.05, -0.69, 'platform pillar']);
  for (const st of [STA_A, STA_C]) o.push([st.x0 - 2, st.x1 + 2, 5.8, 6.1, -1.4, 2.6, 'platform canopy']);
  o.push([OFF.x0, OFF.x1, 0, OFF.h, -0.4, 0, 'office back wall'], [OFF.x0 - 0.2, OFF.x0, 0, OFF.h, -0.4, OFF.z1, 'office left wall'], [OFF.x1, OFF.x1 + 0.2, 0, OFF.h, -0.4, OFF.z1, 'office right wall']);
  o.push([DESK[0] - DESK_W / 2, DESK[0] + DESK_W / 2, 0, DESK_H, DESK[2] - DESK_D / 2, DESK[2] + DESK_D / 2, 'desk']);
  return o;
}
