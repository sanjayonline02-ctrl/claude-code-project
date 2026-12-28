// 8 shots, har ek 1 se 2 second. Har shot me naya expression, naya pose, naya camera move.
#pragma once
#include "set.hpp"
#include "../../characters/amma.hpp"
#include "../../characters/chhotu.hpp"
#include "../../characters/bhola.hpp"
const int CORTE[] = {0, 45, 87, 141, 180, 222, 264, 303, 361};   // har shot ka pehla frame
// 1. Chhotu kood kar aata hai: khush
inline void cena1(Quadro& Q, int q) {
  Mudra p = P0(q); double k = sobe(q, 0, 15), sa = q < 15 ? std::fabs(std::sin(q * .42)) * .10 : 0; bhav(p, q, "shaant", 14, "khush"); p.jhuk += 12 * (1 - k); double u = mola1(q, 14), on = .10 * std::sin(q * .55); p.hE = mist({-.55, -1.05}, {-.62, -1.92 + on}, u); p.kE = mist({-.45, -1.15}, {-.72, -1.45}, u); p.hD = mist({.55, -1.05}, {.62, -1.92 - on}, u); p.kD = mist({.45, -1.15}, {.72, -1.45}, u); p.tx = .10; p.jhapak = jhap(q, {30});
  poe(Q, q, V3(-2.3 + 2.0 * k, .05, sa + .10 * std::max(0., std::sin((q - 14) * .28)) * (q > 14 && q < 26)), .47, chhotu, p);
}
// 2. Amma: shak
inline void cena2(Quadro& Q, int q) { Mudra p = P0(q); bhav(p, q, "shaant", 52, "shak"); double u = mola1(q, 52); for (auto& a : p.b.a) a.gx = -std::fabs(a.gx); std::swap(p.b.b[0], p.b.b[1]); std::swap(p.b.a[0], p.b.a[1]); p.tilt += -9 * u; p.tx = .02 - .10 * u; p.hD = mist({.40, -.86}, {.36, -1.72}, u); p.kD = mist({.62, -1.10}, {.66, -1.30}, u); p.jhapak = jhap(q, {47}); poe(Q, q, V3(.10, .02, 0), .50, amma, p); }
// 3. Amma upar se dhaar daalti hain: ghamand. Peeche Chhotu dekh raha hai
inline Mudra chhotu_dekhe(double q) { Mudra p = P0(q, 2); bhav(p, q, "shaant", 100, "hairaan"); for (auto& a : p.b.a) a.gx = .8, a.gy = -.6; double u = mola1(q, 100); p.hE = mist({-.40, -.90}, {-.47, -1.72}, u); p.kE = mist({-.52, -1.12}, {-.60, -1.34}, u); p.hD = mist({.40, -.90}, {.47, -1.72}, u); p.kD = mist({.52, -1.12}, {.60, -1.34}, u); p.tx = .10; return p; }
inline void cena3(Quadro& Q, int q) {
  Mudra p = P0(q); bhav(p, q, "shaant", 96, "ghamand"); double u = mola1(q, 90, .30); p.ketli = true; p.dhaar = limita(mola1(q, 95, .3), 0., 1.05); p.hD = mist({.86, -2.10}, {.62, -3.20 + .03 * std::sin(q * .3)}, u); p.kD = mist({.70, -1.45}, {.86, -2.10}, u); p.tilt += -5 * u; p.tx = .07;
  poe(Q, q, V3(-.50, .80, 0), .46, chhotu, chhotu_dekhe(q)); poe(Q, q, V3(.10, .02, 0), .50, amma, p);
}
// 4. Chhotu closeup: hairaan
inline void cena4(Quadro& Q, int q) { Mudra p = P0(q); bhav(p, q, "shaant", 146, "hairaan"); double u = mola1(q, 146); for (auto& a : p.b.a) a.gx = .45 * std::sin(q * .16), a.gy = -.7; p.hE = mist({-.40, -.90}, {-.56, -1.90}, u); p.kE = mist({-.52, -1.12}, {-.70, -1.42}, u); p.hD = mist({.40, -.90}, {.56, -1.90}, u); p.kD = mist({.52, -1.12}, {.70, -1.42}, u); p.tx = .04; p.tilt += 6 * u; poe(Q, q, V3(-.35, .10, .10 * std::max(0., std::sin((q - 146) * .35)) * (q < 155)), .47, chhotu, p); }
// 5. Bhola doodhwala: jalan
inline void cena5(Quadro& Q, int q) { Mudra p = P0(q); bhav(p, q, "shaant", 192, "jalan"); double k = sobe(q, 180, 12), u = mola1(q, 192); p.jhuk += 9 * (1 - k) + 5 * u; p.tilt += 7 * u; p.tx = .10; p.hE = mist({-.50, -.95}, {.16, -1.18}, u); p.kE = mist({-.62, -1.20}, {-.52, -1.02}, u); p.hD = mist({.50, -.95}, {-.14, -1.10}, u); p.kD = mist({.62, -1.20}, {.54, -.98}, u); poe(Q, q, V3(-1.9 + 1.45 * k, .15, 0), .50, bhola, p); }
// 6. Chhotu ke haath me kulhad: laalach
inline void cena6(Quadro& Q, int q) { Mudra p = P0(q); bhav(p, q, "khush", 231, "laalach"); double u = mola1(q, 226, .3); p.prop = 1; double y = -1.02 - .16 * u; p.hE = {-.15, y}; p.kE = {-.46, y + .06}; p.hD = {.15, y}; p.kD = {.46, y + .06}; p.tx = 0; p.tilt += 5 * std::sin(q * .22); poe(Q, q, V3(-.20, .05, 0), .47, chhotu, p); }
// 7. Pehla ghoont: jal gaya
inline void cena7(Quadro& Q, int q) { Mudra p = P0(q); bhav(p, q, "laalach", 270, "jal_gaya"); double u = mola1(q, 270), tr = q > 270 ? .018 * std::sin(q * 2.6) : 0, f = .16 * std::sin(q * .9); p.hE = mist({-.15, -1.30}, {-.60, -1.62 + f}, u); p.kE = mist({-.46, -1.1}, {-.62, -1.16}, u); p.hD = mist({.15, -1.30}, {.60, -1.62 - f}, u); p.kD = mist({.46, -1.1}, {.62, -1.16}, u); p.tx = 0; poe(Q, q, V3(-.20 + tr, .05, .13 * std::max(0., std::sin((q - 270) * .30)) * (q > 270 && q < 281)), .47, chhotu, p); if (q >= 270) Q.brilho(540, 760, 420, "#FF4A2A", .16 * std::exp(-(q - 270) * .08)); }
// 8. Teeno: thahaka, udaas, ghamand
inline void cena8(Quadro& Q, int q) {
  Mudra a = P0(q), b = P0(q, 2), d = P0(q, 4); bhav(a, q, "hairaan", 309, "thahaka"); bhav(b, q, "jal_gaya", 318, "udaas"); bhav(d, q, "jalan", 312, "khush"); double h = std::sin(q * .75); a.dab += .03 * h; a.jhuk += 4 * mola1(q, 309); a.hE = {-.10, -1.02}; a.kE = {-.60, -1.05}; a.hD = {.12, -.96}; a.kD = {.60, -1.05}; b.hE = {-.36, -.92}; b.hD = {.36, -.92}; b.tilt += 10 * mola1(q, 318); d.dab += .025 * std::sin(q * .8 + 1); d.hD = mist({.50, -.95}, {.86, -1.72 + .05 * h}, mola1(q, 312)); d.kD = {.74, -1.20}; d.hE = {-.50, -1.0};
  poe(Q, q, V3(-.86, .42, 0), .48, bhola, d); poe(Q, q, V3(.40, .10, 0), .49, amma, a); poe(Q, q, V3(-.22, -.18, 0), .43, chhotu, b);
}
inline vector<Clipe> planos() {
  Tons t{.csombra = "#5A2A4A", .esc = "#7A4A78", .luz = "#FFDCA0", .ar = {"#F2B08A", 14, 260, .40}, .florada = .24, .vinheta = .18, .ganho = {1.10, 1.08, 1.06}};
  auto P = [&](const char* n, int i, vector<Chave> cam, double foco, function<void(Quadro&, int)> f) { return Clipe{.nome = n, .q0 = CORTE[i], .q1 = CORTE[i + 1] - 1, .cam = std::move(cam), .sol = SOL, .tons = t, .fo = {{0, foco}, {400, foco}}, .mundo = tapri, .cena = std::move(f)}; };
  vector<Clipe> C = {
    P("S1", 0, {{0, {-1.1, -3.0, .70}, {-.9, .4, .95}, 1050}, {15, {-.55, -2.1, .85}, {-.25, .4, 1.02}, 1150}, {44, {-.30, -1.80, .95}, {-.22, .4, 1.04}, 1190}}, 2.0, cena1),
    P("S2", 1, {{45, {.75, -2.3, 1.30}, {.12, .3, 1.15}, 1100}, {58, {.40, -1.45, 1.22}, {.10, .3, 1.18}, 1200}, {86, {.12, -1.28, 1.16}, {.10, .3, 1.17}, 1240}}, 1.5, cena2),
    P("S3", 2, {{87, {.10, -2.0, .75}, {.25, .4, .80}, 1080}, {102, {.02, -2.02, 1.12}, {.24, .4, 1.20}, 1120}, {140, {-.16, -1.92, 1.22}, {.22, .4, 1.24}, 1150}}, 2.05, cena3),
    P("S4", 3, {{141, {-.9, -2.2, 1.5}, {-.35, .3, 1.0}, 1080}, {150, {-.48, -1.15, 1.00}, {-.35, .3, 1.02}, 1220}, {179, {-.34, -1.00, .92}, {-.35, .3, 1.04}, 1260}}, 1.2, cena4),
    P("S5", 4, {{180, {-1.5, -2.2, .8}, {-.7, .3, 1.0}, 1080}, {194, {-.75, -1.70, 1.02}, {-.42, .3, 1.10}, 1180}, {221, {-.45, -1.45, 1.12}, {-.40, .3, 1.12}, 1220}}, 1.75, cena5),
    P("S6", 5, {{222, {-.2, -1.25, .55}, {-.2, .3, .55}, 1150}, {236, {-.10, -1.35, .80}, {-.2, .3, .92}, 1180}, {263, {-.26, -1.22, .90}, {-.2, .3, .94}, 1220}}, 1.35, cena6),
    P("S7", 6, {{264, {-.1, -1.2, 1.05}, {-.2, .3, .95}, 1250}, {275, {-.35, -1.62, .82}, {-.2, .3, .98}, 1150}, {302, {-.18, -1.40, .86}, {-.2, .3, 1.0}, 1190}}, 1.55, cena7),
    P("S8", 7, {{303, {-.2, -1.7, 1.0}, {-.15, .4, 1.0}, 1150}, {318, {-.25, -2.75, 1.10}, {-.18, .4, 1.06}, 1090}, {360, {.10, -2.95, 1.22}, {-.16, .4, 1.08}, 1090}}, 2.9, cena8)};
  C[6].treme = {{270, .035, 6}}; return C;
}
