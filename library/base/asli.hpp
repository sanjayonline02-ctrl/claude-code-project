// ASLI AWAAZEIN: recording (ElevenLabs ya Openverse) se chhote tukde kaat kar lagana.
// Files CENA/som/el/NAAM.mp3 (sync.py videos/NAAM/el se laata hai). A.kaato("kadam", kahan_se, kitna, tom) ek tukda deta hai.
#pragma once
#include <som.hpp>
namespace audio {
struct Asli {
  fs::path ghar; mutable map<string, Som> yaad;
  const Som& poora(const string& naam) const { auto it = yaad.find(naam); if (it == yaad.end()) it = yaad.emplace(naam, le_som(ghar / (naam + ".mp3"), true)).first; return it->second; }
  /// t0 = recording me shuruaat (s), d = lambai, tom = 1 asli, 1.1 thoda patla aur tez, .9 bhaari. neeche = is Hz se neeche ki gadgadahat hatao
  Som kaato(const string& naam, double t0, double d, double tom = 1, double neeche = 70) const {
    const Som& x = poora(naam); Som r(size_t(n(d))); double p0 = t0 * SR; if (p0 >= x.size()) erro("recording " + naam + " me itna samay nahi hai");
    for (size_t i = 0; i < r.size(); i++) { double p = p0 + i * tom; size_t k = size_t(p); r.a[i] = k + 1 < x.size() ? x.a[k] + (x.a[k + 1] - x.a[k]) * (p - k) : 0; }
    r = pa(r, neeche); return norm(r.cada([&](double t) { return sobe(t, .005) * solta(t, d, min(.12, d * .4)); })); }
  /// sangeet: dono taraf ki awaaz (stereo), volume jaisa recording me hai. Beat par kaato taaki jod sunaai na de
  Som gaana(const string& naam, double t0, double d, double fa = .02, double fb = .12) const { Som x = le_som(ghar / (naam + ".mp3")); if (x.b.empty()) x.b = x.a; size_t i = min(x.size(), size_t(n(t0))), j = min(x.size(), i + size_t(n(d))); Som r; r.a.assign(x.a.begin() + i, x.a.begin() + j); r.b.assign(x.b.begin() + i, x.b.begin() + j); double D = r.dur(); return r.cada([&](double t) { return limita(t / fa, 0., 1.) * limita((D - t) / fb, 0., 1.); }); }
  /// kai alag-alag tukdon me se ek: sem badalne se tukda aur sur dono badalte hain, isliye do kadam kabhi ek jaise nahi
  Som ek(const string& naam, const vector<double>& kahan, double d, double sem, double tom = 1, double neeche = 70) const { Sorte g(uint64_t(int64_t(sem * 8)) + 977); size_t i = size_t(int64_t(sem * 2)) % kahan.size(); return kaato(naam, kahan[i], d, tom * g.entre(.95, 1.05), neeche); }
};
}  // namespace audio
