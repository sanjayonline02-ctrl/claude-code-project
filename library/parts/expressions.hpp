// EXPRESSIONS: har bhaav = bhaunh + aankh + muh ke numbers. Naya bhaav jodna ho to ek line jodo.
// 6 mukhya: shaant (normal), khush (happy), gussa (angry), darr (scared), udaas (sad), shak (suspicious).
#pragma once
#include "../base/outline.hpp"
struct Bhaunh { double uth = 0, jhuk = 0, mod = 0; };                 // uthna (+ = ooper), jhukav (+ = gussa, andar neeche), mod (+ = kamaan)
struct Aankh { string t = "khuli"; double gx = 0, gy = 0, k = 1; };   // khuli gol aadhi hansi band kaskar tedhi ; nazar ; size
struct Muh { string t = "seedha"; double k = 1, x = 0; };             // seedha muskaan hansi gol udaas daant tedha lehar cheekh jeebh laar
struct Bhaav { Bhaunh b[2]; Aankh a[2]; Muh m; double laal = 0; bool aansu = false, paseena = false; };
struct Shakl { string bh, an, mu, corB; double by = -.17, ay = -.01, my = .22, vao = .15, lift = .6; };   // bhaunh: kamaan motti jhaadi ; aankh: badam gol chhoti ; muh: hont daant moonchh
inline Bhaav bhaav(const string& n) {
  static const map<string, Bhaav> M = {
    {"shaant",  {{{0, 0, .2}, {0, 0, .2}}, {{"khuli"}, {"khuli"}}, {"seedha"}}},
    {"khush",   {{{.05, -6, .8}, {.05, -6, .8}}, {{"khuli", 0, 0, 1.1}, {"khuli", 0, 0, 1.1}}, {"hansi", 1.05}}},
    {"hairaan", {{{.13, -8, 1.}, {.13, -8, 1.}}, {{"gol", 0, 0, 1.35}, {"gol", 0, 0, 1.35}}, {"gol", 1.1}}},
    {"gussa",   {{{-.05, 26, -.2}, {-.05, 26, -.2}}, {{"aadhi", 0, .1, 1.}, {"aadhi", 0, .1, 1.}}, {"daant", 1.}, .8}},
    {"shak",    {{{-.05, 14, -.1}, {.11, -4, .9}}, {{"aadhi", .5, 0, .95}, {"khuli", .5, 0, 1.1}}, {"tedha", .8, .06}}},
    {"ghamand", {{{.07, -8, 1.}, {.07, -8, 1.}}, {{"band"}, {"band"}}, {"muskaan", 1.15}}},
    {"jalan",   {{{-.03, 20, .1}, {.03, 8, .3}}, {{"tedhi", .8, .1, 1.}, {"tedhi", .8, .1, 1.}}, {"lehar", .9}}},
    {"laalach", {{{.09, -12, .7}, {.09, -12, .7}}, {{"gol", .1, .5, 1.45}, {"gol", .1, .5, 1.45}}, {"laar", 1.1}}},
    {"jal_gaya",{{{.10, -24, -.3}, {.10, -24, -.3}}, {{"kaskar"}, {"kaskar"}}, {"jeebh", 1.35}, 1., true}},
    {"thahaka", {{{.08, -10, 1.}, {.08, -10, 1.}}, {{"hansi"}, {"hansi"}}, {"hansi", 1.45}, .4}},
    {"udaas",   {{{.02, -26, .1}, {.02, -26, .1}}, {{"khuli", 0, .5, 1.15}, {"khuli", 0, .5, 1.15}}, {"udaas", 1.}, 0, true}},
    {"darr",    {{{.10, -20, 0}, {.10, -20, 0}}, {{"gol", 0, 0, 1.2}, {"gol", 0, 0, 1.2}}, {"lehar", 1.2}, 0, false, true}},
    // Kaiser wale
    {"lalchi",      {{{.09, -12, .7}, {.09, -12, .7}}, {{"gol", .1, .5, 1.45}, {"gol", .1, .5, 1.45}}, {"hansi", 1.35}, .3}},   // laalach, bina laar ke
    {"aankh_maar",   {{{-.01, 8, .5}, {.14, -10, 1.1}}, {{"hansi"}, {"khuli", -.2, 0, 1.15}}, {"hansi", 1.25}, .25}},          // ek aankh maarna
    {"jhootha_dard", {{{.08, -26, -.1}, {.08, -26, -.1}}, {{"kaskar"}, {"kaskar"}}, {"cheekh", 1.05}, .7, true}},              // natak wala dard
    {"jhaank",       {{{.02, -16, .2}, {.13, -6, 1.}}, {{"kaskar"}, {"khuli", .9, .1, 1.2}}, {"tedha", 1.05, .02}, .3}},       // ek aankh khol kar jhaankna
    {"chupi_khushi", {{{.04, -22, .2}, {.04, -22, .2}}, {{"khuli", .7, .4, 1.05}, {"khuli", .7, .4, 1.05}}, {"muskaan", .95}, .2}},   // upar se dukhi, andar se khush
    {"dahad",        {{{-.06, 30, -.2}, {-.06, 30, -.2}}, {{"aadhi", 0, .1, 1.05}, {"aadhi", 0, .1, 1.05}}, {"cheekh", 1.15}, 1.}},   // dahaadna
    {"pighla",       {{{.10, -26, .3}, {.10, -26, .3}}, {{"gol", 0, -.1, 1.25}, {"gol", 0, -.1, 1.25}}, {"lehar", .9}, .5, true}},    // dil pighal gaya
    {"zor",          {{{-.03, 18, .1}, {-.03, 18, .1}}, {{"khuli", .6, 0, 1.}, {"khuli", .6, 0, 1.}}, {"daant", .85}, .4}}};         // daudne ka zor
  auto i = M.find(n); if (i == M.end()) erro("ye expression nahi hai: " + n); return i->second;
}
