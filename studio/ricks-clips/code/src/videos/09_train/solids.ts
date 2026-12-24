// SOLIDS for the checkers - "Aakhri local train" (train kit) + gate waivers (every waiver needs a reason the user accepted).
import {trainSolids} from '../../engine/kits/train/trainData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = trainSolids();
// people sit on the benches (seated staging); nobody walks through them - the logic check only needs the walkable aisle
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => !b[6].includes('wall') && b[6] !== 'train body' && !b[6].startsWith('bench'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'light10', kind: 'POP', why: 'the man moves one seat closer while the coach lights are out (the frame is black: stage extra dark 0.95) - that is the story'},
  {key: 'nazar0', kind: 'FGBLOCK', why: 'checked on the frames (f1080, f1095): the man sits behind the camera, Ravi fills the frame as framed'},
  {key: 'nazar0', kind: 'OCCL', why: "checked on the frames (f1080, f1095): Ravi's face is clear"},
  {key: 'paas10', kind: 'FGBLOCK', why: 'checked on the frame (f700): Ravi sits beside the camera, out of frame; the man and his newspaper are clear'},
  {key: 'saamne0', kind: 'FGBLOCK', why: "checked on the frame (f910): over Ravi's shoulder, the newspaper is clear"},
  {key: 'station10', kind: 'FGBLOCK', why: 'checked on the frame (f549): the man is out of frame, Ravi and the window are clear'},
  {key: 'peeche0', kind: 'OCCL', why: "the man's face is meant to be hidden here (behind his newspaper, behind Ravi): the shot is about Ravi not seeing him"},
  {key: 'chadha0', kind: 'CROP', why: 'one frame at the cut (f200): he is running into the frame from the left, as the take means'},
  {key: 'chehra0', kind: 'FGBLOCK', why: "checked on the frames (f1950, f1975): Ravi stands beside the camera, out of frame; the man's face is clear"},
  {key: 'chehra0', kind: 'OCCL', why: "checked on the frames (f1950, f1975): the man's face is clear once the newspaper is down"},
  {key: 'stations0', kind: 'FGBLOCK', why: 'Ravi stands in the doorway in the foreground on purpose: the platforms fly past beside him'},
];
