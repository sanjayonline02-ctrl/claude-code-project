// OUTLINE: bahar ki line moti, andar ki patli. Isi se character flat nahi dikhta.
// Sab naap sir ki chaudai ke hisaab se (1 = ek sir). Motai badalni ho to sirf est:: ke number badlo.
#pragma once
#include "historia.hpp"
namespace est { const string L = "#2E1E28"; constexpr double DENTRO = .017, FORA = .030, MEMBRO = .036, MAO = .050; }   // andar ki line patli, bahar ki moti (FORA poori silhouette ke gird judti hai)
using est::L;
inline void cheia(Canvas& c, const Path& p, const Paint& t, double w = est::DENTRO) { c.drawPath(p, S(w * 2, est::L)); c.drawPath(p, t); }
/// moti bahari outline: poori silhouette ko FORA jitna phailata hai, neeche-daayin (chhaya) taraf thoda zyada. Andar ki lines patli rehti hain
inline void bahar(Canvas& c, double fora = est::FORA) {
  const float r = float(fora * c.m.escala()), INF = 1e9f; const int R = int(r * 1.35f) + 3; int x0 = max(0, c.sx0 - R), x1 = min(c.w, c.sx1 + R), y0 = max(0, c.sy0 - R), y1 = min(c.h, c.sy1 + R), w = x1 - x0, h = y1 - y0; if (w < 3 || h < 3) return;
  auto alfa = [&](int x, int y) { return c.px[(size_t(y + y0) * c.w + x + x0) * 4 + 3]; }; vector<float> d(size_t(w) * h); vector<int> n(size_t(w) * h);
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) d[size_t(y) * w + x] = alfa(x, y) > .06f ? 0 : INF, n[size_t(y) * w + x] = y * w + x;
  // har pixel se sabse paas ka rangeen pixel (Felzenszwalb), pehle column phir row
  auto passa = [&](int m, int passo, size_t o) { vector<int> v(m), a(m); vector<float> z(m + 1), g(m); for (int i = 0; i < m; i++) g[i] = d[o + size_t(i) * passo], a[i] = n[o + size_t(i) * passo]; int k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (int q = 1; q < m; q++) { float s; for (;;) { s = ((g[q] + float(q) * q) - (g[v[k]] + float(v[k]) * v[k])) / (2.f * (q - v[k])); if (s <= z[k] && k > 0) k--; else break; } if (s <= z[k]) { v[k] = q; z[k + 1] = INF; } else { k++; v[k] = q; z[k] = s; z[k + 1] = INF; } }
    k = 0; for (int q = 0; q < m; q++) { while (z[k + 1] < q) k++; d[o + size_t(q) * passo] = float(q - v[k]) * (q - v[k]) + g[v[k]]; n[o + size_t(q) * passo] = a[v[k]]; } };
  for (int x = 0; x < w; x++) passa(h, w, x); for (int y = 0; y < h; y++) passa(w, 1, size_t(y) * w);
  vector<float> e(size_t(w) * h); for (size_t i = 0; i < e.size(); i++) e[i] = std::sqrt(d[i]) - (alfa(n[i] % w, n[i] / w) - .5f);   // kinare ke aadhe-bhare pixel ka hisaab: line chikni rehti hai
  const F3 k = rgb(L); const int o = max(1, int(r * .28f)); auto dist = [&](int x, int y) { return x < 0 || y < 0 || x >= w || y >= h ? 1e5f : e[size_t(y) * w + x]; };
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { float a = max(limita(r - dist(x, y) + .5f, 0.f, 1.f), limita(r - dist(x - o, y - o) + .5f, 0.f, 1.f)); float* p = &c.px[(size_t(y + y0) * c.w + x + x0) * 4]; float f = a * (1 - p[3]); if (f <= 0) continue; p[0] += k.x * f; p[1] += k.y * f; p[2] += k.z * f; p[3] += f; }
  c.sx0 = x0; c.sx1 = x1; c.sy0 = y0; c.sy1 = y1;
}
inline void vara(Canvas& c, const Linha& P, double w = est::MEMBRO) { c.drawPath(cur(P), S(w, L)); }
inline void bola(Canvas& c, V2 p) { c.drawPath(el(p.x, p.y, est::MAO, est::MAO), F(L)); c.drawPath(el(p.x - .016, p.y - .018, .018, .014), F("#7A566C", .9)); }
/// aasteen: rangeen, andar patli line
inline void baanh(Canvas& c, V2 o, V2 k, V2 h, const string& cor, const string& luz) { V2 m = o + (k - o) * .55; vara(c, {o, k, h}); c.drawPath(cur({o, o + (k - o) * .3, m}), S(.155, L)); c.drawPath(cur({o, o + (k - o) * .3, m}), S(.120, cor)); V2 n{-.022, -.022}; c.drawPath(cur({o + n, m + n}), S(.030, luz, .8)); bola(c, h); }
