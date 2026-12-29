// One clock for picture, captions and sound. Voice seconds -> film seconds with at().
export const TEMPO=1.10,V0=.10,DUR=31.0,FPS=24;
export const at=v=>V0+v/TEMPO;
export const CUT={ice:at(2.62),ranger:at(7.04),storm:at(11.62),skull:at(16.54),dna:at(19.86),map:at(21.74),night:at(24.98),dawn:at(28.30)};
export const HIT=at(19.06);                             // the hailstone lands on this word
