// KETLI (2D, haath me): steel ki ketli. mao = handle, ang = kitni jhuki.
#pragma once
#include "../base/outline.hpp"
inline void ketli(Canvas& c, V2 mao, double ang) {
  c.save(); c.translate(mao.x, mao.y); c.rotate(ang); c.translate(0, .39); Path bi; bi.moveTo(.18, .02).cubicTo(.34, .02, .34, -.10, .47, -.13).lineTo(.49, -.06).cubicTo(.40, .02, .40, .14, .18, .16).close(); cheia(c, bi, F(gl({.2, -.1}, {.4, .1}, {"#E4E8F0", "#8A90A6"}))); c.drawPath(cur({{-.20, -.12}, {-.15, -.38}, {.15, -.38}, {.20, -.12}}), S(.045, L));
  Path co; co.moveTo(-.25, -.12).cubicTo(-.36, .10, -.32, .25, -.25, .27).lineTo(.25, .27).cubicTo(.32, .25, .36, .10, .25, -.12).close(); cheia(c, co, F(gl({-.32, 0}, {.34, 0}, {"#FFFFFF", "#C4CAD8", "#6A7088"}, {0, .42, 1}))); c.drawPath(cur({{-.24, .0}, {-.27, .16}}), S(.032, "#FFFFFF", .95)); c.drawPath(cur({{-.27, .19}, {0, .225}, {.27, .19}}), S(.012, "#5A6078", .8)); cheia(c, el(0, -.13, .25, .05), F("#A6ACBE")); cheia(c, el(0, -.20, .040, .040), F("#D8342E")); c.restore();
}
