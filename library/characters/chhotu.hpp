// CHHOTU: school ka shararati ladka. Khade nukeele baal, neeli t-shirt, narangi bag.
// Chehra: chhoti moti bhaunh + badi gol aankh + do bade daant.
#pragma once
#include "../base/pose.hpp"
#include "../props/kulhad_haath.hpp"
#include "../props/bhaap.hpp"
inline const Shakl& S_chhotu() { static const Shakl s{"motti", "gol", "daant", "#3E2A32", -.205, .0, .245, .148}; return s; }
inline void chhotu(Canvas& c, const Mudra& p) {
  const double hy = -2.00; khada(c, p); pairon(c, .13 - .02 * p.vira, -.62, p.vira); const double v = p.vira; const bool door = v > .5 && p.prop != 1; if (door) baanh(c, {.19, -1.38}, p.kD, p.hD, "#2354B0", "#5E94E8"); cheia(c, ret(-.41 - .13 * v, -1.42, .41 - .19 * v, -.76, .15), F(gl({-.4, 0}, {.4, 0}, {"#FFB04A", "#EE7E1E", "#A84A0C"}, {0, .5, 1}))); cheia(c, ret(-.27, -.92, .27, -.52, .07), F(gl({-.27, 0}, {.27, 0}, {"#7A68A0", "#3E3058"}))); c.drawLine(.07 * v, -.70, .07 * v, -.53, S(.015, L));
  Path b; b.moveTo(-.20, -1.52).cubicTo(-.30, -1.30, -.32, -1.0, -.30, -.80).lineTo(.30, -.80).cubicTo(.32, -1.0, .30, -1.30, .20, -1.52).close(); cheia(c, b, F(gl({-.3, 0}, {.3, 0}, {"#6CB0FF", "#2F6CE0", "#173484"}, {0, .48, 1}))); c.save(); c.clipPath(b); c.drawPath(cur({{-.4, -1.16}, {0, -1.11}, {.4, -1.16}}), S(.09, "#FFD23E")); for (double s : {-1., 1.}) { double X = s * .17 + .05 * v; c.drawLine(X, -1.55, X + s * .03, -.76, S(.072, L)); c.drawLine(X, -1.55, X + s * .03, -.76, S(.050, "#C86A1A")); } c.restore();
  sirPar(c, p, -1.50); golaSir(c, hy, 1, .49); const double m = p.tx * .5; Linha h = {{-.515, hy - .02}, {-.62, hy - .28}, {-.44, hy - .29}, {-.47, hy - .60}, {-.24, hy - .47}, {-.09, hy - .76}, {.08, hy - .48}, {.31, hy - .67}, {.34, hy - .40}, {.58, hy - .38}, {.505, hy - .02}, {.40 + m * .5, hy - .29}, {.21 + m, hy - .325}, {.06 + m, hy - .40}, {-.09 + m, hy - .325}, {-.33 + m, hy - .30}}; cheia(c, pol(h), F(gl({-.2, hy - .7}, {.2, hy - .1}, {"#7A5660", "#3A2830", "#241820"}, {0, .5, 1}))); for (double x : {-.30, -.06, .22}) c.drawPath(cur({{x, hy - .34}, {x - .03, hy - .46}, {x - .05, hy - .54}}), S(.012, "#A07A84", .8));
  chehra(c, S_chhotu(), p.b, hy, p.tx, p.t, p.reb, p.jhapak, p.vira, p.kya); c.restore();
  if (p.prop == 1) kulhadHaath(c, (p.hE + p.hD) * .5 + V2{0, -.05}, 1.07);
  const string az = "#2F6CE0", al = "#9CCBFF"; baanh(c, {-.21, -1.38}, p.kE, p.hE, az, al); if (!door) baanh(c, {.21, -1.38}, p.kD, p.hD, az, al); bahar(c);
  if (p.prop == 1) bhaap(c, (p.hE + p.hD) * .5, p.t);
}
