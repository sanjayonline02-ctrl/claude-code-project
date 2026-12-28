// GEINDE KI MAALA: a se b tak, jhool = beech me kitni latke, n = phool.
#pragma once
#include "historia.hpp"
inline void phool(Mundo& m, V3 p, double r, Tinta t) { m.torno({{.001, -r}, {r * .7, -r * .7}, {r, 0}, {r * .7, r * .7}, {.001, r}}, p, t, {.n = 14, .liso = 1}); }
inline void maala(Mundo& m, V3 a, V3 b, double jhool, int n) {
  static const Tinta c[2] = {mat("#FF9A1E", {.rug = .9}), mat("#FFD02A", {.rug = .9})};
  for (int i = 0; i <= n; i++) { double u = double(i) / n; V3 p = a + (b - a) * u; p.z -= jhool * 4 * u * (1 - u); phool(m, p, .042, c[(i / 2) % 2]); }
}
