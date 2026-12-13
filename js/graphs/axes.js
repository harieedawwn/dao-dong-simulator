// Khung trục dùng chung cho mọi đồ thị: đầu mũi tên lú ra ngoài vùng vẽ, nhãn trục, không lưới ô ly
import { pal, txt, arrow, mathText } from '../render2d/primitives.js';

export function axes(g, B, o) {
  const c = pal();
  const X = v => B.l + (v - o.xmin) / (o.xmax - o.xmin) * (B.r - B.l);
  const Y = v => B.b - (v - o.ymin) / (o.ymax - o.ymin) * (B.b - B.t);
  const xa = X(o.yAxisAt ?? o.xmin), ya = Y(o.xAxisAt ?? Math.max(o.ymin, Math.min(o.ymax, 0)));
  // đường dẫn mờ (±A, W...) — chỉ vài đường ngang, không phải lưới
  for (const gd of o.guides || []) { g.save(); g.strokeStyle = c.line; g.lineWidth = 1; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(B.l, Y(gd)); g.lineTo(B.r, Y(gd)); g.stroke(); g.restore(); }
  // trục (mũi tên nhô ra ngoài vạch cuối)
  arrow(g, xa, B.b + 4, xa, B.t - 16, c.axis, 1.6, 8);
  arrow(g, B.l - 4, ya, B.r + 18, ya, c.axis, 1.6, 8);
  // nhãn trục
  if (o.yName) txt(g, o.yName, xa + 8, B.t - 12, c.ink2, 'left', 12, 500);
  if (o.xName) txt(g, o.xName, B.r + 22, ya + 4, c.ink2, 'left', 12, 500);
  // vạch + nhãn
  g.save(); g.strokeStyle = c.axis; g.lineWidth = 1.2;
  for (const [v, a, b] of o.yticks || []) { const y = Y(v); g.beginPath(); g.moveTo(xa - 4, y); g.lineTo(xa + 4, y); g.stroke(); if (b) { txt(g, a, xa - 8, y - 1, c.ink, 'right', 12, 600, 'middle'); txt(g, b, xa - 8, y + 11, c.ink2, 'right', 10.5, 500, 'middle'); } else txt(g, a, xa - 8, y, c.ink, 'right', 12, 500, 'middle'); }
  const by = o.xLabelsAt === 'axis' ? ya : B.b;
  for (const [v, a] of o.xticks || []) { const x = X(v); g.beginPath(); g.moveTo(x, by - 3); g.lineTo(x, by + 3); g.stroke(); txt(g, a, x, by + 17, c.ink2, 'center', 11.5, 500); }
  g.restore();
  return { X, Y, xa, ya };
}
// các vạch chia "đẹp" cho trục thời gian trong [t0,t1]
export function timeTicks(t0, t1, fmt) {
  const span = t1 - t0, raw = span / 5, e = 10 ** Math.floor(Math.log10(raw)), m = raw / e, st = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * e, out = [];
  for (let t = Math.ceil(t0 / st - 1e-9) * st; t <= t1 + 1e-9; t += st) out.push([t, fmt(Math.round(t / st) * st)]);
  return out;
}
export function legendDot(g, x, y, col, label, size = 12) { g.save(); g.fillStyle = col; g.beginPath(); g.arc(x, y - 4, 4, 0, 7); g.fill(); g.restore(); txt(g, label, x + 9, y, pal().ink2, 'left', size, 600); }
export { txt, mathText };
