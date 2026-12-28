// TAKHTI: hari board par 3D likhai. Text badal sakte ho.
#pragma once
#include "historia.hpp"
inline void takhti(Mundo& m, V3 p, const string& likha = "GARAM CHAI") { m.contorna(m.caixa({1.36, .06, .42}, p, mat("#1F5E4A", {.rug = .8}), {.bis = .02, .eixo = 0}), 3.6); m.letreiro(likha, p + V3(0, -.05, 0), 1.16, "#FFE9A8", {}, .30); }
