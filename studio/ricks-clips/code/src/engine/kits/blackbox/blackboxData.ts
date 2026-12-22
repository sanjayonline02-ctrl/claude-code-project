// Black box kit - pure layout data (no three/React): used by blackbox.tsx (render), the story stage and the checkers.
// World: facades / backdrops face +z; the camera usually sits on +z looking toward -z.
// x zones: crash field -62..-18 | apron + whole plane -8..40 | cockpit (seen through the windscreen) 56..70 |
//          lab 80..114 | sea surface + search ship 140..200 | seabed 232..268
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];   // x0,x1,y0,y1,z0,z1,name

// ---- crash field: scorched grass, the broken plane, smoke; the orange box lies in front ----
export const CRASH = {x0: -62, x1: -18};
export const BOX_CRASH: V3 = [-38.6, 0, 1.9];        // the black (orange) box in the wreckage
export const FUSE_A: V3 = [-44, 0, -3.2];             // front fuselage chunk (centre)
export const FUSE_B: V3 = [-31, 0, -4.4];             // rear chunk with the tail fin
export const WING_C: V3 = [-36, 0, -1.2];             // broken wing piece

// ---- the whole plane on the apron (cutaway: the two boxes in the tail) ----
export const PLANE_P: V3 = [16, 0, -2.6];             // plane origin: under the wing root; fuselage along +x (nose at +x)
export const FUS_R = 1.55, FUS_Y = 2.35, FUS_X0 = -9.5, FUS_X1 = 9.5;   // local fuselage: radius, axis height, tail end, nose
export const TAIL_BOXES: V3[] = [[PLANE_P[0] - 7.4, FUS_Y + 0.15, PLANE_P[2] + FUS_R + 0.06], [PLANE_P[0] - 6.6, FUS_Y + 0.15, PLANE_P[2] + FUS_R + 0.06]];
export const TAIL_P: V3 = [PLANE_P[0] - 7.0, FUS_Y + 0.2, PLANE_P[2] + FUS_R];

// ---- cockpit seen from outside through the windscreen ----
export const CKP = {x0: 56, x1: 70, cx: 63, wz: 1.4, wy0: 0.62, wy1: 2.05, wx0: 60.6, wx1: 65.4};
export const PILOT_L: V3 = [61.9, 0, -0.2], PILOT_R: V3 = [64.1, 0, -0.2];

// ---- the lab: bench (exploded box), crash cannon, furnace, pressure tank, read-out desk ----
export const LAB = {x0: 80, x1: 114, z1: 10, h: 4.6};
export const BENCH: V3 = [84.5, 0, 1.4];  export const BENCH_H = 0.92, BENCH_W = 2.2, BENCH_D = 0.8;
export const CANNON: V3 = [90.5, 0, 1.3];             // air cannon muzzle end (barrel along +x)
export const TARGET: V3 = [95.2, 0, 1.3];             // steel crash plate
export const FURNACE: V3 = [100.2, 0, 0.6];           // furnace centre (door faces +z)
export const TANK: V3 = [105.0, 0, 0.7];              // pressure tank (vertical)
export const DESK2: V3 = [110.2, 0, 1.6];  export const DESK2_H = 0.78, DESK2_W = 2.0, DESK2_D = 0.85;

// ---- sea: water surface y 0, the search ship (deck y 1.2) ----
export const SEA = {x0: 120, x1: 220};
export const SHIP_P: V3 = [160, 0, -1.4];             // hull centre at the waterline
export const DECK_Y = 1.2, SHIP_L = 16, SHIP_W = 4.6;

// ---- seabed (underwater): sand at y 0, box on the bottom ----
export const DEEP = {x0: 232, x1: 268};
export const BOX_DEEP: V3 = [249.6, 0.0, 1.2];

/** the orange box: L x H x D (m) - cartoon-sized so it reads on screen */
export const BB = {L: 0.62, H: 0.36, D: 0.34};

export function blackboxSolids(): Box[] {
  const o: Box[] = [];
  o.push([FUSE_A[0] - 5.5, FUSE_A[0] + 5.5, 0, 3.2, FUSE_A[2] - 1.6, FUSE_A[2] + 1.6, 'fuselage chunk']);
  o.push([FUSE_B[0] - 4, FUSE_B[0] + 4, 0, 6.5, FUSE_B[2] - 1.6, FUSE_B[2] + 1.6, 'tail chunk']);
  o.push([PLANE_P[0] + FUS_X0, PLANE_P[0] + FUS_X1 + 2, 0.8, FUS_Y + FUS_R, PLANE_P[2] - FUS_R, PLANE_P[2] + FUS_R, 'plane fuselage']);
  // nose wall around the windscreen opening (the opening itself is open: the pilots are seen through it)
  o.push([CKP.x0, CKP.x1, -1, CKP.wy0, CKP.wz - 0.1, CKP.wz + 0.1, 'cockpit nose wall']);
  o.push([CKP.x0, CKP.x1, CKP.wy1, 4, CKP.wz - 0.1, CKP.wz + 0.1, 'cockpit nose wall']);
  o.push([CKP.x0, CKP.wx0, CKP.wy0, CKP.wy1, CKP.wz - 0.1, CKP.wz + 0.1, 'cockpit nose wall']);
  o.push([CKP.wx1, CKP.x1, CKP.wy0, CKP.wy1, CKP.wz - 0.1, CKP.wz + 0.1, 'cockpit nose wall']);
  o.push([LAB.x0, LAB.x1, 0, LAB.h, -0.4, 0, 'lab back wall']);
  o.push([BENCH[0] - BENCH_W / 2, BENCH[0] + BENCH_W / 2, 0, BENCH_H, BENCH[2] - BENCH_D / 2, BENCH[2] + BENCH_D / 2, 'bench']);
  o.push([CANNON[0] - 3.2, CANNON[0], 0, 1.4, CANNON[2] - 0.4, CANNON[2] + 0.4, 'air cannon']);
  o.push([TARGET[0] - 0.15, TARGET[0] + 0.15, 0, 2.0, TARGET[2] - 0.9, TARGET[2] + 0.9, 'crash plate']);
  o.push([FURNACE[0] - 1.3, FURNACE[0] + 1.3, 0, 2.6, FURNACE[2] - 1.0, FURNACE[2] + 1.0, 'furnace']);
  o.push([TANK[0] - 0.9, TANK[0] + 0.9, 0, 3.0, TANK[2] - 0.9, TANK[2] + 0.9, 'pressure tank']);
  o.push([DESK2[0] - DESK2_W / 2, DESK2[0] + DESK2_W / 2, 0, DESK2_H, DESK2[2] - DESK2_D / 2, DESK2[2] + DESK2_D / 2, 'read-out desk']);
  o.push([SHIP_P[0] - SHIP_L / 2, SHIP_P[0] + SHIP_L / 2, -1, DECK_Y, SHIP_P[2] - SHIP_W / 2, SHIP_P[2] + SHIP_W / 2, 'ship hull']);
  return o;
}
