// DOCTOR: safed coat, maathe par gol sheesha, bade gol chashme. Chehra: patli kamaan bhaunh + gol aankh + saada muh.
#pragma once
#include "../base/body.hpp"
inline const Shakl& S_doctor() { static const Shakl s{"kamaan", "gol", "saada", "#6A6474", -.215, .0, .25, .140}; return s; }
inline void doctor(Canvas& c, const Mudra& p) {
  const double hy = -2.20, v = p.vira, dy = -.18; khada(c, p); auto H = [&](V2 a) { return a + V2{0, dy}; }; const string k = "#E8ECF6", kl = "#FFFFFF"; auto baanhE = [&] { bazu(c, {-.21, -1.56}, H(p.kE), H(p.hE), k, kl); if (p.E) p.E(c, H(p.hE)); }; auto baanhD = [&] { bazu(c, {.21, -1.56}, H(p.kD), H(p.hD), k, kl); if (p.D) p.D(c, H(p.hD)); };
  taang(c, p, .14, -.50, "", "#5A3A2A"); const bool door = v > .5 && p.hD.x > .35; if (door) baanhD(); Path d = dhad(.20, .36, -1.70, -.44); cheia(c, d, kapda({"#FFFFFF", k, "#98A0BC"}, .36)); c.save(); c.clipPath(d); c.translate(.07 * v, 0); cheia(c, pol({{-.10, -1.74}, {.10, -1.74}, {0, -1.36}}), F("#5AB8D8"), .010); c.drawLine(0, -1.36, .01, -.4, S(.014, "#6A7090")); c.drawPath(ret(.09, -1.02, .25, -.86, .02), S(.014, "#6A7090")); c.drawPath(cur({{-.13, -1.72}, {-.12, -1.36}, {-.02, -1.24}, {.10, -1.36}, {.13, -1.72}}), S(.026, "#3A3A4C")); cheia(c, el(-.02, -1.20, .042, .042), F("#C8D0E0"), .010); c.restore();
  sirPar(c, p, -1.68); for (double s : {-1., 1.}) cheia(c, guchchha({{s * .46, hy - .16, .13}, {s * .52, hy + .02, .11}}), F(gl({-.5, 0}, {.5, 0}, {"#F4F2F6", "#B4AEC0"}))); golaSir(c, hy, 1, .49); const double m = p.tx * .7; chehra(c, S_doctor(), p.b, hy, p.tx, p.t, p.reb, p.jhapak, v, p.kya);
  if (p.kya == 7) { for (double s : {-1., 1.}) c.drawPath(el(p.tx + s * .142 * (s > 0 ? 1 - .2 * v : 1), hy + .005, .135 * (s > 0 ? 1 - .2 * v : 1), .140), S(.022, "#4A6AC0")); c.save(); c.clipPath(sir(0, hy)); c.drawPath(cur({{-.6, hy - .27}, {m, hy - .40}, {.6, hy - .27}}), S(.044, "#3A3A4C")); c.restore(); cheia(c, el(m, hy - .42, .105, .105), F(gr({m - .03, hy - .45}, .13, {"#FFFFFF", "#C8DCF0", "#7A90B8"}))); c.drawPath(el(m, hy - .42, .022, .022), F(L)); } c.restore();
  baanhE(); if (!door) baanhD(); bahar(c);
}
