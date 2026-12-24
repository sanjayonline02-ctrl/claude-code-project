// Train kit - pure layout data (no three/React): used by train.tsx (render), the story stage and the checkers.
// "Aakhri local train": a night suburban platform with the last local standing at it, and the inside of its last coach.
// Zones along x (camera convention: az 0 = camera on +z looking -z):
//   platform (outside, night) -70..-14 | coach interior 0..18 (closed box; the long axis runs along x, aisle at z 0)
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];   // x0,x1,y0,y1,z0,z1,name

// ---- the platform (exterior) ----
export const PLAT = {x0: -70, x1: -14, edge: -1.2, z1: 7, h: 0};   // platform floor y 0 for z > edge; the track below
export const RAKE_Z = -3.0, RAKE_W = 3.0, RAKE_H = 3.3, RCAR_L = 14;   // the train on the track (cars along x)
export const RAKE_X0 = -24;                                  // centre x of the LAST car (the one Ravi boards); the others at -14, -28
export const RAKE_DOOR_X = RAKE_X0 + 4.4;                    // the door of the last car Ravi jumps into
export const BOARD: V3 = [-46, 3.0, 4.8];                    // the station name board (faces +z)
export const PCLOCK: V3 = [-36, 3.3, 4.8];                   // the platform clock 12:40 (faces +z)
export const PILLARS = [-62, -52, -42, -32, -22];

// ---- the coach interior ----
export const CO = {x0: 0, x1: 18, z0: -1.45, z1: 1.45, ceil: 2.5};
/** transverse bays (pitch 1.9, shared backrests at bx +- 0.95): bench A (faces +x) seat bx-0.93..bx-0.48, bench B (faces -x) mirrored */
export const BAYS = [2.4, 4.3, 6.2, 8.1, 10.0, 11.9];
export const SEAT_Y = 0.46, HIP = 0.7;                       // seat height; hip offset from the bay centre along x
export const SEATS_Z = {lw: -1.1, la: -0.62, ra: 0.62, rw: 1.1};   // window / aisle seats left (z<0) and right (z>0)
export const DOOR = {x0: 14.2, x1: 15.5};                    // open doorways in both side walls (no doors on a local)
export const WIN_Y0 = 1.0, WIN_Y1 = 1.75;                    // window band
/** Ravi's bay; he sits on bench A, left window seat, facing +x */
export const RB = BAYS[2];
export const RAVI_SEAT: V3 = [RB - HIP, 0, SEATS_Z.lw];
/** where the man sits: 1 = the right aisle seat opposite, 2 = one seat closer (left aisle), 3 = right in front of Ravi */
export const MAN_SEAT: V3[] = [[RB + HIP, 0, SEATS_Z.ra], [RB + HIP, 0, SEATS_Z.la], [RB + HIP, 0, SEATS_Z.lw]];
export const AT_DOOR: V3 = [DOOR.x0 + 0.65, 0, -1.0];        // Ravi at the open door, looking out
export const BEHIND: V3 = [DOOR.x0 + 1.0, 0, 0.0];            // the man, right behind him
export const PAPER_SEAT: V3 = [RB - HIP, SEAT_Y + 0.012, SEATS_Z.lw];   // the next morning: the newspaper on Ravi's seat

/** the scenery loop seen through the windows (metres of track per loop) */
export const LOOP = 80, PLAT_LEN = 30;

export function trainSolids(): Box[] {
  const o: Box[] = [];
  // platform zone: the train body (the camera never goes inside it from the platform)
  o.push([RAKE_X0 - 3 * RCAR_L / 2 - RCAR_L, RAKE_X0 + RCAR_L / 2, -1.0, RAKE_H, RAKE_Z - RAKE_W / 2, RAKE_Z + RAKE_W / 2, 'train body']);
  for (const x of PILLARS) o.push([x - 0.18, x + 0.18, 0, 4.2, 2.82, 3.18, 'platform pillar']);
  // coach walls
  const {x0, x1, z0, z1, ceil} = CO;
  for (const [za, zb, n] of [[z0 - 0.12, z0, 'left'], [z1, z1 + 0.12, 'right']] as [number, number, string][]) {   // side walls, open at the doorway
    o.push([x0 - 0.12, DOOR.x0, 0, ceil + 0.3, za, zb, 'coach wall ' + n]); o.push([DOOR.x1, x1 + 0.12, 0, ceil + 0.3, za, zb, 'coach wall ' + n]);
    o.push([DOOR.x0, DOOR.x1, 2.1, ceil + 0.3, za, zb, 'coach wall ' + n]); }
  o.push([x0 - 0.12, x0, 0, ceil + 0.3, z0, z1, 'coach end wall']);
  o.push([x1, x1 + 0.12, 0, ceil + 0.3, z0, z1, 'coach end wall']);
  for (const bx of BAYS) for (const [za, zb] of [[z0, -0.3], [0.3, z1]]) {
    o.push([bx - 0.98, bx - 0.92, 0, 1.15, za, zb, 'bench back']); o.push([bx + 0.92, bx + 0.98, 0, 1.15, za, zb, 'bench back']);
    o.push([bx - 0.92, bx - 0.48, 0, SEAT_Y, za, zb, 'bench']); o.push([bx + 0.48, bx + 0.92, 0, SEAT_Y, za, zb, 'bench']);
  }
  return o;
}
