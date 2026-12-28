// CHEHRA: teeno parts ko sir par rakhta hai, saamne se ya teen-chauthai view me.
#pragma once
#include "eyebrows.hpp"
#include "eyes.hpp"
#include "mouths.hpp"
/// poora chehra. tx = sir kitna ghooma (-.15 .. .15), reb = bounce (1 = shaant), vira = 0 saamne .. 1 teen-chauthai,
/// kya = kaun se parts banane hain: 1 bhaunh, 2 aankh, 4 muh (7 = teeno). Isse har part alag PNG me nikalta hai
inline void chehra(Canvas& c, const Shakl& s, const Bhaav& b, double y, double tx, double t, double reb = 1, bool jhapak = false, double vira = 0, int kya = 7) {
  if (b.laal > 0 && (kya & 4)) { Paint r = F("#F2384A", .42 * b.laal); r.borrao = .06; for (int k : {-1, 1}) c.drawPath(el(tx + k * .29 * (k > 0 ? 1 - .35 * vira : 1), y + .12, k > 0 ? .11 - .035 * vira : .11, .075), r); }
  c.save(); c.translate(tx, y); c.scale(2 - reb, reb); for (int k : {0, 1}) { int l = k ? 1 : -1; double px = l * s.vao * (k ? 1 - .20 * vira : 1 - .02 * vira), sx = k ? 1 - .20 * vira : 1; c.save(); c.translate(px, 0); c.scale(sx, 1); if (kya & 2) aankh(c, s, b.a[k], 0, s.ay, l, jhapak); if (kya & 1) bhaunh(c, s, b.b[k], l * .015, s.by, l); c.restore(); }
  if (kya & 4) { c.save(); c.scale(1 - .08 * vira, 1); if (s.mu == "moonchh") { muh(c, s, b.m, 0, s.my + .07, t); moonchh(c, 0, s.my - .035 - (b.m.t == "hansi" ? .035 : 0), 1); } else muh(c, s, b.m, 0, s.my, t); c.restore(); } c.restore();
  if (!(kya & 2)) return; if (b.aansu) for (int l : {-1, 1}) { double u = resto(t * 1.6 + l * .25, 1); gota(c, tx + l * (l > 0 ? (.25 - .10 * vira) + .10 * u * (1 - 1.2 * vira) : .25 + .10 * u), y + .06 + .34 * u, .75, 1 - u * .6); } if (b.paseena) { double u = resto(t * 1.1, 1); gota(c, vira < .5 ? tx + .40 - .17 * vira : tx - .38, y - .22 + .26 * u, .8, 1 - u * .5); }
}
