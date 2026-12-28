// COUNTER: lakdi ka counter, 1.9 m chauda. p = zameen par beech.
#pragma once
#include "historia.hpp"
inline void counter(Mundo& m, V3 p) {
  m.contorna(m.caixa({1.9, .62, .07}, p + V3(0, 0, .86), TB("#E8B27A", 1.7), {.bis = .015, .eixo = 0}), 3.4);
  for (int i = 0; i < 7; i++) m.caixa({.255, .05, .80}, p + V3(-.80 + i * .265, -.26, .42), i % 2 ? TB("#D89A5E", 1.6) : TB("#E8B27A", 1.7), {.bis = .012, .eixo = 2});
}
