// Con lắc lò xo đứng (2D): trục Ox thẳng đứng, mốc l₀, Δl₀ = mg/k, O, ±A, vùng lò xo bị nén
import { S, P } from '../state.js';
import { sim, ref, dl0, acc, envAmp } from '../physics/engine.js';
import { pal, txt, mathText, vecLabel, arrow, dashed, dot, hatchWall, drawCoil, drawBall, axisArrow } from './primitives.js';
import { fx, clamp } from '../utils/format.js';

let lockS = null;
export function drawSpringV(g, W, H, hit, geom) {
  const c = pal(), p = P(), sg = S.down ? 1 : -1;
  const compact = H < 480, yTop = compact ? 58 : 80, yMax = H - (compact ? 70 : 92), avail = yMax - yTop, rb = clamp(H * .042, 13, 25);
  const xS = Math.round(W * .38), xAx = Math.round(W * .70);
  const d0 = dl0(), range = Math.max(.05, ref.x * 1.1), natLen = avail * .42;
  let s = (avail - natLen - rb) / (d0 + range);
  if (range > d0) s = Math.min(s, (natLen - rb - 40) / (range - d0));
  s = Math.max(s, 120);
  if (S.dragging) { if (lockS == null) lockS = s; s = lockS; } else lockS = null;
  const yL0 = yTop + natLen, yO = yL0 + s * d0;
  geom.yO = yO; geom.s = s;
  const yOf = x => yO + sg * s * clamp(x, -.2, .2);
  const yb = yOf(sim.y);

  /* trục Ox thẳng đứng, đầu mũi tên lú ra ngoài */
  const yEnd = S.down ? H - (compact ? 56 : 76) : yTop - 12, yBeg = S.down ? yTop - 6 : H - (compact ? 56 : 76);
  axisArrow(g, xAx, yBeg, xAx, yEnd, c.axis, 1.8, 10);
  txt(g, 'x', xAx + 11, S.down ? yEnd + 4 : yEnd - 2, c.ink, 'left', 15, 700);
  g.save(); g.strokeStyle = c.ink2; g.lineWidth = 1;
  const stepPx = s * .01;
  if (stepPx >= 6) for (let k = -20; k <= 20; k++) { const y = yO + k * stepPx; if (y < yTop || y > yMax + 6) continue; const L = k % 5 === 0 ? 8 : 4; g.beginPath(); g.moveTo(xAx, y); g.lineTo(xAx - L, y); g.stroke(); }
  g.restore();

  /* vùng lò xo bị nén (A > Δl₀) */
  const A = S.mode === 'damped' ? envAmp() ?? p.A : p.A;
  const yTopExt = yO - s * (S.mode === 'forced' ? ref.x : p.A);
  if (S.mode !== 'forced' && p.A > d0 + 1e-4) {
    g.save(); g.fillStyle = c.compress; g.fillRect(xS - 110, yTopExt, xAx - xS + 110, yL0 - yTopExt); g.restore();
    txt(g, 'lò xo bị nén', xS - 104, yTopExt + 14, c.a, 'left', 11.5, 600);
  }
  /* các mốc */
  const lines = [[yL0, 'l', '0', c.ink2], [yO, 'O', '', c.ink]];
  if (S.mode !== 'forced') { lines.push([yO + sg * s * -p.A, '−A', '', c.x], [yO + sg * s * p.A, '+A', '', c.x]); }
  for (const [y, nm, sub, col] of lines) {
    dashed(g, xS - 110, y, xAx, y, col === c.x ? c.x : c.guide, 1.2, [6, 5]);
    g.save(); g.strokeStyle = c.axis; g.lineWidth = 2; g.beginPath(); g.moveTo(xAx - 11, y); g.lineTo(xAx + 4, y); g.stroke(); g.restore();
    mathText(g, nm, sub, xAx + 16, y + 6, c.ink, 18);
  }
  /* đoạn Δl₀ từ l₀ đến O */
  const xb = xAx - 44;
  arrow(g, xb, yL0 + 3, xb, yO - 3, c.ink2, 1.4, 7); arrow(g, xb, yO - 3, xb, yL0 + 3, c.ink2, 1.4, 7);
  mathText(g, 'Δl', '0', xb + 9, (yL0 + yO) / 2 - 2, c.ink, 16);
  txt(g, '= ' + fx(d0 * 100, 1) + ' cm', xb + 9, (yL0 + yO) / 2 + 15, c.ink2, 'left', 11.5);

  /* giá treo + lò xo + vật */
  hatchWall(g, xS - 64, yTop - 14, 128, 14, 'top');
  g.save(); g.translate(xS, yTop); g.rotate(Math.PI / 2); drawCoil(g, Math.max(8, yb - rb - yTop), rb * .78, 12, 12); g.restore();
  drawBall(g, xS, yb, rb, 'm');
  dashed(g, xS + rb + 2, yb, xAx, yb, c.x, 1.1, [3, 4]);
  dot(g, xAx, yb, 4.6, c.x, c.bg, 2);
  hit.body = { x: xS, y: yb, r: rb + 8 }; hit.M = null;

  /* vectơ v⃗, a⃗ (chiều dương theo trục Ox đã chọn) */
  if (S.show.vec) {
    const Lmax = Math.min(90, H * .13), av = acc();
    const lanes = [[sim.v, ref.v, c.v, 'v', rb + 22], [av, ref.a, c.a, 'a', rb + 56]];
    for (const [val, rf, col, nm, dx] of lanes) {
      const L = clamp(Math.abs(val) / rf, 0, 1.15) * Lmax, dir = (val >= 0 ? 1 : -1) * sg;   // +1: hướng xuống màn hình
      if (L < 3) continue;
      arrow(g, xS + dx, yb, xS + dx, yb + dir * L, col, 3, 11);
      vecLabel(g, nm, '', xS + dx + 15, yb + dir * (L + 6) + 5, col, 18, 'left');
    }
  }
}
