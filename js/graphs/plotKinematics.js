// x(t) [α(t)], v(t), a(t) — riêng từng đồ thị hoặc gộp chung theo pha (chuẩn hóa)
import { S, P, isSpring } from '../state.js';
import { sim, buf, ref, graphWin } from '../physics/engine.js';
import { pal, txt, dashed, dot } from '../render2d/primitives.js';
import { axes, timeTicks, legendDot } from './axes.js';
import { fx, fsgn, fnice, niceMax, niceStep } from '../utils/format.js';

export const SERIES = {
  x: () => (isSpring()
    ? { key: 'x', col: 'x', mul: 100, unit: 'cm', y: 'x (cm)', name: 'x', sym: ['+A', '−A'], rf: () => ref.x }
    : { key: 'x', col: 'x', mul: 1, unit: 'rad', y: 'α (rad)', name: 'α', sym: ['+α₀', '−α₀'], rf: () => ref.x }),
  v: () => ({ key: 'v', col: 'v', mul: 100, unit: 'cm/s', y: 'v (cm/s)', name: 'v', sym: [isSpring() ? '+ωA' : '+vₘₐₓ', isSpring() ? '−ωA' : '−vₘₐₓ'], rf: () => ref.v }),
  a: () => ({ key: 'a', col: 'a', mul: 1, unit: 'm/s²', y: isSpring() ? 'a (m/s²)' : 'aₜ (m/s²)', name: isSpring() ? 'a' : 'aₜ', sym: [isSpring() ? '+ω²A' : '+aₘₐₓ', isSpring() ? '−ω²A' : '−aₘₐₓ'], rf: () => ref.a })
};
export const timeWindow = () => { const win = graphWin(), tEnd = Math.max(win, sim.t); return [tEnd - win, tEnd]; };
function firstIdx(t0) { let lo = 0, hi = buf.length; while (lo < hi) { const m = (lo + hi) >> 1; if (buf[m].t < t0) lo = m + 1; else hi = m; } return Math.max(0, lo - 1); }

export function plotSeries(g, W, H, B, X, Y, key, mul, col, t0, t1) {
  g.save(); g.beginPath(); g.rect(B.l, B.t - 4, B.r - B.l + 2, B.b - B.t + 8); g.clip();
  g.strokeStyle = col; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath();
  let first = true;
  for (let i = firstIdx(t0); i < buf.length; i++) { const q = buf[i]; const x = X(q.t), y = Y(q[key] * mul); if (first) { g.moveTo(x, y); first = false; } else g.lineTo(x, y); }
  g.stroke(); g.restore();
}
function liveDot(g, B, X, Y, val, col, text, t) {
  const c = pal(), x = X(t), y = Y(val);
  dashed(g, x, B.t - 2, x, B.b, col, 1.2, [4, 4]);
  dot(g, x, y, 5.2, col, c.bg, 2.2);
  const above = y > (B.t + B.b) / 2;
  txt(g, text, Math.min(x - 9, B.r - 2), y + (above ? -12 : 20), col, 'right', 12.5, 700);
}

export function plotKinematics(g, W, H, keys, merged) {
  const c = pal(), B = { l: 66, t: 38, r: W - 62, b: H - 30 }; if (B.r - B.l < 60 || B.b - B.t < 40) return;
  const [t0, t1] = timeWindow(), q = buf[buf.length - 1] || {};
  const xt = timeTicks(t0, t1, v => fx(v, v % 1 ? 1 : 0)), free = S.mode === 'free';
  const defs = keys.map(k => SERIES[k]());
  if (merged) {
    const ym = 1.22, { X, Y } = axes(g, B, { xmin: t0, xmax: t1, ymin: -ym, ymax: ym, yName: 'chuẩn hóa', xName: 't (s)', xticks: xt, guides: [1, -1], yticks: [[1, '+1'], [0, '0'], [-1, '−1']] });
    defs.forEach(d => plotSeries(g, W, H, B, X, Y, d.key, d.mul / (d.rf() * d.mul), c[d.col], t0, t1));
    let lx = B.l + 8; defs.forEach(d => { legendDot(g, lx, B.t - 8, c[d.col], d.name + '(t)'); lx += 58; });
    txt(g, 'mỗi đại lượng chia cho giá trị cực đại', B.r, B.t - 8, c.ink3, 'right', 10.5, 500);
    defs.forEach(d => { const y = (q[d.key] ?? 0) / d.rf(); dot(g, X(sim.t >= t0 ? Math.min(sim.t, t1) : t0), Y(y), 4.4, c[d.col], c.bg, 2); });
    dashed(g, X(Math.min(sim.t, t1)), B.t - 2, X(Math.min(sim.t, t1)), B.b, c.guide, 1.1, [4, 4]);
    return;
  }
  const d = defs[0], R = d.rf() * d.mul;
  const ymax = free ? R * 1.2 : niceMax(R * 1.15);
  let yticks;
  if (free) yticks = [[R, d.sym[0], fnice(R)], [0, '0'], [-R, d.sym[1], '−' + fnice(R)]];
  else { const st = niceStep(ymax * 2, Math.max(2, Math.min(4, Math.floor((B.b - B.t) / 46)))); yticks = []; for (let v = -Math.floor(ymax / st) * st; v <= ymax + 1e-9; v += st) yticks.push([v, fnice(Math.abs(v) < 1e-9 ? 0 : v)]); }
  const { X, Y } = axes(g, B, { xmin: t0, xmax: t1, ymin: -ymax, ymax, yName: d.y, xName: 't (s)', xticks: xt, guides: free ? [R, -R] : [], yticks });
  plotSeries(g, W, H, B, X, Y, d.key, d.mul, c[d.col], t0, t1);
  const val = (q[d.key] ?? 0) * d.mul;
  liveDot(g, B, X, Y, val, c[d.col], d.name + ' = ' + (d.key === 'x' && !isSpring() ? fsgn(val, 3) : fsgn(val, Math.abs(val) >= 100 ? 0 : Math.abs(val) >= 10 ? 1 : 2)) + ' ' + d.unit, Math.min(sim.t, t1));
}
