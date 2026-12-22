// Lubang Island, Philippines 1944-1974 kit (Hiroo Onoda story): layout + solids for the checkers.
// Locations sit side by side along x (the key light follows the camera inside x = -40..40):
//   BEACH x -38..-22 (sand, sea, landing boat, army tent) · SUZUKI camp x -14..-8 (orange tent, campfire)
//   CAMP x -5..6 (Onoda's lean-to, fire pit, tally tree, food) · TRAIL x 9..18 (ferns, two helmet graves)
//   VILLAGE x 21..31 (nipa huts on stilts) · BOOKSHOP interior x 34..43 (Tokyo 1974)
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];

export const BEACH = {x0: -40, x1: -20, shore: -3.2};
export const BOAT: V3 = [-31, 0, -5.4];
export const TENT_ARMY: V3 = [-25.5, 0, -2.4];
export const BEACH_SIGN: V3 = [-33.5, 0, -0.4];

export const SCAMP: V3 = [-11, 0, -1.6];          // Suzuki's tent
export const SFIRE: V3 = [-9.6, 0, 0.4];          // his campfire

export const HUT: V3 = [0, 0, -2.6];              // Onoda's lean-to (3 x 2 m)
export const PIT: V3 = [1.7, 0, 0.5];             // fire pit
export const TALLY: V3 = [-2.7, 0, -0.9];         // tree with the year plank
export const FOOD: V3 = [-1.1, 0, -1.0];          // bananas + coconuts

export const GRAVES: V3 = [14, 0, -1.2];          // two helmets on sticks

export const NIPA: V3[] = [[24.5, 0, -3.4], [29.6, 0, -4.2]];

export const SHOP = {x0: 34, x1: 43, z1: 16, h: 3.4};
export const COUNTER: V3 = [38.6, 0, 1.6];
export const COUNTER_W = 2.2, COUNTER_H = 0.95;

/** palms / bananas / bushes (deterministic) */
export const PALMS: [number, number, number, number][] = [   // x, z, height, lean
  [-36.5, -1.8, 6.2, 0.25], [-22.4, -2.4, 7.0, -0.2], [-17.5, -3.5, 6.4, 0.15], [-13.8, -4.6, 7.2, -0.1], [-6.5, -4.4, 6.8, 0.2],
  [4.4, -4.8, 7.4, -0.15], [6.4, -1.6, 6.2, 0.2], [9.2, -5.2, 6.8, 0.1], [17.6, -4.4, 7.0, -0.2], [20.4, -1.0, 6.4, 0.25], [27.2, -6.4, 7.6, 0.1], [33.0, -3.0, 6.6, -0.2],
];
export const BANANAS: V3[] = [[-3.6, 0, -3.2], [2.8, 0, -3.8], [-7.6, 0, -1.4], [8.2, 0, -2.6], [12.0, 0, -3.6], [16.4, 0, -2.6], [22.6, 0, -1.6], [-19.6, 0, -1.2]];
export const BUSHES: V3[] = [[-5.6, 0, -2.0], [3.6, 0, -2.0], [5.4, 0, 0.2], [-8.4, 0, -3.0], [10.4, 0, -1.0], [15.6, 0, -0.4], [18.6, 0, -2.2], [-13.2, 0, -3.0], [-16.8, 0, -1.4], [21.4, 0, -3.4], [31.8, 0, -1.6]];

export function lubangSolids(): Box[] {
  const o: Box[] = [];
  o.push([BOAT[0] - 2.4, BOAT[0] + 2.4, 0, 1.2, BOAT[2] - 0.9, BOAT[2] + 0.9, 'boat']);
  o.push([TENT_ARMY[0] - 1.4, TENT_ARMY[0] + 1.4, 0, 2.0, TENT_ARMY[2] - 1.2, TENT_ARMY[2] + 1.2, 'army tent']);
  o.push([SCAMP[0] - 1.0, SCAMP[0] + 1.0, 0, 1.2, SCAMP[2] - 0.9, SCAMP[2] + 0.9, 'suzuki tent']);
  o.push([HUT[0] - 1.6, HUT[0] + 1.6, 0, 2.2, HUT[2] - 1.0, HUT[2] + 0.9, 'lean-to']);
  o.push([TALLY[0] - 0.25, TALLY[0] + 0.25, 0, 6, TALLY[2] - 0.25, TALLY[2] + 0.25, 'tally tree']);
  for (const [x, z] of PALMS) o.push([x - 0.25, x + 0.25, 0, 6, z - 0.25, z + 0.25, 'palm']);
  for (const p of NIPA) o.push([p[0] - 1.8, p[0] + 1.8, 0, 4.2, p[2] - 1.5, p[2] + 1.5, 'nipa hut']);
  o.push([SHOP.x0, SHOP.x1, 0, SHOP.h, -0.4, 0.05, 'shop back wall']);
  o.push([COUNTER[0] - COUNTER_W / 2, COUNTER[0] + COUNTER_W / 2, 0, COUNTER_H, COUNTER[2] - 0.3, COUNTER[2] + 0.3, 'counter']);
  return o;
}
