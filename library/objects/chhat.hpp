// CHHAT: do lakdi ke khambe, beam aur teen ki chhat. p = baayin khambe ka pair.
#pragma once
#include "historia.hpp"
inline void chhat(Mundo& m, V3 p) {
  auto md = MC(); for (double x : {0., 3.32}) m.caixa({.13, .13, 3.0}, p + V3(x, 0, 1.5), md, {.bis = .04, .eixo = 2});
  m.caixa({5.4, .16, .18}, p + V3(1.92, 0, 2.72), md, {.bis = .03, .eixo = 0});
  m.caixa({6.0, 2.6, .05}, p + V3(1.92, .40, 3.02), mtex("zinco", {.6, .6}, {.rug = .5, .esp = .5, .tinta = "#C8B8A8"}), {.r = {.16, 0, 0}, .bis = .01, .eixo = 1});
}
