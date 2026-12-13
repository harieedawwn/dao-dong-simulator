// Con lắc đơn (2D): dây treo dài tỉ lệ theo ℓ (≈ 68 % chiều cao khung ở ℓ = 1,00 m), giá đỡ, cung quỹ đạo, α và s
import { S, P, D } from '../state.js';
import { sim, ref, acc, envAmp } from '../physics/engine.js';
import { pal, txt, mathText, vecLabel, arrow, dashed, dot, drawBall, axisArrow } from './primitives.js';
import { fx, clamp } from '../utils/format.js';

export const lenFrac = L => Math.min(1.07, Math.pow(L, .55));        // 1,00 m → 1 ; 0,2 m → 0,41 ; ≥ 1,2 m → 1,07
export function pendGeom(W, H) {
  const p = P(), Lpx = .68 * H * lenFrac(p.L), py = H * .14, px = Math.round(W * .54);
  return { Lpx, px, py, r: clamp(H * .028 + p.m * 8, 13, 24) };
}

export function drawPendulum(g, W, H, hit, geom) {
  const c = pal(), p = P(), { Lpx, px, py, r } = pendGeom(W, H), th = sim.y;
  geom.px = px; geom.py = py;
  const bx = px + Lpx * Math.sin(th), by = py + Lpx * Math.cos(th);
  const baseY = H * (H < 480 ? .83 : .885), standX = Math.max(40, px - Math.min(W * .34, 250));

  /* giá đỡ */
  g.save();
  const rod = g.createLinearGradient(standX - 5, 0, standX + 5, 0); rod.addColorStop(0, c.metal2); rod.addColorStop(.45, c.metal1); rod.addColorStop(1, c.metal3);
  g.fillStyle = rod; g.fillRect(standX - 5, py - 14, 10, baseY - py + 14);
  const arm = g.createLinearGradient(0, py - 14, 0, py - 2); arm.addColorStop(0, c.metal1); arm.addColorStop(1, c.metal2);
  g.fillStyle = arm; g.fillRect(standX - 8, py - 15, px - standX + 18, 11);
  g.fillStyle = c.metal3; g.beginPath(); g.roundRect(standX - 14, py - 21, 28, 22, 4); g.fill();
  g.fillStyle = c.shadow; g.beginPath(); g.ellipse(standX, baseY + 9, 58, 5, 0, 0, 7); g.fill();
  const base = g.createLinearGradient(0, baseY, 0, baseY + 12); base.addColorStop(0, c.metal1); base.addColorStop(1, c.metal3);
  g.fillStyle = base; g.beginPath(); g.roundRect(standX - 56, baseY, 112, 12, 5); g.fill();
  g.restore();

  /* phương thẳng đứng, cung quỹ đạo, vị trí biên */
  const am = Math.min(Math.PI / 2, S.mode === 'damped' ? Math.max(envAmp() ?? p.a0, 0) : ref.x);
  dashed(g, px, py, px, py + Lpx + r + 22, c.guide, 1.3, [6, 5]);
  g.save(); g.strokeStyle = c.guide; g.lineWidth = 1.4; g.setLineDash([3, 5]); g.beginPath(); g.arc(px, py, Lpx, Math.PI / 2 - am, Math.PI / 2 + am); g.stroke(); g.restore();
  if (S.mode !== 'forced') for (const sg of [-1, 1]) dashed(g, px, py, px + (Lpx + 16) * Math.sin(sg * am), py + (Lpx + 16) * Math.cos(sg * am), c.x, 1.1, [3, 5]);
  dot(g, px, py + Lpx, 3.2, c.axis);
  txt(g, 'O', px - 12, py + Lpx + r + 30, c.ink, 'center', 15, 700);

  /* li độ góc α: cung nhỏ ở điểm treo; li độ dài s: đoạn cung quỹ đạo từ O đến vật */
  if (Math.abs(th) > .004) {
    const ra = Math.min(46, Lpx * .3), a0 = Math.PI / 2, a1 = Math.PI / 2 - th;
    g.save(); g.strokeStyle = c.ink; g.lineWidth = 1.7; g.beginPath(); g.arc(px, py, ra, Math.min(a0, a1), Math.max(a0, a1)); g.stroke(); g.restore();
    const mid = Math.PI / 2 - th / 2;
    txt(g, 'α = ' + fx(th / D, 1) + '°', px + (th > 0 ? -10 : 10), py + ra + 26, c.ink, th > 0 ? 'right' : 'left', 13, 600);
    g.save(); g.strokeStyle = c.x; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.arc(px, py, Lpx + 0, Math.min(a0, a1), Math.max(a0, a1)); g.stroke(); g.restore();
    const ms = Math.PI / 2 - th / 2, sx = px + (Lpx + 22) * Math.cos(ms), sy = py + (Lpx + 22) * Math.sin(ms);
    mathText(g, 's', '', sx + (th > 0 ? 6 : -6), sy + 6, c.x, 16, th > 0 ? 'left' : 'right');
  }

  /* dây treo + điểm treo + quả nặng */
  g.save(); g.strokeStyle = c.axis; g.lineWidth = 1.9; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(bx, by - 0); g.stroke(); g.restore();
  dot(g, px, py, 4.6, c.metal3, c.bg, 1.6);
  drawBall(g, bx, by, r, '');
  hit.body = { x: bx, y: by, r: r + 10 }; hit.M = null;
  txt(g, 'ℓ', px + Lpx * .5 * Math.sin(th) + 12 * Math.cos(th), py + Lpx * .5 * Math.cos(th) - 12 * Math.sin(th), c.ink2, 'left', 14, 600);

  /* vectơ v⃗ và a⃗ₜ (tiếp tuyến quỹ đạo, chiều dương sang phải) */
  if (S.show.vec) {
    const tx = Math.cos(th), ty = -Math.sin(th), Lmax = Math.min(110, W * .18);
    const v = sim.v * p.L, at = acc() * p.L, refv = ref.v || 1, refa = ref.a || 1;
    const Lv = clamp(Math.abs(v) / refv, 0, 1.15) * Lmax, La = clamp(Math.abs(at) / refa, 0, 1.15) * Lmax;
    if (Lv > 3) { const d = v >= 0 ? 1 : -1; arrow(g, bx + tx * d * (r + 2), by + ty * d * (r + 2), bx + tx * d * (r + 2 + Lv), by + ty * d * (r + 2 + Lv), c.v, 3, 11); vecLabel(g, 'v', '', bx + tx * d * (r + 22 + Lv), by + ty * d * (r + 22 + Lv) - 8, c.v, 18); }
    if (La > 3) { const d = at >= 0 ? 1 : -1; arrow(g, bx + tx * d * (r + 2), by + ty * d * (r + 2), bx + tx * d * (r + 2 + La), by + ty * d * (r + 2 + La), c.a, 3, 11); vecLabel(g, 'a', 't', bx + tx * d * (r + 24 + La), by + ty * d * (r + 24 + La) + 14, c.a, 18); }
  }
}
