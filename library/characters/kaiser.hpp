// KAISER: original cartoon footballer. Ghunghrale lambe baal, hara-neela headband, peeli jersey, neeli nikkar.
// Chehra: lambi lehar bhaunh + khadi aankh + chaudi safed hansi. rang = jersey (0 peeli .. 5), har club ka naya rang.
#pragma once
#include "../base/body.hpp"
inline const Shakl& S_kaiser() { static const Shakl s{"lehar", "lambi", "safed", "#341808", -.205, .005, .245, .150, .42}; return s; }
inline void kaiser(Canvas& c, const Mudra& p) {
  static const vector<Kapda> J = {{"#FFE87A", "#FFC81E", "#C07E08"}, {"#FF9A86", "#E8452E", "#8E1A12"}, {"#9AF0B4", "#2EB860", "#0E6A34"}, {"#D8A0FF", "#9048D8", "#4C1C88"}, {"#FFFFFF", "#DDE2F0", "#8A92B0"}, {"#FFC890", "#FF8420", "#A8480A"}};
  const double hy = -2.30, v = p.vira, dy = -.26; khada(c, p); const Kapda& j = J[size_t(p.rang) % J.size()]; const string baal = "#8A4E26", chamak = "#D0884A";
  auto H = [&](V2 a) { return a + V2{0, dy}; }; auto baanhE = [&] { bazu(c, {-.21, -1.64}, H(p.kE), H(p.hE), j.cor, j.luz); if (p.E) p.E(c, H(p.hE)); }; auto baanhD = [&] { bazu(c, {.21, -1.64}, H(p.kD), H(p.hD), j.cor, j.luz); if (p.D) p.D(c, H(p.hD)); };
  // peeche ke baal, gardan tak
  sirPar(c, p, -1.78); Path pb = guchchha({{-.46, hy - .10, .17}, {-.53, hy + .10, .16}, {-.50, hy + .30, .16}, {-.42, hy + .47, .15}, {-.26, hy + .56, .14}, {.46 - .06 * v, hy - .10, .17}, {.53 - .10 * v, hy + .10, .16}, {.50 - .12 * v, hy + .30, .16}, {.42 - .12 * v, hy + .47, .15}, {.26, hy + .56, .14}, {0, hy + .40, .30}}); cheia(c, pb, F(gl({-.6, 0}, {.6, 0}, {"#B06A34", baal, "#54280E"}, {0, .5, 1}))); for (double s : {-1., 1.}) for (double y : {.06, .26, .44}) c.drawPath(cur({{s * .60 - (s > 0 ? .1 * v : 0), hy + y - .05}, {s * .52 - (s > 0 ? .1 * v : 0), hy + y - .10}, {s * .46 - (s > 0 ? .1 * v : 0), hy + y}}), S(.013, chamak, .8)); c.restore();
  taang(c, p, .14 - .02 * v, -.78, "#FFFFFF", "#E8452E"); const bool door = v > .5 && p.hD.x > .35; if (door) baanhD();
  Path n = nikkar(.27, .33, -1.14, -.70); cheia(c, n, kapda({"#6CA4FF", "#2A5CD8", "#142E80"}, .33)); for (double s : {-1., 1.}) c.drawLine(s * .245, -1.10, s * .300, -.72, S(.026, "#FFFFFF", .9));
  Path d = dhad(.20, .285, -1.80, -1.04); cheia(c, d, kapda(j, .30)); c.save(); c.clipPath(d); c.drawPath(cur({{-.5, -1.075}, {0, -1.035}, {.5, -1.075}}), S(.052, "#2A5CD8")); c.save(); c.translate(.07 * v, -1.36); if (p.ulta) c.scale(-1, 1); letra(c, "9", 0, 0, .30, "#2A5CD8", 0, .10, "#FFFFFF"); c.restore(); cheia(c, pol({{-.13 + .05 * v, -1.84}, {.13 + .05 * v, -1.84}, {.05 * v, -1.62}}), F("#2A5CD8"), .012); c.restore();
  sirPar(c, p, -1.78); golaSir(c, hy, 1, .49); const double m = p.tx * .55;
  c.save(); c.clipPath(sir(0, hy, .49)); Path hb = cur({{-.60, hy - .185}, {m, hy - .335}, {.60, hy - .185}}); c.drawPath(hb, S(.128, L)); c.drawPath(hb, S(.096, "#14B8B0")); c.save(); c.translate(0, -.022); c.drawPath(hb, S(.016, "#9AF4EA", .9)); c.restore(); c.restore();
  Path ab = guchchha({{-.47, hy - .27, .11}, {-.38, hy - .42, .14}, {-.22, hy - .53, .16}, {-.02, hy - .58, .17}, {.18, hy - .55, .16}, {.35, hy - .44, .14}, {.47, hy - .28, .11}, {-.14 + m, hy - .44, .10}, {.04 + m, hy - .45, .11}, {.22 + m, hy - .42, .09}}); cheia(c, ab, F(gl({-.4, hy - .7}, {.4, hy - .2}, {"#C07A40", baal, "#54280E"}, {0, .5, 1}))); for (auto& a : vector<V2>{{-.36, hy - .44}, {-.20, hy - .56}, {.00, hy - .62}, {.20, hy - .57}, {.36, hy - .44}, {.02 + m, hy - .44}}) c.drawPath(cur({{a.x - .07, a.y + .02}, {a.x - .01, a.y - .06}, {a.x + .06, a.y + .01}, {a.x + .01, a.y + .045}}), S(.013, chamak, .85));
  chehra(c, S_kaiser(), p.b, hy, p.tx, p.t, p.reb, p.jhapak, v, p.kya); c.restore();
  baanhE(); if (!door) baanhD(); bahar(c);
}
