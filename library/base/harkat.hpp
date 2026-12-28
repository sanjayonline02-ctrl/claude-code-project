// HARKAT: baar-baar kaam aane wali chaal. Sab me q = frame (second * 30), double.
#pragma once
#include "pose.hpp"
/// uchhaal: a par shuru, d frame lamba, h meter ooncha
inline double uchh(double q, double a, double d, double h) { double u = (q - a) / d; return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0; }
/// daudna: pair aur haath ulte-seedhe, sharir aage jhuka. w = raftaar
inline void daud(Mudra& p, double q, double w = .62) { double s = std::sin(q * w), k = std::cos(q * w); p.pE = {.30 * s, -.16 * std::max(0., k)}; p.pD = {-.30 * s, -.16 * std::max(0., -k)}; p.jhuk += 9; p.kE = {-.52 + .2 * s, -1.14}; p.hE = {-.20 + .55 * s, -1.02 - .18 * s}; p.kD = {.42 - .2 * s, -1.14}; p.hD = {.34 - .55 * s, -1.02 + .18 * s}; }
/// 2D cheez ko 3D jagah par rakho (gend, girta glass): bada kaagaz, kate nahi
template <class Fn> void cheez(Quadro& Q, double q, V3 P, double U, Fn fn) { sprite(Q, q, P, U, fn, {-3, 3, -3, 3}, Sp().chao(0)); }
/// do pose ko mila() se jodne ka u
inline double jod(double q, double a, double d = 8) { return sobe(q, a, d); }
/// ek chamak: aankh maarna, sone ka daant
inline void chaka(Quadro& Q, V3 P, double q, double a, double n, double r, const char* cor = "#FFFFFF") { if (q < a || q >= a + n) return; Visto v = Q.proj(q, P); Q.estrela(v.p.x, v.p.y, r * std::sin(PI * (q - a + .5) / n), cor, 1, q * 4.); }
