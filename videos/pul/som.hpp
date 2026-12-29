// som.hpp : musica de gaon (dholak, tanpura, banjo) e efeitos. Cada efeito cai no quadro em que a imagem mostra a acao.
#pragma once
#include <som.hpp>
namespace audio {
inline Som buzina(double d = .5) { const char* N[] = {"A4", "C#5", "E5"}; Som x; for (const char* s : N) x = x + metal_(mid(s), d, 1, {}); return norm(x); }
inline Som muu(double d = 1.1) { return norm(onda(d, [=](double t) { return 150 + 95 * std::sin(PI * std::pow(t / d, .7)) + 5 * std::sin(2 * PI * 6 * t); }, [=](double p, double t) { double a = 0; for (int h = 1; h < 14; h++) a += sen(p * h) / std::pow(h, .8) * (h > 2 && h < 7 ? 1.7 : .7); return a * sobe(t, .08) * solta(t, d, .35); })); }
inline Som dha(double f = 95) { return norm(onda(.4, [=](double t) { return f * (1 + .55 * std::exp(-t / .05)); }, [](double p, double t) { return sen(p) * std::exp(-t / .13); }) + clique(.4, 300, 2500, .006, f) * .5); }
inline Som na_(double f = 420) { return norm(modos(.22, {{f, 1, .05}, {f * 1.52, .6, .035}, {f * 2.3, .4, .02}}, f) + clique(.22, 1200, 6000, .004, f) * .5); }
inline Som telefone(double d = .8) { return norm(modos(d, {{1180, 1, .5}, {1490, .8, .5}, {2360, .3, .3}}, 3)).cada([=](double t) { return (.5 + .5 * sen(20 * t)) * solta(t, d, .1); }); }
inline void efeitos(Efeitos& X) {
  // ambiente
  X.amb(norm(vento(4.4, 2)), 0, 126, -36); X.amb(norm(vento(12, 3)), 120, 470, -33); X.amb(norm(cigarra(11, 2)), 130, 460, -47); X.amb(norm(vento(9, 5)), 556, 790, -35); X.amb(gente_(4.2, 26, 4), 940, 1060, -28); X.amb(gente_(4.6, 14, 5), 1050, 1182, -35); X.amb(norm(vento(9, 6)), 1170, 1416, -33); X.amb(gente_(5.8, 34, 7), 1512, 1680, -27); X.amb(gente_(4, 14, 8), 1670, 1790, -35); X.amb(norm(vento(8, 9)), 1998, 2222, -36); X.amb(gente_(4, 12, 10), 2212, 2332, -34); X.amb(norm(vento(6.5, 11)), 2322, 2510, -36);
  // trocas de cena
  { int i = 0; for (int q : {124, 290, 463, 563, 720, 786, 946, 1054, 1177, 1303, 1410, 1516, 1674, 1785, 1895, 2001, 2216, 2327}) { double l = i % 2 ? 1 : -1; X(passa(.50, .26, 320, 1900, .7, i++), q - 8, -12, .3 * l); } }
  // A: caminhao, buzina, ferro batendo, correria
  X.amb(norm(motor(4.6, 30, 1)), 0, 134, -18); X(buzina(.22), 3, -7, .2); X(buzina(.5), 12, -7, .2); for (int i = 0; i < 8; i++) X(bigorna(.7, 380 + 60 * (i % 3), i), 10 + i * 15, -21, -.2); for (int i = 0; i < 24; i++) X(passo(i, 230), 4 + i * 5, -20, i % 2 ? .3 : -.2); X(espanto(.8, 2), 52, -14, -.5); X(viva(1, 3, 8), 88, -20, -.5);
  // B: data e lugar
  X(sino(55, 2.6), 131, -13); X(baque(.5, 60, 1), 131, -10); X(baque(.5, 66, 2), 204, -11); X(baque(.4, 78, 3), 212, -13); X(brilho_({"G5", "C6", "E6"}), 252, -15); for (int i = 0; i < 4; i++) X(estalo(2500 + 300 * (i % 2), 3400, .07), 150 + i * 23, -24, .5);
  // C: ponte range, trena, 50 anos
  X(gemido(1.0, 210, 1.3, 4), 300, -17); X(zunido(.45, 500, 2600), 334, -11); X(tinido(1900, .5, 2), 350, -14); X(baque(.5, 58, 4), 337, -9); X(baque(.5, 54, 5), 420, -9); X(gemido(.8, 170, 1.4, 6), 424, -17); X(crepita(.7, 50, 3, .3, 600, 4000), 424, -20);
  // D: a vaca
  X(gemido(.7, 230, 1.3, 7), 470, -16); X(crepita(.5, 60, 4, .3, 500, 4000), 480, -17); X(muu(1.15), 508, -3); X(tinido(1250, .5, 5), 510, -17, -.2); X(tinido(1250, .5, 6), 522, -20, -.2); X(crepita(.5, 60, 5, .3, 500, 4000), 516, -17); X(boing(.4, 210, 14), 536, -17);
  // E: ponte nova, arzi
  X(brilho_(), 581, -13); X(papel(.45, 3), 660, -12); X(papel(.3, 4), 686, -16); X(gemido(.5, 200, 1.3, 8), 706, -18);
  // F: carro freia, estrela no oculos
  X.amb(norm(motor(1.2, 40, 3)), 706, 742, -19); X(freada(.7, 2), 722, -12); X(buzina(.25), 712, -14); X(baque(.4, 90, 4), 748, -13); for (int i = 0; i < 6; i++) X(passo(i, 170), 746 + i * 4, -16); X(tinido(2900, .8, 4), 769, -9); X(brilho_({"E6", "B6", "E7"}, .03, .9), 769, -13);
  // G: escavadeira, macarico, cracha
  X.amb(norm(motor(6, 19, 5)), 780, 956, -19); X(vapor(.6, 3), 800, -18, -.3); X(baque(.6, 48, 6), 822, -8, .1); X(bigorna(.7, 420, 4), 822, -16); X(clique(.1, 1500, 9000, .008, 2), 825, -9, .3); X(norm(crepita(1.2, 150, 6, .9, 2500, 12000)), 827, -9, .3); X(vapor(1.2, 7, .02, .8), 827, -15, .3); X(zunido(.22), 868, -14); X(tinido(2300, .5, 7), 883, -10); X(pop(500, 1400), 882, -10);
  // H: festa
  X(viva(2.6, 3), 948, -9); X(aplauso(3.6, 2, 100), 955, -13); for (int q : {950, 994}) X(norm(clique(.25, 300, 7000, .02, q) + baforada(.25, q)), q, -9); X(viva(1.6, 5), 1018, -11); X(apito(.35, {88, 90}), 1000, -22, .3); X(baque(.4, 70, 4), 970, -12); X(baque(.4, 70, 5), 1021, -12);
  // I: papel riscado, cha, viga
  X(papel(.4, 6), 1062, -12); X(zunido(.18, 700, 2600), 1084, -11); X(zunido(.18, 900, 2900, 3), 1088, -11); X(baque(.4, 75, 6), 1088, -10); X(tinido(2700, .3, 8), 1098, -16, -.3); X(gemido(.5, 150, 1.3, 9), 1112, -13, .2); X(gemido(.5, 170, 1.3, 10), 1142, -14, .2); for (int i = 0; i < 9; i++) X(passo(i, 150), 1112 + i * 8, -16, .3 - .05 * i);
  // J: cortes, trechos voando, dia/noite
  { static const double K[12] = {1273, 1268, 1263, 1258, 1243, 1236, 1229, 1222, 1211, 1204, 1197, 1190}; for (int i = 0; i < 12; i++) { double pan = (i - 5.5) * .09; X(corta_(i), K[i] - 2, -10, pan); X(bigorna(.8, 520 + 45 * (i % 4), i), K[i], -13, pan); X(zunido(.25, 500, 2200, i), K[i] + 2, -17, pan); } for (int q : {1179, 1212, 1245}) X(baque(.5, 58, q), q, -9); for (int q : {1213, 1246}) X(norm(cigarra(.5, q)), q - 7, -21); X(pop(300, 1500), 1282, -7); X(baforada(.3, 5), 1282, -7); X(assobio_cai(.6, 1500, 400), 1284, -17); }
  // K: vazio, telefone
  X(espanto(.7, 9, 6), 1300, -14); X(boing(.45, 230, 14), 1313, -13); for (int i = 0; i < 4; i++) X(tinido(1400 + 200 * (i % 3), .12, i), 1326 + i * 3, -17, .1);
  // L: reparticao
  X(telefone(.7), 1408, -9, .1); X(telefone(.25), 1432, -15, .1); X(madeira(420, .2, 3), 1422, -10); X.amb(norm(helice(4, 5, 2)), 1412, 1520, -31); X(pop(500, 1300), 1453, -11); X(baque(.5, 60, 7), 1484, -8); X(baque(.4, 70, 8), 1493, -11); X(papel(.5, 9), 1500, -17, -.4);
  // M: noticia corre
  X(espanto(1, 4), 1530, -9); for (int q : {1532, 1540, 1536}) X(papel(.3, q), q, -13); X(viva(1.3, 7), 1546, -12); X(baque(.5, 60, 9), 1548, -11); X(zunido(.6, 300, 2400), 1592, -9); X(papel(.5, 11), 1600, -10); X(baque(.6, 52, 10), 1607, -6); for (int i = 0; i < 6; i++) X(clique(.06, 1800, 8000, .008, i), 1614 + i * 7, -17, i % 2 ? .5 : -.5);
  // N: policia
  X(apito(.45, {93, 95}), 1682, -13, -.3); X(apito(.3, {93, 95}), 1698, -13, .3); for (int i = 0; i < 10; i++) X(passo(i, 190), 1676 + i * 2.6, -15, i % 2 ? .5 : -.5); X(espanto(.7, 5, 6), 1693, -11); X(baque(.5, 60, 11), 1709, -9); X(papel(.3, 12), 1722, -13, -.2); X(explode(1.0, 2), 1745, -9); X(baque(.8, 44, 12), 1745, -2); X(prato(1.2, .01, 3), 1745, -15);
  // O: fila, contagem, holofote
  for (int i = 0; i < 8; i++) X(pop(420 + 70 * i, 1200 + 120 * i), 1793 + i * 3, -9, (i - 3.5) * .12); X(clique(.12, 500, 5000, .012, 3), 1847, -4); X(baque(.4, 80, 13), 1847, -9); X(espanto(1, 6), 1867, -9); X(baque(.6, 50, 14), 1869, -6); X(papel(.3, 13), 1870, -14);
  // P: carimbo
  X(baque(.6, 55, 15), 1912, -1); X(madeira(170, .5, 5), 1912, -5); X(papel(.25, 14), 1913, -14); X(madeira(240, .3, 6), 1944, -13, -.3); X(madeira(240, .3, 7), 1980, -13, -.3); X.amb(norm(helice(4, 5, 3)), 1900, 2004, -31);
  // Q: balanca
  X(boing(.4, 240, 14), 2012, -13); X(assobio_cai(.32, 1500, 500), 2094, -14); for (int i = 0; i < 6; i++) X(bigorna(.9, 330 + 70 * i, i), 2103 + i * 2, -7 - i); X(baque(.8, 46, 16), 2103, -1); for (int i = 0; i < 8; i++) X(clique(.04, 1800, 7000, .004, i), 2098 + i * 2, -15); X(sino(84, 1.2), 2117, -12); X(assobio_cai(.3, 1300, 500), 2166, -16, .3); X(madeira(200, .4, 8), 2175, -4, .3); for (int i = 0; i < 9; i++) X(moeda(.6, 2900 + 130 * (i % 4), i), 2182 + i * 2, -11 - i % 3, .2);
  // R: kagaz?
  X.amb(norm(motor(2.2, 38, 7)), 2206, 2262, -26); for (int i = 0; i < 8; i++) X(passo(i, 170), 2222 + i * 4, -16); X(espanto(.5, 7, 5), 2277, -11, .2); X(baque(.6, 55, 17), 2278, -5); X(viva(1.1, 8, 10), 2286, -14); X(baque(.5, 60, 18), 2292, -10); X(zunido(.35, 900, 300), 2304, -13); for (int i = 0; i < 8; i++) X(passo(i, 240), 2304 + i * 3, -16, .2);
  // S: a estrada enrola; cartao final
  X.amb(norm(rolar(3.4, 9)), 2324, 2420, -13); X(gemido(.9, 120, 1.3, 12), 2350, -15); X(gemido(.9, 135, 1.3, 13), 2384, -15); X(espanto(.7, 8, 5), 2402, -12); X(baque(.5, 58, 19), 2372, -10); X(viva(1.6, 9), 2446, -15);
  { int i = 0; for (int q : {2420, 2435, 2450}) { X(pop(380 + 90 * i, 1100 + 200 * i), q + 1, -6); X(clique(.08, 1800, 7000, .006, i), q + 2, -14); i++; } } X(sino(84, 1.6), 2454, -11); X(brilho_(), 2460, -14); X(buzina(.2), 2488, -13, .2);
}
inline void som(Mesa& M) {
  M.pancadas = {{1745, 6, .6}, {1912, 5, .5}, {2103, 5, .5}, {508, 4, .3}, {1282, 4, .4}}; M.cam = -40; efeitos(M.X);
  { // efeitos a 30% da voz (voz -16 LUFS, efeitos -26,5). A pista A nao e renivelada pela mesa
    double L = lufs(M.X.P.a), g = db(-26.5 - M.ambiente - L); auto passa_ = [&](Som& de, Som& para) { for (size_t i = 0; i < para.a.size(); i++) { para.a[i] += de.a[i] * g; para.b[i] += de.b[i] * g; } std::fill(de.a.begin(), de.a.end(), 0.); std::fill(de.b.begin(), de.b.end(), 0.); }; passa_(M.X.P.a, M.X.A.a); passa_(M.X.P.r, M.X.A.r); }
  auto& m = M.musica(15, 0);        // 15 quadros por tempo = 120
  auto grave = [](double, double, double, const Op& o) { return dha(o.hz > 0 ? o.hz : 95); }; auto agudo = [](double, double, double, const Op& o) { return na_(o.hz > 0 ? o.hz : 420); };
  // kaharwa no dholak: dha ge na ti | na ka dhi na (8 colcheias = 4 tempos)
  auto dholak = [&](double b0, double tempos, double g = 0, bool cheio_ = true) { static const int P[8] = {3, 0, 1, 2, 1, 0, 3, 1}; for (int i = 0; i < int(tempos * 2 + .01); i++) { double b = b0 + i * .5; int p = P[i % 8]; if (p == 3 || (cheio_ && i % 8 == 1)) m.toca("perc", grave, b, {}, 0, como(p == 3 ? 1 : .6, -15 + g).hz(p == 3 ? 92 : 112)); if (p) m.toca("perc", agudo, b, {}, 0, como(p == 2 ? .55 : .85, -19 + g, .2).hz(p == 2 ? 520 : 400)); if (cheio_) m.toca("perc", ganza, b + .25, {}, 0, como(.5, -25 + g, -.3).sem(i % 5)); } };
  auto tanpura = [&](double b0, double tempos, const char* s = "D3", const char* q = "A3", double g = 0) { for (double b = 0; b < tempos; b += 2) { m.toca("dedo", viola, b0 + b, q, 1.8, como(.6, -23 + g, -.25)); m.toca("dedo", viola, b0 + b + .5, "D4", 1.6, como(.55, -25 + g, .25)); m.toca("dedo", viola, b0 + b + 1.5, s, 1.8, como(.65, -22 + g, 0)); } };
  auto baix = [&](double b0, std::initializer_list<const char*> L, double p = 2, double g = 0) { int i = 0; for (const char* s : L) { m.toca("baixo", baixo, b0 + i * p, s, p * .42, .85, -13 + g); m.toca("baixo", baixo, b0 + i * p + p * .75, s, p * .2, .6, -16 + g); i++; } };
  double b;
  // A: fuga
  dholak(0, 8, 2); baix(0, {"D2", "D2", "G2", "A2"}); m.mel("dedo", banjo, 0, "D5:.25 F#5:.25 A5:.5! G5:.25 F#5:.25 E5:.5 D5:.25 E5:.25 F#5:.5! A4:.5 B4:.25 D5:.25 E5:.5! D5:.25 B4:.25 A4:.5 B4:.25 C5:.25 D5:1!", como(1, -11, .15));
  // B-C: aldeia calma, tanpura e apito
  b = m.b(130); tanpura(b, 22); m.mel("sopro", assobio, b + 1, "A4:1 B4:.5 D5:1.5 E5:.5 D5:.5 B4:1 A4:1.5 F#4:.5 G4:.5 A4:2 D5:.5 E5:.5 F#5:1.5 E5:.5 D5:.5 B4:.5 A4:2", como(.9, -21, .1, -8)); dholak(m.b(296), 11, -3, false); baix(m.b(296), {"D2", "D2", "G2", "D2", "A2"}, 2, -1);
  // D: vaca, tuba comica
  b = m.b(466); { const char* L[] = {"D2", "A2", "D2", "G#2", "D2", "A2"}; for (int i = 0; i < 6; i++) { m.toca("sopro", fagote, b + i, L[i], .4, como(1, -8, -.2)); m.toca("dedo", pizz, b + i + .5, i % 2 ? "F#4" : "A4", .3, como(.8, -13, .25)); } }
  // E: pedido
  b = m.b(566); tanpura(b, 10); m.ac("cordas", arco, b, "D4 F#4 A4", 4.6, como(.6, -21).at(.3).so(.3).corte(2600)); m.ac("cordas", arco, m.b(642), "G3 B3 D4", 2.4, como(.6, -21).at(.3).so(.3).corte(2600)); m.mel("dedo", piano, b, "A4:.5 D5:.5 F#5:1 E5:.5 D5:.5 B4:1 A4:1 B4:.5 D5:.5 G5:1 F#5:.5 E5:.5 D5:1", como(.9, -14, .1));
  // F-G: os sahabs chegam (menor, malandro)
  b = m.b(722); dholak(b, 15, 1); { const char* L[] = {"D2", "D2", "C2", "C2", "A#1", "A#1", "A1"}; for (int i = 0; i < 7; i++) { m.toca("baixo", baixo, b + i * 2, L[i], .7, .95, -11); m.toca("baixo", baixo, b + i * 2 + 1.5, L[i], .3, .8, -13); } } m.mel("sopro", fagote, b, "D3:.5 F3:.25 G3:.25 A3:.5! G3:.5 F3:.5 E3:.5 D3:1 D3:.5 F3:.25 G3:.25 A3:.5! C4:.5 A3:1! G3:.5 F3:.5 D3:.5 F3:.5 G3:.5! A#3:.5 A3:1 F3:.5 E3:.5 D3:1", como(1, -12, -.15)); m.ac("sopro", metal_, m.b(769), "D4 F4 A4 D5", .5, como(1, -14, 0, -8));
  // H: festa
  b = m.b(947); dholak(b, 7.5, 4); dholak(b + .5, 6.5, 0); baix(b, {"D2", "G2", "A2", "D2"}, 2, 1); m.mel("dedo", banjo, b, "D5:.25 E5:.25 F#5:.25 A5:.5! F#5:.25 A5:.25 B5:.25 A5:.5! F#5:.5 E5:.25 G5:.5! E5:.25 C#5:.25 E5:.25 A5:.5! F#5:.25 D5:.5 E5:.25 F#5:.25 D5:.75!", como(1, -10, .15)); m.ac("sopro", metal_, m.b(1021), "D4 F#4 A4 D5", .8, como(1, -14, 0, -8));
  // I: ninguem pergunta nada
  b = m.b(1058); { const char* L[] = {"D4", "A3", "F4", "A3", "E4", "A3", "D4", "C#4"}; for (int i = 0; i < 15; i++) m.toca("dedo", pizz, b + i * .5, L[i % 8], .35, como(.9, -9, i % 2 ? .2 : -.2)); } dholak(m.b(1110), 4, -1);
  // J: tres dias, acelera
  b = m.b(1180); dholak(b, 6.5, 3); { const char* L[] = {"D2", "D2", "E2", "E2", "F2", "F2", "G#2"}; for (int i = 0; i < 7; i++) for (double s : {0., .5}) m.toca("cordas", arco, b + i + s, L[i], .3, como(.8 + .04 * i, -9).corte(1700 + 160 * i).at(.012).so(.05)); } m.mel("dedo", banjo, b, "D5:.25 D5:.25 F5:.25 D5:.25 A5:.5! F5:.5 E5:.25 E5:.25 G5:.25 E5:.25 A#5:.5! G5:.5 F5:.25 F5:.25 A5:.25 F5:.25 D6:.5! A5:.5", como(1, -12, .15)); m.mudo.push_back({1275, 1281}); m.toca("dedo", pizz, m.b(1282), "D5", .3, como(1, -6));
  // K-L: pergunta e resposta
  b = m.b(1306); { const char* L[] = {"D3", "F3", "G#3", "F3", "D3", "F3", "A3"}; for (int i = 0; i < 7; i++) m.toca("sopro", fagote, b + i, L[i], .5, como(.8, -11, -.2)); } m.mel("cel", celesta, m.b(1318), "A5:.5 G#5:.5 A5:1", como(.8, -17));
  b = m.b(1416); { const char* L[] = {"A3", "E4", "C4", "E4", "G#3", "E4", "B3", "E4"}; for (int i = 0; i < 9; i++) { m.toca("dedo", pizz, b + i * .5, L[i % 8], .3, como(.85, -10, i % 2 ? .25 : -.1)); if (i % 2 == 0) m.toca("perc", bloco, b + i * .5, {}, 0, como(.7, -20, .35).hz(i % 4 ? 1400 : 1100)); } } m.toca("sopro", metal_, m.b(1484), "D#4", .4, como(.9, -13, .2, -10)); m.toca("sopro", metal_, m.b(1493), "D4", .7, como(.9, -13, .2, -10));
  // M: noticia
  b = m.b(1530); m.ac("sopro", metal_, b, "D4 G#4 C5", .5, como(1, -13)); dholak(b, 4, 3); baix(b, {"D2", "D#2"}); m.mel("dedo", piano, b, "D5:.25 D5:.25 D5:.25 F5:.5! D5:.25 G#5:.5! G5:.25 F5:.25 D5:.5 F5:.5 A5:.5!", como(1, -13, .1)); b = m.b(1592); m.rufo(1592, 1606, -15, 2); m.ac("sopro", metal_, m.b(1607), "D3 A3 D4 F4 A4", 1.3, como(1.1, -12, 0, -8)); m.toca("perc", timpano, m.b(1607), "D2", 1.5, 1.1, -8); m.ac("cordas", arco, m.b(1607), "D3 F3 A3", 4.2, como(.7, -18).trem(9).at(.1).so(.3).corte(2600));
  // N: policia; choque
  b = m.b(1678); dholak(b, 4.2, 3); { const char* L[] = {"D2", "D2", "F2", "F2", "G2", "G2", "G#2", "A2"}; for (int i = 0; i < 8; i++) m.toca("cordas", arco, b + i * .5, L[i], .3, como(.95, -8).corte(2200).at(.012).so(.05)); } m.mel("sopro", metal_, b, "D4:.25 D4:.25 F4:.5! D4:.25 F4:.25 A4:.5! G4:.25 F4:.25 E4:.5 D4:.5!", como(.9, -14, .15)); m.mudo.push_back({1737, 1744.5}); m.ac("sopro", metal_, m.b(1745), "D2 A2 D#3 G#3 D4", 1.4, como(1.1, -10)); m.toca("perc", timpano, m.b(1745), "D2", 1.8, 1.2, -6);
  // O: suspense, revelacao
  b = m.b(1786); { const char* L[] = {"D2", "D2", "D#2", "D2", "E2", "D2", "F2", "D2", "F#2", "G2", "G#2"}; for (int i = 0; i < 11; i++) m.toca("cordas", arco, b + i * .5, L[i], .3, como(.65 + .04 * i, -10).corte(1500 + 110 * i).at(.012).so(.05)); } m.ac("cordas", arco, m.b(1826), "D4 G#4 C5", 2.4, como(.8, -19).trem(12).at(.6).so(.04).corte(3200)); m.ac("sopro", metal_, m.b(1869), "D3 G#3 B3 F4", .9, como(1.1, -11)); m.toca("perc", timpano, m.b(1869), "D2", 1.5, 1.1, -7);
  // P: interrogatorio
  b = m.b(1900); { const char* L[] = {"A2", "A2", "C3", "B2", "A2", "G#2", "A2"}; for (int i = 0; i < 7; i++) { m.toca("sopro", fagote, b + i, L[i], .5, como(.9, -11, -.2)); m.toca("perc", bloco, b + i + .5, {}, 0, como(.6, -21, .3).hz(1100)); } } m.ac("cordas", arco, b, "A3 C4 E4", 6.4, como(.6, -22).at(.4).so(.4).corte(2000));
  // Q: balanca
  b = m.b(2008); tanpura(b, 5, "D3", "A3", 1); m.mel("dedo", pizz, b, "D4:.5 F#4:.5 A4:.5 F#4:.5 D4:.5 F#4:.5 A4:1", como(.9, -10)); m.rufo(2068, 2101, -17, 2); { const char* L[] = {"A4", "G#4", "G4", "F#4"}; for (int i = 0; i < 4; i++) m.toca("sopro", metal_, m.b(2120) + i * .6, L[i], i == 3 ? 1.1 : .55, como(.9, -14, .2, -10)); } m.mel("cel", celesta, m.b(2180), "D6:.25 F#6:.25 A6:.25 D7:.75!", como(1, -14)); dholak(m.b(2158), 3.5, 0);
  // R: aldeia esperta
  b = m.b(2220); dholak(b, 7, 2); baix(b, {"D2", "G2", "A2"}); m.mel("sopro", fagote, b, "D3:.5 F#3:.25 G3:.25 A3:.5! G3:.5 F#3:.5 E3:.5 D3:.75", como(1, -12, -.15)); m.ac("sopro", metal_, m.b(2278), "A3 C#4 G4", .5, como(1.1, -12)); m.mel("dedo", banjo, m.b(2292), "A5:.25 F#5:.25 A5:.5! G5:.25 E5:.25 D5:.5!", como(1, -11, .15));
  // S: a estrada; final
  b = m.b(2328); dholak(b, 6, 2); { const char* L[] = {"D2", "C2", "A#1", "A1", "A1", "A1"}; for (int i = 0; i < 6; i++) { m.toca("baixo", baixo, b + i, L[i], .7, .95, -11); m.toca("sopro", fagote, b + i, (string(L[i], strlen(L[i]) - 1) + "3").c_str(), .4, como(.9, -13, -.2)); } }
  b = m.b(2420); m.prato(2420, 1.6, .01, -15); m.toca("perc", timpano, b, "D2", 1.3, 1., -9); dholak(b, 5, 4); baix(b, {"D2", "G2"}, 2, 1); m.mel("dedo", banjo, b, "D5:.25 E5:.25 F#5:.25 A5:.5! F#5:.25 A5:.25 B5:.25 A5:.5! F#5:.5 G5:.25 B5:.5! G5:.25 E5:.25 G5:.25 F#5:.25 E5:.25", como(1, -10, .15)); double f = b + 5; m.ac("sopro", metal_, f, "D4 F#4 A4 D5", .9, como(1.1, -12, 0, -8)); m.toca("baixo", baixo, f, "D2", .9, 1, -10); m.toca("perc", timpano, f, "D2", .9, 1, -9); m.toca("dedo", banjo, f, "D6", .8, como(1.1, -10)); m.prato(2495, .5, .01, -18);
}
}  // namespace audio
