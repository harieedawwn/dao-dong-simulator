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
  const b = $('btnPanel'); b.innerHTML = (S.panel ? ICO.collapse : ICO.expand) + '<span>' + (S.panel ? 'Thu gọn bảng' : 'Mở bảng') + '</span>';
  b.setAttribute('aria-pressed', String(S.panel)); store.set('ddh-panel', S.panel ? '1' : '0');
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
  $('btnPanel').addEventListener('click', () => { S.panel = !S.panel; applyPanel(); });
  document.querySelectorAll('#dimSeg button').forEach(b => b.addEventListener('click', () => onDim(b.dataset.dim)));
  document.querySelectorAll('#viewSeg button').forEach(b => b.addEventListener('click', () => { S.view = b.dataset.view; applyView(); bus.emit('view'); }));
  applyTheme(); applySound(); applyPanel(); applyDim(); applyView();
}
