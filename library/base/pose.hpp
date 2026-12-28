// MUDRA: ek pose = haath, sir ka jhukaav, dabna, expression. vira 0 = saamne se, 1 = teen-chauthai.
// Animation ke helper bhi yahin: sobe (dheere), mola1 (spring), bhav (expression badlo), poe (scene me rakho).
#pragma once
#include "../parts/head.hpp"
#include "../parts/face.hpp"
struct Mudra { double t = 0; Bhaav b; double reb = 1, tx = .06, tilt = 0, jhuk = 0, dab = 1; bool jhapak = false; V2 kE{-.62, -1.10}, hE{-.40, -.86}, kD{.62, -1.10}, hD{.40, -.86}; double dhaar = 0; bool ketli = false; int prop = 0; double vira = 0; int kya = 7; };
/// poora sharir jhukta aur dabta hai (squash)
inline void khada(Canvas& c, const Mudra& p) { c.rotate(p.jhuk); c.scale(2 - p.dab, p.dab); }
inline void sirPar(Canvas& c, const Mudra& p, double gala) { c.save(); c.translate(0, gala); c.rotate(p.tilt); c.translate(0, -gala); }
inline void pairon(Canvas& c, double ab, double topo, double vira = 0) { for (double s : {-1., 1.}) { vara(c, {{s * ab, topo}, {s * (ab + .015), -.03}}, .045); c.drawPath(cur({{s * ab, -.035}, {s * ab + (s + (1 - s) * vira) * .13, -.025}}), S(.060, L)); } }
inline double sobe(double q, double a, double d) { double u = limita((q - a) / d, 0., 1.); return u * u * (3 - 2 * u); }
/// spring: a par shuru, thoda aage nikal kar baithta hai
inline double mola1(double q, double a, double w = .42) { double d = q - a; return d <= 0 ? 0 : 1 - std::exp(-d * .20) * std::cos(d * w); }
inline V2 mist(V2 a, V2 b, double k) { return a + (b - a) * k; }
/// expression badlo: frame s par n1 se n2, bounce ke saath
inline void bhav(Mudra& p, double q, const char* n1, double s, const char* n2) { p.b = bhaav(q < s ? n1 : n2); double d = q - s; p.reb = d >= 0 ? 1 + .20 * std::exp(-d * .30) * std::cos(d * .85) : 1; p.dab = 1 + (d >= -4 ? (d < 0 ? -.05 * (4 + d) / 4 : .07 * std::exp(-d * .22) * std::cos(d * .7)) : 0) + .008 * std::sin(q * .21); }
inline bool jhap(double q, std::initializer_list<int> L) { for (int a : L) if (q >= a && q < a + 3) return true; return false; }
template <class Fn> void poe(Quadro& Q, double q, V3 P, double U, Fn fn, const Mudra& p) { sprite(Q, q, P, U, [&](Canvas& c) { fn(c, p); }, {-1.5, 1.8, -4.1, .45}, Sp().chao(0)); }
inline Mudra P0(double q, double fase = 0) { Mudra p; p.t = q / 30; p.jhuk = 1.2 * std::sin(q * .13 + fase); p.tilt = 1.5 * std::sin(q * .17 + fase + 1); return p; }
/// teen-chauthai view: chehra, baal, kapde aur pair daayin taraf ghoomte hain
inline void ghumao(Mudra& p, double v = 1) { p.vira = v; p.tx = .17 * v; }
