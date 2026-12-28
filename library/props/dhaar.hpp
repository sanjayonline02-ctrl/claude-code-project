// CHAI KI DHAAR aur CHHEENTE (2D). bico = ketli ki naali, cp = kulhad, t = second.
#pragma once
#include "../base/outline.hpp"
inline void dhaar(Canvas& c, V2 bico, V2 cp, double t) { Path dh; dh.moveTo(bico).cubicTo(bico.x + .10, bico.y + .12, cp.x + .06 + .012 * std::sin(t * 26), (bico.y + cp.y) / 2, cp.x, cp.y - .10); c.drawPath(dh, S(.070, L)); c.drawPath(dh, S(.050, "#B96A2E")); c.save(); c.translate(-.010, 0); c.drawPath(dh, S(.016, "#F6CE98", .95)); c.restore(); }
inline void chheente(Canvas& c, V2 cp, double t) { for (int i = 0; i < 6; i++) { double u = resto(t * 2.2 + i * .17, 1), an = rad(-150 + i * 24); cheia(c, el(cp.x + (.08 + .22 * u) * std::cos(an), cp.y - .17 + (.08 + .22 * u) * std::sin(an) + .20 * u * u, .020 * (1.2 - u), .024 * (1.2 - u)), F("#D08A48"), .007); } }
