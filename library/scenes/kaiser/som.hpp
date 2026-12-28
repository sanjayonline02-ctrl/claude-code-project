// KAISER KA SOUND: sab code se bana (48 kHz), koi download nahi. Har awaaz us frame par jahan screen par wo cheez hoti hai.
// Niyam: "ding / boing / pop" jaise generic effect nahi. Kapda, ghaas, tile, jaali, darwaza, kaagaz, bheed: har cheez apni asli awaaz ke hisaab se banti hai.
// Volume: awaaz -16 LUFS, effects -26, music -30 (bolte waqt aur neeche jaata hai).
#pragma once
#include <som.hpp>
namespace audio {
// ---------------------------------------------------------------- asli cheezon ki awaaz
/// kapde ki sarsarahat: d second, zor ke do-teen jhatke
inline Som pano(double d, double sem = 0, double f = 900) { Sorte g(uint64_t(sem) + 301); vector<double> m(size_t(max(4., d * 16))); for (auto& x : m) x = std::pow(g.um(), 1.6); return norm(pf(branco(d, sem + 7), f * .45, f * 3.2).cada([&](double t) { return quebrada(m, t, d) * sobe(t, .02) * solta(t, d, d * .45); })); }
/// joota ghaas par: narm dhamak + pattiyan
inline Som kadamGhaas(double sem = 0) { Sorte g(uint64_t(sem) + 5); double f = g.entre(62, 84); return norm(onda(.16, [&](double t) { return f + 40 * std::exp(-t / .012); }, [](double p, double t) { return sen(p) * std::exp(-t / .032); }) * .9 + pf(branco(.16, sem), 1400, 6200).cada([](double t) { return .55 * std::exp(-t / .030) * sobe(t, .006); }) + crepita(.16, 120, sem, .06, 2200, 8000) * .35); }
/// joota tile par: sakht ediyan, chhota kamra
inline Som kadamTile(double sem = 0, double vazan = 1) { Sorte g(uint64_t(sem) + 9); double f = g.entre(105, 135) / vazan; return norm(modos(.18, {{f, 1, .030}, {f * 2.7, .45, .016}, {f * 6.1, .25, .008}, {2100 * g.entre(.9, 1.1), .10, .006}}, sem) + clique(.18, 300, 3800, .006, sem) * 1.1 + pf(branco(.18, sem + 2), 2500, 7000).cada([](double t) { return .10 * std::exp(-t / .035); })); }
/// referee ki seeti: do paas-paas sur aur andar ghoomta daana, saath me saans
inline Som seeti(double d, double sem = 0) { Sorte g(uint64_t(sem) + 71); double dr = g.entre(.99, 1.01); return norm(gera(d, [&](double t) { double u = .62 + .38 * std::sin(2 * PI * (31 + 6 * t) * t + .8 * std::sin(2 * PI * 9 * t)), b = dr * (1 - .035 * std::exp(-t / .03)); return u * (sen(2780 * b * t) + .72 * sen(2935 * b * t) + .20 * sen(5710 * b * t)); }) * .5 + pf(branco(d, sem), 2200, 7600) * .16).cada([&](double t) { return sobe(t, .018) * solta(t, d, .05); }); }
/// taar ki jaali: kai patli taarein jhanjhanati hain
inline Som jaaliKhanak(double d = .8, double sem = 0, double zor = 1) { Som x(size_t(n(d))); Sorte g(uint64_t(sem) + 401); for (int i = 0; i < int(26 * zor); i++) { double u = std::pow(g.um(), 1.8) * d * .75, f = g.entre(1500, 5200); soma_em(x, modos(.22, {{f, 1, .045}, {f * 1.47, .5, .028}, {f * 2.13, .3, .016}}, sem * 31 + i), u, (1 - u / d) * g.entre(.3, 1)); } return norm(x + barra(d, 172, .55, .22, .7, 5, sem) * .6 + clique(d, 200, 1800, .014, sem) * .6); }
/// kaagaz ek jhatke me
inline Som kaagaz(double d = .22, double sem = 0) { return norm(papel(d, sem, 160) * .8 + crepita(d, 260, sem, .07, 1800, 9000)).cada([&](double t) { return sobe(t, .008) * solta(t, d, d * .5); }); }
/// pen ki ghisawat: haath ke aage peeche hone ke saath
inline Som penGhisaav(double d, double lay = 7, double sem = 0) { return norm(pf(branco(d, sem), 2600, 7400) + pf(branco(d, sem + 1), 500, 1200) * .25).cada([&](double t) { double u = std::fabs(std::sin(PI * lay * t)); return (.15 + .85 * u * u) * sobe(t, .02) * solta(t, d, .05); }); }
/// straw se aakhri chuski
inline Som chuski(double d, double sem = 0) { Sorte g(uint64_t(sem) + 88); vector<double> m(size_t(d * 34) + 4); for (auto& x : m) x = std::pow(g.um(), 1.3); return norm(pf(branco(d, sem), 700, 2400) + pf(branco(d, sem + 2), 180, 420) * .7).cada([&](double t) { return quebrada(m, t, d) * sobe(t, .05) * solta(t, d, .06); }); }
/// boond
inline Som boond(double f = 820, double sem = 0) { return norm(onda(.11, [&](double t) { return f * (1 + 1.1 * std::pow(t / .11, 1.6)); }, [](double p, double t) { return sen(p) * std::exp(-t / .026) * sobe(t, .003); }) + clique(.11, 2500, 9000, .002, sem) * .12); }
/// haath ki thapki / chaanta
inline Som thapki(double sem = 0, double narm = .5) { return norm(clique(.14, 350, 2600 + 3000 * (1 - narm), .012 + .010 * narm, sem) + onda(.14, [](double t) { return 130 + 80 * std::exp(-t / .01); }, [&](double p, double t) { return sen(p) * std::exp(-t / .024) * narm; })); }
/// bheed ka ek saath "ohhh": neeche girta sur
inline Som bheedOh(double d, double sem = 0) { return norm(gente_(d, 34, sem, .55, 120, 235)).cada([&](double t) { return sobe(t, .16) * std::pow(solta(t, d, d * .7), 1.3); }); }
/// jeebh ki "tk"
inline Som tk(double sem = 0) { return norm(modos(.07, {{960, 1, .010}, {1720, .6, .006}, {3100, .25, .004}}, sem) + clique(.07, 1800, 7000, .002, sem) * .5); }
/// chamde ki kursi ki kirr
inline Som chamda(double d, double sem = 0) { return norm(gemido(d, 210, .82, sem, .4) * .7 + pf(crepita(d, 90, sem, .3, 500, 2600), 400, 2800)); }

inline void awaazein(Efeitos& X) {
  auto ghaas = [&](std::initializer_list<double> L, double g, double pan) { int i = 0; for (double q : L) X(kadamGhaas(q), q, g + (i++ % 2 ? -1.5 : 0), pan, -26); };
  auto tile = [&](std::initializer_list<double> L, double g, double pan, double v = 1) { int i = 0; for (double q : L) X(kadamTile(q, v), q, g + (i++ % 2 ? -1.5 : 0), pan, -15); };
  // jagah ki hawa
  X.amb(norm(gente_(8.6, 34, 1, .15)), 0, 242, -31, .5); X.amb(norm(vento(8.4, 1)), 0, 242, -38, .5);
  X.amb(pf(branco(6.6, 4), 70, 260), 224, 420, -47, .4); X.amb(norm(vento(2.8, 2, 220, 620)), 402, 478, -34); X.amb(cigarra(2.8, 3, 4300), 402, 478, -46);
  X.amb(pf(branco(3.5, 6), 60, 190), 460, 563, -46); X.amb(norm(gente_(7.2, 44, 7, .5)), 545, 756, -28, .4); X.amb(pf(branco(9.4, 8), 70, 260), 738, 1019, -47, .4); X.amb(norm(gente_(3.4, 40, 9, .7, 130, 270)), 1001, 1100, -27, .3);
  // A. maidan
  X(pano(.30, 1), 6, -25); X(pano(.26, 2), 19, -26); X(pano(.35, 3, 700), 45, -24); X(thapki(1), 49, -27, -.1); X(thapki(2), 50, -28, .1);
  ghaas({78, 82, 86, 91}, -21, -.1); X(pano(.3, 4), 94, -28); ghaas({112, 115.5, 119, 122.5, 126}, -16, .5); X(seeti(.42, 1), 129, -21, .35, -12); X(kaagaz(.16, 2), 131, -17, .25); X(espanto(1.1, 2, 34), 132, -20); ghaas({133, 136}, -23, -.3);
  X(thapki(3, .2), 148, -19, .15); X(pano(.35, 5), 187, -22, -.1); X(pano(.16, 6), 192, -24); X(pano(.14, 7), 199, -26); X(tk(1), 208, -17, .05);
  // scene badalti cheezein: khamba, parda, ped, loha, jaali, eent, pathar. Har ek ki apni awaaz
  X(passa(.55, .27, 160, 900, .7, 1), 225, -21); X(pano(.7, 11, 620), 401, -14); X(capim(.6, 12), 460, -15); X(passa(.5, .25, 90, 420, .6, 13), 547, -18); X(jaaliKhanak(.5, 14, .6), 637, -23); X(rolar(.6, 15, 60, 420), 738, -17); X(passa(.5, .25, 120, 640, .7, 16), 1003, -20);
  // B. kanghi, gend, jersey, contract
  for (int i = 0; i < 6; i++) X(crepita(.26, 210, i + 20, .14, 1500, 6000), 238 + i * 10.5, -23 + (i % 2) * -2, .1);
  { Som g = rolar(1.5, 3, 90, 520); X(g.cada([](double t) { return lp(t, {{0, .25}, {.45, 1}, {1.0, .5}, {1.5, 0}}); }), 299, -20, .2); } X(kadamTile(31), 322, -19, .1); X(kadamTile(32), 334, -19, -.1); X(pano(.2, 33), 313, -25); X(thapki(8, .8), 330, -23, -.4);
  { int i = 0; for (int q : {344, 351, 358, 365, 373}) { X(pano(.20, 40 + i, 760 + 170 * i), q - 2, -13, i % 2 ? .2 : -.2); X(kadamTile(50 + i), q + 6, -24); i++; } }
  X(kaagaz(.28, 3), 379, -15, -.1); X(penGhisaav(.5, 7.2, 1), 386, -17, .1); X(kaagaz(.18, 4), 402, -18, -.2);
  // C. daud, jaangh, girna, doctor
  ghaas({406, 410, 414}, -15, -.4); X(thapki(9, .4), 419, -14, -.2); ghaas({424.5, 435}, -17, -.2); X(pano(.25, 60), 439, -17); X(baque(.45, 58, 3, 1.2), 447.5, -9); X(capim(.5, 5), 448, -14); X(kadamGhaas(77), 453, -20); ghaas({446, 449.5, 453, 456.5}, -21, .5);
  // D. ghadi, chamde ki kursi
  for (int i = 0; i < 6; i++) X(madeira(i % 2 ? 1450 : 1720, .06, i), 466 + i * 15, -27, -.5, -12); X(chamda(1.0, 2), 477, -15); X(madeira(150, .3, 4), 505, -15); X(pano(.25, 62, 600), 512, -24); X(thapki(12, .9), 526, -18, .2); X(chamda(.35, 5), 527, -21);
  // E. scoreboard ke patte, coach, balcony, juice
  for (int i = 0; i < 3; i++) X(madeira(520 + 90 * i, .12, 70 + i), 561 + i * 2.6, -12, .1); X(bheedOh(1.5, 3), 563, -15); X(thapki(13, .6), 567, -20, -.1); X(barra(.9, 196, .8, .30, .7, 5, 2), 591, -20, .3); X(pano(.2, 63), 590, -21, .3);
  X(chuski(.42, 1), 607, -18, .1); X(pano(.22, 64), 622, -17); X(kadamGhaas(80), 628, -18); X(modos(.12, {{420, 1, .02}, {1130, .5, .012}}, 3), 634, -20, .15); X(norm(pf(branco(.35, 9), 700, 5200).cada([](double t) { return std::exp(-t / .07) * sobe(t, .005); }) + crepita(.35, 90, 4, .12, 600, 3000)), 634.5, -17, .15);
  // F. daud, chhalaang, jaali, jhagda, red card, udaan
  ghaas({645, 648.5, 652, 655.5, 659}, -14, -.4); X(pano(.55, 65, 700), 661, -14, -.1); X(jaaliKhanak(.7, 2), 668, -17, -.05); X(baque(.35, 66, 5), 679, -13); { Sorte g(77); for (double q = 681; q < 720; q += g.entre(2.2, 4.6)) { X(g.um() < .55 ? baque(.22, g.entre(70, 120), q, .7) : thapki(q, g.entre(.2, .9)), q, g.entre(-19, -13), g.entre(-.35, .35)); if (g.um() < .45) X(pano(.22, q, g.entre(600, 1300)), q + 1, -20, g.entre(-.4, .4)); } }
  X(jaaliKhanak(.6, 5), 690, -23, .1); X(jaaliKhanak(.5, 6), 706, -25, .2); X.amb(norm(gente_(1.7, 50, 12, 1.1, 150, 310)), 678, 727, -18, .25);
  ghaas({701, 704.5, 708, 711.5, 715}, -17, -.5); X(seeti(.30, 2), 716, -20, -.2, -12); X(seeti(.55, 3), 727, -24, -.2, -12); X(kaagaz(.15, 6), 719, -15, -.1); X(jaaliKhanak(.9, 7, 1.3), 722, -15, .1); X(pano(.40, 66, 820), 723, -15, .2); X(baque(.4, 60, 8, 1.1), 734, -10, .25); X(capim(.35, 9), 734, -15, .25); X(espanto(.9, 5, 30), 733, -23);
  // H. darwaza, Don ke bhaari kadam, almaari, soch, chashma, contract, gale lagna
  X(norm(madeira(118, .6, 5) + baque(.6, 56, 6, 1.3) + barra(.6, 240, .35, .14, .7, 5, 6) * .4), 751, -7, -.15, -9); X(gemido(.35, 260, 1.25, 7, .4), 754, -24, -.25); tile({752, 757}, -14, 0, 1.5); tile({773, 777, 781, 785}, -12, .1, 1.6); X(pano(.25, 67, 600), 757, -18);
  X(norm(barra(.6, 128, .8, .16, .8, 7, 8) + clique(.6, 200, 1500, .012, 8)), 789, -15, .35, -10); X.amb(pf(norm(gente_(1.6, 24, 21, 1.2, 150, 330)), 380, 2200), 815, 860, -20, .15); X(boond(780, 1), 826, -23, .2); X(boond(900, 2), 846, -25, .2); tile({856, 862}, -20, .3); X(boond(840, 3), 873, -24, .25);
  X(modos(.08, {{1850, 1, .012}, {3260, .5, .008}}, 9), 878, -20, -.1); X(thapki(14, .95), 881, -19, -.15); X(pano(.25, 68, 600), 880, -23); X(thapki(15, .95), 889, -23, -.15); tile({907, 912}, -15, 0, 1.6); X(pano(.2, 69, 600), 909, -19); X(kadamTile(90), 911, -21, .4);
  X(kaagaz(.30, 7), 944, -13, -.2); X(thapki(16, .3), 947, -14, -.2); tile({958, 962}, -17, .1, 1.3); X(baque(.25, 84, 9, .7), 966, -17); X(pano(.35, 70, 600), 965, -17); for (int q : {973, 980, 987}) X(thapki(q, .9), q, -20, .1); X(tk(2), 990, -18, .15);
  // Z. bheed, taaliyan, lakdi ke tukdon jaise button
  X(viva(2.6, 4, 40), 1011, -18); X(aplauso(2.8, 3, 70), 1014, -22); X(pano(.3, 71), 1014, -23); { int i = 0; for (int q : {1016, 1026, 1036}) X(madeira(250 + 55 * i, .22, 100 + i), q + 2, -14, (i++ - 1) * .3); }
}
inline void som(Mesa& M) {
  M.vol_musica = -30; M.vol_efeitos = -25.5; M.cam = -17; M.ambiente = -3; M.pancadas = {{448, 5, .5}, {751, 8, .7}, {947, 3, .3}}; awaazein(M.X);
  // sangeet: nylon guitar, bass, ganza aur surdo ka halka samba. 16 frame = ek beat (112 bpm)
  auto& m = M.musica(16, 2); typedef pair<const char*, const char*> Ac; const Ac C6{"C3", "E3 A3 D4 G4"}, A7{"A2", "G3 C#4 E4 B4"}, Dm{"D3", "F3 A3 C4 E4"}, G7{"G2", "F3 B3 D4 A4"}, Am{"A2", "G3 C4 E4 B4"}, E7{"E2", "G#3 D4 E4 B4"}, F6{"F2", "A3 D4 E4 A4"};
  auto samba = [&](double q0, double q1, vector<Ac> CH, double g = 0, bool dhol = true) { double b0 = m.bi(q0); for (int i = 0; q0 + i * 16 < q1 - 6; i++) { double b = b0 + i; auto& c = CH[size_t(i / 2) % CH.size()]; int r = mid(c.first);
      static const double T1[] = {0, .75}, T2[] = {.25, .5}; for (double t : i % 2 ? T2 : T1) if (m.q0 + (b + t) * 16 < q1 - 4) m.ac("dedo", viola, b + t, c.second, .42, como(.8, -13 + g, .12), .010);
      m.toca("baixo", baixo, b, i % 2 ? r + (r > 45 ? -5 : 7) : r, .8, como(.9, -13 + g, 0, -26)); if (dhol) { if (i % 2) m.toca("perc", bumbo, b, {}, 0, como(.7, -15 + g, 0, -22)); for (int k = 0; k < 4; k++) m.toca("perc", ganza, b + k * .25, {}, 0, como(k == 0 || k == 3 ? .9 : .45, -22 + g, .25).sem(k)); } } };
  samba(2, 126, {C6, A7, Dm, G7}); m.mel("sopro", assobio, 1, "G4:.75! E4:.25 G4:.5 A4:.5 -:.5 B4:.25 C5:.75 A4:.5 G4:1.25 -:.75", como(1, -21, .15, -10).de(-1), 1); m.mudo.push_back({128, 172});
  samba(176, 410, {C6, A7, Dm, G7, C6, F6, G7}); m.mel("dedo", pizz, m.bi(242), "E4:.5 G4:.5 A4:.5 G4:.5 C5:1 A4:.5 F4:.5 A4:.5 B4:.5 D5:1", como(1, -14, -.2)); m.mel("sopro", assobio, m.bi(338), "C5:.25! E5:.25 G5:.5 E5:.25 A5:.5! G5:.25 F5:.25 D5:.25 E5:.5", como(1, -21, .15, -10), 0);
  samba(413, 446, {Dm, G7}, 1); m.mudo.push_back({447, 468});
  // office: dheema khatra
  { double b = m.bi(472); m.ac("cordas", arco, b, "A2 E3 C4", 4.8, como(.8, -14, 0, -7).corte(1100).at(.6).so(.7)); m.mel("sopro", fagote, b + .5, "A2:.75 C3:.25 E3:.75 D#3:1.25 -:.25 A2:.75", como(1, -15, -.1, -10)); m.ac("dedo", pizz, m.bi(526), "A3 C4 E4", .5, como(1, -14)); }
  // match: batucada, jhagde tak badhti hui
  samba(556, 612, {Am, E7}, -1); samba(642, 716, {Am, Dm, E7}, 1); { double b = m.bi(645); for (int i = 0; i < 18; i++) m.toca("perc", caixa_, b + i * .25, {}, 0, como(i % 4 == 0 ? .9 : .4 + .02 * i, -21, -.15).sem(i % 5)); } m.mudo.push_back({613, 640}); m.mudo.push_back({719, 742});
  // Don gussa: ek khincha hua sur
  { double b = m.bi(757); m.ac("cordas", arco, b, "E2 B2", 3.2, como(.8, -13, 0, -8).corte(900).at(.05).so(.5).trem(11)); m.ac("cordas", arco, m.bi(806), "D3 A3 F4", 3.4, como(.7, -15, 0, -7).corte(1300).at(.5).so(.7)); }
  // jhoothe aansu: natak wala dukhi cello
  { double b = m.bi(854); m.ac("dedo", viola, b, "A2 E3 A3 C4", 2, como(.8, -13), .06); m.ac("dedo", viola, b + 2, "D3 A3 D4 F4", 1.2, como(.8, -13), .06); m.mel("cordas", arco, b, "E4:1 F4:.5 E4:.5 D4:1.1", como(1, -13, -.1, -6).corte(2100).at(.10).so(.25)); } m.mudo.push_back({909, 943});
  // naya contract: samba wapas
  samba(946, 1084, {C6, A7, Dm, G7}, 1.5); m.mel("sopro", assobio, m.bi(962), "G4:.5! C5:.5 E5:.75 D5:.25 C5:.5 A4:.5 -:.5 F4:.25 A4:.25 C5:.5 D5:.5 B4:.5 G4:.5 C5:.5!", como(1, -20, .15, -10), 1); m.ac("dedo", viola, m.bi(1086), "C3 G3 E4 A4 D5", 1, como(1, -11), .05); m.toca("perc", bumbo, m.bi(1086), {}, 0, .9, -13);
}
}  // namespace audio
