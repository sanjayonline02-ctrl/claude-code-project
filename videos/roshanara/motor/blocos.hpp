// blocos.hpp : corpo de blocos 3D (cabeca, tronco, bracos e pernas) no lugar do boneco 2D.
// Usa o mesmo esqueleto, rosto, roupa e tempo do Ator: gesto, passo, olhar e boca nao mudam. Ligar com ativa_blocos().
#pragma once
#include "ator.hpp"
namespace blocos {
struct Vt { V3 p, n; F3 cor; float u, v; };
struct Tri { int a, b, c, tex; };                 // tex: -1 liso, 0 frente, 1 costas, 2 rosto
struct Malha { vector<Vt> v; vector<Tri> t; };
struct Pe_ { M3 R; V3 c; };                       // lugar de uma peca: colunas (lado, frente, cima)
inline F3 clr(const string& h) { return rgb(h); }
inline F3 mais_(F3 c, float k) { return k >= 0 ? c + (F3(1, 1, 1) - c) * k : c * (1 + k); }
inline Pe_ em(const Pe_& p, V3 d, V3 giro = {}) { return {p.R * giros({rad(giro.x), rad(giro.y), rad(giro.z)}), p.c + p.R * d}; }
/// caixa de cantos macios. af = quanto alarga embaixo; tex = tem roupa na frente e nas costas
inline void caixa(Malha& m, const Pe_& P, V3 h, double r, F3 cor, double af = 0, bool tex = false) {
  r = min(r, min(h.x, min(h.y, h.z)) * .95); static const double K[4] = {0, .32, .68, 1}; V3 in = h - V3(r, r, r);
  for (int ax = 0; ax < 3; ax++) for (int s : {-1, 1}) {
    int iu = (ax + 1) % 3, iv = (ax + 2) % 3, b0 = int(m.v.size()); auto g = [&](int i, int k) { return k < 4 ? -h[i] + r * K[k] : h[i] - r * K[7 - k]; };
    for (int i = 0; i < 8; i++) for (int j = 0; j < 8; j++) { V3 q; q[ax] = s * h[ax]; q[iu] = g(iu, i); q[iv] = g(iv, j); V3 e(limita(q.x, -in.x, in.x), limita(q.y, -in.y, in.y), limita(q.z, -in.z, in.z)), n = uni(q - e), p = e + n * r; float u = float(limita(p.x / h.x, -.95, .95)), v = float(limita(-p.z / h.z, -.99, .99)); double k = 1 + af * (-p.z / h.z * .5 + .5); p.x *= k; p.y *= k; m.v.push_back({P.c + P.R * p, P.R * n, cor, u, v}); }
    int tx = !tex || ax == 2 ? -1 : ax == 1 && s < 0 ? 1 : 0; for (int i = 0; i < 7; i++) for (int j = 0; j < 7; j++) { int a = b0 + i * 8 + j; m.t.push_back({a, a + 1, a + 8, tx}); m.t.push_back({a + 1, a + 9, a + 8, tx}); }
  }
}
/// peca de torno com planta quase quadrada (ex 2 = redonda, 4 = quase caixa). perfil = {raio, altura}, de baixo para cima
inline void barril(Malha& m, const Pe_& P, const vector<V2>& pf, double sx, double sy, double ex, F3 cor, int tex = -1, double uz = 1) {
  const int N = 44; int n = int(pf.size()), b0 = int(m.v.size()); for (int k = 0; k < n; k++) { V2 a = pf[max(k - 1, 0)], b = pf[min(k + 1, n - 1)], d = b - a; double l = tam(d) + 1e-9, nr = d.y / l, nz = -d.x / l;
    for (int i = 0; i <= N; i++) { double w = 2 * PI * i / N, c = std::cos(w), s = std::sin(w), x = std::copysign(std::pow(std::fabs(c), 2 / ex), c), y = std::copysign(std::pow(std::fabs(s), 2 / ex), s); V3 g = uni(V3(std::copysign(std::pow(std::fabs(x), ex - 1), x) / sx, std::copysign(std::pow(std::fabs(y), ex - 1), y) / sy, 0)); V3 p(x * sx * pf[k].x, y * sy * pf[k].x, pf[k].y), q = uni(g * nr + V3(0, 0, nz)); m.v.push_back({P.c + P.R * p, P.R * q, cor, float(p.x), float(-p.z / uz)}); } }
  for (int k = 0; k + 1 < n; k++) for (int i = 0; i < N; i++) { int a = b0 + k * (N + 1) + i, d = a + N + 1; int tx = tex >= 0 && i < N / 2 ? tex : -1; m.t.push_back({a, a + 1, d, tx}); m.t.push_back({a + 1, d + 1, d, tx}); }
}
/// anel gordo (volta de pano, aba)
inline void anel_(Malha& m, const Pe_& P, double r, double z, double h, double ex, F3 cor, double b = .055) { barril(m, P, {{0, z}, {r - b, z}, {r - b * .3, z + b * .3}, {r, z + b}, {r, z + h - b}, {r - b * .3, z + h - b * .3}, {r - b, z + h}, {0, z + h}}, 1, 1, ex, cor); }
// ------------------------------------------------------------------ pintura da malha, com distancia por ponto
struct Folhas { const Canvas *tex[3] = {nullptr, nullptr, nullptr}; };
inline void pinta_malha(Canvas& c, const Quadro& Q_, const MatTela& T_, const Malha& m, const Folhas& f = {}) {
  struct { const Quadro& Q; const MatTela& m; } e{Q_, T_};
  if (m.v.empty()) return; const int K = 2; const Cam& C = e.m.c; const double U = e.m.U; vector<array<float, 3>> S(m.v.size()); float x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (size_t i = 0; i < m.v.size(); i++) { V3 W = m.v[i].p * U; V2 p = c.m * e.m.loc(W); S[i] = {float(p.x), float(p.y), float(ponto(W - C.C, C.R.c) / U)}; x0 = min(x0, S[i][0]); x1 = max(x1, S[i][0]); y0 = min(y0, S[i][1]); y1 = max(y1, S[i][1]); }
  int X0 = max(0, int(std::floor(limita(x0, -1e6f, 1e6f))) - 1), Y0 = max(0, int(std::floor(limita(y0, -1e6f, 1e6f))) - 1), X1 = min(c.w, int(std::ceil(limita(x1, -1e6f, 1e6f))) + 2), Y1 = min(c.h, int(std::ceil(limita(y1, -1e6f, 1e6f))) + 2); int w = (X1 - X0) * K, h = (Y1 - Y0) * K; if (w <= 0 || h <= 0) return;
  vector<float> Z(size_t(w) * h, 1e9f); vector<F3> A(size_t(w) * h); const F3 L(float(-e.Q.sol.x), float(-e.Q.sol.y), float(-e.Q.sol.z)), l = uni(L), vista(float(-C.R.c.x), float(-C.R.c.y), float(-C.R.c.z)), meio = uni(l + vista), esc = rgb(e.Q.tons.esc), luz = rgb(e.Q.tons.luz);
  for (auto& T : m.t) {
    const Vt *a = &m.v[T.a], *b = &m.v[T.b], *d = &m.v[T.c]; float P[3][2]; const int id[3] = {T.a, T.b, T.c}; for (int i = 0; i < 3; i++) { P[i][0] = (S[id[i]][0] - X0) * K - .5f; P[i][1] = (S[id[i]][1] - Y0) * K - .5f; }
    float ar = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]); if (std::fabs(ar) < 1e-7f) continue; int ax = max(0, int(std::ceil(min(P[0][0], min(P[1][0], P[2][0]))))), bx = min(w - 1, int(std::floor(max(P[0][0], max(P[1][0], P[2][0]))))), ay = max(0, int(std::ceil(min(P[0][1], min(P[1][1], P[2][1]))))), by = min(h - 1, int(std::floor(max(P[0][1], max(P[1][1], P[2][1]))))); const Canvas* tx = T.tex >= 0 ? f.tex[T.tex] : nullptr;
    for (int y = ay; y <= by; y++) for (int x = ax; x <= bx; x++) {
      float u = ((x - P[0][0]) * (P[2][1] - P[0][1]) - (y - P[0][1]) * (P[2][0] - P[0][0])) / ar, v = ((P[1][0] - P[0][0]) * (y - P[0][1]) - (P[1][1] - P[0][1]) * (x - P[0][0])) / ar, t = 1 - u - v; if (u < -1e-4f || v < -1e-4f || t < -1e-4f) continue; float z = t * S[T.a][2] + u * S[T.b][2] + v * S[T.c][2]; size_t k = size_t(y) * w + x; if (z >= Z[k]) continue; Z[k] = z;
      V3 n_ = a->n * t + b->n * u + d->n * v; F3 n = uni(F3(float(n_.x), float(n_.y), float(n_.z))), co = a->cor; if (tx) { float U_ = t * a->u + u * b->u + v * d->u, V_ = t * a->v + u * b->v + v * d->v, s[4], X = (U_ * .5f + .5f) * tx->w - .5f, Y = (V_ * .5f + .5f) * tx->h - .5f; int i = int(std::floor(X)), j = int(std::floor(Y)); float p = X - i, q = Y - j; for (int g = 0; g < 4; g++) { auto at = [&](int I, int J) { return tx->px[(size_t(limita(J, 0, tx->h - 1)) * tx->w + limita(I, 0, tx->w - 1)) * 4 + g]; }; s[g] = (at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q; } co = co * (1 - s[3]) + F3(s[0], s[1], s[2]); }
      float df = max(0.f, ponto(n, l)), g = .60f + .15f * (.5f + .5f * n.z) + .44f * df, br = std::pow(max(0.f, ponto(n, meio)), 46.f) * .22f; F3 r = co * min(g, 1.12f); if (g < 1) r = r + co * esc * ((1 - g) * .42f); A[k] = r + luz * br;
    }
  }
  // sombra de encosto: perto de outra peca que esta na frente, escurece
  float D = float(e.m.D * c.m.escala()) ; int ra[2] = {max(1, int(D * K * .05)), max(2, int(D * K * .13))}; static const int DX[8] = {1, 1, 0, -1, -1, -1, 0, 1}, DY[8] = {0, 1, 1, 1, 0, -1, -1, -1};
  c.sx0 = min(c.sx0, X0); c.sy0 = min(c.sy0, Y0); c.sx1 = max(c.sx1, X1); c.sy1 = max(c.sy1, Y1);
  paralelo(Y1 - Y0, [&](int yy) { for (int xx = 0; xx < X1 - X0; xx++) { F3 s; float a = 0; for (int j = 0; j < K; j++) for (int i = 0; i < K; i++) { int x = xx * K + i, y = yy * K + j; size_t k = size_t(y) * w + x; float z = Z[k]; if (z > 1e8f) continue; float o = 0; for (int q = 0; q < 2; q++) for (int g = 0; g < 8; g++) { int X = x + DX[g] * ra[q], Y = y + DY[g] * ra[q]; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; float d = z - Z[size_t(Y) * w + X]; if (d > .035f && d < .75f) o += min(1.f, (d - .035f) / .08f) * (1 - d / .75f); } float q = 1 - .42f * min(1.f, o / 8.5f); a += 1; s = s + A[k] * F3(q, q * .985f, min(1.f, q * 1.01f)); } if (a <= 0) continue; a /= K * K; s = s * (1.f / (K * K)); float* p = &c.px[(size_t(yy + Y0) * c.w + xx + X0) * 4]; float b = 1 - a; p[0] = min(1.f, s.x) + p[0] * b; p[1] = min(1.f, s.y) + p[1] * b; p[2] = min(1.f, s.z) + p[2] * b; p[3] = a + p[3] * b; } }, 16);
}
inline void pinta_malha(Canvas& c, const EmCena& e, const Malha& m, const Folhas& f) { pinta_malha(c, e.Q, e.m, m, f); }
// ------------------------------------------------------------------ medidas (em cabecas) e cores
struct Medida { double tw, td, aw = .130, lw = .165; };
inline Medida medida(const Personagem& ch) { return {.25 + .46 * ch.wa, .185 + .55 * max(0., ch.wb - .33)}; }
inline map<string, string>& PELE() { static map<string, string> m; return m; }
inline string pele(const Ator& a) { auto i = PELE().find(a.nome); if (i != PELE().end()) return i->second; static const char* T[5] = {"#D9A070", "#C98A58", "#E2B184", "#B97A4C", "#D29562"}; size_t h = 0; for (char ch : a.nome) h = h * 31 + size_t(ch); return T[h % 5]; }
inline string& PELE_AGORA() { static thread_local string s = "#D9A070"; return s; }
/// ultimo papel que esta pessoa segura {centro, meia largura, meia altura}: a mao pega pela borda, nao pelo meio
struct Folha { V2 c; double w = 0, h = 0; }; inline Folha& FOLHA() { static thread_local Folha f; return f; }
/// mao que segura um objeto: cubo da cor da pele, por cima dele
inline void mao_bloco(Canvas& c, V2 p) { const Folha& f = FOLHA(); if (f.w > 0) { double x = p.x - f.c.x, y = p.y - f.c.y; if (std::fabs(x) < f.w && std::fabs(y) < f.h) { double l = f.w - std::fabs(x), b = f.h - y; if (b < l) p.y = f.c.y + f.h; else p.x = f.c.x + (x < 0 ? -f.w : f.w); } } F3 k = rgb(PELE_AGORA()); double r = .118; c.drawPath(ret(p.x - r, p.y - r, p.x + r, p.y + r, .045), F(gl({p.x - r, p.y - r}, {p.x + r, p.y + r}, {hexa(mais_(k, .16f)), hexa(k), hexa(mais_(k, -.26f))}, {0, .45, 1}))); c.drawPath(ret(p.x - r, p.y - r, p.x + r, p.y + r, .045), S(.012, hexa(mais_(k, -.5f)), .8)); }
/// afasta ombros, maos e pes para caber o corpo largo
inline void ajusta(Esqueleto& d, const Ator& a, double q) {
  Medida M = medida(*a.ch); int i = a.indice(q); V3 up = uni(d.N - d.H), la = uni(d.Rc.a - up * ponto(d.Rc.a, up)), fr = cruz(up, la); if (ponto(fr, d.Rc.b) < 0) fr = -fr; d.Hc = d.Hc - d.Rh.c * .055;
  for (int k = 0; k < 2; k++) { double lado = k ? 1 : -1, w = k ? a.wD[i] : a.wE[i]; Junta3& j = d.bracos[k]; V3 sh = d.N + la * (lado * (M.tw + M.aw + .005)) - up * .13, b = j.b; { double k = 1 - suav(limita(w, 0., 1.)), x = ponto(b - d.N, la) * lado, y = ponto(b - d.N, fr), z = ponto(b - d.N, up); x += k * suav((x - .10) / .32) * (M.tw + M.aw + .03 - a.ch->wa * .92 - .10); double baixo = k * suav((.16 - z) / .22), lim = M.tw + M.aw * .9, fora = baixo * suav((lim - x) / .10), pt = suav((y - .12) / .14), f = M.td + M.aw + .02; y += fora * pt * max(0., f - y); x += fora * (1 - pt) * max(0., lim - x); b = d.N + la * (lado * x) + fr * y + up * z; } j.a = sh; j.j = ik3(sh, b, .50, .50, j.w); j.b = b; }
  for (auto& g : d.pernas) { V3 k = d.Rp.a * (g.lado * (M.lw + .012 - a.ch->perna)); k.z = 0; g.a += k; g.j += k; g.b += k; }
}
// ------------------------------------------------------------------ roupa e rosto como folhas
inline const Canvas& roupa_(const Personagem& ch, bool costas) {
  static map<pair<const Personagem*, bool>, shared_ptr<Canvas>> G; static std::mutex mx; std::lock_guard<std::mutex> k(mx); auto& r = G[{&ch, costas}]; if (r) return *r; r = std::make_shared<Canvas>(256, 256); Canvas& c = *r; c.translate(128, 2); c.scale(128 / (ch.wb * .94), 252 / (ch.h * (ch.sino ? .9 : .97))); if (ch.roupa) ch.roupa(c, ch.wa, ch.wb, ch.h, 0, costas); c.drawPath(ret(-ch.wb, -.1, ch.wb, ch.h * .14), F(gl({0, 0}, {0, ch.h * .14}, {{"#2A1230", .34}, {"#2A1230", 0.}}))); return *r;
}
inline bool tem(const string& s, const char* p) { return s.rfind(p, 0) == 0; }
inline bool escuros(const string& h) { return h == "capo" || h == "capb"; } inline bool claros(const string& h) { return h == "cabo" || h == "care"; }
struct Cabeca { double sx = .420, sy = .395, hz = .385; };
inline void rosto_(Canvas& c, const Personagem& ch, const Pose& p0, bool semchapeu) {
  Cabeca H; Pose p = p0; p.vira = 0; p.sobe = 0; p.costas = 0; c.translate(c.w / 2., c.h / 2.); c.scale(c.w / 2. , c.h / 2. / H.hz); c.scale(1.0, 1.0); c.translate(0, -.045); c.scale(1.12); rosto(c, ch, p); if (!ch.bigCor.empty()) bigode(c, ch, p);
  if (!semchapeu && claros(ch.chapeu)) { for (int s : {-1, 1}) { Path q = el(s * .150, .035, .130, .125); c.drawPath(q, F("#DFF0FF", .28)); c.drawPath(q, S(.032, "#2A2230")); } c.drawLine(-.02, .02, .02, .02, S(.032, "#2A2230")); for (int s : {-1, 1}) c.drawLine(s * .28, .01, s * .5, -.02, S(.026, "#2A2230")); }
}
// ------------------------------------------------------------------ chapeus e cabelos de bloco
typedef function<void(Malha&, const Pe_&, const Personagem&)> Topo;
inline map<string, Topo>& TOPO() { static map<string, Topo> m; return m; }
inline void nuca(Malha& m, const Pe_& P, F3 k, double z0 = -.20, double z1 = .30) { caixa(m, em(P, {0, -.13, (z0 + z1) / 2}), {.445, .305, (z1 - z0) / 2}, .07, k); }
inline void cabelo_bloco(Malha& m, const Pe_& P, F3 k, bool topete = false) {
  nuca(m, P, k, -.18, .36); barril(m, P, {{.44, .20}, {.462, .24}, {.468, .38}, {.43, .47}, {.34, .505}, {0, .515}}, 1, .95, 3.2, k); F3 c2 = mais_(k, .09f);
  if (topete) { caixa(m, em(P, {.07, .31, .40}, {-16, 10, 0}), {.36, .15, .115}, .06, c2); caixa(m, em(P, {.20, .22, .50}, {-8, 14, 0}), {.24, .24, .085}, .06, mais_(k, .14f)); caixa(m, em(P, {-.33, .30, .33}, {0, -14, 0}), {.10, .13, .13}, .045, k); }
  else { caixa(m, em(P, {-.20, .33, .33}, {-6, -10, 0}), {.21, .105, .10}, .045, c2); caixa(m, em(P, {.17, .34, .35}, {-6, 9, 0}), {.24, .105, .095}, .045, mais_(k, .05f)); caixa(m, em(P, {.05, .05, .50}, {0, 6, 0}), {.30, .28, .05}, .045, c2); }
}
inline void turbante(Malha& m, const Pe_& P, const string& cor) {
  F3 k = rgb(cor), a = mais_(k, .12f), b = mais_(k, -.10f); anel_(m, em(P, {0, 0, 0}, {0, 5, 0}), .520, .13, .19, 2.7, k); anel_(m, em(P, {0, 0, 0}, {3, -6, 0}), .505, .27, .18, 2.7, a); anel_(m, em(P, {0, 0, 0}, {-2, 5, 0}), .435, .41, .16, 2.6, k); anel_(m, em(P, {.02, 0, 0}, {0, -4, 0}), .28, .53, .11, 2.5, a); caixa(m, em(P, {.10, .50, .33}, {0, 24, 0}), {.10, .045, .15}, .035, b); caixa(m, em(P, {.47, -.16, -.02}, {0, -7, 0}), {.045, .13, .25}, .035, b); caixa(m, em(P, {.50, -.16, -.26}, {0, -14, 0}), {.040, .11, .10}, .03, k);
}
inline void capacete_(Malha& m, const Pe_& P, const string& cor) {
  F3 k = rgb(cor); barril(m, P, {{.47, .12}, {.485, .16}, {.485, .27}, {.45, .40}, {.36, .49}, {.20, .535}, {0, .545}}, 1, .98, 2.6, k); anel_(m, P, .555, .115, .055, 2.6, mais_(k, -.07f), .025); caixa(m, em(P, {0, .50, .135}, {-7, 0, 0}), {.33, .15, .026}, .025, mais_(k, -.07f)); barril(m, P, {{.492, .20}, {.500, .27}, {.466, .405}, {.374, .503}, {.21, .553}, {0, .563}}, .16, 1.0, 3.5, mais_(k, .12f));
}
inline void oculos_(Malha& m, const Pe_& P) { F3 k = rgb("#1A1622"); for (int s : {-1, 1}) { caixa(m, em(P, {s * .165, .405, .005}), {.138, .038, .092}, .035, k); caixa(m, em(P, {s * .165 - .045, .440, .040}, {0, -30, 0}), {.050, .006, .013}, .006, rgb("#F4F8FF")); caixa(m, em(P, {s * .428, .20, .03}), {.016, .22, .022}, .012, k); } caixa(m, em(P, {0, .405, .035}), {.05, .025, .02}, .015, k); }
inline void topo_(Malha& m, const Pe_& P, const Personagem& ch, bool sem) {
  const string& h = ch.chapeu; F3 k = rgb(ch.cab.empty() ? "#3A2E38" : ch.cab); auto i = TOPO().find(h); if (!sem && i != TOPO().end()) { i->second(m, P, ch); return; } if (h.empty() || sem || tem(h, "cab")) { cabelo_bloco(m, P, k); return; }
  if (h == "care") { nuca(m, P, k, -.16, .10); return; } if (h == "topete") { cabelo_bloco(m, P, rgb("#2E2028"), true); return; }
  if (h == "pagdi" || h == "pagdi2" || h == "pagdi3") { nuca(m, P, k, -.15, .18); turbante(m, P, h == "pagdi" ? "#E8382E" : h == "pagdi2" ? "#F08A2A" : "#3AA86A"); return; }
  if (h == "capo" || h == "capb" || h == "capc") { nuca(m, P, k, -.15, .18); capacete_(m, P, h == "capo" ? "#FFC828" : h == "capb" ? "#F4F2FA" : "#FF8A2E"); if (escuros(h)) oculos_(m, P); return; }
  if (tem(h, "pallu")) { F3 p = rgb(h == "pallu" ? "#E83A8A" : "#8A4AD0"), o = rgb("#FFD23E"); caixa(m, em(P, {0, -.24, .02}), {.49, .24, .50}, .09, p); caixa(m, em(P, {0, .03, .43}), {.49, .36, .09}, .07, p); for (int s : {-1, 1}) { caixa(m, em(P, {s * .450, .01, -.02}), {.045, .25, .46}, .04, p); caixa(m, em(P, {s * .452, .265, -.02}), {.050, .026, .47}, .02, o); } caixa(m, em(P, {0, .40, .43}), {.49, .026, .095}, .02, o); caixa(m, em(P, {0, .26, .31}), {.40, .12, .06}, .04, rgb("#2E2028")); caixa(m, em(P, {0, .392, .20}), {.030, .012, .030}, .012, rgb("#D81E3A")); return; }
  if (h == "thana") { F3 q = rgb("#C09250"); nuca(m, P, k, -.15, .18); anel_(m, P, .475, .14, .15, 2.8, rgb("#6E4A22"), .03); anel_(m, em(P, {0, .02, 0}, {5, 0, 0}), .575, .27, .15, 2.6, q, .06); caixa(m, em(P, {0, .47, .15}, {-16, 0, 0}), {.32, .15, .024}, .024, rgb("#3A2A1E")); caixa(m, em(P, {0, .475, .25}), {.075, .03, .075}, .02, rgb("#FFD23E")); return; }
  cabelo_bloco(m, P, k);
}
// ------------------------------------------------------------------ corpo inteiro
inline void membro_(Malha& m, V3 a, V3 b, V3 lado, double w, F3 cor, double e0, double e1, double r = .045) { V3 up = uni(a - b), la = uni(lado - up * ponto(lado, up)), fr = cruz(up, la); V3 A = a + up * e0, B = b - up * e1; caixa(m, {{la, fr, up}, (A + B) * .5}, {w, w, tam(A - B) / 2}, r, cor); }
inline void corpo(Canvas& c, const Ator& a, const Pose& p, const EmCena& e) {
  const Personagem& ch = *a.ch; const Esqueleto& d = e.d; Medida M = medida(ch); string pl = pele(a); PELE_AGORA() = pl; FOLHA() = {}; F3 pk = rgb(pl); const auto& pn = pano(ch); F3 mg = rgb(pn.first), cl = rgb(pn.second), sp = rgb("#4A302C"); auto objetos = [&](const function<void(Canvas&)>& f) { if (!f) return; c.save(); c.translate(e.Hc.x, e.Hc.y); f(c); c.restore(); };
  objetos(p.tras); Malha B; V3 up = uni(d.N - d.H), la = uni(d.Rc.a - up * ponto(d.Rc.a, up)), fr = cruz(up, la); if (ponto(fr, d.Rc.b) < 0) fr = -fr; V3 A0 = d.N + up * .035, B0 = d.H - up * .10; F3 base = mg; caixa(B, {{la, fr, up}, (A0 + B0) * .5}, {M.tw, M.td, tam(A0 - B0) / 2}, .055, base, ch.sino ? .16 : (ch.wb - ch.wa - .06) * .8, true);
  if (ch.sino) { V3 u2 = uni(d.Rp.c); caixa(B, {{d.Rp.a, d.Rp.b, u2}, d.H - u2 * .20}, {M.tw * 1.10, M.td * 1.30, .24}, .05, mais_(cl, .10f), .20); }
  for (auto& g : d.pernas) { membro_(B, g.a, g.j, d.Rp.a, M.lw, cl, .02, .05); membro_(B, g.j, g.b, d.Rp.a, M.lw * .985, cl, .05, -.02); caixa(B, {g.R, g.b + g.R.b * .045 - g.R.c * .015}, {M.lw * 1.03, .215, .078}, .04, sp); }
  Malha T; for (auto& g : d.bracos) { V3 lado = la; membro_(T, g.a, g.j, lado, M.aw, mg, .115, .045); V3 u = uni(g.b - g.j); V3 pu = g.b - u * .10; membro_(T, g.j, pu, lado, M.aw * .985, mg, .045, 0); membro_(T, pu, g.b, lado, M.aw * .93, pk, .01, .11, .05); }
  Cabeca H; double k = p.rebC; Pe_ P{d.Rh, d.Hc}; barril(T, P, {{0, -H.hz}, {.80, -H.hz}, {.92, -H.hz + .030}, {.985, -H.hz + .085}, {1, -H.hz + .15}, {1, H.hz - .15}, {.985, H.hz - .085}, {.92, H.hz - .030}, {.80, H.hz}, {0, H.hz}}, H.sx, H.sy * (2 - k), 3.0, pk, 2, H.hz); if (!ch.barba.empty()) { F3 b = rgb(ch.barba); caixa(T, em(P, {0, .30, -.325}), {.36, .13, .115}, .05, b); for (int s : {-1, 1}) caixa(T, em(P, {s * .40, .16, -.16}), {.05, .16, .24}, .035, b); } topo_(T, P, ch, p.semchapeu);
  Canvas R(320, 320); if (!p.semrosto) rosto_(R, ch, p, p.semchapeu); Folhas f; f.tex[0] = &roupa_(ch, false); f.tex[1] = &roupa_(ch, true); f.tex[2] = &R;
  if (p.meio) { pinta_malha(c, e, B, f); objetos(p.meio); pinta_malha(c, e, T, f); } else { int n = int(B.v.size()); B.v.insert(B.v.end(), T.v.begin(), T.v.end()); for (auto t : T.t) B.t.push_back({t.a + n, t.b + n, t.c + n, t.tex}); pinta_malha(c, e, B, f); }
  objetos(p.frente);
}
}
inline void ativa_blocos() { TROCA().ajusta = blocos::ajusta; TROCA().corpo = blocos::corpo; }
