// Cộng hưởng A(f): đường cong biên độ dao động cưỡng bức ổn định theo tần số lực f
import { S, P, isSpring, TAU, D } from '../state.js';
import { sim, ampForced, f0 } from '../physics/engine.js';
import { pal, txt, dashed, dot } from '../render2d/primitives.js';
import { axes } from './axes.js';
import { fx, niceMax, niceStep, fnice } from '../utils/format.js';

export function plotResonance(g, W, H) {
  const c = pal(), p = P(), sp = isSpring(), B = { l: 66, t: 38, r: W - 58, b: H - 30 }; if (B.r - B.l < 60 || B.b - B.t < 40) return;
  const mul = sp ? 100 : 1 / D, cap = sp ? 0.3 : 1.4, f00 = f0(), fmax = Math.max(2.2 * f00, p.f * 1.15), N = 180, pts = [];
  let peak = 0; for (let i = 0; i <= N; i++) { const f = fmax * i / N, a = Math.min(cap, ampForced(TAU * f)) * mul; pts.push([f, a]); if (a > peak) peak = a; }
  const ym = niceMax(peak * 1.12), st = niceStep(ym, 4);
  const yt = []; for (let v = 0; v <= ym + 1e-9; v += st) yt.push([v, fnice(v)]);
  const fs = niceStep(fmax, 5), xt = []; for (let f = 0; f <= fmax + 1e-9; f += fs) xt.push([f, fx(f, fs < 1 ? 1 : 0)]);
  const { X, Y } = axes(g, B, { xmin: 0, xmax: fmax, ymin: 0, ymax: ym, yName: sp ? 'A (cm)' : 'α (°)', xName: 'f (Hz)', xticks: xt, yticks: yt, xAxisAt: 0, xLabelsAt: 'axis' });
  dashed(g, X(f00), B.t, X(f00), B.b, c.guide, 1.2, [4, 5]); txt(g, 'f₀ = ' + fx(f00, 2) + ' Hz', X(f00), B.t - 14, c.ink2, 'center', 11.5, 600);
  g.save(); g.beginPath(); g.rect(B.l, B.t - 6, B.r - B.l + 2, B.b - B.t + 8); g.clip();
  g.strokeStyle = c.w; g.lineWidth = 2.5; g.beginPath(); pts.forEach(([f, a], i) => i ? g.lineTo(X(f), Y(a)) : g.moveTo(X(f), Y(a))); g.stroke(); g.restore();
  const Af = Math.min(cap, ampForced(TAU * p.f)) * mul, x = X(p.f);
  dashed(g, x, Y(Af), x, B.b, c.x, 1.2, [3, 4]); dot(g, x, Y(Af), 5.4, c.x, c.bg, 2.2);
  txt(g, 'f = ' + fx(p.f, 2) + ' Hz', Math.min(x + 9, B.r - 90), Math.max(B.t + 12, Y(Af) - 10), c.x, 'left', 12.5, 700);
  if (sim.Ameas != null) { const Am = sim.Ameas * mul; dot(g, x, Y(Math.min(ym, Am)), 4.6, c.bg, c.a, 2.2); txt(g, 'đo: ' + fx(Am, sp ? 2 : 1) + (sp ? ' cm' : '°'), Math.min(x + 9, B.r - 90), Y(Math.min(ym, Am)) + 16, c.a, 'left', 12, 600); }
}
