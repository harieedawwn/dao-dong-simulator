// W(x): parabol Wt(x) lõm lên (lam), Wđ(x) = W − Wt(x) lõm xuống (lục), đường ngang W (tím), giao điểm ±A/√2, chấm sáng chạy theo x(t)
import { S, P, isSpring, D } from '../state.js';
import { sim, buf, ref, energyAt } from '../physics/engine.js';
import { pal, txt, dashed, dot } from '../render2d/primitives.js';
import { axes } from './axes.js';
import { energyUnit } from './plotEnergyTime.js';
import { fx, fsgn, niceMax, niceStep } from '../utils/format.js';

export function plotEnergyPos(g, W, H) {
  const c = pal(), p = P(), sp = isSpring(), B = { l: 66, t: 38, r: W - 58, b: H - 34 }; if (B.r - B.l < 60 || B.b - B.t < 40) return;
  const q = buf[buf.length - 1] || { Wd: 0, Wt: 0, x: 0 };
  const xm = ref.x, mulX = sp ? 100 : 1 / D, uX = sp ? 'cm' : '°';
  const U = energyUnit(ref.W), Wm = niceMax(ref.W * U.mul * 1.12), st = niceStep(Wm, 4), Wn = q.Wd + q.Wt;
  const yt = []; for (let v = 0; v <= Wm + 1e-9; v += st) yt.push([v, v === 0 ? '0' : fx(v, st < .01 ? 3 : st < .1 ? 2 : st < 1 ? 1 : 0) + ' ' + U.unit]);
  const free = S.mode === 'free', nm = sp ? 'A' : 'α₀';
  const xt = free ? [[-xm * mulX, '−' + nm, '−' + fx(xm * mulX, 1)], [0, '0'], [xm * mulX, '+' + nm, '+' + fx(xm * mulX, 1)]].map(([v, a]) => [v, a]) : [[-xm * mulX, '−' + fx(xm * mulX, 1)], [0, '0'], [xm * mulX, '+' + fx(xm * mulX, 1)]];
  const { X, Y } = axes(g, B, { xmin: -xm * mulX, xmax: xm * mulX, ymin: 0, ymax: Wm, yName: 'W / ' + U.unit, xName: (sp ? 'x / cm' : 'α / °'), xticks: xt, yticks: yt, yAxisAt: -xm * mulX, xAxisAt: 0, xLabelsAt: 'axis' });
  dashed(g, X(0), B.t, X(0), B.b, c.line, 1, [3, 5]);
  const N = 120, wt = x => energyAt(x / mulX) * U.mul, curve = (fn, col, lo, hi) => { g.beginPath(); let f = true; for (let i = 0; i <= N; i++) { const xv = lo + (hi - lo) * i / N, y = fn(xv); if (y < -1e-9 || y > Wm * 1.001) { f = true; continue; } if (f) { g.moveTo(X(xv), Y(y)); f = false; } else g.lineTo(X(xv), Y(y)); } g.strokeStyle = col; g.lineWidth = 2.4; g.stroke(); };
  g.save(); g.beginPath(); g.rect(B.l, B.t - 6, B.r - B.l, B.b - B.t + 8); g.clip();
  const Wl = Wn * U.mul;
  g.strokeStyle = c.w; g.lineWidth = 2.4; g.beginPath(); g.moveTo(B.l, Y(Wl)); g.lineTo(B.r, Y(Wl)); g.stroke();
  curve(wt, c.wt, -xm * mulX, xm * mulX);
  curve(x => Wl - wt(x), c.wd, -xm * mulX, xm * mulX);
  g.restore();
  // giao điểm Wđ = Wt tại Wt = W/2 → x = ±A/√2
  let lo = 0, hi = xm * mulX; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (wt(m) < Wl / 2) lo = m; else hi = m; }
  if (Wl > 0 && lo < xm * mulX * 0.999) for (const sg of [-1, 1]) {
    const x = X(sg * lo), y = Y(Wl / 2);
    dot(g, x, y, 4.6, c.ink2, c.bg, 2);
    txt(g, (sg < 0 ? '−' : '+') + nm + '/√2', x, y + 19, c.ink2, 'center', 12, 600);
  }
  // chấm sáng chạy theo x(t)
  const xd = Math.max(-xm * mulX, Math.min(xm * mulX, q.x * mulX)), x = X(xd);
  dashed(g, x, B.t, x, B.b, c.guide, 1.2, [4, 4]);
  g.save(); g.shadowColor = c.wt; g.shadowBlur = 14; dot(g, x, Y(Math.min(Wm, q.Wt * U.mul)), 5.6, c.wt, c.bg, 2.2); g.shadowColor = c.wd; dot(g, x, Y(Math.min(Wm, q.Wd * U.mul)), 5.6, c.wd, c.bg, 2.2); g.restore();
  txt(g, 'W = ' + fx(Wl, U.d) + ' ' + U.unit, B.r - 2, Y(Wl) - 8, c.w, 'right', 12.5, 700);
  txt(g, sp ? 'Wt(x)' : 'Wt(α)', B.r - 2, Y(wt(xm * mulX)) + 18, c.wt, 'right', 12.5, 700);
  txt(g, sp ? 'Wđ(x)' : 'Wđ(α)', B.r - 2, Y(Math.max(0, Wl - wt(xm * mulX))) - 8, c.wd, 'right', 12.5, 700);
  txt(g, (sp ? 'x = ' : 'α = ') + fsgn(q.x * mulX, sp ? 2 : 1) + ' ' + uX, B.r, B.t - 12, c.ink2, 'right', 12, 600);
}
