// PART 2: AANKH. 3 shapes: "badam" (palkon wali), "gol" (badi gol), "chhoti". Haal: khuli, gol, aadhi, tedhi, band, hansi, kaskar.
#pragma once
#include "expressions.hpp"
inline void aankh(Canvas& c, const Shakl& s, const Aankh& a, double x, double y, int lado, bool jhapak) {
  using est::L; const string t = jhapak && a.t != "hansi" && a.t != "band" && a.t != "kaskar" ? "band" : a.t; const bool gol = s.an == "gol", chh = s.an == "chhoti"; c.save(); c.translate(x, y); double k = a.k * (chh ? .82 : 1); c.scale(k);
  if (t == "hansi") c.drawPath(cur({{-.085, .030}, {0, -.052}, {.085, .030}}), S(.036, L)); else if (t == "band") c.drawPath(cur({{-.080, -.012}, {0, .034}, {.080, -.012}}), S(.034, L));
  else if (t == "kaskar") { c.scale(lado, 1); c.drawPath(pol({{.075, -.062}, {-.060, 0}, {.075, .062}}, false), S(.036, L)); c.scale(lado, 1); }
  else {
    const bool safed = gol || t == "gol" || t == "tedhi"; double rx = gol ? .105 : t == "gol" ? .100 : .085, ry = gol ? .118 : t == "gol" ? .115 : .070; Path o = s.an == "badam" && t != "gol" ? cur({{-rx * 1.15, .012}, {0, -ry}, {rx * 1.15, -.012}, {0, ry * .85}}, true, .62) : el(0, 0, rx, ry);
    if (safed) { cheia(c, o, F("#FFFFFF"), .018); c.save(); c.clipPath(o); double pr = t == "gol" ? .036 : .044; c.drawPath(el(a.gx * .055, a.gy * .055, pr, pr * 1.18), F(L)); c.drawPath(el(a.gx * .055 - .012, a.gy * .055 - .016, .011, .012), F("#FFFFFF")); if (t == "aadhi" || t == "tedhi") { c.drawRect(-.2, -.2, .2, -.018, F("#EADCE4")); c.drawLine(-.2, -.018, .2, -.018, S(.024, L)); } c.restore(); }
    else { double pr = .042, py = .060; c.save(); if (t == "aadhi") c.clipRect(-.2, -.012, .2, .2); c.drawPath(el(a.gx * .040, a.gy * .030, pr, py), F(L)); c.restore(); if (t == "aadhi") c.drawLine(-.070, -.012, .075, -.012, S(.026, L)); else c.drawPath(el(a.gx * .040 - .012, a.gy * .030 - .022, .012, .014), F("#FFFFFF")); }
  }
  if (s.an == "badam") for (int i = 0; i < 2; i++) c.drawLine(lado * (.070 + i * .018), -.040 + i * .022, lado * (.112 + i * .016), -.074 + i * .026, S(.016, L));   // palkein
  c.restore();
}
