// SHOTS: q = second * 30 (video 24 fps ho tab bhi). Functions me hamesha double q.
#pragma once
#include "../../base/camera.hpp"
#include "../../objects/maidan.hpp"
#include "../../characters/kaiser.hpp"
#include "../../characters/referee.hpp"
#include "../../props/khel.hpp"
const V3 SOL{.45, .55, -.72};
inline void maidanSet(Mundo& m) { m.ceu("ceu4_dia", {.amb = "#93A8F4", .forca = .85, .chao = "#9AB070"}); m.sol(SOL, 4.4, "#FFEBC8", 1.1); maidan(m, 2.6, "#4AA048", "#66BC54"); for (int i = 0; i < 6; i++) arvore(m, {-9. + i * 3.6, 13. + (i % 2) * 3, 0}, 1.0 + .15 * (i % 3), 11 + i); ghaas(m, -2.6, 2.6, -1.4, 1.2, 240, 9); }

// ================= A. Hero khada hai, frame 30 par hairaan
inline void cA(Quadro& Q, double q) {
  Mudra p = P0(q); bhav(p, q, "ghamand", 30, "hairaan"); p.jhapak = jhap(q, {14});
  haath(p, {-.70, -1.20}, {-.34, -.92}, {.70, -1.20}, {.34, -.92});                    // kamar par haath
  haath(p, {-.62, -1.42}, {-.62, -1.90}, {.62, -1.42}, {.62, -1.90}, mola1(q, 30));     // hairaani me upar
  rakho3(Q, q, {0, .2, 0}, .50, kaiser, p);
}
// ================= B. Referee, frame 95 par red card
inline void cB(Quadro& Q, double q) {
  Mudra p = P0(q, 1); if (q < 115) bhav(p, q, "shak", 95, "gussa"); else bhav(p, q, "gussa", 120, "dahad"); ghumao(p, .8);
  haath(p, {-.66, -1.18}, {-.34, -.92}, {.70, -1.42}, {.86, -1.86}, mola1(q, 95)); if (q >= 95) p.D = [](Canvas& c, V2 h) { lalCard(c, h, 1.2, 6); };
  rakho3(Q, q, {0, .2, 0}, .50, referee, p);
}
inline vector<Clipe> planos() {
  Tons t{.csombra = "#2E4A5A", .esc = "#5A7A9A", .luz = "#FFF0C8", .ar = {"#D8E8FF", 14, 120, .30}, .florada = .22, .vinheta = .18, .ganho = {1.06, 1.06, 1.05}};
  auto C = [&](const char* n, int a, int b, auto f, vector<Nazar> N, vector<Tranco> tr = {}) { return Clipe{.nome = n, .q0 = a, .q1 = b, .cam = raah(a, b, N), .mac = .5, .sol = SOL, .tons = t, .treme = std::move(tr), .mundo = maidanSet, .cena = f}; };
  // Nazar: {pahunchne ka frame, kitne frame lage, camera kahan, kahan dekhe, lens}. Har clip cut ke 9 frame aage-peeche tak.
  return {
    C("A", 0, 84, cA, {{0, 0, {-1.9, -3.4, 1.7}, {0, .2, .95}, 1040}, {32, 46, {-.40, -1.95, 1.10}, {0, .2, 1.04}, 1120}, {82, 58, {.35, -1.35, 1.12}, {0, .2, 1.10}, 1160}}),
    C("B", 66, 150, cB, {{0, 0, {-.9, -2.7, .60}, {0, .2, .90}, 1040}, {97, 44, {.10, -1.75, .85}, {.05, .2, 1.08}, 1110}, {162, 72, {.60, -1.30, 1.12}, {.06, .2, 1.14}, 1150}}, {{96, .014, 5}})};
}
inline vector<Emenda> badlaav() { return {{"A", "B", 75, 1, 0, "tronco"}}; }
