// som.hpp : musica (maxixe, Rio 1904) e efeitos. Cada efeito cai no quadro em que a imagem mostra a acao.
#pragma once
#include <som.hpp>
namespace audio {
inline Som guincho(int i, double k = 1) { return norm(junta(estalo(2300 * k + 170 * (i % 3), 3500 * k, .06), estalo(2600 * k, 3300 * k + 120 * (i % 4), .05))); }
inline Som corno(const char* nt, double d) { return norm(metal_(mid(nt), d, 1, {})); }
inline void efeitos(Efeitos& X) {
  // ambiente de cada lugar
  X.amb(gente_(4.4, 18, 1), 0, 122, -34); X.amb(norm(vento(5.6, 2)), 116, 278, -30); X.amb(gente_(5.2, 20, 3), 270, 424, -33); X.amb(gente_(6.8, 24, 4), 416, 614, -32); X.amb(gente_(3.8, 16, 5), 684, 768, -33); X.amb(norm(vento(5.2, 6)), 786, 942, -34); X.amb(gente_(7.8, 26, 7), 934, 1169, -32);
  // trocas de cena: o objeto passa rente a lente
  { int i = 0; for (int q : {119, 274, 420, 514, 610, 687, 790, 937}) { double l = i % 2 ? 1 : -1; X(passa(.50, .26, 320, 1900, .7, i++), q - 8, -11, .3 * l); } }
  // A: corneta, ratos na gaiola, ratos correndo
  { int i = 0; const char* N[4] = {"G4", "C5", "E5", "G5"}; for (int q : {4, 16, 29, 42}) X(corno(N[i], i == 3 ? .55 : .28), q, i < 2 ? -6 : -8, .25), i++; } for (int i = 0; i < 5; i++) X(tinido(1700 + 90 * i, .12, i), 8 + i * 13, -24, -.3); { int i = 0; for (int q : {68, 80, 92, 104, 113}) X(guincho(i++), q, -15, .5 - .2 * i); } for (int i = 0; i < 16; i++) X(passo(i, 420), 68 + i * 3, -25, .4 - .04 * i);
  // B: 1904, tosse da cidade, rato aparece
  X(sino(48, 3.2), 135, -12); X(sino(48, 3.0), 180, -16); X(crepita(4.6, 40, 3, 5, 500, 5000), 122, -27, -.4); X(guincho(1), 206, -14, .5); X(espanto(.8, 4), 222, -11); X(pop(700, 1700), 222, -14, .2); for (int i = 0; i < 14; i++) X(passo(i, 420), 208 + i * 4, -23, .6 - .08 * i);
  // C: moedas e risos
  X(pop(420, 1100), 284, -17); X(guincho(2, .9), 300, -15, -.2); X(zunido(.22), 306, -17); X(brilho_({"C6", "E6", "G6"}), 332, -14); for (int i = 0; i < 9; i++) X(moeda(.6, 2900 + 130 * (i % 4), i), 346 + i * 2, -11 - i % 3, .2);
  for (int i = 0; i < 4; i++) X(risada(1.7, i, 140 + 38 * i, .165), 362 + i * 3, -7 - i, i % 2 ? .45 : -.45);
  // D: fila e dinheiro
  for (int i = 0; i < 12; i++) X(passo(i, 190), 440 + i * 3, -19, .6 - .08 * i); { int i = 0; for (int q : {432, 449, 463, 500}) X(guincho(i++, 1.05), q, -16, .4 - .2 * i); } X(sino(88, .9), 484, -12); for (int i = 0; i < 10; i++) X(moeda(.5, 3000 + 110 * (i % 4), i), 497 + i * 2, -12 - i % 3, .1);
  // E: cera pingando, papelao
  X(pop(500, 1300), 537, -12); for (int i = 0; i < 9; i++) X(estalo(900 - 40 * (i % 3), 340, .06), 534 + i * 9, -15 - i % 2, -.35); X(assobio_cai(.8, 900, 380), 541, -21, -.3); X(espanto(.6, 6, 6), 546, -18); X(papel(.45, 3), 566, -14, .5); X(papel(.35, 5), 584, -14, .4); X(pop(420, 1100), 588, -12); X(gemido(.45, 170, 1.3, 2), 594, -12);
  // F: casa cheia de ratos
  for (int i = 0; i < 13; i++) X(guincho(i, .85 + .06 * (i % 5)), 614 + i * 6, -15 - i % 3, -.6 + .1 * (i * 5 % 13)); for (int i = 0; i < 18; i++) X(passo(i, 460), 612 + i * 4, -27, i % 2 ? .5 : -.5); { const char* N[4] = {"E6", "G6", "A6", "C7"}; for (int i = 0; i < 4; i++) X(brilho_({N[i]}, .04, .7), 660 + i * 6, -14, i % 2 ? .3 : -.3); }
  // G: desconfia e fecha a janela (a chapa encosta no quadro 770)
  X(pop(380, 900), 700, -12); X(rolar(.20, 2, 200, 900), 764, -14); X(baque(.9, 48, 3), 770, 0); X(madeira(190, .5, 4), 770, -3); X(tinido(900, .5, 2), 770, -11); for (int i = 0; i < 4; i++) X(madeira(260 + 30 * i, .18, i), 774 + i * 4, -13 - 3 * i); X(espanto(.6, 9, 8), 771, -14, -.2); X(guincho(3), 782, -15, .4);
  // H: pulgas
  for (int i = 0; i < 22; i++) X(clique(.04, 2600, 8000, .003, i), 794 + i * 5, -21, -.4 + .07 * (i % 12)); X(zunido(.3, 700, 2600), 826, -14); X(tinido(2100, .6, 3), 832, -12); X(boing(.5, 210, 15), 838, -13); X(boing(.4, 250, 15), 858, -16); X(guincho(1, .9), 812, -15);
  { int i = 0; for (int q : {885, 889, 893, 898, 903}) X(baforada(.18, i) + .5 * pop(420 + 60 * i, 1200), q, -7, -.4 + .2 * i), i++; } for (int i = 0; i < 5; i++) X(pop(900 + 120 * i, 2000), 915 + i * 2, -15, -.2 + .1 * i);
  // I: a barra de 1903 cai para 1909, aplauso, confete, botoes
  X(rolar(.35, 4, 60, 300), 970, -14, -.3); X(baque(.5, 60, 5), 978, -10, -.3); X(assobio_cai(1.1, 1500, 330), 1021, -13, -.3); X(baque(.5, 70, 6), 1055, -8, -.3); X(aplauso(2.9, 1, 45), 950, -19); X(aplauso(4.4, 2, 110), 1036, -11); X(viva(2.0, 3), 1042, -12); X(viva(1.6, 4), 1112, -15); for (int q : {1044, 1100}) X(norm(clique(.25, 300, 7000, .02, q) + baforada(.25, q)), q, -8);
  { int i = 0; for (int q : {1076, 1092, 1108}) { X(pop(380 + 90 * i, 1100 + 200 * i), q + 1, -6); X(clique(.08, 1800, 7000, .006, i), q + 2, -14); i++; } } X(sino(84, 1.6), 1112, -11); X(brilho_(), 1118, -14);
}
inline void som(Mesa& M) {
  M.pancadas = {{770, 7, .7}, {346, 3, .3}, {1044, 3, .3}}; M.cam = -40; efeitos(M.X);
  { // pedido do dono: efeitos a 30% da voz (voz -16 LUFS, efeitos -26,5). A pista A nao e renivelada pela mesa
    double L = lufs(M.X.P.a), g = db(-26.5 - M.ambiente - L); auto passa_ = [&](Som& de, Som& para) { for (size_t i = 0; i < para.a.size(); i++) { para.a[i] += de.a[i] * g; para.b[i] += de.b[i] * g; } std::fill(de.a.begin(), de.a.end(), 0.); std::fill(de.b.begin(), de.b.end(), 0.); }; passa_(M.X.P.a, M.X.A.a); passa_(M.X.P.r, M.X.A.r); }
  auto& m = M.musica(16, 2); struct Ac { const char *b, *q, *a; }; const Ac C{"C2", "G2", "E4 G4 C5"}, G{"G2", "D2", "F4 G4 B4"}, F{"F2", "C2", "F4 A4 C5"}, A7{"A2", "E2", "E4 G4 C#5"}, D7{"D2", "A2", "F#4 A4 C5"}, Am{"A2", "E2", "E4 A4 C5"}, Dm{"D2", "A2", "F4 A4 D5"}, E7{"E2", "B2", "E4 G#4 D5"};
  // maxixe: baixo 1 e 2, cavaquinho na sincopa curta-longa-curta, ganza
  auto maxixe = [&](double b0, const vector<Ac>& L, double g = 0) { for (size_t i = 0; i < L.size(); i++) { double b = b0 + i * 2; m.toca("baixo", baixo, b, L[i].b, .7, .85, -12 + g); m.toca("baixo", baixo, b + 1, L[i].q, .6, .8, -13 + g); int k = 0; for (double s : {.25, .75, 1.25, 1.5, 1.75}) m.ac("dedo", banjo, b + s, L[i].a, .22, como(k % 2 ? .7 : .85, -20 + g, .25)), k++; for (int j = 0; j < 8; j++) m.toca("perc", ganza, b + j * .25, {}, 0, como(j % 4 == 0 || j % 4 == 3 ? .9 : .5, -22 + g, -.3).sem(j % 5)); m.toca("perc", bumbo, b, {}, 0, .7, -16 + g); m.toca("perc", bumbo, b + 1.5, {}, 0, .5, -18 + g); m.toca("perc", bloco, b + .75, {}, 0, como(.7, -22 + g, .3).hz(1300)); } };
  // A
  maxixe(0, {C, G, C, G}); m.mel("dedo", piano, 3.5, "G4:.25 C5:.25 E5:.25 G5:.5! E5:.25 F5:.25 D5:.5! B4:.25 G4:.25 C5:.75!", como(1, -13, -.15));
  // B: menor, sinos, tremolo
  double b = m.b(122); { const char* L[] = {"A1", "A1", "F1", "F1", "E1"}; const char* H[] = {"A3 C4 E4", "A3 C4 E4", "F3 A3 D4", "F3 A3 D4", "E3 G#3 D4"}; for (int i = 0; i < 5; i++) { m.toca("cordas", arco, b + i * 1.88, string(L[i][0] == 'A' ? "A2" : L[i][0] == 'F' ? "F2" : "E2"), 1.9, como(.9, -13).at(.2).so(.3).corte(1600)); m.ac("cordas", arco, b + i * 1.88, H[i], 1.9, como(.7, -19).trem(9).at(.3).so(.25).corte(2600)); } } m.mel("sopro", fagote, b, "A3:1 G#3:.5 A3:.5 C4:1.5 B3:.5 D4:1 C4:.5 B3:.5", como(.9, -14, -.15)); m.ac("sopro", metal_, m.b(222), "A3 D#4 F#4", .6, como(.9, -16));
  // C: o doutor, pizzicato; depois a galera ri junto
  b = m.b(280); { const char* L[] = {"C4", "G3", "E4", "G3", "F4", "A3", "G4", "B3"}; for (int i = 0; i < 11; i++) { m.toca("dedo", pizz, b + i * .5, L[i % 8], .35, como(.9, -9, i % 2 ? .2 : -.2)); if (i % 2 == 0) m.toca("perc", bloco, b + i * .5, {}, 0, como(.7, -20, .3).hz(1200)); } } m.mel("cel", celesta, m.b(332), "G5:.25 C6:.25 E6:.5!", como(1, -14)); { const char* L[] = {"E4", "D#4", "D4", "C#4"}; for (int i = 0; i < 4; i++) m.toca("sopro", metal_, m.b(366) + i * .75, L[i], i == 3 ? 1.0 : .7, como(.9, -14, .2, -10)); }
  // D: vira negocio
  b = m.b(426); maxixe(b, {C, A7, D7}, 1); m.mel("dedo", piano, b, "E5:.25 G5:.5! E5:.25 C6:.5! G5:.5 A5:.25 G5:.5! E5:.25 C#5:.5 E5:.5 F#5:.25 A5:.5! C6:.25 B5:.5", como(1, -12, .15));
  // E: malandragem em menor
  b = m.b(518); { const Ac L[] = {Am, E7, Am}; for (int i = 0; i < 3; i++) { m.toca("sopro", fagote, b + i * 2, L[i].b, .4, como(1, -8, -.2)); m.toca("sopro", fagote, b + i * 2 + 1, L[i].q, .4, como(.9, -9, -.2)); if (i < 3) for (double s : {.5, 1.5}) m.ac("dedo", pizz, b + i * 2 + s, L[i].a, .3, como(.8, -14, .25)); } } m.mel("sopro", assobio, b, "A4:.5 C5:.25 B4:.25 A4:.5! E5:.5 D5:.5 G#4:.5 B4:.75! E4:.25 A4:1", como(1, -20, 0, -9));
  // F: valsinha de caixinha de musica
  b = m.b(614); { const char* B[] = {"C3", "G2", "C3"}; for (int i = 0; i < 3; i++) { m.toca("dedo", pizz, b + i * 1.5, B[i], .4, como(1, -9)); for (double s : {.5, 1.}) m.ac("dedo", pizz, b + i * 1.5 + s, i == 1 ? "F4 B4" : "E4 G4", .3, como(.7, -15, .2)); } } m.mel("cel", celesta, b, "G5:.5 E5:.5 G5:.5 A5:.5 F5:.5 D5:.5 C6:1.5", como(1, -12, .1)); m.ac("cordas", arco, b, "C4 E4 G4", 4.3, como(.6, -21).at(.3).so(.3).corte(2600));
  // G: suspeita, silencio antes da batida
  b = m.b(694); { const char* L[] = {"E2", "E2", "F2", "E2", "F#2", "E2", "G2", "G#2"}; for (int i = 0; i < 8; i++) m.toca("cordas", arco, b + i * .5, L[i], .3, como(.65 + .05 * i, -10).corte(1500 + 110 * i).at(.012).so(.05)); } m.ac("cordas", arco, m.b(722), "E4 A#4 D5", 2.5, como(.8, -19).trem(12).at(.6).so(.04).corte(3200)); m.mudo.push_back({760, 769.5}); m.ac("sopro", metal_, m.b(770), "E2 B2 F3 A#3", .8, como(1.1, -10)); m.toca("perc", timpano, m.b(770), "E2", 1.5, 1.2, -7);
  // H: lupa
  b = m.b(794); { const char* L[] = {"A3", "E4", "C4", "E4", "G#3", "E4", "B3", "E4"}; for (int i = 0; i < 11; i++) { m.toca("dedo", pizz, b + i * .5, L[i % 8], .3, como(.85, -10, i % 2 ? .25 : -.1)); if (i % 2 == 0) m.toca("perc", bloco, b + i * .5, {}, 0, como(.7, -20, .35).hz(i % 4 ? 1400 : 1100)); } } m.mel("cel", celesta, m.b(830), "E6:.33 G#6:.33 B6:.66", como(1, -15)); { const char* L[] = {"C5", "D5", "E5", "F5", "G5"}; int i = 0; for (int q : {885, 889, 893, 898, 903}) m.toca("dedo", pizz, m.b(q), L[i++], .3, como(1, -7)); } m.mel("dedo", pizz, m.b(915), "C5:.25 G4:.25 C4:.5", como(.9, -9));
  // I: subida e triunfo
  b = m.b(942); { const char* H[] = {"F3 A3 C4 F4", "G3 B3 D4 F4", "G3 C4 E4", "A3 C4 F4", "G3 B3 F4"}; const char* L[] = {"F2", "G2", "C2", "F2", "G2"}; for (int i = 0; i < 5; i++) { m.toca("baixo", baixo, b + i * 1.2, L[i], 1.0, .8, -12); m.ac("cordas", arco, b + i * 1.2, H[i], 1.25, como(.7 + .06 * i, -17).at(.08).so(.2).corte(2600 + 200 * i)); } } m.rufo(1024, 1043, -14, 2);
  b = m.b(1044); m.prato(1044, 1.6, .01, -15); m.toca("perc", timpano, b, "C2", 1.3, 1., -9); m.ac("sopro", metal_, b, "C4 E4 G4 C5", 1.2, como(1, -14, 0, -8)); maxixe(b, {C, F, G}, 1); m.mel("dedo", piano, b, "C5:.25 E5:.25 G5:.5! C6:.5 G5:.5 A5:.25 C6:.5! A5:.25 F5:.5 A5:.5 B5:.25 D6:.5! B5:.25 G5:.5 B5:.5", como(1, -12, .15)); double f = b + 6; m.ac("sopro", metal_, f, "C4 E4 G4 C5", 1.1, como(1.1, -12, 0, -8)); m.toca("baixo", baixo, f, "C2", 1.2, 1, -10); m.toca("perc", timpano, f, "C2", 1.2, 1, -9); m.toca("dedo", piano, f, "C6", 1.2, como(1.1, -11)); m.prato(1140, 1.0, .01, -17);
}
}  // namespace audio
