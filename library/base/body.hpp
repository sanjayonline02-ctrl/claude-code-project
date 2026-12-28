// SHARIR: kapdon aur taangon ke common tukde. Har character apne rang aur naap deta hai.
#pragma once
#include "pose.hpp"
struct Kapda { string luz, cor, esc; };                               // roshni, rang, chhaya
inline Paint kapda(const Kapda& k, double w) { return F(gl({-w, 0}, {w, 0}, {k.luz, k.cor, k.esc}, {0, .48, 1})); }
/// dhad: upar a, neeche b (aadhi chaudai), pet = beech me kitna phoola
inline Path dhad(double a, double b, double y0, double y1, double pet = 0) { double h = y1 - y0; Path p; p.moveTo(-a, y0).cubicTo(-a - .11, y0 + h * .28, -b - pet, y0 + h * .55, -b, y1).cubicTo(-b * .5, y1 + .045, b * .5, y1 + .045, b, y1).cubicTo(b + pet, y0 + h * .55, a + .11, y0 + h * .28, a, y0).close(); return p; }
/// do paaynchon wali nikkar ya pant
inline Path nikkar(double a, double b, double y0, double y1) { return pol({{-a, y0}, {a, y0}, {b, y1}, {.035, y1}, {0, y0 + (y1 - y0) * .55}, {-.035, y1}, {-b, y1}}); }
/// taangein: pE/pD se pair uthta hai. moza khaali ho to saadi line
inline void taang(Canvas& c, const Mudra& p, double ab, double topo, const string& moza = "", const string& joota = "") {
  for (double s : {-1., 1.}) { V2 o = s < 0 ? p.pE : p.pD, a{s * ab, topo}, z{s * (ab + .015) + o.x, -.035 + o.y}, g = (a + z) * .5 + V2{o.x * .35 + (o.y < 0 ? s * .06 : 0), o.y * .25}; vara(c, {a, g, z}, .045);
    if (!moza.empty()) { V2 m = mist(g, z, .25); c.drawPath(cur({m, z}), S(.098, L)); c.drawPath(cur({m, z}), S(.062, moza)); }
    V2 n{z.x + (s + (1 - s) * p.vira) * .125, z.y + .010}; c.drawPath(cur({z, n}), S(.100, L)); if (!joota.empty()) c.drawPath(cur({z, n}), S(.056, joota)); }
}
/// gole jod kar bana guchchha (ghunghrale baal, bheed ki topi): bahar ek hi line
inline Path guchchha(const vector<array<double, 3>>& g) { Path p; for (auto& a : g) p.addPath(el(a[0], a[1], a[2], a[2])); return p; }
/// dhoop ka chashma: neeche = 0 aankh par, 1 naak par
inline void chashma(Canvas& c, double x, double y, double vao, double neeche, double vira = 0) {
  c.save(); c.translate(x, y + .100 * neeche); c.scale(1, 1 - .22 * neeche); for (int s : {-1, 1}) { double k = s > 0 ? 1 - .18 * vira : 1; c.save(); c.translate(s * vao * k, 0); c.scale(k, 1); Path g = cur({{-.128, -.080}, {.0, -.092}, {.128, -.080}, {.108, .070}, {.0, .108}, {-.108, .070}}, true, .7); c.drawPath(g, S(.046, L)); c.drawPath(g, F(gl({0, -.09}, {0, .11}, {"#1C1626", "#4A3458", "#8A5468"}))); c.drawPath(pol({{-.070, .040}, {-.010, -.060}, {.022, -.060}, {-.038, .046}}), F("#FFFFFF", .55)); c.restore(); }
  c.drawPath(cur({{-.035, -.040}, {0, -.058}, {.035, -.040}}), S(.030, "#E8B030")); c.restore();
}
