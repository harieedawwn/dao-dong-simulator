// W(t): thế năng Wt, động năng Wđ và cơ năng W
import { S, isSpring } from '../state.js';
import { sim, buf, ref } from '../physics/engine.js';
import { pal, txt, dashed, dot } from '../render2d/primitives.js';
import { axes, timeTicks } from './axes.js';
import { timeWindow, plotSeries } from './plotKinematics.js';
import { fx, niceMax, niceStep } from '../utils/format.js';

export function energyUnit(Wmax) { return Wmax < 0.01 ? { mul: 1000, unit: 'mJ', d: 1 } : { mul: 1, unit: 'J', d: 3 }; }
export function plotEnergyTime(g, W, H) {
  const c = pal(), B = { l: 66, t: 38, r: W - 70, b: H - 30 }; if (B.r - B.l < 60 || B.b - B.t < 40) return;
  const [t0, t1] = timeWindow(), q = buf[buf.length - 1] || { Wd: 0, Wt: 0 };
  const U = energyUnit(ref.W), Wm = niceMax(ref.W * U.mul * 1.12), st = niceStep(Wm, 4);
  const yt = []; for (let v = 0; v <= Wm + 1e-9; v += st) yt.push([v, fx(v, U.d <= 1 && st < 1 ? 1 : (st < .01 ? 3 : st < .1 ? 2 : st < 1 ? 1 : 0)) + (v === 0 ? '' : ' ' + U.unit)].slice(0, 2));
  yt[0][1] = '0';
  const { X, Y } = axes(g, B, { xmin: t0, xmax: t1, ymin: 0, ymax: Wm, yName: 'W / ' + U.unit, xName: 't / s', xticks: timeTicks(t0, t1, v => fx(v, v % 1 ? 1 : 0)), yticks: yt, xAxisAt: 0, xLabelsAt: 'axis' });
  // cơ năng W = Wđ + Wt (đường tím)
  const wtot = buf.map(b => ({ t: b.t, W: b.Wd + b.Wt }));
  g.save(); g.beginPath(); g.rect(B.l, B.t - 4, B.r - B.l + 2, B.b - B.t + 8); g.clip();
  g.strokeStyle = c.w; g.lineWidth = 2.4; g.beginPath(); let f = true;
  for (const b of wtot) { if (b.t < t0 - 1e-9 && f) { } const x = X(b.t), y = Y(b.W * U.mul); if (x < B.l - 4) continue; if (f) { g.moveTo(x, y); f = false; } else g.lineTo(x, y); }
  g.stroke(); g.restore();
  plotSeries(g, W, H, B, X, Y, 'Wt', U.mul, c.wt, t0, t1);
  plotSeries(g, W, H, B, X, Y, 'Wd', U.mul, c.wd, t0, t1);
  const t = Math.min(sim.t, t1), x = X(t);
  dashed(g, x, B.t - 2, x, B.b, c.guide, 1.2, [4, 4]);
  dot(g, x, Y(q.Wt * U.mul), 4.6, c.wt, c.bg, 2); dot(g, x, Y(q.Wd * U.mul), 4.6, c.wd, c.bg, 2);
  const Wn = (q.Wd + q.Wt) * U.mul; dot(g, x, Y(Wn), 4.6, c.w, c.bg, 2);
  txt(g, 'W = ' + fx(Wn, U.d) + ' ' + U.unit, B.r + 4, Math.max(B.t + 8, Y(Wn) - 8), c.w, 'right', 12.5, 700);
  txt(g, 'Wđ', B.r + 8, Y(q.Wd * U.mul) + 4, c.wd, 'left', 12.5, 700);
  txt(g, 'Wt', B.r + 8, Y(q.Wt * U.mul) + 4, c.wt, 'left', 12.5, 700);
}
