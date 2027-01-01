// som.hpp : shehnai, dholak, banda e pizzicato; latidos, trem, multidao e rugido. Cada efeito cai no quadro da acao.
#pragma once
#include <som.hpp>
namespace audio {
inline Som dha(double f = 95) { return norm(onda(.4, [=](double t) { return f * (1 + .55 * std::exp(-t / .05)); }, [](double p, double t) { return sen(p) * std::exp(-t / .13); }) + clique(.4, 300, 2500, .006, f) * .5); }
inline Som na_(double f = 420) { return norm(modos(.22, {{f, 1, .05}, {f * 1.52, .6, .035}, {f * 2.3, .4, .02}}, f) + clique(.22, 1200, 6000, .004, f) * .5); }
inline Som buzina(double d = .5) { const char* N[] = {"A4", "C#5", "E5"}; Som x; for (const char* s : N) x = x + metal_(mid(s), d, 1, {}); return norm(x); }
/// latido: sobe e cai em um decimo de segundo, com rouquidao. g = tom (1 = medio, 1.6 = pequeno)
inline Som latido(double g = 1, int s = 0) { double d = .20; return norm(onda(d, [=](double t) { double u = t / d; return 330 * g * (.75 + .75 * std::sin(PI * std::pow(u, .55))); }, [=](double p, double t) { double a = 0; for (int h = 1; h < 12; h++) a += sen(p * h + h * .3 + s) * (h > 1 && h < 5 ? 1.2 : .6) / std::pow(h, .55); return a * sobe(t, .008) * std::exp(-t / .075); }) + pf(branco(d, s + 5), 500 * g, 3200).cada([](double t) { return std::exp(-t / .04) * sobe(t, .004); }) * .8); }
inline Som uivo(double g = 1, double d = .5) { return norm(onda(d, [=](double t) { return 620 * g * (1 - .35 * t / d) * (1 + .02 * std::sin(2 * PI * 9 * t)); }, [=](double p, double t) { return (sen(p) + .4 * sen(2 * p) + .15 * sen(3 * p)) * sobe(t, .04) * solta(t, d, .2); })); }
/// rugido: serra grave que treme, com sopro
inline Som rugido(double d = 1.5, double g = 1) { return norm(onda(d, [=](double t) { double u = t / d; return g * (62 + 62 * std::sin(PI * std::pow(u, .6))) * (1 + .05 * std::sin(2 * PI * 27 * t)); }, [=](double p, double t) { double a = 0; for (int h = 1; h < 22; h++) a += sen(p * h + h * h * .7) / std::pow(h, .55) * (h > 3 && h < 10 ? 1.5 : .8); return a * (.72 + .28 * std::sin(2 * PI * 31 * t)) * sobe(t, .07) * solta(t, d, .55); }) + pf(branco(d, 9), 160, 1400).cada([=](double t) { return (.7 + .3 * std::sin(2 * PI * 29 * t)) * sobe(t, .08) * solta(t, d, .6); }) * .9); }
inline Som apito_trem(double d = .9) { return norm(onda(d, [](double t) { return 466 * (1 - .03 * std::exp(-t / .05)); }, [=](double p, double t) { return (sen(p) + .8 * sen(p * 1.26) + .7 * sen(p * 1.498) + .3 * sen(2 * p)) * sobe(t, .05) * solta(t, d, .2); }) + pf(branco(d, 3), 1500, 6000).cada([=](double t) { return sobe(t, .04) * solta(t, d, .2); }) * .22); }
/// shehnai: palheta dupla, anasalada, com vibrato que cresce
inline Som shehnai(double m, double d, double v, const Op&) { double f = 440 * std::pow(2, (m - 69) / 12), T = d + .07; return norm(onda(T, [=](double t) { return f * (1 - .035 * std::exp(-t / .035)) * (1 + .009 * std::sin(2 * PI * 5.8 * t) * min(1., t / .3)); }, [=](double p, double t) { double a = 0; for (int h = 1; h < 14; h++) { double k = f * h; if (k > 9000) break; a += sen(p * h) * (.35 + std::exp(-std::pow((k - 1250) / 620, 2)) * 1.3 + std::exp(-std::pow((k - 2900) / 800, 2)) * .7) / std::pow(h, .5); } return a * sobe(t, .022) * solta(t, T, .07); })) * (.4 + .6 * v); }
inline void efeitos(Efeitos& X) {
  // ambiente
  X.amb(gente_(4.0, 36, 4), 0, 110, -28); X.amb(norm(vento(5, 2)), 160, 300, -36); X.amb(gente_(5.2, 12, 5), 1015, 1170, -37); X.amb(gente_(4.6, 24, 6), 1365, 1500, -30); X.amb(gente_(5.2, 34, 7), 1490, 1640, -29); X.amb(gente_(5.2, 34, 8), 1740, 1890, -28); X.amb(norm(vento(4.5, 3)), 1880, 2000, -37); X.amb(norm(cigarra(4.8, 2)), 2078, 2206, -42); X.amb(norm(vento(4.8, 4)), 2078, 2206, -32); X.amb(norm(vento(11, 6)), 2204, 2530, -37); X.amb(norm(cigarra(6, 3)), 2390, 2530, -48); X.amb(norm(vento(8, 7)), 2524, 2775, -37);
  // trocas de cena
  { int i = 0; for (int q : {98, 166, 292, 426, 505, 582, 682, 876, 1016, 1171, 1306, 1372, 1493, 1633, 1743, 1882, 1996, 2080, 2204, 2384, 2524}) { double l = i % 2 ? 1 : -1; X(passa(.50, .26, 320, 1900, .7, i++), q - 8, -12, .3 * l); } }
  auto lat = [&](int q, double g, double v, double p = 0) { X(latido(g, q), q, v, p); };
  // A
  X(viva(2.2, 3), 4, -10); X(viva(1.6, 5), 66, -11); X(aplauso(2.6, 2, 90), 20, -16); X(norm(clique(.25, 300, 7000, .02, 2) + baforada(.25, 2)), 3, -10); lat(40, 1.4, -17, .2); lat(84, 1.1, -17, -.2);
  // B: pano, susto, kutiya
  X(espanto(.6, 2, 5), 102, -18); X(zunido(.35, 400, 2600), 129, -8); X(baque(.5, 58, 2), 137, -5); X(brilho_(), 139, -11); X(espanto(.8, 3), 136, -11); lat(150, 1.5, -6); lat(157, 1.6, -7);
  // C
  X.amb(norm(motor(4.0, 36, 2)), 160, 280, -23); X(buzina(.16), 182, -13, .2); X(buzina(.22), 190, -13, .2); X(sino(58, 2.4), 176, -14); X(baque(.5, 60, 3), 256, -10); X(brilho_({"G5", "C6", "E6"}), 257, -14);
  // D
  for (int i = 0; i < 17; i++) X(passo(i, 170), 292 + i * 7, -19, i % 2 ? .1 : -.1); for (int i = 0; i < 9; i++) lat(300 + i * 14, .9 + .14 * ((i * 3) % 7), -18 + (i % 3), (i % 2 ? .5 : -.5)); X(baque(.4, 70, 4), 322, -11); for (int i = 0; i < 4; i++) X(pop(600 + 120 * i, 1500), 382 + i * 7, -17);
  // E: matilha
  for (int i = 0; i < 34; i++) lat(424 + int(i * 2.4), .8 + .16 * ((i * 5) % 8), -14 - (i * 7) % 6, std::sin(i * 2.3) * .8); X(uivo(1, .6), 470, -20, .5); X(baque(.5, 58, 5), 451, -8);
  // F
  for (int i = 0; i < 5; i++) X(pop(700 + 110 * i, 1700 + 90 * i), 514 + i * 8, -16, (i - 2) * .2); X(brilho_(), 553, -11); lat(556, 1.6, -12);
  // G
  X(tinido(2300, .5, 2), 600, -17); X(baque(.5, 56, 6), 649, -5); X(viva(1.0, 6, 12), 651, -14); X(espanto(.7, 4, 5), 652, -11); lat(651, 1.5, -11, .3); lat(660, 1.6, -12, .3);
  // H
  for (int i = 0; i < 3; i++) X(pop(480 + 90 * i, 1300), 690 + 6 * i, -12, (i - 1) * .3); X(brilho_({"E6", "G#6", "B6"}, .05, 1.1), 722, -11); X(pop(400, 1200), 722, -9); X(pop(1100, 300), 812, -12); lat(818, 1.05, 0); X(latido(1.1, 7), 831, -4); X(baque(.5, 54, 7), 818, -6); X(espanto(.8, 5, 4), 820, -8); for (int i = 0; i < 3; i++) X(baque(.3, 90, 10 + i), 826 + i * 2, -14, (i - 1) * .3);
  // I
  X(pop(500, 1300), 880, -13, -.3); X(pop(560, 1400), 886, -13, .3); for (int i = 0; i < 9; i++) X(passo(i, 300), 898 + i * 4, -21); X(boing(.3, 260, 12), 920, -15); X(baque(.5, 56, 8), 937, -5); X(brilho_(), 938, -12); lat(941, .85, -5); X(viva(1.1, 7, 12), 980, -13); X(aplauso(1.2, 3, 40), 980, -17); X(baque(.4, 70, 9), 978, -10);
  // J
  for (int i = 0; i < 14; i++) X(passo(i, 230), 1010 + i * 5, -18, -.5 + i * .07); for (int q : {1030, 1046, 1062}) { X(papel(.3, q), q + 2, -10); X(tinido(2500, .4, q), q + 4, -17); } X(zunido(.4, 600, 2600), 1084, -10); for (int i = 0; i < 9; i++) X(passa(.16, .08, 300, 1400, .8, 30 + i), 1090 + i * 7, -17, .3 - i * .07); X(baque(.5, 60, 11), 1142, -8);
  // K
  X(papel(.4, 20), 1182, -10); X(papel(.3, 21), 1224, -11); X(espanto(.5, 6, 2), 1206, -14); X(pop(500, 1300), 1205, -11); X.amb(norm(helice(4, 5, 2)), 1171, 1306, -36); X(baque(.6, 48, 12), 1277, -1); X(madeira(170, .5, 5), 1277, -6); X(boing(.4, 200, 14), 1296, -16);
  // L
  for (int i = 0; i < 9; i++) X(passo(i, 130), 1310 + i * 7, -12); X(baque(.4, 62, 13), 1330, -9); lat(1352, 1.1, -12, .4); lat(1358, .9, -13, -.4);
  // M: trem
  X(apito_trem(1.0), 1373, -8, -.2); for (int i = 0; i < 7; i++) X(vapor(.22, 40 + i, .01, .6), 1372 + i * (5 + i), -14, -.3 + i * .05); X(freada(.7, 3), 1388, -18); X(vapor(1.3, 50, .02, .8), 1396, -12); X(viva(1.6, 8), 1444, -14); lat(1447, .85, -8); for (int i = 0; i < 9; i++) X(passo(i, 300), 1404 + i * 5, -22);
  // N
  for (int i = 0; i < 6; i++) X(baque(.35, 80, 20 + i), 1496 + i * 7, -14, i % 2 ? .3 : -.3); X(tinido(2100, .6, 4), 1512, -14); for (int i = 0; i < 26; i++) lat(1560 + int(i * 2.8), .8 + .16 * ((i * 5) % 8), -16 - (i * 7) % 6, std::sin(i * 2.3) * .8); X(aplauso(2.2, 5, 90), 1570, -17); X(baque(.5, 56, 30), 1594, -7);
  // O
  for (int i = 0; i < 6; i++) X(tinido(2700 + 220 * (i % 4), .5, i), 1642 + i * 14, -17, i % 2 ? .3 : -.3); X(brilho_(), 1664, -11); lat(1700, 1.6, -13);
  // P
  X(viva(2.2, 9), 1747, -10); X(norm(clique(.25, 300, 7000, .02, 9) + baforada(.25, 9)), 1745, -9); X(aplauso(2.6, 6, 90), 1752, -15); for (int i = 0; i < 9; i++) X(crepita(.14, 40, i, .05, 700, 4000), 1780 + i * 8, -18, i % 2 ? .5 : -.5); for (int i = 0; i < 26; i++) X(moeda(.5, 2700 + 140 * (i % 5), i), 1832 + i * 2, -15 - i % 4, std::sin(i * 2.1) * .6); X(baque(.5, 56, 31), 1831, -7);
  // R
  X(pop(460, 1200), 1914, -11, -.2); X(pop(520, 1300), 1938, -11, .2); X(boing(.45, 230, 14), 1954, -13); lat(1966, 1.2, -19, .5); lat(1974, .9, -19, .5);
  // S
  X(baque(.7, 48, 32), 2007, -2); X(freada(.25, 5), 2006, -17); X(zunido(.6, 250, 1800), 2040, -12); X(rugido(1.1, .9), 2056, -15);
  // T
  for (int i = 0; i < 8; i++) X(crepita(.16, 60, i, .06, 300, 2500), 2084 + i * 5, -17, i % 2 ? .5 : -.5); X(clique(.12, 1500, 6000, .01, 3), 2124, -10, -.4); X(clique(.12, 1500, 6000, .01, 4), 2130, -10, .4); for (int q : {2154, 2166, 2178}) { X(baforada(.4, q), q, -10); X(pop(900, 260), q, -10); X(baque(.5, 50, q), q, -11); }
  // U
  for (int i = 0; i < 9; i++) X(passo(i, 130), 2206 + i * 5, -12); X(baque(.6, 52, 33), 2248, -6); X(zunido(.3, 1500, 300), 2317, -11); X(baque(.8, 44, 34), 2327, 0); X(madeira(130, .6, 9), 2327, -3); X(espanto(.7, 8, 3), 2328, -10); for (int i = 0; i < 10; i++) X(passo(i, 240), 2338 + i * 4, -16, i % 2 ? .3 + i * .06 : -.3 - i * .06); X(rugido(.8, 1.1), 2344, -13); X(uivo(1.5, .25), 2354, -17, .2);
  // V
  X(rugido(.7, 1.15), 2420, -17, -.3); X(uivo(1.6, .2), 2402, -19, -.2); X(pop(300, 1500), 2478, -6); X(baque(.5, 60, 35), 2479, -8); X(brilho_(), 2480, -13);
  // W
  X(pop(480, 1250), 2552, -12); X(baque(.5, 58, 36), 2590, -10); X(rugido(1.7), 2652, 2); X(rugido(1.5, .8), 2654, -3); X(baque(.9, 42, 37), 2654, -3); lat(2692, 1.5, -11, -.2); lat(2699, .9, -11, .2); X(viva(1.8, 11), 2692, -13);
  { int i = 0; for (int q : {2690, 2704, 2718}) { X(pop(380 + 90 * i, 1100 + 200 * i), q + 1, -6); X(clique(.08, 1800, 7000, .006, i), q + 2, -14); i++; } } X(sino(84, 1.6), 2722, -11); lat(2750, 1.55, -10);
}
inline void som(Mesa& M) {
  M.pancadas = {{137, 4, .4}, {818, 5, .5}, {1277, 5, .5}, {2007, 5, .5}, {2327, 5, .5}, {2654, 9, .5}}; M.cam = -40; efeitos(M.X);
  { // efeitos a 30% da voz (voz -16 LUFS, efeitos -26,5). A pista A nao e renivelada pela mesa
    double L = lufs(M.X.P.a), g = db(-26.5 - M.ambiente - L); auto passa_ = [&](Som& de, Som& para) { for (size_t i = 0; i < para.a.size(); i++) { para.a[i] += de.a[i] * g; para.b[i] += de.b[i] * g; } std::fill(de.a.begin(), de.a.end(), 0.); std::fill(de.b.begin(), de.b.end(), 0.); }; passa_(M.X.P.a, M.X.A.a); passa_(M.X.P.r, M.X.A.r); }
  auto& m = M.musica(15, 0);        // 15 quadros por tempo = 120
  auto grave = [](double, double, double, const Op& o) { return dha(o.hz > 0 ? o.hz : 95); }; auto agudo = [](double, double, double, const Op& o) { return na_(o.hz > 0 ? o.hz : 420); };
  auto dholak = [&](double b0, double tempos, double g = 0, bool cheio_ = true) { static const int P[8] = {3, 0, 1, 2, 1, 0, 3, 1}; for (int i = 0; i < int(tempos * 2 + .01); i++) { double b = b0 + i * .5; int p = P[i % 8]; if (p == 3 || (cheio_ && i % 8 == 1)) m.toca("perc", grave, b, {}, 0, como(p == 3 ? 1 : .6, -15 + g).hz(p == 3 ? 92 : 112)); if (p) m.toca("perc", agudo, b, {}, 0, como(p == 2 ? .55 : .85, -19 + g, .2).hz(p == 2 ? 520 : 400)); if (cheio_) m.toca("perc", ganza, b + .25, {}, 0, como(.5, -25 + g, -.3).sem(i % 5)); } };
  auto tanpura = [&](double b0, double tempos, const char* s = "D3", const char* q = "A3", double g = 0) { for (double b = 0; b < tempos; b += 2) { m.toca("dedo", viola, b0 + b, q, 1.8, como(.6, -23 + g, -.25)); m.toca("dedo", viola, b0 + b + .5, "D4", 1.6, como(.55, -25 + g, .25)); m.toca("dedo", viola, b0 + b + 1.5, s, 1.8, como(.65, -22 + g, 0)); } };
  auto baix = [&](double b0, std::initializer_list<const char*> L, double p = 2, double g = 0) { int i = 0; for (const char* s : L) { m.toca("baixo", baixo, b0 + i * p, s, p * .42, .85, -13 + g); m.toca("baixo", baixo, b0 + i * p + p * .75, s, p * .2, .6, -16 + g); i++; } };
  auto marcha = [&](double b0, int tempos, double g = 0) { for (int i = 0; i < tempos; i++) { m.toca("perc", bumbo, b0 + i, {}, 0, como(i % 2 ? .6 : 1, -14 + g)); for (double k : {.5, .75}) m.toca("perc", caixa_, b0 + i + k, {}, 0, como(k > .6 ? .5 : .8, -20 + g, .15)); } };
  auto piz = [&](double b0, std::initializer_list<const char*> L, double p = .5, double g = -10) { int i = 0; for (const char* s : L) { m.toca("dedo", pizz, b0 + i * p, s, .3, como(.9, g, i % 2 ? .25 : -.15)); i++; } };
  double b;
  // A: festa de casamento
  dholak(0, 6.5, 3); baix(0, {"D2", "G2", "A2"}, 2); m.mel("sopro", shehnai, 0, "A4:.25 B4:.25 D5:.5! F#5:.5 E5:.25 D5:.25 E5:.5 F#5:.25 G5:.25 A5:.75! G5:.25 F#5:.25 E5:.25 D5:.5 E5:.5 D5:.75!", como(1, -14, .1)); m.ac("sopro", metal_, m.b(66), "D4 F#4 A4 D5", .5, como(1, -16, 0, -8));
  // B: suspense e revelacao
  m.rufo(104, 128, -17, 2); m.ac("cordas", arco, m.b(104), "D4 G#4 C5", 1.6, como(.8, -20).trem(12).at(.4).so(.04).corte(3200)); m.ac("sopro", metal_, m.b(137), "D4 F#4 A4 D5", 1.1, como(1.1, -12, 0, -8)); m.toca("perc", timpano, m.b(137), "D2", 1.2, 1.1, -8); m.prato(137, .8, .01, -16); m.mel("cel", celesta, m.b(142), "A5:.25 D6:.25 F#6:.25 A6:.5", como(1, -15));
  // C: cem anos atras
  b = m.b(172); tanpura(b, 8); m.mel("sopro", assobio, b + .5, "A4:1 B4:.5 D5:1.5 E5:.5 D5:.5 B4:.5 A4:1.5 D5:.5 E5:.5 F#5:1.2", como(.9, -20, .1, -8)); dholak(m.b(225), 4, -3, false); baix(m.b(225), {"D2", "G2"}, 2, -1);
  // D: o nawab passeia
  b = m.b(296); dholak(b, 8.5, 0); { const char* L[] = {"D2", "A2", "D2", "A2", "G2", "D3", "A2", "E2"}; for (int i = 0; i < 8; i++) { m.toca("sopro", fagote, b + i, L[i], .4, como(1, -11, -.2)); m.toca("dedo", pizz, b + i + .5, i % 2 ? "F#4" : "A4", .3, como(.8, -14, .25)); } } m.mel("sopro", shehnai, b, "D5:.5 F#5:.25 E5:.25 D5:.5! B4:.5 A4:1 D5:.5 E5:.25 F#5:.25 G5:.5! F#5:.25 E5:.25 D5:.5 E5:.5 F#5:.25 E5:.25 D5:1!", como(.9, -16, .15));
  // E: centenas de caes
  b = m.b(428); dholak(b, 5, 4); dholak(b + .5, 4, 0); baix(b, {"D2", "G2"}, 2, 1); m.mel("dedo", banjo, b, "D5:.25 E5:.25 F#5:.25 A5:.5! F#5:.25 A5:.25 B5:.25 A5:.5! F#5:.5 E5:.25 G5:.5! E5:.25 C#5:.25 E5:.25 A5:.5!", como(1, -11, .15)); m.ac("sopro", metal_, m.b(451), "D4 F#4 A4", .4, como(1, -15, 0, -8));
  // F: Roshanara
  b = m.b(510); tanpura(b, 4.5, "D3", "A3", 1); m.mel("cel", celesta, b, "D6:.5 F#6:.5 A6:.5 F#6:.5 G6:.5 B6:.5 A6:.75", como(1, -14)); m.ac("cordas", arco, b, "D4 F#4 A4", 4.4, como(.6, -21).at(.3).so(.3).corte(2600));
  // G: anuncio
  b = m.b(588); { const char* L[] = {"A3", "D4", "A3", "E4", "A3", "F#4", "A3", "G4"}; for (int i = 0; i < 7; i++) m.toca("dedo", pizz, b + i * .5, L[i % 8], .3, como(.9, -11, i % 2 ? .2 : -.2)); } m.rufo(626, 648, -18, 2); m.ac("sopro", metal_, m.b(649), "D3 A3 D4 F#4 A4", 1.2, como(1.1, -12, 0, -8)); m.toca("perc", timpano, m.b(649), "D2", 1.3, 1.1, -8); dholak(m.b(652), 1.8, 2);
  // H: os cortesaos pensam; o latido; risada
  b = m.b(688); piz(b, {"D4", "F4", "A4", "G#4", "D4", "F4", "B4", "A4", "D4", "F4", "A4", "C5", "B4", "A4", "G4", "F4"}, .5); for (int i = 0; i < 8; i++) m.toca("perc", bloco, b + i, {}, 0, como(.6, -20, .3).hz(i % 2 ? 1400 : 1100)); m.mel("cel", celesta, m.b(724), "A5:.5 C#6:.5 E6:.5 A6:1.5", como(.9, -16)); m.ac("cordas", arco, m.b(724), "A3 C#4 E4", 5, como(.5, -23).at(.4).so(.3).corte(2400)); m.mudo.push_back({806, 817}); m.ac("sopro", metal_, m.b(818), "D3 G#3 C4 F#4", .6, como(1.1, -12, 0, -8)); m.toca("perc", timpano, m.b(818), "D2", 1.2, 1.1, -8);
  b = m.b(842); m.mel("sopro", fagote, b, "D3:.25 F#3:.25 A3:.25 F#3:.25 G3:.25 E3:.25 D3:.5!", como(1, -12, -.15)); dholak(b, 2, 0);
  // I: procura e Bobby
  b = m.b(882); piz(b, {"E4", "G4", "B4", "G4", "F#4", "A4", "C5"}, .5); m.rufo(918, 936, -18, 2); b = m.b(937); m.ac("sopro", metal_, b, "D4 F#4 A4 D5", .8, como(1.1, -12, 0, -8)); m.toca("perc", timpano, b, "D2", 1.2, 1.1, -8); dholak(b, 5, 3); baix(b, {"D2", "G2"}, 2, 1); m.mel("dedo", banjo, b + .5, "A5:.25 F#5:.25 A5:.5! B5:.25 A5:.25 F#5:.5 D5:.25 E5:.25 F#5:.25 G5:.25 A5:.75! D6:.5!", como(1, -12, .15));
  // J: convites
  b = m.b(1020); dholak(b, 9.5, 1); baix(b, {"G2", "D2", "A2", "D2", "G2"}, 2); m.mel("sopro", shehnai, b, "D5:.5 B4:.25 D5:.25 G5:.5! F#5:.25 E5:.25 D5:1 E5:.5 C#5:.25 E5:.25 A5:.5! G5:.25 F#5:.25 E5:1", como(.95, -15, .1)); m.mel("sopro", assobio, m.b(1086), "D5:.25 E5:.25 F#5:.25 G5:.25 A5:.5 B5:.5 D6:1.5 A5:1", como(.9, -18, .2, -8)); m.ac("sopro", metal_, m.b(1142), "A3 C#4 E4 G4", 1, como(1, -15, 0, -8));
  // K: gabinete ingles, valsinha de piano
  b = m.b(1176); { const char* B_[] = {"A2", "E2", "A2", "D2", "E2"}; const char* A_[] = {"C4 E4", "B3 D4", "C4 E4", "D4 F4", "B3 D4"}; for (int i = 0; i < 4; i++) { m.toca("dedo", piano, b + i * 1.5, B_[i], .5, como(.9, -13)); for (double k : {.5, 1.}) m.ac("dedo", piano, b + i * 1.5 + k, A_[i], .3, como(.6, -19)); } } m.mel("dedo", piano, b, "E5:.5 C5:.25 D5:.25 E5:.5 G#5:.5 E5:1 A5:.5 G5:.25 F5:.25 E5:.5 D5:1", como(.9, -14, .1)); m.mudo.push_back({1268, 1276}); m.ac("sopro", metal_, m.b(1277), "D2 A2 D#3 G#3 D4", 1.2, como(1.1, -11)); m.toca("perc", timpano, m.b(1277), "D2", 1.5, 1.2, -7);
  // L: o passo do nawab
  b = m.b(1310); dholak(b, 4, 4); { const char* L[] = {"D2", "F2", "G2", "A2"}; for (int i = 0; i < 4; i++) { m.toca("baixo", baixo, b + i, L[i], .6, 1, -10); m.toca("cordas", arco, b + i + .5, L[i], .2, como(.9, -11).corte(2200).at(.012).so(.05)); } } m.ac("sopro", metal_, m.b(1330), "D4 F4 A4", .35, como(1.1, -13, 0, -8)); m.ac("sopro", metal_, m.b(1345), "D4 G4 B4", .6, como(1.1, -13, 0, -8));
  // M, N: banda militar
  b = m.b(1378); marcha(b, 16, 0); baix(b, {"D2", "A2", "D2", "G2", "A2", "D2", "G2", "A2"}, 2, 0); m.mel("sopro", metal_, m.b(1400), "D4:.5 D4:.25 D4:.25 F#4:.5! A4:.5 D5:1! A4:.5 B4:.5 A4:.25 G4:.25 F#4:.5 A4:1! D5:.5 D5:.25 D5:.25 E5:.5! D5:.5 B4:.5 G4:.5 A4:.5 B4:.25 C#5:.25 D5:1.5!", como(1, -13, .1)); m.prato(1445, 1, .01, -17); m.prato(1512, 1, .01, -17);
  b = m.b(1620) - .0; (void)b; m.mel("sopro", metal_, m.b(1594), "F#4:.25 A4:.25 D5:.5! A4:.25 D5:.25 F#5:.9!", como(1, -14, .1)); m.ac("sopro", metal_, m.b(1594), "D3 A3 D4", 1.8, como(.9, -17, -.2));
  // O: a noiva
  b = m.b(1640); tanpura(b, 6.5, "D3", "A3", 1); m.mel("sopro", shehnai, b, "A4:.75 B4:.25 D5:1 E5:.25 F#5:.25 E5:.5 D5:1 B4:.5 A4:.5 B4:.25 D5:1.25!", como(.9, -16, .1)); m.mel("cel", celesta, m.b(1664), "D6:.25 F#6:.25 A6:.25 D7:.75", como(1, -16)); m.ac("cordas", arco, b, "D4 F#4 A4", 6, como(.5, -23).at(.4).so(.4).corte(2400));
  // P: casamento
  b = m.b(1746); dholak(b, 9, 4); dholak(b + .5, 8, 0); baix(b, {"D2", "G2", "A2", "D2"}, 2, 1); m.mel("sopro", shehnai, b, "D5:.25 E5:.25 F#5:.5! A5:.5 G5:.25 F#5:.25 E5:.5 G5:.5! F#5:.25 E5:.25 D5:.5 E5:.25 F#5:.25 A5:.5! B5:.25 A5:.25 F#5:.5 E5:.25 F#5:.25 G5:.25 E5:.25 D5:1!", como(1, -13, .1)); m.mel("dedo", banjo, b, "A4:.5 D5:.5 A4:.5 D5:.5 B4:.5 D5:.5 C#5:.5 E5:.5 A4:.5 D5:.5 F#5:.5 D5:.5", como(.8, -16, -.2)); m.mel("cel", celesta, m.b(1834), "D6:.25 F#6:.25 A6:.25 D7:.25 A6:.25 F#6:.25 A6:.25 D7:.75!", como(1, -15));
  // R: que nawab esquisito
  b = m.b(1888); { const char* L[] = {"D3", "F3", "G#3", "F3", "D3", "F3", "G#3"}; for (int i = 0; i < 7; i++) m.toca("sopro", fagote, b + i, L[i], .5, como(.9, -11, -.2)); } piz(b + .5, {"A4", "G#4", "A4", "D5", "A4", "G#4"}, 1, -13); m.mel("sopro", metal_, m.b(1954), "F4:.3 E4:.3 D#4:.3 D4:.9", como(.9, -16, .2, -10));
  // S: silencio, o leao
  m.mudo.push_back({2000, 2006}); m.toca("perc", timpano, m.b(2007), "D2", 1.8, 1.2, -6); m.ac("cordas", arco, m.b(2010), "D2 A2", 4.6, como(.8, -15).at(.5).so(.4).corte(1400)); m.ac("cordas", arco, m.b(2040), "D4 F4 A4", 2.6, como(.6, -21).trem(10).at(.5).so(.1).corte(2600));
  // T: tensao
  b = m.b(2086); { const char* L[] = {"D2", "D2", "D#2", "D2", "F2", "D2", "E2", "D2", "D#2", "D2", "G#2", "G2", "F2", "D#2", "D2"}; for (int i = 0; i < 15; i++) m.toca("cordas", arco, b + i * .5, L[i], .3, como(.7 + .02 * i, -10).corte(1500 + 70 * i).at(.012).so(.05)); } m.ac("cordas", arco, m.b(2134), "D4 G#4 C5", 4, como(.7, -21).trem(12).at(.6).so(.2).corte(3000)); for (int q : {2154, 2166, 2178}) m.toca("perc", timpano, m.b(q), "D2", .9, .9, -11);
  // U: heroico
  b = m.b(2210); { const char* L[] = {"D2", "D2", "F2", "G2"}; for (int i = 0; i < 5; i++) { m.toca("cordas", arco, b + i * .5, L[i % 4], .3, como(.9, -9).corte(2000).at(.012).so(.05)); } } b = m.b(2248); m.ac("sopro", metal_, b, "D3 A3 D4 F#4", 1.4, como(1.1, -12, 0, -8)); m.toca("perc", timpano, b, "D2", 1.3, 1.1, -8); m.mel("sopro", metal_, b + 1, "A4:.5 D5:1! E5:.5 F#5:1.5!", como(.95, -14, .1)); m.ac("cordas", arco, b, "D3 A3 D4 F#4", 4.8, como(.7, -18).at(.2).so(.3).corte(2600)); m.rufo(2304, 2325, -16, 2); m.ac("sopro", metal_, m.b(2327), "D3 A3 D4 F#4 A4", 1.1, como(1.1, -11, 0, -8)); m.toca("perc", timpano, m.b(2327), "D2", 1.3, 1.2, -7); dholak(m.b(2338), 3, 2); m.mel("dedo", banjo, m.b(2338), "D5:.25 F#5:.25 A5:.5! F#5:.25 A5:.25 D6:.75!", como(1, -12, .15));
  // V: hoje, em Gir
  b = m.b(2390); tanpura(b, 9, "G2", "D3", 1); m.mel("sopro", assobio, b, "D5:1 B4:.5 D5:.5 G5:1.5 F#5:.5 E5:.5 D5:1", como(.9, -19, .1, -8)); dholak(b, 9, -2, false); m.ac("cordas", arco, b, "G3 B3 D4", 5.5, como(.6, -21).at(.4).so(.4).corte(2600)); m.ac("sopro", metal_, m.b(2479), "D4 F#4 A4", .6, como(1, -14, 0, -8)); m.ac("cordas", arco, m.b(2479), "D3 F#3 A3 D4", 2.8, como(.6, -20).at(.2).so(.3).corte(2600));
  // W: o rugido e o cartao final
  b = m.b(2530); m.mel("dedo", piano, b, "A4:.5 D5:.5 F#5:1 E5:.5 D5:.5 B4:.5 D5:.5 E5:.5 F#5:.5 A5:1", como(.9, -14, .1)); m.ac("cordas", arco, b, "D3 A3 D4", 3.8, como(.6, -20).at(.3).so(.3).corte(2400)); m.ac("cordas", arco, b + 4, "G3 B3 D4 G4", 3.6, como(.7, -19).at(.3).so(.2).corte(2800)); m.rufo(2626, 2651, -16, 2); m.ac("sopro", metal_, m.b(2654), "D2 A2 D3 A3 D4", 2, como(1.1, -13, 0, -8)); m.toca("perc", timpano, m.b(2654), "D2", 1.8, 1.2, -8);
  b = m.b(2690); m.prato(2690, 1.6, .01, -15); m.toca("perc", timpano, b, "D2", 1.3, 1., -9); dholak(b, 4.6, 4); baix(b, {"D2", "G2"}, 2, 1); m.mel("sopro", shehnai, b, "D5:.25 E5:.25 F#5:.25 A5:.5! F#5:.25 A5:.25 B5:.25 A5:.5! F#5:.5 G5:.25 F#5:.25 E5:.25", como(1, -13, .15)); double f = b + 4.5; m.ac("sopro", metal_, f, "D4 F#4 A4 D5", .8, como(1.1, -12, 0, -8)); m.toca("baixo", baixo, f, "D2", .8, 1, -10); m.toca("perc", timpano, f, "D2", .8, 1, -9); m.prato(2757, .5, .01, -18);
}
}  // namespace audio
