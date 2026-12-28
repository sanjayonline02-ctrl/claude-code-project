// SIR: safed gol sir, ek taraf halki lavender chhaya.
#pragma once
#include "../base/outline.hpp"
inline Path sir(double x, double y, double ry = .5) { Path p; p.moveTo(x, y - ry).cubicTo(x + .30, y - ry, x + .505, y - ry * .55, x + .5, y + .02).cubicTo(x + .49, y + ry * .62, x + .26, y + ry, x, y + ry).cubicTo(x - .26, y + ry, x - .49, y + ry * .62, x - .5, y + .02).cubicTo(x - .505, y - ry * .55, x - .30, y - ry, x, y - ry).close(); return p; }
/// safed sir: halki lavender chhaya ek taraf
inline void golaSir(Canvas& c, double y, double kx = 1, double ry = .5) { c.save(); c.scale(kx, 1); Path p = sir(0, y, ry); cheia(c, p, F(gr({-.13, y - .14}, .72, {"#FFFFFF", "#FBF6F4", "#D9C9E0"}, {0, .62, 1}))); c.save(); c.clipPath(p); Paint s = F("#B9A3C8", .75); s.borrao = .05; c.drawPath(el(.47, y + .28, .15, .40), s); Paint b = F("#B9A3C8", .7); b.borrao = .045; c.drawPath(el(.06, y + ry + .03, .42, .10), b); c.restore(); c.restore(); }
