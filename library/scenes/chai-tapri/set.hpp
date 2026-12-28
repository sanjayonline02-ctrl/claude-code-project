// CHAI TAPRI KA SET: har cheez library/objects ki alag file se aati hai, yahan sirf jagah tay hoti hai.
#pragma once
#include "../../objects/all.hpp"
const V3 SOL{.62, .42, -.60};
inline void tapri(Mundo& m) {
  m.ceu("ceu4_por", {.amb = "#8A86E8", .forca = .72, .rot = 40, .chao = "#C98A5A"}); m.sol(SOL, 5.2, "#FFD79A", 1.0);
  zameen(m); deewar(m, {1.95, 1.75, 0}); chhat(m, {-.72, .95, 0});
  maala(m, {-.70, .84, 2.60}, {.95, .84, 2.60}, .26, 34); maala(m, {.95, .84, 2.60}, {2.6, .84, 2.60}, .26, 34);
  takhti(m, {.70, 1.58, 2.02}); shelf(m, {1.05, 1.46, 1.36}); counter(m, {1.42, .62, 0}); bulb(m, {.22, 1.0, 2.25});
  for (int i = 0; i < 3; i++) kulhad(m, {1.30 + i * .15, .56, .895}); kulhad(m, {1.37, .60, 1.01});
  matka(m, {-.98, 1.30, 0}, 1.25); matka(m, {-1.42, 1.62, 0}, 1.0); petiLaaltern(m, {-.86, -1.05, 0});
  arvore(m, {-4.6, 13, 0}, 1.7, 14); arvore(m, {-9.5, 22, 0}, 2.0, 22); cerca(m, {-16, 9, 0}, {-1.5, 9, 0}); casa(m, {-8.0, 27, 0}, 1.1, .3);
}
