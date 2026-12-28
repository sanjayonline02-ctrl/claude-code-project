// BHARNI: kaanch ki bharni, laal dhakkan. cor = andar ki cheez ka rang.
#pragma once
#include "historia.hpp"
inline void bharni(Mundo& m, V3 p, const string& cor, double s = 1) {
  m.torno({{.001, 0}, {.10 * s, 0}, {.115 * s, .03 * s}, {.115 * s, .20 * s}, {.08 * s, .245 * s}, {.001, .245 * s}}, p, mat(cor, {.rug = .16, .esp = .9}), {.n = 26});
  m.torno({{.001, .24 * s}, {.092 * s, .24 * s}, {.092 * s, .29 * s}, {.001, .30 * s}}, p, mat("#D8342E", {.rug = .35, .esp = .6}), {.n = 26});
}
