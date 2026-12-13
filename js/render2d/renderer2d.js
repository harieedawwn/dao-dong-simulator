// Canvas 2D: nền phẳng (không lưới ô ly), chọn bộ vẽ theo mô hình
import { S } from '../state.js';
import { drawSpringH } from './drawSpringH.js';
import { drawSpringV } from './drawSpringV.js';
import { drawPendulum } from './drawPendulum.js';
import { initDrag2d } from './drag2d.js';

const cv = document.getElementById('cv2d'), g = cv.getContext('2d');
let W = 0, H = 0, dpr = 1;
const hit = { body: null, M: null };
const geom = { xO: 0, yO: 0, s: 1, px: 0, py: 0 };
export const dbg = { hit, geom };
export const drag2d = initDrag2d(cv, () => hit, () => geom);

export function resize2d() {
  const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return;
  dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height;
  const bw = Math.round(W * dpr), bh = Math.round(H * dpr);
  if (cv.width !== bw) cv.width = bw;
  if (cv.height !== bh) cv.height = bh;
}
export function draw2d() {
  if (!W || !H) { resize2d(); if (!W) return; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  if (S.module === 'sh') drawSpringH(g, W, H, hit, geom);
  else if (S.module === 'sv') drawSpringV(g, W, H, hit, geom);
  else drawPendulum(g, W, H, hit, geom);
}
