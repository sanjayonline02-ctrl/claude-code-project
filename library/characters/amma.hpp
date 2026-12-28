// AMMA: chai wali dadi. Safed baal ka juda aur gajra, bindi, nath, gulabi saree.
// Chehra: patli kamaan bhaunh + badam aankh (palkein) + laal honth.
#pragma once
#include "../base/pose.hpp"
#include "../props/ketli.hpp"
#include "../props/kulhad_haath.hpp"
#include "../props/dhaar.hpp"
inline const Shakl& S_amma() { static const Shakl s{"kamaan", "badam", "hont", "#6A5E74", -.175, -.005, .235, .152}; return s; }
inline void amma(Canvas& c, const Mudra& p) {
  const double hy = -2.12; khada(c, p); pairon(c, .15 - .03 * p.vira, -.42, p.vira); 
  sirPar(c, p, -1.62); cheia(c, el(-.42, hy - .30, .20, .19), F(gl({-.5, hy - .5}, {-.2, hy - .1}, {"#EAE6EE", "#9C93A8"}))); c.drawPath(cur({{-.54, hy - .33}, {-.42, hy - .40}, {-.30, hy - .30}}), S(.010, "#7E748A")); for (int i = 0; i < 8; i++) { double a = rad(110 + i * 28); cheia(c, el(-.42 + .20 * std::cos(a), hy - .30 + .19 * std::sin(a), .036, .036), F("#FFF8E8"), .009); } c.restore();
  if (p.hE.x < -.2) baanh(c, {-.23, -1.44}, p.kE, p.hE, "#1FA08C", "#7ADCC8");
  const bool door = p.vira > .5 && !p.ketli; if (door) baanh(c, {.21, -1.44}, p.kD, p.hD, "#17806F", "#4FB8A4");
  Path b; b.moveTo(-.24, -1.62).cubicTo(-.36, -1.40, -.44, -.75, -.47, -.38).cubicTo(-.46, -.26, .46, -.26, .47, -.38).cubicTo(.44, -.75, .36, -1.40, .24, -1.62).close(); cheia(c, b, F(gl({-.45, 0}, {.47, 0}, {"#FF5CAC", "#D8287C", "#7E1050"}, {0, .48, 1}))); c.save(); c.clipPath(b); c.translate(.07 * p.vira, 0);
  c.drawPath(cur({{-.6, -.42}, {0, -.36}, {.6, -.42}}), S(.075, "#F6C23C")); c.drawPath(cur({{-.6, -.50}, {0, -.44}, {.6, -.50}}), S(.014, "#F6C23C")); for (double x : {-.22, -.08, .06}) c.drawPath(cur({{x * .5, -1.0}, {x, -.7}, {x * 1.25, -.46}}), S(.012, "#7E1050", .8));
  Path pal = cur({{-.34, -1.66}, {-.02, -1.62}, {.50, -.98}, {.52, -.62}, {.12, -.98}, {-.36, -1.36}}, true, .4); Paint so = F("#5E0A3C", .55); so.borrao = .03; c.save(); c.translate(.02, .05); c.drawPath(pal, so); c.restore(); c.drawPath(pal, S(.044, "#F6C23C")); c.drawPath(pal, F(gl({-.3, -1.6}, {.45, -.7}, {"#FF84C0", "#CC2478"}))); for (int i = 0; i < 9; i++) c.drawPath(el(-.24 + i * .085, -1.50 + i * .075 + (i % 2) * .09, .017, .017), F("#FFE08A")); c.restore();
  if (p.hE.x >= -.2) baanh(c, {-.23, -1.44}, p.kE, p.hE, "#1FA08C", "#7ADCC8"); if (!p.ketli && !door) baanh(c, {.23, -1.44}, p.kD, p.hD, "#1FA08C", "#7ADCC8");
  sirPar(c, p, -1.62); golaSir(c, hy); c.save(); c.clipPath(sir(0, hy)); const double m = p.tx * .8; Path k; k.moveTo(-.6, hy - .6).lineTo(.6, hy - .6).lineTo(.6, hy - .04).cubicTo(.46 + m * .3, hy - .22, .24 + m, hy - .36, m, hy - .385).cubicTo(-.24 + m, hy - .36, -.46 + m * .3, hy - .22, -.6, hy - .04).close(); cheia(c, k, F(gl({-.3, hy - .5}, {.3, hy - .1}, {"#F2EEF4", "#A79EB2"})), .012); for (double x : {-.34, -.20, -.08, .08, .20, .34}) c.drawPath(cur({{m + x * .15, hy - .50}, {m * .7 + x * .8, hy - .42}, {m * .4 + x * 1.3, hy - .28}}), S(.009, "#7E748A", .8)); c.restore();
  if (p.kya == 7) c.drawPath(el(p.tx, hy - .27, .028, .028), F("#D8202E")); chehra(c, S_amma(), p.b, hy, p.tx, p.t, p.reb, p.jhapak, p.vira, p.kya); if (p.kya == 7) c.drawPath(el(p.tx + .055, hy + .095, .030, .030), S(.013, "#E8A81E")); for (int s : {-1, 1}) if (s < 0 || p.vira < .5) cheia(c, el(s * .485 + .15 * p.vira, hy + .18, .034, .044), F("#F6C23C"), .010); c.restore(); cheia(c, el(.04 * p.vira, -1.605, .13, .026), F("#F6C23C"), .010);
  if (p.ketli) {
    double ang = 22 * p.dhaar; V2 a = p.hD, bico{a.x + std::cos(rad(ang)) * .48 - std::sin(rad(ang)) * .30, a.y + std::sin(rad(ang)) * .48 + std::cos(rad(ang)) * .30}; const V2 cp{1.06, -1.62};
    if (p.dhaar > .7) dhaar(c, bico, cp, p.t);
    c.drawPath(cur({{.23, -1.44}, p.kD, a}), S(est::MEMBRO, L)); ketli(c, a, ang); baanh(c, {.23, -1.44}, p.kD, a, "#1FA08C", "#7ADCC8");
    kulhadHaath(c, cp);
    if (p.dhaar > .7) chheente(c, cp, p.t);
  }
  bahar(c);
}
