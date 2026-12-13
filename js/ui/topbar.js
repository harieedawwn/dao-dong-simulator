// Header 1 dòng: [2D | 3D] (+ góc nhìn khi 3D), [Sáng/Tối], [Âm thanh], [Thu gọn bảng]
import { S, bus } from '../state.js';
import { ICO } from './icons.js';
import { sfx } from '../utils/sfx.js';
import { store } from '../utils/format.js';

const $ = id => document.getElementById(id), app = $('app');
export function applyTheme() {
  document.documentElement.dataset.theme = S.theme;
  $('btnTheme').innerHTML = S.theme === 'dark' ? ICO.sun : ICO.moon;
  $('btnTheme').title = S.theme === 'dark' ? 'Chuyển sang nền Sáng' : 'Chuyển sang nền Tối';
  store.set('ddh-theme', S.theme); bus.emit('theme');
}
export function applySound() {
  const b = $('btnSound'); b.innerHTML = sfx.enabled ? ICO.soundOn : ICO.soundOff; b.setAttribute('aria-pressed', String(sfx.enabled));
  b.title = sfx.enabled ? 'Âm thanh giao diện: bật' : 'Âm thanh giao diện: tắt';
}
export function applyPanel() {
  app.classList.toggle('panel-off', !S.panel);
  const b = $('btnPanel'); b.innerHTML = ICO.gear;
  b.setAttribute('aria-pressed', String(S.panel)); store.set('ddh-panel', S.panel ? '1' : '0');
  requestAnimationFrame(() => dispatchEvent(new Event('resize')));
}
export function applyGraphs() {
  const b = $('gtog'); b.innerHTML = ICO.chev; b.setAttribute('aria-expanded', String(!S.gOff));
  b.title = b.ariaLabel = S.gOff ? 'Mở đồ thị' : 'Thu gọn đồ thị';
  app.classList.toggle('g-off', !!S.gOff); store.set('ddh-gOff', S.gOff ? '1' : '0');
  requestAnimationFrame(() => dispatchEvent(new Event('resize')));
}
export function applyDim() {
  document.querySelectorAll('#dimSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dim === S.dim)));
  $('viewSeg').hidden = S.dim !== '3d';
  $('cv2d').hidden = S.dim === '3d'; $('stage3d').hidden = S.dim !== '3d';
}
export function applyView() { document.querySelectorAll('#viewSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === S.view))); }
export function initTopbar(onDim) {
  $('btnTheme').addEventListener('click', () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; applyTheme(); });
  $('btnSound').addEventListener('click', () => { sfx.setEnabled(!sfx.enabled); applySound(); if (sfx.enabled) sfx.play('on'); });
  $('gtog').addEventListener('click', () => { S.gOff = !S.gOff; applyGraphs(); sfx.play('tick'); });
  initTitleTilt();
  $('btnPanel').addEventListener('click', () => { S.panel = !S.panel; applyPanel(); });
  document.querySelectorAll('#dimSeg button').forEach(b => b.addEventListener('click', () => onDim(b.dataset.dim)));
  document.querySelectorAll('#viewSeg button').forEach(b => b.addEventListener('click', () => { S.view = b.dataset.view; applyView(); bus.emit('view'); }));
  applyTheme(); applySound(); applyPanel(); applyGraphs(); applyDim(); applyView();
}
// tiêu đề nghiêng 3D nhẹ theo con trỏ
function initTitleTilt() {
  const h = $('ttl');
  h.addEventListener('pointermove', e => { const r = h.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; h.style.setProperty('--ry', (x * 14).toFixed(1) + 'deg'); h.style.setProperty('--rx', (-y * 18).toFixed(1) + 'deg'); });
  h.addEventListener('pointerleave', () => { h.style.setProperty('--ry', '0deg'); h.style.setProperty('--rx', '0deg'); });
}
