// Internet-band kit layout - pure data (no three/React): used by internet.tsx (render), the story stage and the checkers.
// World: back walls / facades sit at z = 0 and face +z; the camera usually sits on +z looking toward -z. Every zone is an
// open-roofed set lit by the sun (same as the other kits). x zones:
//   phone table (inserts) -96..-84 | bedroom -72..-60 | market street -4..46 | office 58..78 | airport 88..116 |
//   hospital 128..142 | park 156..194 | rooftop 206..230 | space (Earth + GPS satellite, a starry sphere high up) 380
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];

// ---- phone inserts: a phone lying on a wooden table (its screen state comes from the stage) ----
export const TABLE: V3 = [-90, 0, 1.6];                 // table centre (1.3 x 0.8, top at 0.76)
export const TABLE_H = 0.76;
export const PHONE_T: V3 = [-90.05, TABLE_H + 0.006, 1.62];   // phone centre on the table (screen up, top edge toward -z)
export const PHONE_W = 0.075, PHONE_L = 0.155;

// ---- bedroom ----
export const HOME = {x0: -72, x1: -60, z1: 6.5, h: 3.2};
export const BED = {x0: -70.8, x1: -66.6, z0: 0, z1: 2.1, top: 0.55};
export const HERO_BED: V3 = [-67.2, 0, 2.38];          // hero sits on the bed edge
export const SIDE_TABLE: V3 = [-65.8, 0, 0.55];
export const ROUTER: V3 = [-65.65, 0.66, 0.5];          // wifi router on the side table (LED state from the stage)
export const HOME_WIN: V3 = [-63.2, 1.75, 0.02];

// ---- market street: shops face +z at z = 0, pavement z 0..4.6, road z 4.6..11 ----
export const PAVE = 4.6, ROAD_Z1 = 11;
export const STREET = {x0: -4, x1: 46};
export const CHAI = {x0: 1, x1: 8};                      // chai stall front (open) - counter along z 1.0
export const COUNTER: V3 = [4.4, 0, 1.0];                // counter centre (3.2 x 0.6, top 1.0)
export const QR: V3 = [5.6, 0.8, 1.05];                  // QR stand on the counter
export const CHAIWALA: V3 = [2.25, 0, 1.25];   // beside the counter's left end              // behind the counter
export const CUSTOMER: V3 = [5.0, 0, 1.75];              // the hero at the counter
export const ATM = {x0: 10, x1: 14.4, d: 2.6};           // ATM booth: glass front at z 0..ATM.d? (booth sticks out to z = d)
export const ATM_DOOR: V3 = [12.2, 0, 2.6];
export const ATM_MACHINE: V3 = [12.2, 0, 0.45];
export const QUEUE: V3[] = [[13.4, 0, 3.4], [14.5, 0, 3.5], [15.6, 0, 3.4], [16.7, 0, 3.55], [17.8, 0, 3.45], [18.9, 0, 3.5], [20.0, 0, 3.4]];
export const SHOPS: {x0: number; x1: number; name: string; col: string; awn: string}[] = [
  {x0: 16, x1: 23, name: 'KIRANA STORE', col: '#e8b030', awn: '#2f8a4a'},
  {x0: 24, x1: 31, name: 'MOBILE ZONE', col: '#2a5f9a', awn: '#e84a3a'},
  {x0: 32, x1: 39, name: 'MEDICAL', col: '#2f8a6a', awn: '#f4f2ea'},
];
export const BILLBOARD: V3 = [42.5, 5.6, 1.8];          // billboard panel centre (5.2 x 2.8) on two posts
export const SCOOTER: V3 = [27.5, 0, 6.6];               // delivery scooter (heading -x)
export const TAXI: V3 = [20.5, 0, 8.6];                  // black-and-yellow taxi (heading -x)
export const CALLERS: V3[] = [[25.2, 0, 2.7], [26.9, 0, 3.1], [28.6, 0, 2.6]];

// ---- office ----
export const OFFICE = {x0: 58, x1: 78, z1: 9, h: 3.6};
export const DESKS: V3[] = [[62.2, 0, 2.0], [66.6, 0, 2.0], [71.0, 0, 2.0]];   // desk centres (1.5 x 0.75, top 0.76)
export const DESK_H = 0.76;
export const OFFICE_TV: V3 = [75.2, 2.15, 0.06];          // wall TV (video call stuck)

// ---- airport ----
export const AIR = {x0: 88, x1: 116, z1: 12, h: 6};
export const DEP_BOARD: V3 = [102, 3.9, 0.08];            // departures board (7 x 2.6)
export const CHECKIN: V3[] = [[94.5, 0, 2.4], [99.5, 0, 2.4], [104.5, 0, 2.4]];   // counter centres (2.4 x 0.7, top 1.05); staff behind at z 1.6
export const SEATS_Z = 7.2;

// ---- hospital room ----
export const HOSP = {x0: 128, x1: 142, z1: 7.5, h: 3.4};
export const HBED: V3 = [131.6, 0, 1.4];                  // bed centre (2.0 x 1.0, mattress top 0.72), head toward -x
export const HDESK: V3 = [135.0, 0, 0.9];                 // doctor's desk with the records computer
export const MONITOR: V3 = [129.9, 1.55, 0.7];            // bedside vitals monitor

// ---- park (evening) ----
export const PARK = {x0: 156, x1: 194};
export const SWING: V3 = [168, 0, 2.2];
export const SLIDE: V3 = [172.4, 0, 1.2];
export const BENCH: V3 = [182.5, 0, 1.2];

// ---- rooftop (evening) ----
export const ROOF = {x0: 206, x1: 230, z0: -4, z1: 8};
export const TANK: V3 = [208.8, 0, -2.4];
export const DADI_CHAIR: V3 = [217.2, 0, 1.4];
export const CHARPAI: V3 = [213.0, 0, 2.2];

// ---- space ----
export const SPACE: V3 = [380, 70, 0];                    // centre of the star sphere (radius 34)
export const EARTH: V3 = [380, 70, -6];                   // Earth centre (radius 5)
export const EARTH_R = 5;

export function internetSolids(): Box[] {
  const S: Box[] = [];
  const wall = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, n: string) => S.push([x0, x1, y0, y1, z0, z1, n]);
  // bedroom
  wall(HOME.x0, HOME.x1, 0, HOME.h, -0.25, 0, 'home back wall'); wall(HOME.x0 - 0.25, HOME.x0, 0, HOME.h, 0, HOME.z1, 'home side wall');
  wall(BED.x0, BED.x1, 0, BED.top, BED.z0, BED.z1, 'bed'); wall(SIDE_TABLE[0] - 0.3, SIDE_TABLE[0] + 0.3, 0, 0.62, SIDE_TABLE[2] - 0.3, SIDE_TABLE[2] + 0.3, 'side table');
  // phone table
  wall(TABLE[0] - 0.65, TABLE[0] + 0.65, 0, TABLE_H, TABLE[2] - 0.4, TABLE[2] + 0.4, 'phone table');
  // street
  wall(STREET.x0, STREET.x1, 0, 8, -6, 0, 'street facades');
  wall(COUNTER[0] - 1.6, COUNTER[0] + 1.6, 0, 0.8, COUNTER[2] - 0.3, COUNTER[2] + 0.3, 'chai counter');
  wall(ATM.x0, ATM.x0 + 0.1, 0, 2.8, 0, ATM.d, 'atm wall l'); wall(ATM.x1 - 0.1, ATM.x1, 0, 2.8, 0, ATM.d, 'atm wall r');
  wall(ATM_MACHINE[0] - 0.4, ATM_MACHINE[0] + 0.4, 0, 1.6, 0, 0.8, 'atm machine');
  wall(BILLBOARD[0] - 2.6, BILLBOARD[0] + 2.6, BILLBOARD[1] - 1.4, BILLBOARD[1] + 1.4, BILLBOARD[2] - 0.1, BILLBOARD[2] + 0.05, 'billboard');
  // office
  wall(OFFICE.x0, OFFICE.x1, 0, OFFICE.h, -0.25, 0, 'office back wall'); wall(OFFICE.x0 - 0.25, OFFICE.x0, 0, OFFICE.h, 0, OFFICE.z1, 'office side wall');
  for (const d of DESKS) wall(d[0] - 0.75, d[0] + 0.75, 0, DESK_H, d[2] - 0.375, d[2] + 0.375, 'desk');
  // airport
  wall(AIR.x0, AIR.x1, 0, AIR.h, -0.25, 0, 'airport back wall');
  for (const c of CHECKIN) wall(c[0] - 1.2, c[0] + 1.2, 0, 1.05, c[2] - 0.35, c[2] + 0.35, 'checkin counter');
  // hospital
  wall(HOSP.x0, HOSP.x1, 0, HOSP.h, -0.25, 0, 'hospital back wall'); wall(HOSP.x0 - 0.25, HOSP.x0, 0, HOSP.h, 0, HOSP.z1, 'hospital side wall');
  wall(HBED[0] - 1.0, HBED[0] + 1.0, 0, 0.72, HBED[2] - 0.5, HBED[2] + 0.5, 'hospital bed'); wall(HDESK[0] - 0.7, HDESK[0] + 0.7, 0, 0.76, HDESK[2] - 0.35, HDESK[2] + 0.35, 'hospital desk');
  // park
  wall(SLIDE[0] - 0.4, SLIDE[0] + 0.4, 0, 1.8, SLIDE[2] - 1.5, SLIDE[2] + 1.5, 'slide');
  wall(BENCH[0] - 0.9, BENCH[0] + 0.9, 0, 0.45, BENCH[2] - 0.25, BENCH[2] + 0.25, 'bench');
  // rooftop
  wall(ROOF.x0, ROOF.x1, 0, 1.0, ROOF.z0 - 0.2, ROOF.z0, 'parapet back'); wall(TANK[0] - 0.7, TANK[0] + 0.7, 0, 2.6, TANK[2] - 0.7, TANK[2] + 0.7, 'water tank');
  wall(CHARPAI[0] - 1.0, CHARPAI[0] + 1.0, 0, 0.42, CHARPAI[2] - 0.5, CHARPAI[2] + 0.5, 'charpai');
  return S;
}
