// KULHAD (3D): mitti ka kulhad. p = neeche ka beech, s = size.
#pragma once
#include "historia.hpp"
inline void kulhad(Mundo& m, V3 p, double s = 1) { static const Tinta t = mat("#C8693A", {.rug = .85}); m.torno({{.001, 0}, {.040 * s, 0}, {.058 * s, .10 * s}, {.062 * s, .115 * s}, {.050 * s, .115 * s}, {.045 * s, .09 * s}, {.001, .085 * s}}, p, t, {.n = 22}); }
