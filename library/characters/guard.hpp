// GUARD: Don ka bodyguard. Chaukor kandhe, slate suit, chapte baal, kaala chashma.
#pragma once
#include "../base/body.hpp"
inline const Shakl& S_guard() { static const Shakl s{"motti", "chhoti", "saada", "#4A3A34", -.185, -.02, .235, .140}; return s; }
inline void guard(Canvas& c, const Mudra& p) {
  const double hy = -2.52, dy = -.40, v = p.vira; khada(c, p); auto H = [&](V2 a) { return V2{a.x * 1.15, a.y + dy}; }; const string k = "#56648C", kl = "#A0B0D8"; taang(c, p, .19, -.50, "", "#20202A"); cheia(c, nikkar(.36, .33, -1.02, -.30), kapda({"#7886AE", "#3E4A70", "#1C2440"}, .34)); Path d = dhad(.38, .38, -2.02, -.94); cheia(c, d, kapda({kl, k, "#242E50"}, .46)); c.save(); c.clipPath(d); cheia(c, pol({{-.15, -2.06}, {.15, -2.06}, {0, -1.46}}), F("#FFFFFF"), .010); cheia(c, pol({{-.040, -1.94}, {.040, -1.94}, {.060, -1.60}, {0, -1.50}, {-.060, -1.60}}), F("#20202A"), .006); c.drawLine(0, -1.46, 0, -.9, S(.014, L)); c.restore();
  sirPar(c, p, -1.98); golaSir(c, hy, .94, .50); cheia(c, pol({{-.48, hy - .10}, {-.49, hy - .56}, {-.40, hy - .64}, {.40, hy - .64}, {.49, hy - .56}, {.48, hy - .10}, {.38, hy - .33}, {-.38, hy - .33}}), F(gl({-.4, hy - .6}, {.4, hy - .2}, {"#B08A68", "#6E4E36", "#3E281A"}))); chehra(c, S_guard(), p.b, hy, p.tx, p.t, p.reb, false, v, p.kya == 7 ? 5 : p.kya); if (p.kya == 7) chashma(c, p.tx, hy - .01, .145, 0, v); c.restore();
  baanh(c, {-.38, -1.84}, H(p.kE), H(p.hE), k, kl); baanh(c, {.38, -1.84}, H(p.kD), H(p.hD), k, kl); bahar(c);
}
