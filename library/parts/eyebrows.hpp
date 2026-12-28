// PART 1: BHAUNH. 6 shapes: "kamaan" (patli nukeeli), "motti" (chhoti moti), "jhaadi" (ghani), "lehar" (lambi), "patti" (chaudi, kati hui), "dhaaga" (bahut patli).
#pragma once
#include "expressions.hpp"
inline void bhaunh(Canvas& c, const Shakl& s, const Bhaunh& b, double x, double y, int lado) {   // lado -1 = baayin, 1 = daayin
  c.save(); c.translate(x, y - b.uth * s.lift); c.rotate(-b.jhuk * lado); c.scale(lado, 1); double k = .05 * b.mod;
  if (s.bh == "kamaan") { Path p = cur({{-.095, .015}, {-.03, -.012 - k}, {.05, -.012 - k * .9}, {.115, .030}, {.05, .012 - k * .6}, {-.03, .014 - k * .6}}, true, .5); c.drawPath(p, S(.010, s.corB)); c.drawPath(p, F(s.corB)); }          // patli, nukeeli kamaan
  else if (s.bh == "motti") { c.drawPath(cur({{-.075, .0}, {.0, -k}, {.085, .008}}), S(.052, s.corB)); }                                                                                                                                 // chhoti moti patti
  else if (s.bh == "lehar") { Path p = cur({{-.110, .000}, {-.050, -.040 - k}, {.040, -.036 - k}, {.150, .034}, {.045, .010 - k * .7}, {-.050, .012 - k * .5}}, true, .6); c.drawPath(p, S(.014, s.corB)); c.drawPath(p, F(s.corB)); }                                                       // lambi lehar, bahar patli
  else if (s.bh == "patti") { Path p = pol({{-.130, -.034 - k * .6}, {.020, -.050 - k}, {.120, -.036 - k * .6}, {.135, .012}, {.010, .022 - k * .4}, {-.125, .038}}); c.drawPath(p, S(.026, s.corB)); c.drawPath(p, F(s.corB)); c.drawLine(.060, -.040 - k, .072, .012, S(.013, "#FFFFFF", .9)); }   // chaudi patti, kata hua nishaan
  else if (s.bh == "dhaaga") c.drawPath(cur({{-.095, .010}, {-.010, -.018 - k}, {.105, .004}}), S(.020, s.corB));                                                                                                                                                           // bahut patla dhaaga
  else { Path p = pol({{-.12, .03}, {-.11, -.030 - k}, {-.055, -.020 - k}, {-.03, -.050 - k}, {.02, -.028 - k}, {.05, -.052 - k * .7}, {.09, -.018 - k * .4}, {.145, -.012}, {.09, .035}, {0, .030 - k * .4}}); c.drawPath(p, S(.022, s.corB)); c.drawPath(p, F(s.corB)); }   // jhaadi jaisi
  c.restore();
}
