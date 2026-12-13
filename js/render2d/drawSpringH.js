// Con lắc lò xo nằm ngang (2D): tường, lò xo xoắn ánh kim, vật nặng, trục Ox có thước, vectơ v⃗, a⃗ và vòng tròn bên trên
import { S, P, D } from '../state.js';
import { sim, ref, envAmp, acc as accNow } from '../physics/engine.js';
import { pal, txt, mathText, vecLabel, arrow, dashed, dot, hatchWall, drawCoil, drawBlock, axisArrow } from './primitives.js';
import { drawUCM } from './drawUCMOverlay.js';
import { fx, clamp } from '../utils/format.js';

let lockS = null;
export function drawSpringH(g, W, H, hit, geom) {
  const c = pal(), p = P();
  const compact = H < 480, bs = clamp(H * .11, 34, 74); let yAx = H - (compact ? 80 : 124), xW = 30, topPad = compact ? 52 : 74;
  const xO = Math.round(W * .5);
  const free = S.mode === 'free';
  const vecGap = compact ? 62 : 104;
  const circ = S.show.circle && free && (yAx - bs - vecGap - topPad) > 90;
  if (!circ) { const up = bs + (S.show.vec ? (compact ? 52 : 70) : 16), dn = compact ? 34 : 50; yAx = Math.min(yAx, Math.round((H - (up + dn)) / 2 + up)); }
  const range = Math.max(.06, ref.x * 1.25);
  const sW = (W / 2 - xW - bs / 2 - 80) / range;
  let s = sW, R = 0, cy = 0;
  const bottom = yAx - bs - vecGap, avail = bottom - topPad;
  if (circ) s = Math.min(s, avail / (2 * p.A * 1.04));
  if (S.dragging) { if (lockS == null) lockS = s; s = lockS; } else lockS = null;
  if (circ) { R = p.A * s; cy = bottom - R; }
  geom.xO = xO; geom.s = s;
  const xb = xO + clamp(sim.y, -.15, .15) * s;     // tâm vật
  const A = S.mode === 'damped' ? envAmp() ?? p.A : p.A;

  /* trục Ox + thước chia vạch */
  const xEnd = W - 44;
  axisArrow(g, xW, yAx, xEnd, yAx, c.axis, 1.8, 10);
  txt(g, 'Ox', xEnd + 12, yAx + 5, c.ink, 'left', 15, 700);
  g.save(); g.strokeStyle = c.ink2; g.lineWidth = 1;
  const stepPx = s * .01;
  if (stepPx >= 7) for (let k = -15; k <= 15; k++) { const x = xO + k * stepPx; if (x < xW + 6 || x > xEnd - 4) continue; const L = k % 5 === 0 ? 9 : 5; g.beginPath(); g.moveTo(x, yAx); g.lineTo(x, yAx + L); g.stroke(); }
  g.restore();
  g.save(); g.strokeStyle = c.axis; g.lineWidth = 2;
  const marks = [[0, 'O', '']]; if (S.mode !== 'forced') { marks.unshift([-p.A, '−A', '−' + fx(p.A * 100, 1) + ' cm']); marks.push([p.A, '+A', '+' + fx(p.A * 100, 1) + ' cm']); }
  for (const [v, nm, val] of marks) {
    const x = xO + v * s; g.beginPath(); g.moveTo(x, yAx - 4); g.lineTo(x, yAx + 12); g.stroke();
    txt(g, nm, x, yAx + 28, c.ink, 'center', 13, 600); if (val && !compact) txt(g, val, x, yAx + 45, c.ink2, 'center', 12);
  }
  g.restore();
  if (S.mode === 'damped' && A < p.A * .97) { for (const sg of [-1, 1]) dashed(g, xO + sg * A * s, yAx - bs - 6, xO + sg * A * s, yAx + 8, c.x, 1.2, [3, 4]); }

  /* vòng tròn tròn đều ngay phía trên Ox */
  let M = null;
  if (circ) M = drawUCM(g, { cx: xO, cy, R, yQ: yAx });
  hit.M = M ? { x: M.x, y: M.y, r: 16, cx: M.cx, cy: M.cy } : null;
  if (!circ) dashed(g, xO, yAx - bs - 12, xO, yAx, c.guide, 1.1, [4, 4]);   // vạch O

  /* tường + lò xo + vật */
  hatchWall(g, 12, yAx - bs - 16, xW - 12, bs + 16, 'left');
  g.save(); g.translate(xW, yAx - bs / 2); drawCoil(g, xb - bs / 2 - xW, bs * .3, 10, 14); g.restore();
  drawBlock(g, xb, yAx - bs / 2, bs, bs, 'm', bs * .42);
  dot(g, xb, yAx, 4.4, c.x, c.bg, 2);                // Q: hình chiếu tâm vật trên Ox
  if (circ) txt(g, 'Q', xb + 11, yAx + 17, c.ink, 'left', 14, 700);
  hit.body = { x: xb - bs / 2 - 6, y: yAx - bs - 6, w: bs + 12, h: bs + 12 };

  /* vectơ v⃗, a⃗ gắn trên vật */
  if (S.show.vec) {
    const Lmax = Math.min(112, W * .2), acc = accNow();
    const lanes = [[sim.v, ref.v, c.v, 'v', 22], [acc, ref.a, c.a, 'a', compact ? 46 : 60]];
    for (const [val, rf, col, nm, dy] of lanes) {
      const L = clamp(Math.abs(val) / rf, 0, 1.15) * Lmax, y = yAx - bs - dy, d = val >= 0 ? 1 : -1;
      if (L < 3) continue;
      arrow(g, xb, y, xb + d * L, y, col, 3, 11);
      vecLabel(g, nm, '', xb + d * (L + 14), y + 5, col, 18);
    }
  }
}
