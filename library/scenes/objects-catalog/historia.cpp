// OBJECT CATALOG: har object akela, saade stage par. Render: sh library/render.sh sheets-objects
#include "historia.hpp"
#include "../../objects/all.hpp"
#include "../../props/ketli.hpp"
#include "../../props/kulhad_haath.hpp"
#include "../../props/dhaar.hpp"
#include "../../props/bhaap.hpp"
Historia historia() {
  Tons t{.csombra = "#5A2A4A", .esc = "#7A4A78", .luz = "#FFDCA0", .florada = .15, .vinheta = .12}; Historia h{.nq = 1};
  auto P = [&](const char* n, V3 pos, V3 alvo, double lente, function<void(Mundo&)> f, function<void(Quadro&, int)> c = [](Quadro&, int) {}) {
    double foco = tam(alvo - pos); h.clipes.push_back({.nome = n, .q0 = 0, .q1 = 0, .cam = {{0, pos, alvo, lente}}, .sol = V3(.55, .62, -.62), .tons = t, .fo = {{0, foco}}, .mundo = [f](Mundo& m) { m.ceu("ceu4_por", {.amb = "#B8B4F0", .forca = .55, .rot = 40, .chao = "#E8C8A0"}); m.sol(V3(.55, .62, -.62), 3.0, "#FFE2B4", 1); m.chapa(-40, -20, 40, 60, 0, mat("#C9A27C", {.rug = .9})); f(m); }, .cena = c}); };
  P("matka", {-.5, -2.0, 1.0}, {0, 0, .26}, 1900, [](Mundo& m) { matka(m, {0, 0, 0}, 1.25); });
  P("kulhad", {-.12, -.55, .32}, {0, 0, .06}, 2100, [](Mundo& m) { kulhad(m, {0, 0, 0}); });
  P("bharni", {-.25, -1.05, .5}, {0, 0, .15}, 1800, [](Mundo& m) { bharni(m, {0, 0, 0}, "#F4B63A"); });
  P("maala", {-.2, -2.2, 1.1}, {0, 0, 1.0}, 1150, [](Mundo& m) { maala(m, {-.8, 0, 1.25}, {.8, 0, 1.25}, .28, 34); });
  P("takhti", {-.4, -2.3, 1.3}, {0, 0, 1.1}, 1350, [](Mundo& m) { takhti(m, {0, 0, 1.1}); });
  P("shelf", {-.5, -2.6, 1.3}, {0, 0, 1.0}, 1250, [](Mundo& m) { shelf(m, {0, 0, .9}); });
  P("counter", {-1.0, -3.0, 1.7}, {0, 0, .45}, 1350, [](Mundo& m) { counter(m, {0, 0, 0}); });
  P("bulb", {-.1, -1.5, 1.25}, {0, 0, 1.35}, 1600, [](Mundo& m) { bulb(m, {0, 0, 1.3}); });
  P("peti", {-.7, -2.0, 1.2}, {0, 0, .45}, 1500, [](Mundo& m) { petiLaaltern(m, {0, 0, 0}); });
  P("deewar", {-2.0, -6.5, 2.0}, {0, 0, 1.6}, 1000, [](Mundo& m) { deewar(m, {0, 0, 0}); });
  P("chhat", {-2.4, -7.0, 1.8}, {0, 0, 1.6}, 950, [](Mundo& m) { chhat(m, {-1.66, 0, 0}); });
  P("zameen", {0, -3, 1.5}, {0, 6, .6}, 950, [](Mundo& m) { zameen(m); });
  auto D = [&](const char* n, V2 meio, double k, function<void(Canvas&)> f) { P(n, {0, -4, 1.2}, {0, 0, 1.0}, 1500, [](Mundo&) {}, [=](Quadro& Q, int) { Q.pinta([&](Canvas& c) { c.translate(540, 960); c.scale(k); c.translate(-meio.x, -meio.y); f(c); if (string(n) != "bhaap") bahar(c); }); }); };
  D("ketli", {.05, .35}, 900, [](Canvas& c) { ketli(c, {0, 0}, 0); }); D("kulhad_haath", {0, 0}, 1500, [](Canvas& c) { kulhadHaath(c, {0, 0}); });
  D("dhaar", {.05, -.55}, 700, [](Canvas& c) { dhaar(c, {0, -1.1}, {.1, 0}, 0); kulhadHaath(c, {.1, 0}); chheente(c, {.1, 0}, .3); });
  D("bhaap", {0, -.2}, 1200, [](Canvas& c) { kulhadHaath(c, {0, 0}); bahar(c); bhaap(c, {0, .02}, .5); }); return h;
}
