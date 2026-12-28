// KULHAD (2D, haath me): chai se bhara mitti ka kulhad.
#pragma once
#include "../base/outline.hpp"
inline void kulhadHaath(Canvas& c, V2 p, double k = 1) {
  c.save(); c.translate(p.x, p.y); c.scale(k); Path q; q.moveTo(-.15, -.15).lineTo(.15, -.15).lineTo(.105, .16).lineTo(-.105, .16).close(); cheia(c, q, F(gl({-.15, 0}, {.15, 0}, {"#F29A60", "#C4602E", "#7E3216"}, {0, .5, 1})));
  cheia(c, el(0, -.15, .15, .036), F("#A85E2A"), .012); c.drawPath(cur({{-.12, -.02}, {0, .005}, {.12, -.02}}), S(.011, "#7A3418", .8)); c.restore();
}
