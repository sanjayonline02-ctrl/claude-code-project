// SHELF: lakdi ka takhta aur us par 5 bharniyan. p = takhte ka beech.
#pragma once
#include "historia.hpp"
#include "bharni.hpp"
inline void shelf(Mundo& m, V3 p) {
  m.caixa({1.7, .30, .06}, p, TB("#E8B27A", 1.7), {.bis = .01, .eixo = 0}); const char* cor[5] = {"#F4B63A", "#E86A8A", "#8AC45A", "#F2D8A0", "#E8803A"};
  for (int i = 0; i < 5; i++) bharni(m, p + V3(-.65 + i * .33, -.02, .03), cor[i], .95);
}
