// DEEWAR: eent ki deewar, neeche neeli patti. p = zameen par beech.
#pragma once
#include "historia.hpp"
inline void deewar(Mundo& m, V3 p, double larg = 5.2) {
  m.caixa({larg, .22, 3.3}, p + V3(0, 0, 1.65), mtex("tijolo", {.55, .55}, {.alt = "tijolo", .fb = .6, .rug = .9, .tinta = "#F0A878", .mul = 1.25}), {.bis = .02, .eixo = 0});
  m.caixa({larg, .10, .80}, p + V3(0, -.15, .40), mat("#2E9A9A", {.rug = .6}), {.bis = .02, .eixo = 0});
}
