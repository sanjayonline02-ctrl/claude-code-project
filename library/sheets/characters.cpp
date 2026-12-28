// CHARACTER SHEETS: har character ki sheet (saamne + teen-chauthai, 6 bhaav, bhaunh/aankh/muh alag) aur transparent PNG.
// Chalao: sh library/render.sh sheets   (sirf ek: SIRF=bhola sh library/render.sh sheets)
#define main engineMain   // engine ka apna main yahan nahi chahiye
#include "historia.hpp"
#undef main
#include "../characters/amma.hpp"
#include "../characters/chhotu.hpp"
#include "../characters/bhola.hpp"
#include "../characters/kaiser.hpp"
#include "../characters/don.hpp"
#include "../characters/referee.hpp"
#include "../characters/coach.hpp"
#include "../characters/doctor.hpp"
#include "../characters/fan.hpp"
#include "../characters/guard.hpp"
struct Kaun { string id, naam, kaam, rang; void (*fn)(Canvas&, const Mudra&); const Shakl& (*shakl)(); double oonchai; };
struct Bh { const char* id; const char* naam; };
const Bh BH[6] = {{"shaant", "NORMAL"}, {"khush", "KHUSH"}, {"gussa", "GUSSA"}, {"darr", "DARR"}, {"udaas", "UDAAS"}, {"shak", "SHAK"}};
/// har bhaav ka apna pose, sirf chehra nahi badalta
Mudra mudra(const string& b, double vira) {
  Mudra p; p.b = bhaav(b); p.tx = 0; p.t = .32; p.kE = {-.47, -1.16}; p.hE = {-.50, -.84}; p.kD = {.47, -1.16}; p.hD = {.50, -.84};
  if (b == "khush") p.kE = {-.62, -1.42}, p.hE = {-.66, -1.86}, p.kD = {.62, -1.42}, p.hD = {.66, -1.86};
  if (b == "gussa") p.kE = {-.72, -1.20}, p.hE = {-.36, -.92}, p.kD = {.72, -1.20}, p.hD = {.36, -.92}, p.jhuk = 2;
  if (b == "darr") p.kE = {-.56, -1.18}, p.hE = {-.20, -1.36}, p.kD = {.56, -1.18}, p.hD = {.20, -1.36}, p.jhuk = -3, p.dab = .98;
  if (b == "udaas") p.kE = {-.42, -1.12}, p.hE = {-.40, -.78}, p.kD = {.42, -1.12}, p.hD = {.40, -.78}, p.tilt = 7, p.dab = .97;
  if (b == "shak") p.kE = {-.70, -1.18}, p.hE = {-.36, -.92}, p.kD = {.64, -1.16}, p.hD = {.12, -1.40}, p.tilt = -5;
  if (b == "shak" && vira > 0) p.kE = {-.64, -1.16}, p.hE = {.10, -1.40}, p.kD = {.70, -1.18}, p.hD = {.36, -.92};
  if (vira > 0) ghumao(p, vira); return p;
}
void rakho(Canvas& a, const Canvas& s, int X, int Y) { for (int y = max(0, -Y); y < s.h && y + Y < a.h; y++) for (int x = max(0, -X); x < s.w && x + X < a.w; x++) { const float* p = &s.px[(size_t(y) * s.w + x) * 4]; float* q = &a.px[(size_t(y + Y) * a.w + x + X) * 4]; for (int k = 0; k < 4; k++) q[k] = p[k] + q[k] * (1 - p[3]); } }
void png(const fs::path& f, const Canvas& c) {
  string d(c.px.size(), 0); for (size_t i = 0; i < c.px.size(); i += 4) { float a = c.px[i + 3]; for (int k = 0; k < 3; k++) d[i + k] = char(int(limita(a > 0 ? c.px[i + k] / a : 0.f, 0.f, 1.f) * 255 + .5f)); d[i + 3] = char(int(limita(a, 0.f, 1.f) * 255 + .5f)); }
  fs::create_directories(f.parent_path()); FILE* o = popen((ffmpeg() + fmt(" -v error -y -f rawvideo -pix_fmt rgba -s %dx%d -i - -frames:v 1 ", c.w, c.h) + aspas(f)).c_str(), GRAVA_BIN); if (!o) erro("FFmpeg nahi chala"); fwrite(d.data(), 1, d.size(), o); if (pclose(o)) erro("PNG nahi bani: " + f.string());
}
Canvas banao(const Kaun& k, Mudra p, int w, int h, double u, double pair) { Canvas c(w, h); c.translate(w / 2., pair); c.scale(u); if (k.id == "bhola" && std::fabs(p.hE.x) > .35) for (V2* v : {&p.kE, &p.hE, &p.kD, &p.hD}) v->x *= 1.28;   // gol-matol hai, baahein chaudi
  c.save(); k.fn(c, p); while (!c.pilha.empty()) c.restore(); return c; }
Canvas part(const Kaun& k, const string& b, int kya, int w, int h, double u, double vira = 0) { Canvas c(w, h); c.translate(w / 2., h / 2.); c.scale(u); Mudra p = mudra(b, vira); const Shakl& s = k.shakl(); double y0 = kya == 1 ? s.by : kya == 2 ? s.ay : s.my + .03; p.b.laal = 0; p.b.aansu = p.b.paseena = false; chehra(c, s, p.b, -y0, p.tx, p.t, 1, false, vira, kya); while (!c.pilha.empty()) c.restore(); return c; }
void likho(Canvas& c, const string& s, double x, double y, double t, const string& cor) { letra(c, s, x, y, t, cor, 0, cor == "#FFFFFF" ? .16 : 0); }
void sheet(const Kaun& k, const fs::path& out) {
  const int W = 2160, H = 3000; Canvas a(W, H); a.drawRect(0, 0, W, H, F(gl({0, 0}, {0, double(H)}, {"#FFF6E6", "#F6E2C6"}))); a.drawRect(0, 0, W, 170, F(k.rang)); likho(a, k.naam, W / 2., 85, 92, "#FFFFFF");
  // do bade view
  const char* v[2] = {"SAAMNE SE", "TEEN-CHAUTHAI"}; for (int i = 0; i < 2; i++) { double cx = W * (.27 + .46 * i); a.drawPath(ret(cx - 460, 215, cx + 460, 1165, 40), F("#FFFFFF", .75)); Paint s = F("#7A4A58", .35); s.borrao = 14; a.drawPath(el(cx, 1062, 190, 26), s); Canvas f = banao(k, mudra("shaant", i), 900, 900, 292 * 2.9 / k.oonchai, 840); rakho(a, f, int(cx) - 450, 220); likho(a, v[i], cx, 1118, 40, est::L); }
  // 6 bhaav, dono view me
  for (int j = 0; j < 6; j++) { double cx = 190 + j * 356; a.drawPath(ret(cx - 166, 1200, cx + 166, 2130, 30), F("#FFFFFF", .75)); a.drawPath(ret(cx - 166, 1200, cx + 166, 1262, 30), F(k.rang)); likho(a, BH[j].naam, cx, 1231, 38, "#FFFFFF"); for (int i = 0; i < 2; i++) { Canvas f = banao(k, mudra(BH[j].id, i), 332, 430, 146 * 2.9 / k.oonchai, 418); rakho(a, f, int(cx) - 166, 1264 + i * 430); } }
  // teen parts alag alag
  const char* pn[3] = {"BHAUNH", "AANKH", "MUH"}; for (int r = 0; r < 3; r++) { double y = 2165 + r * 268; a.drawPath(ret(24, y, W - 24, y + 250, 30), F(r % 2 ? "#FFFFFF" : "#FBEBD3", .85)); likho(a, pn[r], W / 2., y + 30, 34, k.rang); for (int j = 0; j < 6; j++) { Canvas f = part(k, BH[j].id, 1 << r, 340, 205, 470); rakho(a, f, 20 + j * 356, int(y) + 44); } }
  Img o(W, H, 3); for (size_t i = 0; i < o.p.size() / 3; i++) for (int q = 0; q < 3; q++) o.p[i * 3 + q] = a.px[i * 4 + q]; grava_imagem(out / (k.id + "_sheet.jpg"), o, 2);
}
Historia historia() { return {}; }
int main(int n, char** v) {
  if (const char* s = getenv("SKILL")) PASTA_SKILL() = s;
  fs::path out = n > 1 ? v[1] : "previews"; fs::create_directories(out);
  const vector<Kaun> K = {{"amma", "AMMA", "", "#C42272", amma, S_amma, 2.9}, {"chhotu", "CHHOTU", "", "#2F6CE0", chhotu, S_chhotu, 2.95}, {"bhola", "BHOLA DOODHWALA", "", "#2E8A50", bhola, S_bhola, 3.1}};
  const char* sirf = getenv("SIRF"); vector<std::thread> T; for (auto& k : K) if (!sirf || k.id == string(sirf)) T.emplace_back([&k, out] {
    sheet(k, out); const char* pn[3] = {"bhaunh", "aankh", "muh"};
    for (auto& b : BH) { for (int i = 0; i < 2; i++) png(out / "png" / k.id / (string(i ? "teen-chauthai_" : "saamne_") + b.id + ".png"), banao(k, mudra(b.id, i), 700, 900, 262, 860)); for (int r = 0; r < 3; r++) png(out / "png" / k.id / "parts" / (string(b.id) + "_" + pn[r] + ".png"), part(k, b.id, 1 << r, 400, 260, 560)); }
    printf("%s\n", k.id.c_str()); fflush(stdout); });
  for (auto& t : T) t.join();
}
