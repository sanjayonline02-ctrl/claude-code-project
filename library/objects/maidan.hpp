// MAIDAN: ghaas ki dhaariyan aur safed line. ly = side line kis y par. ghaas ke tufe camera ke paas.
#pragma once
#include "historia.hpp"
inline void maidan(Mundo& m, double ly = .75, const string& a = "#3E9440", const string& b = "#58B04C", bool lineyn = true) {
  auto t = mat("#4CA046", {.rug = .95, .esp = .05, .classe = LISA}); F3 A = lin(a), B = lin(b), W = lin("#F6FBF0"), D = lin("#2A6A34"), P = lin("#A6D85E"); Bloco::o();
  t->pinta = [=](Aqui& q) { float x = q.mundo.x, y = q.mundo.y, px = q.lod; const Bloco& N = Bloco::o(); float s = std::sin(x * 1.9f + .4f), k = limita(s * 9 + .5f, 0.f, 1.f), n = N.em({x * 1.7f, y * 1.7f, .3f}), f = px < .02f ? N.em({x * 17, y * 9, 1.1f}) : .5f; F3 c = mistura(A, B, k); c = mistura(c, D, limita((.46f - n) * 2.2f, 0.f, .55f)); c = mistura(c, P, limita((f - .56f) * 2.4f, 0.f, .45f)); if (lineyn) { float d = std::fabs(y - float(ly)) - .055f, e = std::max(.006f, px), l = limita(.5f - d / e, 0.f, 1.f); c = mistura(c, W, l * (.80f + .2f * limita((f - .3f) * 3, 0.f, 1.f))); } q.cor = c; };
  m.chapa(-60, -14, 60, 120, 0, t);
}
inline void ghaas(Mundo& m, double x0, double x1, double y0, double y1, int n, int seed = 3) { Sorte r{uint64_t(seed)}; vector<V3> P; vector<double> h; for (int i = 0; i < n; i++) { P.push_back({r.entre(x0, x1), r.entre(y0, y1), 0}); h.push_back(r.entre(.05, .13)); } capim(m, P, h, seed, {"#4E9A3E", "#6CBA4C", "#86CE58", "#3A8038"}, {7, 12}, .010, .04); }
