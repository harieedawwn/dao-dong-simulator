// Bảng màu + hàm vẽ cơ bản cho 2D và đồ thị (nền phẳng, không lưới ô ly)
import { S } from '../state.js';
const LIGHT = {
  bg: '#f8fafc', ink: '#0f172a', ink2: '#475569', ink3: '#94a3b8', line: '#cbd5e1', axis: '#334155', guide: '#94a3b8',
  x: '#2563eb', v: '#16a34a', a: '#ef4444', w: '#7c3aed', wt: '#2563eb', wd: '#16a34a', circle: '#64748b', drop: '#ef4444',
  metal1: '#e2e8f0', metal2: '#94a3b8', metal3: '#475569', wireBack: '#64748b', wireEdge: '#334155', wireMid: '#cbd5e1', wireHi: '#ffffff',
  blockA: '#bcd3ee', blockB: '#6f93bd', blockEdge: '#3b5f8a', blockText: '#0f2a4a', ballA: '#fef3c7', ballB: '#b8c1cc', wall: '#64748b', shadow: 'rgba(15,23,42,.18)',
  compress: 'rgba(239,68,68,.12)', card: '#ffffff'
};
const DARK = {
  bg: '#0b1322', ink: '#e8eef8', ink2: '#a9b7cc', ink3: '#6f7f98', line: '#2b3c5c', axis: '#a9b7cc', guide: '#5b6e8f',
  x: '#38bdf8', v: '#4ade80', a: '#fb7185', w: '#a78bfa', wt: '#38bdf8', wd: '#4ade80', circle: '#7b8fb0', drop: '#fb7185',
  metal1: '#8aa2b8', metal2: '#5a6f87', metal3: '#2a3b52', wireBack: '#4a5d76', wireEdge: '#1f2c40', wireMid: '#b8c7da', wireHi: '#ffffff',
  blockA: '#3b6a9a', blockB: '#17304f', blockEdge: '#38bdf8', blockText: '#e8f4ff', ballA: '#f4f8fc', ballB: '#6a7a8e', wall: '#7b8fb0', shadow: 'rgba(0,0,0,.45)',
  compress: 'rgba(251,113,133,.14)', card: '#101b30'
};
export const pal = () => (S.theme === 'dark' ? DARK : LIGHT);
export const FONT = `"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
const MATH = `"Cambria Math","STIX Two Math","Times New Roman",serif`;

export function txt(g, s, x, y, col, al = 'left', size = 13, w = 500, base = 'alphabetic') {
  g.save(); g.fillStyle = col; g.font = `${w} ${size}px ${FONT}`; g.textAlign = al; g.textBaseline = base; g.fillText(s, x, y); g.restore();
}
// chữ toán nghiêng với chỉ số dưới: mathText(g,'a','t',x,y,col)
export function mathText(g, s, sub, x, y, col, size = 17, al = 'left') {
  g.save(); g.fillStyle = col; g.font = `italic 600 ${size}px ${MATH}`; g.textBaseline = 'alphabetic';
  const w1 = g.measureText(s).width; g.font = `italic 600 ${size * .68}px ${MATH}`; const w2 = sub ? g.measureText(sub).width : 0;
  let x0 = x; if (al === 'center') x0 = x - (w1 + w2) / 2; else if (al === 'right') x0 = x - (w1 + w2);
  g.font = `italic 600 ${size}px ${MATH}`; g.textAlign = 'left'; g.fillText(s, x0, y);
  if (sub) { g.font = `italic 600 ${size * .68}px ${MATH}`; g.fillText(sub, x0 + w1 + 1, y + size * .22); }
  g.restore();
}
// vectơ có mũi tên trên đầu chữ: v⃗, a⃗, a⃗ₜ, F⃗
export function vecLabel(g, s, sub, x, y, col, size = 18, al = 'center') {
  g.save(); g.font = `italic 600 ${size}px ${MATH}`; const w1 = g.measureText(s).width;
  g.font = `italic 600 ${size * .68}px ${MATH}`; const w2 = sub ? g.measureText(sub).width : 0; g.restore();
  const tot = w1 + w2, x0 = al === 'center' ? x - tot / 2 : al === 'right' ? x - tot : x;
  mathText(g, s, sub, x0, y, col, size, 'left');
  const ay = y - size * .82, ax1 = x0 + w1 * .05, ax2 = x0 + w1 + 2;
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(ax1, ay); g.lineTo(ax2, ay); g.stroke();
  g.beginPath(); g.moveTo(ax2 + 2.2, ay); g.lineTo(ax2 - 2.6, ay - 2.8); g.lineTo(ax2 - 2.6, ay + 2.8); g.closePath(); g.fill(); g.restore();
}
export function arrow(g, x1, y1, x2, y2, col, lw = 3, head = 11) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); if (L < 1.5) return;
  const ux = dx / L, uy = dy / L, h = Math.min(head, L * .8);
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - ux * h * .8, y2 - uy * h * .8); g.stroke();
  g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - ux * h - uy * h * .45, y2 - uy * h + ux * h * .45); g.lineTo(x2 - ux * h + uy * h * .45, y2 - uy * h - ux * h * .45); g.closePath(); g.fill(); g.restore();
}
export function dashed(g, x1, y1, x2, y2, col, lw = 1.3, d = [6, 5]) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(d); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore();
}
export function rrect(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
export function dot(g, x, y, r, fill, stroke, lw = 2) {
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } g.restore();
}
// trục có mũi tên lú ra ngoài (từ (x1,y1) hướng tới (x2,y2))
export function axisArrow(g, x1, y1, x2, y2, col, lw = 1.6, head = 9) { arrow(g, x1, y1, x2, y2, col, lw, head); }

// khối hộp vát sáng + bóng đổ
export function drawBlock(g, cx, cy, w, h, label, size) {
  const c = pal();
  g.save(); g.fillStyle = c.shadow; g.beginPath(); g.ellipse(cx + 2, cy + h / 2 + 4, w * .56, 5, 0, 0, 7); g.fill(); g.restore();
  g.save(); g.shadowColor = c.shadow; g.shadowBlur = 12; g.shadowOffsetY = 4;
  const gr = g.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2); gr.addColorStop(0, c.blockA); gr.addColorStop(1, c.blockB);
  rrect(g, cx - w / 2, cy - h / 2, w, h, 8); g.fillStyle = gr; g.fill(); g.restore();
  g.save(); rrect(g, cx - w / 2, cy - h / 2, w, h, 8); g.strokeStyle = c.blockEdge; g.lineWidth = 1.6; g.stroke();
  const ins = Math.max(5, w * .08); rrect(g, cx - w / 2 + ins, cy - h / 2 + ins, w - ins * 2, h - ins * 2, 5);
  const g2 = g.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2); g2.addColorStop(0, 'rgba(255,255,255,.55)'); g2.addColorStop(.5, 'rgba(255,255,255,.08)'); g2.addColorStop(1, 'rgba(0,0,0,.14)');
  g.fillStyle = g2; g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.stroke(); g.restore();
  mathText(g, label, '', cx, cy + size * .3, c.blockText, size, 'center');
}
// quả cầu kim loại có điểm sáng
export function drawBall(g, cx, cy, r, label) {
  const c = pal();
  g.save(); g.fillStyle = c.shadow; g.beginPath(); g.ellipse(cx + 3, cy + r + 5, r * .8, 4, 0, 0, 7); g.fill(); g.restore();
  g.save(); g.shadowColor = c.shadow; g.shadowBlur = 12; g.shadowOffsetY = 4;
  const gr = g.createRadialGradient(cx - r * .38, cy - r * .42, r * .08, cx, cy, r); gr.addColorStop(0, c.ballA); gr.addColorStop(.45, '#c9d4e0'); gr.addColorStop(1, c.ballB);
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = gr; g.fill(); g.restore();
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.strokeStyle = c.blockEdge; g.globalAlpha = .55; g.lineWidth = 1.4; g.stroke(); g.restore();
  if (label) mathText(g, label, '', cx, cy + r * .32, c.blockText, r * .95, 'center');
}
// tường có gạch chéo
export function hatchWall(g, x, y, w, h, side = 'left') {
  const c = pal();
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = c.bg; g.globalAlpha = .0; g.fillRect(x, y, w, h); g.globalAlpha = 1;
  g.strokeStyle = c.wall; g.lineWidth = 1.4;
  for (let k = -h; k < w + h; k += 8) { g.beginPath(); g.moveTo(x + k, y + h); g.lineTo(x + k + h, y); g.stroke(); }
  g.restore();
  g.save(); g.strokeStyle = c.axis; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath();
  if (side === 'left') { g.moveTo(x + w, y); g.lineTo(x + w, y + h); } else { g.moveTo(x, y + h); g.lineTo(x + w, y + h); }
  g.stroke(); g.restore();
}
// lò xo xoắn 2.5D ánh kim: vẽ dọc theo trục +x từ gốc (0,0); gọi sau translate/rotate
export function drawCoil(g, len, R, turns, lead = 14) {
  const c = pal(), xa = lead, xb = len - lead; if (xb - xa < 4) { g.save(); g.strokeStyle = c.wireEdge; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(len, 0); g.stroke(); g.restore(); return; }
  const N = Math.max(8, Math.round(turns * 28)), U = turns * Math.PI * 2, tilt = .5, pts = [];
  for (let i = 0; i <= N; i++) { const u = i / N * U; pts.push({ x: xa + (xb - xa) * (i / N) - tilt * R * .9 * (1 - Math.cos(u)), y: R * Math.sin(u), front: Math.cos(u) < 0 }); }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const run = front => { g.beginPath(); let pen = false; for (let i = 0; i < N; i++) { const a = pts[i], b = pts[i + 1], f = (a.front + b.front) >= 1 ? true : false; if (f !== front) { pen = false; continue; } if (!pen) { g.moveTo(a.x, a.y); pen = true; } g.lineTo(b.x, b.y); } };
  const leadIn = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(pts[0].x, pts[0].y); g.lineTo(pts[0].x, pts[0].y); };
  // lớp sau (tối)
  g.strokeStyle = c.wireBack; g.lineWidth = 3.4; run(false); g.stroke();
  // lớp trước (ánh kim 3 tầng)
  g.strokeStyle = c.wireEdge; g.lineWidth = 5.4; run(true); g.stroke();
  g.strokeStyle = c.wireMid; g.lineWidth = 3.6; run(true); g.stroke();
  g.strokeStyle = c.wireHi; g.globalAlpha = .85; g.lineWidth = 1.2; g.translate(0, -.9); run(true); g.stroke(); g.translate(0, .9); g.globalAlpha = 1;
  // đầu nối thẳng hai phía
  g.strokeStyle = c.wireEdge; g.lineWidth = 5.4; leadIn(); g.stroke();
  g.beginPath(); g.moveTo(pts[N].x, pts[N].y); g.lineTo(len, 0); g.stroke();
  g.strokeStyle = c.wireMid; g.lineWidth = 3.2; leadIn(); g.stroke(); g.beginPath(); g.moveTo(pts[N].x, pts[N].y); g.lineTo(len, 0); g.stroke();
  g.restore();
}
