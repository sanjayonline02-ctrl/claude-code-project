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
  c.save(); c.translate(x, y + .078 * neeche); c.scale(1, 1 - .40 * neeche); for (int s : {-1, 1}) { double k = s > 0 ? 1 - .18 * vira : 1; c.save(); c.translate(s * vao * k, 0); c.scale(k, 1); Path g = cur({{-.128, -.080}, {.0, -.092}, {.128, -.080}, {.108, .070}, {.0, .108}, {-.108, .070}}, true, .7); c.drawPath(g, S(.046, L)); c.drawPath(g, F(gl({0, -.09}, {0, .11}, {"#1C1626", "#4A3458", "#8A5468"}))); c.drawPath(pol({{-.070, .040}, {-.010, -.060}, {.022, -.060}, {-.038, .046}}), F("#FFFFFF", .55)); c.restore(); }
  c.drawPath(cur({{-.035, -.040}, {0, -.058}, {.035, -.040}}), S(.030, "#E8B030")); c.restore();
}
/// haath: safed (chehre jaisa), 3 ungliyan aur angootha. u = baazu ki disha
inline void panja(Canvas& c, V2 h, V2 u, double ang = -1) { double n = std::hypot(u.x, u.y); if (n < 1e-6) u = {0, 1}, n = 1; u = u * (1 / n); auto ghum = [&](double g) { double a = rad(g); return V2{u.x * std::cos(a) - u.y * std::sin(a), u.x * std::sin(a) + u.y * std::cos(a)}; }; double s = h.x < 0 ? 1 : -1; if (ang > 0) s = -s; V2 o = h + u * .012; vector<pair<V2, V2>> F_{{o, o + ghum(-30) * .100}, {o, o + u * .112}, {o, o + ghum(30) * .100}, {o, o + ghum(82 * s) * .098}}; for (auto& f : F_) c.drawPath(cur({f.first, f.second}), S(.078, L)); c.drawPath(el(o.x, o.y, .082, .082), F(L)); for (auto& f : F_) c.drawPath(cur({f.first, f.second}), S(.046, "#FFFFFF")); c.drawPath(el(o.x, o.y, .064, .064), F(gr({o.x - .02, o.y - .03}, .10, {"#FFFFFF", "#F4ECF4", "#CDB8D2"}))); }
/// baazu: aasteen kandhe se judi hui (kandhe par line nahi), kaala baazu halki chamak ke saath, safed haath
inline void bazu(Canvas& c, V2 o, V2 k, V2 h, const string& cor, const string& luz) { V2 m = o + (k - o) * .60, a = o + (k - o) * .3; vara(c, {o, k, h}, .062); c.drawPath(cur({mist(o, k, .8), k, mist(k, h, .85)}), S(.012, "#8A7088", .75)); c.drawPath(cur({o, a, m}), S(.186, L)); c.drawPath(cur({o, a, m}), S(.150, cor)); c.drawPath(el(o.x, o.y + .02, .088, .096), F(cor)); V2 n{-.026, -.026}; c.drawPath(cur({a + n, m + n}), S(.030, luz, .8)); V2 d = m - o; double t = std::hypot(d.x, d.y) + 1e-6; V2 p{-d.y / t * .062, d.x / t * .062}, e = m + d * (.045 / t); c.drawPath(cur({e - p, e + p}), S(.022, luz, .9)); V2 kk = mist(k, o, .06); vara(c, {kk, k, h}, .062); c.drawPath(cur({k, mist(k, h, .85)}), S(.012, "#8A7088", .75)); panja(c, h, h - k); }   // kohni se aage ka baazu aasteen ke UPAR: mude haath kate hue na lagen
/// ishaara karti ungli: band mutthi jisme se EK ungli nikalti hai (panja ke upar, p.D / p.E me). d = ungli ki disha aur lambai
inline void ungli(Canvas& c, V2 h, V2 d) { V2 z = h + d; double n = std::hypot(d.x, d.y) + 1e-6; V2 u = d * (1 / n), t{-u.y, u.x}; auto ek = [&](double w, const string& k) { c.drawPath(cur({h, z}), S(.062 + w, k)); c.drawPath(el(h.x, h.y, .108 + w * .5, .108 + w * .5), F(k)); }; ek(.040, L); ek(0, "#FFFFFF"); for (int i = 0; i < 2; i++) { V2 o = h + u * (.035 - .05 * i) + t * .035; c.drawPath(cur({o, o + t * .045}), S(.014, "#8A7088")); } }
