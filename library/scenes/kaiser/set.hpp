// KAISER KE SETS: stadium shaam, practice maidan, raat ka match, jaali, locker room, office, balcony. Sab cheezein library/objects se.
#pragma once
#include "../../objects/stadium.hpp"
#include "../../objects/kamra.hpp"
const V3 SOL{.62, .42, -.60}, SOLD{.45, .55, -.72}, SOLA{.30, .80, -.60};
inline double kam(double) { return .35; }
inline double zyada(double) { return 1; }
inline void shaam(Mundo& m) { m.ceu("ceu4_por", {.amb = "#9A92E8", .forca = .74, .rot = 40, .chao = "#8AA05A"}); m.sol(SOL, 4.8, "#FFD9A0", 1.0); maidan(m); boards(m, 9.2, -15, 15); darshak(m, {0, 10.2, 0}, 30, 9, kam); goalpost(m, {3.6, 7.6, 0}); battikhamba(m, {-8.5, 9.6, 0}); battikhamba(m, {8.5, 9.6, 0}); jhanda(m, {-2.5, 3.0, 0}); ghaas(m, -2.4, 2.4, -1.5, .5, 260); }
inline void practice(Mundo& m) { m.ceu("ceu4_dia", {.amb = "#93A8F4", .forca = .85, .chao = "#9AB070"}); m.sol(SOLD, 4.4, "#FFEBC8", 1.1); maidan(m, 2.6, "#4AA048", "#66BC54"); goalpost(m, {-1.6, 6.5, 0}, .15); for (int i = 0; i < 6; i++) arvore(m, {-9. + i * 3.6, 15. + (i % 2) * 3, 0}, 1.0 + .15 * (i % 3), 11 + i); cerca(m, {-14, 11, 0}, {14, 11, 0}); for (double x : {-1.7, 1.5, 2.3}) m.contorna(m.cil(.13, .30, {x, 1.5 + .3 * x, .15}, mat("#FF6A1E", {.rug = .5}), {.n = 18, .r2 = .03}), 2.6); ghaas(m, -2.6, 2.6, -1.4, 1.2, 280, 9); }
inline void raat(Mundo& m, bool bheed = true) { m.ceu("ceu4_noite", {.amb = "#8090FF", .forca = .92, .chao = "#5A8A6A"}); m.sol(SOLA, 3.4, "#F4F0FF", 1.2); maidan(m, .75, "#2E8A48", "#46A656"); if (bheed) { boards(m, 9.2, -15, 15); darshak(m, {0, 10.2, 0}, 30, 9, zyada); } battikhamba(m, {-5.2, 9.4, 0}, 7.5, 4); battikhamba(m, {5.2, 9.4, 0}, 7.5, 4); ghaas(m, -2.4, 2.4, -1.5, .5, 200, 7); }
inline void raatBoard(Mundo& m) { raat(m); scoreboard(m, {.25, 3.2, 2.42}, 561); m.luz({.25, 1.4, 3.4}, 40, "#FFE2B0", .2, false); }
inline void raatBalcony(Mundo& m) { m.ceu("ceu4_noite", {.amb = "#8090FF", .forca = .9, .chao = "#5A8A6A"}); m.sol(SOLA, 2.8, "#F4F0FF", 1.2); balcony(m, {0, 1.0, 2.0}); darshak(m, {-4.6, 2.6, .4}, 6, 5, zyada, .95, 4, false); darshak(m, {4.6, 2.6, .4}, 6, 5, zyada, .95, 6, false); }
inline void raatBench(Mundo& m) { raat(m); dugout(m, {0, .60, 0}, 3.2); }
inline void raatJaali(Mundo& m) { m.ceu("ceu4_noite", {.amb = "#8090FF", .forca = .95, .chao = "#5A8A6A"}); m.sol(SOLA, 3.6, "#F4F0FF", 1.2); maidan(m, .10, "#2E8A48", "#46A656"); jaali(m, .78, -4.2, 4.2); darshak(m, {0, 2.6, 0}, 14, 7, zyada, .95, 8, false); battikhamba(m, {-3.6, 8.6, 0}, 6.5, 4); battikhamba(m, {3.6, 8.6, 0}, 6.5, 4); ghaas(m, -2.4, 2.4, -1.5, .3, 180, 12); }
inline void locker(Mundo& m) { lockerRoom(m); almaari(m, {-1.95, 1.25, 0}, "#3A78D8", 3); almaari(m, {2.25, 1.25, 0}, "#E8653A", 3); banco(m, {-2.0, .55, 0}, 1.3); m.luz({.9, .2, 2.2}, 16, "#FFD8A0", .1, false); }
inline void lockerSaada(Mundo& m) { lockerRoom(m); almaari(m, {-1.55, 1.25, 0}, "#3A78D8", 3); almaari(m, {0, 1.25, 0}, "#E8653A", 3); almaari(m, {1.55, 1.25, 0}, "#3A78D8", 3); banco(m, {1.7, .62, 0}, 1.2); }
inline void lockerMez(Mundo& m) { lockerSaada(m); mez(m, {0, -.12, 0}, 1.9); trophy(m, {.72, -.10, .46}, .62); }
inline void darwaze(Mundo& m) { lockerRoom(m, true); almaari(m, {-1.75, 1.25, 0}, "#3A78D8", 3); almaari(m, {1.75, 1.25, 0}, "#E8653A", 3); porta(m, {0, 1.55, 0}, 1.12, 1.98, [](double q) { double d = q - 749; return d <= 0 ? 0. : 1.75 * (1 - std::exp(-d * .55) * std::cos(d * .75)); }, "#C85A3A", 1); m.caixa({3, .1, 3.2}, {0, 3.2, 1.6}, mat("#F0B060", {.rug = .8})); m.luz({0, 2.4, 1.9}, 46, "#FFC070", .15, true); }
inline void daftar(Mundo& m) { office(m); kursi(m, {0, .78, 0}, [](double q) { double u = limita((q - 476) / 30., 0., 1.); return PI * (u * u * (3 - 2 * u)); }); mez(m, {0, -.18, 0}, 2.1); }
