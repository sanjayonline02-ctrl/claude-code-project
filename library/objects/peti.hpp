// PETI: lakdi ki peti, upar laaltern aur kulhad (lens ke paas rakhne ke liye). Peti aur laaltern engine ke apne objects hain.
#pragma once
#include "historia.hpp"
#include "kulhad.hpp"
inline void petiLaaltern(Mundo& m, V3 p) { caixote(m, p, {.52, .40, .52}, .15); lampiao(m, p + V3(-.06, 0, .52), {}, .9, 14); kulhad(m, p + V3(.14, -.09, .52), 1.25); }
