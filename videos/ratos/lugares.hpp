// lugares.hpp : Rio de Janeiro, 1904. Metros; x direita, y fundo, z cima.
#pragma once
#include "historia.hpp"
constexpr double QD = PI / 2;
const V3 SOL{.46, .52, -.66};
inline const string BRANCO = "#FFF4E2";
/// sobrado colonial: fachada em y = 0 virada para -y (rot gira). fechado = janelas trancadas
inline No* sobrado(Mundo& m, V3 p, double rot, double w, double h, const string& cor, const string& porta_, bool fechado = false) {
  No* g = m.vazio(p); g->l = lugar(p, {0, 0, rot}); auto pa = tinta3(cor, .85), br = tinta3(BRANCO, .7), md = tinta3(porta_, .6), vd = mat("#3E5A78", {.rug = .15, .emi = .10, .esp = .9}), fe = FER(), tl = mtex("tijolo", {.9, .9}, {.alt = "tijolo", .fb = .5, .rug = .9, .tinta = "#F0A078", .mul = 1.3});
  m.caixa({w, 5, h}, {0, 2.5, h / 2}, pa, {.bis = .02, .pai = g}); m.caixa({w + .04, .14, .55}, {0, -.03, .27}, tinta3("#B8A090", .9), {.bis = .02, .pai = g}); m.caixa({w + .10, .18, .16}, {0, -.05, 3.25}, br, {.bis = .03, .pai = g}); m.caixa({w + .30, .45, .30}, {0, -.10, h - .05}, br, {.bis = .06, .pai = g});
  for (int s : {-1, 1}) m.caixa({.30, .16, h}, {s * (w / 2 - .15), -.04, h / 2}, br, {.bis = .02, .pai = g}); m.caixa({w + .5, 3.6, .16}, {0, 1.35, h + .85}, tl, {.r = {.48, 0, 0}, .bis = .02, .pai = g});
  int n = max(1, int((w - .8) / 1.65)); for (int i = 0; i < n; i++) {
    double x = (i - (n - 1) / 2.) * 1.65; m.caixa({1.26, .12, 2.55}, {x, -.04, 1.28}, br, {.bis = .03, .pai = g}); m.caixa({1.0, .10, 2.35}, {x, -.09, 1.18}, md, {.bis = .02, .pai = g}); m.caixa({.04, .04, 2.3}, {x, -.15, 1.18}, fe, {.bis = 0, .pai = g});
    double z = 4.55; m.caixa({1.22, .12, 1.95}, {x, -.04, z}, br, {.bis = .03, .pai = g});
    if (fechado) { m.caixa({.98, .10, 1.72}, {x, -.09, z}, md, {.bis = .02, .pai = g}); vector<pair<V3, V3>> b; for (int k = 0; k < 9; k++) b.push_back({{.88, .05, .05}, {x, -.15, z - .7 + k * .175}}); m.juntas(b, md, {.pai = g}); m.juntas({{{1.25, .05, .13}, {x, -.19, z + .15}}}, MD(), {.r = {0, 0, 0}, .pai = g}); }
    else { m.caixa({.98, .10, 1.72}, {x, -.08, z}, vd, {.bis = .01, .pai = g}); m.juntas({{{.06, .05, 1.7}, {x, -.14, z}}, {{.98, .05, .06}, {x, -.14, z + .25}}}, br, {.pai = g}); for (int s : {-1, 1}) m.caixa({.48, .06, 1.75}, {x + s * .82, -.12, z}, md, {.bis = .02, .pai = g}); }
    m.caixa({1.5, .55, .10}, {x, -.28, 3.52}, br, {.bis = .03, .pai = g}); vector<pair<V3, V3>> b{{{1.46, .04, .05}, {x, -.52, 4.12}}}; for (int k = 0; k < 9; k++) b.push_back({{.03, .03, .55}, {x - .68 + k * .17, -.52, 3.84}}); m.juntas(b, fe, {.pai = g});
  }
  return g;
}
inline void palmeira(Mundo& m, V3 p, double h, int sem) {
  Sorte r(uint64_t(sem) + 5); double dx = r.entre(-.7, .7); vector<V3> T; for (int i = 0; i <= 12; i++) { double u = i / 12.; T.push_back(p + V3(dx * u * u, 0, h * u)); } m.tubo(T, .17, mtex("casca", {1, 1}, {.rug = .9, .tinta = "#E8D0B0", .mul = 1.3}), {.n = 12}); V3 t = T.back(); static const char* C[3] = {"#4E9A44", "#6CB850", "#3A7E3E"};
  for (int k = 0; k < 13; k++) { double a = 2 * PI * k / 13 + r.entre(-.15, .15), L = r.entre(2.0, 2.7), up = r.entre(.25, 1.0); vector<V3> V; vector<Face> F; V3 d{std::cos(a), std::sin(a), 0}, l{-std::sin(a), std::cos(a), 0}; const int N = 16; for (int i = 0; i <= N; i++) { double u = double(i) / N, w = (i % 2 ? .40 : .14) * std::sin(PI * min(1., u * .92 + .08)); V3 c = t + d * (L * u) + V3(0, 0, up * u * 1.6 - 2.3 * u * u); V.push_back(c - l * w - V3(0, 0, w * .5)); V.push_back(c); V.push_back(c + l * w - V3(0, 0, w * .5)); if (i) { int b = (i - 1) * 3; F.push_back({b, b + 1, b + 4, b + 3}); F.push_back({b + 1, b + 2, b + 5, b + 4}); } } m.malha(V, F, tinta3(C[k % 3], .7)); }
}
/// Pao de Acucar
inline void acucar(Mundo& m, V3 p, double s, const string& nev = "#A9C8EC") { vector<V2> P; for (V2 k : {V2{1.20, 0}, V2{1.08, .45}, V2{.98, .95}, V2{.84, 1.35}, V2{.62, 1.66}, V2{.36, 1.84}, V2{.14, 1.92}, V2{.001, 1.94}}) P.push_back(k * s); m.torno(P, p, estrato("rocha_sol", {.03, .03}, {nev, 60, 420, .55}), {.n = 48}); }
inline void bandeirinhas(Mundo& m, double y, double z, double x0, double x1, int sem) {
  static const char* C[5] = {"#FFD23E", "#E8443E", "#3E8AE0", "#4CB86A", "#FF8AB0"}; auto P = [=](double u) { return V3(x0 + (x1 - x0) * u, y, z - .9 * 4 * u * (1 - u) * .5); }; m.corda([=](double) { vector<V3> L; for (double u : faixa(0, 1, 24)) L.push_back(P(u)); return L; }, .018, "#F4E4C0", nullptr, 0);
  for (int i = 1; i < 16; i++) { No* n = m.malha({{-.19, 0, 0}, {.19, 0, 0}, {0, 0, -.42}}, {{0, 2, 1}}, tinta3(C[(i + sem) % 5], .8)); V3 c = P(i / 16.); n->move = [=](double q) { return lugar(c, {.45 * std::sin(q * .11 + i * .7 + sem), 0, 0}); }; }
}
/// rua com sobrados dos dois lados, palmeiras e o Pao de Acucar no fim
inline void rua(Mundo& m, bool praga, bool festa) {
  if (praga) { m.ceu("ceu4_por", {.amb = "#9A7CC8", .forca = .75, .chao = "#A8705A"}); m.sol({.62, .35, -.42}, 3.0, "#FFB070"); } else { m.ceu("ceu4_dia", {.amb = "#A8B8F4", .forca = .85, .chao = "#D8B090"}); m.sol(SOL, 3.7, "#FFECCC"); }
  Nevoa nv{praga ? "#E8A890" : "#CFE0F4", 60, 420, .9}; m.chapa(-400, -80, 400, 600, 0, mtex("paralele", {.34, .34}, {.rug = .9, .tinta = praga ? "#C8A8A8" : "#F0DCC8", .mul = 1.15, .nevoa = nv})); auto cal = tinta3("#D8C8B4", .85); for (int s : {-1, 1}) m.caixa({1.5, 62, .16}, {s * 4.4, 24, .06}, cal, {.bis = .04, .eixo = 1});
  static const char* L[5] = {"#F6CF6A", "#8FD0C4", "#F4A98C", "#9CC4EC", "#F2E0B4"}; static const char* R[5] = {"#A9D8E8", "#F8D88A", "#C8B4EC", "#A8D8A0", "#F6B8A8"}; static const char* PO[3] = {"#2E7A6A", "#3A62A8", "#8A4A34"};
  for (int i = 0; i < 7; i++) { double y = -5.5 + i * 6.7; sobrado(m, {-5.2, y, 0}, QD, 6.5, 6.6 + .5 * (i % 3), L[i % 5], PO[i % 3], praga); sobrado(m, {5.2, y + 1.5, 0}, -QD, 6.5, 6.9 - .4 * (i % 2), R[i % 5], PO[(i + 1) % 3], praga); }
  for (double y : {3., 15., 27.}) { poste(m, {-3.9, y, .1}, 3.4); poste(m, {3.9, y + 5, .1}, 3.4); } palmeira(m, {-6.5, 46, 0}, 9, 1); palmeira(m, {5.5, 50, 0}, 10.5, 2); palmeira(m, {0.5, 60, 0}, 9.5, 3); palmeira(m, {-13, 55, 0}, 11, 4); palmeira(m, {12, 58, 0}, 11, 6);
  const string nb = praga ? "#D8909A" : "#A9C8EC"; acucar(m, {16, 230, -4}, 34, nb); acucar(m, {-34, 260, -4}, 20, nb); serra(m, praga ? "#A8688C" : "#8FB0D8", 520, 38, 0, 360, 4);
  if (festa) { bandeirinhas(m, 5, 5.6, -5, 5, 0); bandeirinhas(m, 10, 5.9, -5, 5, 2); bandeirinhas(m, 16, 6.0, -5, 5, 4); }
}
inline void lugar_A(Mundo& m) { rua(m, false, true); barril(m, {-3.3, 1.6, 0}); caixote(m, {-3.2, .7, 0}, {.8, .7, .6}, .2); canteiro(m, {3.3, 2.6, 0}, 1.4, 4); caixote(m, {1.75, -.55, 0}, {.55, .42, .36}, -.2); lampiao(m, {1.75, -.55, .36}, {}, 1.1); }
inline void lugar_B(Mundo& m) { rua(m, true, false); barril(m, {-2.9, 2.6, 0}); barril(m, {-3.3, 3.3, 0}); barril(m, {2.9, 4.4, 0}); caixote(m, {2.6, .6, 0}, {.7, .6, .5}, .3); m.luz({-2.9, 2.6, 1.3}, 45, "#FF8A3C", .2); lampiao(m, {2.6, .6, .5}, {}, 1.2, 45); }
/// posto que compra ratos. fecha(q) = 0 aberto, 1 fechado
inline void posto(Mundo& m, function<double(double)> fecha, bool aviso = false) {
  m.ceu("ceu4_dia", {.amb = "#A8B8F4", .forca = .9, .chao = "#D8B090"}); m.sol(SOL, 3.4, "#FFECCC"); m.chapa(-400, -80, 400, 600, 0, mtex("paralele", {.34, .34}, {.rug = .9, .tinta = "#F0DCC8", .mul = 1.15, .nevoa = {"#CFE0F4", 60, 420, .9}}));
  auto pa = tinta3("#F4C862", .85), br = tinta3(BRANCO, .7), md = tinta3("#2E7A6A", .55), dn = tinta3("#A8683E", .9), tl = mtex("tijolo", {.9, .9}, {.alt = "tijolo", .fb = .5, .rug = .9, .tinta = "#F0A078", .mul = 1.3});
  for (int s : {-1, 1}) m.caixa({2.9, .3, 5.4}, {s * 2.6, 2.35, 2.7}, pa, {.bis = .01}); m.caixa({2.3, .3, 1.05}, {0, 2.35, .525}, pa, {.bis = 0}); m.caixa({2.3, .3, 2.9}, {0, 2.35, 3.95}, pa, {.bis = 0});
  m.juntas({{{.18, .16, 1.6}, {-1.22, 2.18, 1.78}}, {{.18, .16, 1.6}, {1.22, 2.18, 1.78}}, {{2.62, .16, .18}, {0, 2.18, 2.58}}}, br); m.contorna(m.caixa({2.9, .75, .11}, {0, 2.08, 1.05}, MC(), {.bis = .03, .eixo = 0}), 3.6); for (int s : {-1, 1}) m.caixa({.12, .5, .3}, {s * 1.2, 2.1, .86}, MC());
  m.caixa({8.2, .16, .55}, {0, 2.14, .27}, tinta3("#B8A090", .9), {.bis = .02}); m.caixa({8.4, .45, .30}, {0, 2.1, 5.4}, br, {.bis = .06}); m.caixa({8.7, 3.6, .16}, {0, 3.6, 6.25}, tl, {.r = {.48, 0, 0}, .bis = .02}); for (int s : {-1, 1}) { m.caixa({.32, .18, 5.4}, {s * 3.95, 2.16, 2.7}, br, {.bis = .02}); m.caixa({1.2, .12, 2.5}, {s * 2.75, 2.17, 1.25}, br, {.bis = .03}); m.caixa({.96, .12, 2.32}, {s * 2.75, 2.12, 1.16}, md, {.bis = .02}); }
  m.caixa({5.6, .1, 3.2}, {0, 4.7, 1.6}, dn, {.bis = 0}); m.caixa({5.6, 2.4, .1}, {0, 3.6, 3.15}, dn, {.bis = 0}); for (int s : {-1, 1}) m.caixa({.1, 2.4, 3.2}, {s * 2.6, 3.6, 1.6}, dn, {.bis = 0}); m.luz({0, 2.9, 2.5}, 34, "#FFD8A0", .15); m.caixa({3.6, .35, .07}, {0, 4.5, 1.9}, MC()); for (int i = 0; i < 5; i++) caixote(m, {-1.4 + i * .7, 4.45, 1.94}, {.5, .3, .32 + .08 * (i % 3)}, .1 * (i % 3 - 1));
  No* f = m.vazio(); f->move = [fecha](double q) { return lugar({0, 2.56, 1.78 + 1.5 * (1 - fecha(q))}); }; m.caixa({2.34, .07, 1.5}, {}, md, {.bis = .01, .pai = f}); vector<pair<V3, V3>> b; for (int i = 0; i < 8; i++) b.push_back({{2.3, .06, .05}, {0, -.05, -.62 + i * .18}}); m.juntas(b, tinta3("#256454", .6), {.pai = f}); if (aviso) { m.caixa({1.36, .05, .44}, {.42, -.11, .05}, tinta3("#FFF0D0", .7), {.bis = .01, .pai = f}); m.letreiro("FECHADO", {.42, -.15, .05}, 1.12, "#C82E2A", {.pai = f}); }
  m.contorna(m.caixa({4.3, .10, .78}, {0, 2.12, 3.2}, tinta3("#FFF0D0", .7), {.bis = .03}), 3.6); m.letreiro("COMPRO RATOS", {.0, 2.05, 3.2}, 3.8, "#8A2E2A");
  sobrado(m, {-7.4, 2.5, 0}, 0, 6.6, 6.6, "#8FD0C4", "#3A62A8"); sobrado(m, {7.4, 2.5, 0}, 0, 6.6, 7.1, "#C8B4EC", "#8A4A34"); sobrado(m, {14.1, 2.5, 0}, 0, 6.6, 6.7, "#F4A98C", "#2E7A6A"); m.caixa({44, 1.3, .16}, {0, 1.62, .02}, tinta3("#D8C8B4", .85), {.bis = .03, .eixo = 0}); palmeira(m, {-4.6, 9, 0}, 8.4, 3); palmeira(m, {4.4, 10, 0}, 9.2, 8); acucar(m, {-60, 230, -4}, 36);
}
inline double aberto(double) { return 0; }
inline double bate(double q) { double t = q - 765; return t < 0 ? .10 * suav((q - 745) / 12) : t < 5 ? .10 + .90 * (t / 5) * (t / 5) : 1 - .06 * std::exp(-(t - 5) * .35) * std::fabs(std::sin((t - 5) * .8)); }
inline void lugar_C(Mundo& m) { posto(m, aberto); auto t = MADE(); m.contorna(m.caixa({2.1, .8, .09}, {0, .62, .86}, t, {.bis = .02, .eixo = 0}), 3.6); for (int s : {-1, 1}) for (double y : {.30, .92}) m.caixa({.09, .09, .84}, {s * .95, y, .42}, t); moedas(m, {.62, .52, .905}, {{0, 0, 9}, {.13, .03, 5}, {-.13, .05, 13}, {.04, -.13, 4}, {.22, -.06, 7}}, 1.9); lupa(m, {-.62, .55, .91}, {-1.2, 0, .5}, 1.4); caixote(m, {-1.9, -.7, 0}, {.6, .45, .38}, .2); canteiro(m, {3.2, .4, 0}, 1.3, 7); }
inline void lugar_D(Mundo& m) { posto(m, aberto); poste(m, {-2.4, .4, 0}, 3.4); barril(m, {-1.9, 1.3, 0}); caixote(m, {5.6, -.9, 0}, {.6, .45, .38}, .2); lampiao(m, {5.6, -.9, .38}, {}, 1.1); canteiro(m, {2.6, -1.0, 0}, 1.3, 7); }
inline void lugar_E(Mundo& m) { posto(m, aberto); moedas(m, {.05, 1.95, 1.11}, {{0, 0, 7}, {.13, .03, 4}, {-.12, .05, 10}}, 1.4); caixote(m, {-2.2, .2, 0}, {.7, .5, .5}, .2); barril(m, {2.3, .9, 0}); }
inline void lugar_G(Mundo& m) { posto(m, bate, true); caixote(m, {.95, .75, 0}, {.8, .55, .42}, -.15); barril(m, {-2.2, 1.2, 0}); poste(m, {-3.0, .5, 0}, 3.4); }
/// quarto onde ele cria ratos
inline void lugar_F(Mundo& m) {
  m.ceu("ceu4_dia", {.amb = "#A8B4F0", .forca = .75, .chao = "#B08A70"}); m.sol({.5, .5, -.7}, 1.2, "#FFE0B0", 2); m.luz({.3, .2, 2.9}, 95, "#FFD090", .15, true); m.luz({-2.6, -1.6, 2.4}, 80, "#E8D8FF", .4); m.luz({2.8, -1.8, 2.2}, 70, "#FFE0B0", .4);
  auto pa = tinta3("#4E9A98", .85), rp = tinta3("#3E8482", .85), br = tinta3(BRANCO, .7), t = MADE(), jan = mat("#FFF0C8", {.emi = 1.1}); m.chapa(-6, -8, 6, 3.3, 0, TB("#E0B48C", 1.6)); m.caixa({12, .2, 4.4}, {0, 3.3, 2.2}, pa, {.bis = 0}); for (int s : {-1, 1}) m.caixa({.2, 12, 4.4}, {s * 4.2, -2, 2.2}, pa, {.bis = 0}); for (double x : passos(-4., 4.1, .55)) m.caixa({.05, .03, 4.4}, {x, 3.19, 2.2}, rp, {.bis = 0}); m.caixa({12, .06, .3}, {0, 3.17, .15}, br); m.caixa({12, 10, .1}, {0, -1, 4.3}, tinta3("#A8784E", .9), {.bis = 0});
  m.caixa({1.3, .1, 1.5}, {2.5, 3.18, 2.2}, jan, {.bis = 0}); m.juntas({{{.07, .14, 1.5}, {2.5, 3.14, 2.2}}, {{1.4, .14, .07}, {2.5, 3.14, 2.2}}, {{1.5, .14, .1}, {2.5, 3.14, 2.98}}, {{1.5, .22, .1}, {2.5, 3.12, 1.42}}, {{.1, .14, 1.6}, {1.8, 3.14, 2.2}}, {{.1, .14, 1.6}, {3.2, 3.14, 2.2}}}, br);
  moldura(m, {-.95, 3.12, 2.45}, .95, .75, .10); cama(m, {-2.9, 1.7, 0}, 0, "#C85A4A"); m.contorna(m.caixa({2.0, .75, .09}, {.35, 1.0, .80}, t, {.bis = .02, .eixo = 0}), 3.6); for (int s : {-1, 1}) for (double y : {.72, 1.28}) m.caixa({.09, .09, .78}, {.35 + s * .9, y, .39}, t); m.caixa({1.9, .34, .06}, {2.55, 2.9, 1.05}, t); caixote(m, {2.2, 2.6, 0}, {.8, .6, .55}, .1); caixote(m, {3.1, 2.4, 0}, {.8, .6, .7}, -.1); caixote(m, {3.0, .4, 0}, {.7, .6, .5}, .2); lampiao(m, {3.0, .4, .5}, {}, 1.2);
}
inline void lugar_H(Mundo& m) { rua(m, false, false); barril(m, {-1.9, 2.0, 0}); barril(m, {-1.2, 2.5, 0}); caixote(m, {1.8, 2.1, 0}, {.9, .7, .7}, .2); caixote(m, {1.6, 2.1, .7}, {.6, .5, .4}, -.1); capim(m, {{-1.35, -.35, 0}, {1.25, -.5, 0}}, {.26, .22}, 4); }
inline double coluna_h(double q) { double k = suav((q - 1021) / 34); return 2.7 * (1 - k) + .135 * k; }
inline void lugar_I(Mundo& m) { rua(m, false, true); bandeirinhas(m, 2.6, 5.0, -5, 5, 1); canteiro(m, {-3.2, .4, 0}, 1.4, 3); canteiro(m, {3.2, .2, 0}, 1.4, 9);
  auto vis = [](double q) { return q >= 972 && q < 1072; }; No* g = m.vazio({-1.35, .95, 0}); g->vis = vis; m.caixa({.95, .55, .12}, {0, 0, .06}, MC(), {.pai = g}); No* c = m.vazio({0, 0, .12}, g); c->move = [](double q) { return lugar({0, 0, .12}, {}, {1, 1, coluna_h(q) * min(1., salta(q - 972, 1, .3, .5))}); }; m.contorna(m.caixa({.62, .36, 1}, {0, 0, .5}, tinta3("#E23A34", .5), {.bis = 0, .pai = c}), 3.6); }
