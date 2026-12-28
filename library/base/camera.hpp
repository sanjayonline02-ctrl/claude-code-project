// CAMERA RAAH: lagataar chalta camera (guide: paullabs.github.io/historias-em-codigo/movimento.md).
// jagah(q) = shuruaat + behaav * q + har chaal ka farq * curve. Chaalein ek doosre par chadhti hain, isliye camera kabhi nahi rukta.
//   raah(0, 233, { {0, 0, {-2,-4,3}, {0,0,1}, 1000}, {34, 48, {-.5,-2,1}, {0,0,1}, 1100}, ... })
// Nazar: kab = is frame par PAHUNCHNA hai (zaroori shabd), dura = kitne frame lagte hain. Agli chaal pichhli ke khatam hone se 9 se 39 frame pehle shuru karo.
#pragma once
#include "historia.hpp"
struct Nazar { double kab, dura; V3 pos, alvo; double lente; double giro = 0; Bez c = SUAVE; };
inline vector<Chave> raah(int q0, int q1, const vector<Nazar>& N, V3 behaav = {.0008, 0, .0002}) {
  vector<Chave> K; for (int q = q0 - 90; q <= q1 + 90; q++) { V3 p = N[0].pos + behaav * double(q - q0), a = N[0].alvo; double l = std::log(N[0].lente), g = N[0].giro; for (size_t i = 1; i < N.size(); i++) { double u = bez((q - N[i].kab + N[i].dura) / N[i].dura, N[i].c); p = p + (N[i].pos - N[i - 1].pos) * u; a = a + (N[i].alvo - N[i - 1].alvo) * u; l += (std::log(N[i].lente) - std::log(N[i - 1].lente)) * u; g += (N[i].giro - N[i - 1].giro) * u; } K.push_back({double(q), p, a, std::exp(l), g}); } return K;
}
