// Vòng tròn liên hệ dao động điều hòa ↔ chuyển động tròn đều (vẽ ngay trên trục Ox của lò xo ngang)
import { S, P, D, TAU } from '../state.js';
import { sim, w0 } from '../physics/engine.js';
import { pal, txt, mathText, vecLabel, arrow, dashed, dot } from './primitives.js';
import { piFrac } from '../utils/format.js';

// u: {cx, cy, R, xBlock, yDropEnd, yQ}
export function drawUCM(g, u) {
  const c = pal(), p = P(), w = w0();
  const { cx, cy, R } = u;
  const th = Math.atan2(-sim.v / w, sim.y);                // θ = ωt + φ (mod 2π), x = A cosθ, v = −ωA sinθ
  const thn = ((th % TAU) + TAU) % TAU;
  const mx = cx + R * Math.cos(th), my = cy - R * Math.sin(th);
  g.save();
  // đĩa nhẹ + đường tròn
  g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fillStyle = S.theme === 'dark' ? 'rgba(56,189,248,.05)' : 'rgba(37,99,235,.04)'; g.fill();
  g.strokeStyle = c.circle; g.lineWidth = 2; g.stroke();
  // hai trục của vòng tròn
  g.strokeStyle = c.guide; g.lineWidth = 1.1; g.globalAlpha = .8;
  g.beginPath(); g.moveTo(cx - R - 16, cy); g.lineTo(cx + R + 16, cy); g.moveTo(cx, cy - R - 16); g.lineTo(cx, cy + R + 16); g.stroke(); g.globalAlpha = 1;
  // mốc góc đặc biệt
  if (S.show.special) {
    for (let k = 0; k < 24; k++) {
      const a = k * 15 * D, big = k % 2 === 0 || k % 3 === 0, r1 = R - (big ? 7 : 4), r2 = R + (big ? 7 : 4);
      g.strokeStyle = c.ink3; g.lineWidth = big ? 1.6 : 1; g.beginPath(); g.moveTo(cx + r1 * Math.cos(a), cy - r1 * Math.sin(a)); g.lineTo(cx + r2 * Math.cos(a), cy - r2 * Math.sin(a)); g.stroke();
      if (k % 2 === 0 || k % 3 === 0) { const rt = R + 21; txt(g, k === 0 ? '0' : piFrac(k * 15 / 15), cx + rt * Math.cos(a), cy - rt * Math.sin(a), c.ink2, 'center', 10.5, 600, 'middle'); }
    }
  }
  txt(g, 'O₁', cx - 8, cy + 15, c.ink2, 'right', 13, 600);
  dot(g, cx, cy, 3.2, c.axis);
  // M₀ (vị trí lúc t = 0) và cung góc pha ωt + φ
  const m0x = cx + R * Math.cos(p.phi), m0y = cy - R * Math.sin(p.phi);
  dot(g, m0x, m0y, 4.6, c.bg, c.circle, 1.8);
  txt(g, 'M₀', m0x + (Math.cos(p.phi) >= 0 ? 9 : -9), m0y + (Math.sin(p.phi) >= 0 ? -6 : 14), c.ink2, Math.cos(p.phi) >= 0 ? 'left' : 'right', 12.5, 600);
  const ra = Math.max(18, Math.min(R * .3, 46));
  g.strokeStyle = c.x; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, ra, 0, -thn, true); g.stroke();
  g.strokeStyle = c.axis; g.lineWidth = 1.7; g.beginPath(); g.moveTo(cx, cy); g.lineTo(mx, my); g.stroke();
  const am = -thn / 2; txt(g, 'ωt + φ', cx + (ra + 8) * Math.cos(am) + (Math.cos(am) < 0 ? -2 : 2), cy + (ra + 8) * Math.sin(am) + 4, c.x, Math.cos(am) < 0 ? 'right' : 'left', 12, 600);
  // đường gióng thẳng đứng nét đứt: M → hình chiếu Q trên Ox (qua tâm vật m)
  dashed(g, mx, my + 5, mx, u.yQ, c.drop, 1.6, [6, 5]);
  // vectơ vM (tiếp tuyến, ngược chiều kim đồng hồ) và gia tốc hướng tâm
  if (S.show.vec) {
    const Lm = Math.min(R * .5, 64), tx = -Math.sin(th), ty = -Math.cos(th);
    arrow(g, mx, my, mx + tx * Lm, my + ty * Lm, c.v, 2.8, 10);
    vecLabel(g, 'v', 'M', mx + tx * (Lm + 4) + (tx >= 0 ? 12 : -12), my + ty * (Lm + 4) - (ty < 0 ? 4 : -14), c.v, 16, tx >= 0 ? 'left' : 'right');
    const La = Math.min(R * .36, 48), ax = (cx - mx), ay = (cy - my), al = Math.hypot(ax, ay) || 1;
    arrow(g, mx, my, mx + ax / al * La, my + ay / al * La, c.a, 2.8, 10);
  }
  dot(g, mx, my, 7.2, c.axis, c.bg, 2.4);
  txt(g, 'M', mx + (Math.cos(th) >= 0 ? 12 : -12), my + (Math.sin(th) >= 0 ? -8 : 17), c.ink, Math.cos(th) >= 0 ? 'left' : 'right', 15, 700);
  g.restore();
  return { x: mx, y: my, cx, cy, R };
}
