// BHAAP (2D): garam chai ki bhaap.
#pragma once
#include "../base/outline.hpp"
inline void bhaap(Canvas& c, V2 a, double t) { for (int i = 0; i < 3; i++) { double u = resto(t * .8 + i * .33, 1); Linha P; for (int j = 0; j < 6; j++) P.push_back({a.x - .08 + i * .08 + .035 * std::sin(j * 1.3 + t * 5 + i), a.y - .26 - u * .25 - j * .05}); Paint f = S(.035, "#FFFFFF", .55 * std::sin(PI * u)); f.borrao = .012; c.drawPath(cur(P), f); } }
