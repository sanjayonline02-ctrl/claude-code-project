// REFEREE: patla, ganja, kaali jersey, gale me seeti. Chehra: dhaaga bhaunh + gol aankh + saada muh.
#pragma once
#include "../base/body.hpp"
inline const Shakl& S_referee() { static const Shakl s{"dhaaga", "gol", "saada", "#3A2A30", -.215, .0, .245, .135}; return s; }
inline void referee(Canvas& c, const Mudra& p) {
  const double hy = -2.32, v = p.vira, dy = -.28; khada(c, p); auto H = [&](V2 a) { return a + V2{0, dy}; }; const string k = "#3C3A4E", kl = "#8E8CAC"; auto baanhE = [&] { bazu(c, {-.18, -1.66}, H(p.kE), H(p.hE), k, kl); if (p.E) p.E(c, H(p.hE)); }; auto baanhD = [&] { bazu(c, {.18, -1.66}, H(p.kD), H(p.hD), k, kl); if (p.D) p.D(c, H(p.hD)); };
  taang(c, p, .12 - .02 * v, -.80, "#3C3A4E", "#20202A"); const bool door = v > .5 && p.hD.x > .35; if (door) baanhD(); cheia(c, nikkar(.23, .28, -1.12, -.74), kapda({"#6A6884", "#2E2C3C", "#16141E"}, .28)); Path d = dhad(.17, .24, -1.82, -1.04); cheia(c, d, kapda({"#7E7C98", k, "#1C1A26"}, .26)); c.save(); c.clipPath(d); c.translate(.06 * v, 0); for (double s : {-1., 1.}) cheia(c, pol({{s * .02, -1.70}, {s * .15, -1.88}, {s * .19, -1.70}, {s * .08, -1.60}}), F("#FFFFFF"), .010); cheia(c, ret(.05, -1.52, .19, -1.36, .02), F("#FFD23E"), .010); c.restore();
  sirPar(c, p, -1.80); for (double s : {-1., 1.}) cheia(c, guchchha({{s * .49 - (s > 0 ? .06 * v : 0), hy - .02, .10}, {s * .50 - (s > 0 ? .06 * v : 0), hy + .12, .09}}), F("#6A5A66")); golaSir(c, hy, .97, .51); c.drawPath(cur({{-.26, hy - .36}, {-.12, hy - .44}, {.02, hy - .46}}), S(.024, "#FFFFFF", .9)); if (p.kya == 7) c.drawPath(cur({{-.10 + p.tx, hy - .335}, {.02 + p.tx, hy - .35}, {.12 + p.tx, hy - .335}}), S(.011, "#A48FA8", .8)); chehra(c, S_referee(), p.b, hy, p.tx, p.t, p.reb, p.jhapak, v, p.kya); c.restore();
  c.drawPath(cur({{-.13, -1.78}, {-.05 + .05 * v, -1.50}, {.02 + .05 * v, -1.40}}), S(.014, "#E8322E")); cheia(c, el(.03 + .05 * v, -1.36, .050, .042), F("#F6B81E"), .012); baanhE(); if (!door) baanhD(); bahar(c);
}
