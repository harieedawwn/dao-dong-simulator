// Quản lý các thẻ đồ thị theo 2 nhóm: Động học (x, v, a) và Năng lượng (W(t), W(x)); thêm A(f) khi cưỡng bức
import { S, isSpring } from '../state.js';
import { plotKinematics } from './plotKinematics.js';
import { plotEnergyTime } from './plotEnergyTime.js';
import { plotEnergyPos } from './plotEnergyPos.js';
import { plotResonance } from './plotResonance.js';

const host = document.getElementById('graphs');
let cards = [], sig = '';

const sp = () => isSpring();
const TITLES = {
  x: () => sp() ? ['Đồ thị li độ x(t)', ''] : ['α(t)', 'Li độ góc'],
  v: () => ['Đồ thị vận tốc v(t)', ''],
  a: () => sp() ? ['Đồ thị gia tốc a(t)', ''] : ['Đồ thị gia tốc aₜ(t)', 'tiếp tuyến'],
  kin: () => ['x, v, a — gộp pha', 'chuẩn hóa'],
  Wt: () => ['W(t)', 'Năng lượng theo thời gian'],
  Wx: () => sp() ? ['W(x)', 'Năng lượng theo li độ'] : ['W(α)', 'Năng lượng theo li độ góc'],
  res: () => ['Cộng hưởng A(f)', 'biên độ theo tần số lực']
};
export function activeGraphs() {
  const G = S.gr, kin = ['x', 'v', 'a'].filter(k => G[k]), out = [];
  if (G.merge && kin.length >= 2) out.push('kin'); else out.push(...kin);
  if (G.Wt) out.push('Wt'); if (G.Wx) out.push('Wx');
  if (G.res && S.mode === 'forced') out.push('res');
  return out;
}
function build() {
  const ids = activeGraphs(), s = ids.join() + '|' + S.module + '|' + S.gr.merge;
  if (s === sig && cards.length) return; sig = s;
  host.innerHTML = ''; cards = [];
  if (!ids.length) { host.innerHTML = '<div class="card gempty">Chọn đồ thị ở mục “Đồ thị” của bảng điều khiển</div>'; return; }
  for (const id of ids) {
    const el = document.createElement('div'); el.className = 'card gcard'; el.dataset.id = id;
    el.innerHTML = '<h3></h3><span class="live"></span><canvas></canvas>'; host.appendChild(el);
    cards.push({ id, el, h: el.querySelector('h3'), live: el.querySelector('.live'), cv: el.querySelector('canvas'), W: 0, H: 0, dpr: 1, title: '' });
  }
  layout();
}
function layout() {
  const n = cards.length, wide = host.clientWidth >= 620 && n >= 3;
  host.classList.toggle('cols2', wide && n > 1);
  if (wide && n % 2 === 1) cards[n - 1].el.style.gridColumn = '1 / -1'; else cards.forEach(c => c.el.style.gridColumn = '');
  host.style.gridTemplateRows = '';
}
function fit(c) {
  const r = c.cv.getBoundingClientRect(); if (!r.width || !r.height) return false;
  const dpr = Math.min(window.devicePixelRatio || 1, 2); c.dpr = dpr;
  if (Math.abs(r.width - c.W) > .5 || Math.abs(r.height - c.H) > .5) { c.W = r.width; c.H = r.height; c.cv.width = Math.round(r.width * dpr); c.cv.height = Math.round(r.height * dpr); }
  return true;
}
export function syncGraphs() { sig = ''; build(); }
export function drawGraphs() {
  build();
  for (const c of cards) {
    const [t, sub] = TITLES[c.id](); const k = t + '|' + sub; if (k !== c.title) { c.title = k; c.h.innerHTML = t + (sub ? '<small>· ' + sub + '</small>' : ''); }
    if (!fit(c)) continue;
    const g = c.cv.getContext('2d'); g.setTransform(c.dpr, 0, 0, c.dpr, 0, 0); g.clearRect(0, 0, c.W, c.H);
    if (c.id === 'kin') { const h = plotKinematics(g, c.W, c.H, ['x', 'v', 'a'].filter(k => S.gr[k]), true) || ''; if (h !== c.lh) { c.lh = h; c.live.innerHTML = h; } }
    else if (c.id === 'Wt') plotEnergyTime(g, c.W, c.H);
    else if (c.id === 'Wx') plotEnergyPos(g, c.W, c.H);
    else if (c.id === 'res') plotResonance(g, c.W, c.H);
    else { const h = plotKinematics(g, c.W, c.H, [c.id], false) || ''; if (h !== c.lh) { c.lh = h; c.live.innerHTML = h; } }
  }
}
new ResizeObserver(() => layout()).observe(host);
