// MATKA: paani ka mitti ka matka. s = size.
#pragma once
#include "historia.hpp"
inline void matka(Mundo& m, V3 p, double s = 1) { m.torno({{.001, 0}, {.12 * s, 0}, {.25 * s, .14 * s}, {.26 * s, .24 * s}, {.13 * s, .38 * s}, {.12 * s, .43 * s}, {.17 * s, .47 * s}, {.10 * s, .47 * s}, {.001, .42 * s}}, p, mat("#B65A34", {.rug = .8}), {.n = 34}); }
