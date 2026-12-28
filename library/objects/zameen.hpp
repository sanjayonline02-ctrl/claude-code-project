// ZAMEEN: laal mitti ki zameen, kankad, door ki pahadi.
#pragma once
#include "historia.hpp"
inline void zameen(Mundo& m) {
  m.chapa(-60, -12, 60, 160, 0, chao4({"#8A5A3A", "#B47E4C", "#D8A468", "#F0C88C"}, {.nevoa = {"#F0A878", 30, 300, .7}})); serra(m, "#A0608A", 500, 40, 0, 360, 4);
  Sorte r(3); vector<V3> P; vector<double> t; for (int i = 0; i < 520; i++) P.push_back({r.entre(-4, 3), r.entre(-2, 6), -.004}), t.push_back(r.entre(.008, .035)); pedras(m, P, t, 3, {.pal = {"#B8623C", "#D98A58", "#8A4432", "#E6AA78"}});
}
