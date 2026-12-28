// MUDRA: ek pose = haath, sir ka jhukaav, dabna, expression. vira 0 = saamne se, 1 = teen-chauthai.
// Animation ke helper bhi yahin: sobe (dheere), mola1 (spring), bhav (expression badlo), poe (scene me rakho).
#pragma once
#include "../parts/head.hpp"
#include "../parts/face.hpp"
struct Mudra { double t = 0; Bhaav b; double reb = 1, tx = .06, tilt = 0, jhuk = 0, dab = 1; bool jhapak = false; V2 kE{-.62, -1.10}, hE{-.40, -.86}, kD{.62, -1.10}, hD{.40, -.86}; double dhaar = 0; bool ketli = false; int prop = 0; double vira = 0; int kya = 7;
  function<void(Canvas&, V2)> E, D; V2 pE{}, pD{}; int rang = 0; bool ulta = false; double chashma = 0; };   // E, D: haath me cheez; pE, pD: pair kitna hata; rang: kapdon ka rang; ulta: aaine jaisa palta; chashma: 0 aankh par, 1 naak par khiska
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
/// dono baahein ek saath naye pose me: u 0..1
inline void haath(Mudra& p, V2 kE, V2 hE, V2 kD, V2 hD, double u = 1) { p.kE = mist(p.kE, kE, u); p.hE = mist(p.hE, hE, u); p.kD = mist(p.kD, kD, u); p.hD = mist(p.hD, hD, u); }
/// bada kaagaz (leta hua ya koodta character bhi kate nahi) aur ul = baayin taraf dekhna. farsh = zameen ki oonchai
template <class Fn> void rakho3(Quadro& Q, double q, V3 P, double U, Fn fn, Mudra p, bool ul = false, double farsh = 0) { p.ulta = ul; sprite(Q, q, P, U, [&](Canvas& c) { if (ul) c.scale(-1, 1); fn(c, p); }, {-3.4, 3.4, -4.6, 1.3}, Sp().chao(farsh)); }
/// awaaz ke saath muh: BOCA() = har frame ki awaaz (som/tempo.json)
inline void bole(Mudra& p, double q) { double v = boca_em(BOCA(), q); if (v > .55) p.b.m = {"cheekh", .50 + .38 * v}; else if (v > .22) p.b.m = {"gol", .75 + .5 * v}; }
/// do pose ke beech: u 0..1. Expression aur haath ki cheez aadhe raaste par badalti hai
inline Mudra mila(const Mudra& a, const Mudra& b, double u) { if (u <= 0) return a; if (u >= 1) return b; Mudra p = u < .4 ? a : b; auto l = [u](double x, double y) { return x + (y - x) * u; }; p.kE = mist(a.kE, b.kE, u); p.hE = mist(a.hE, b.hE, u); p.kD = mist(a.kD, b.kD, u); p.hD = mist(a.hD, b.hD, u); p.pE = mist(a.pE, b.pE, u); p.pD = mist(a.pD, b.pD, u); p.tilt = l(a.tilt, b.tilt); p.jhuk = l(a.jhuk, b.jhuk); p.dab = l(a.dab, b.dab); p.reb = l(a.reb, b.reb); p.vira = l(a.vira, b.vira); p.tx = l(a.tx, b.tx); p.chashma = l(a.chashma, b.chashma); return p; }
/// character ka raasta: {frame, jagah} , narm chaal
inline V3 rasta(double q, const vector<pair<double, V3>>& K) { if (q <= K[0].first) return K[0].second; for (size_t i = 1; i < K.size(); i++) if (q <= K[i].first) return K[i - 1].second + (K[i].second - K[i - 1].second) * sobe(q, K[i - 1].first, K[i].first - K[i - 1].first); return K.back().second; }
