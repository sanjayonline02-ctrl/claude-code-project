// BULB: laal lampshade wala latakta bulb, garam roshni ke saath. p = bulb ka beech.
#pragma once
#include "historia.hpp"
inline void bulb(Mundo& m, V3 p, double forca = 26) {
  m.tubo({p + V3(0, 0, .45), p + V3(0, 0, .11)}, .008, mat("#2A2430"), {.n = 6}); m.torno({{.02, .10}, {.15, 0}, {.16, -.01}, {.02, .07}}, p + V3(0, 0, .03), mat("#C83A2E", {.rug = .4}), {.n = 28});
  double r = .05; m.torno({{.001, -r}, {r * .7, -r * .7}, {r, 0}, {r * .7, r * .7}, {.001, r}}, p, mat("#FFF0B8", {.emi = 3}), {.n = 14, .liso = 1}); m.luz(p + V3(0, -.05, -.07), forca, "#FFC36A", .08, true);
}
