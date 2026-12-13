// Toàn màn hình lịch sự: banner mảnh hỏi 1 lần + nút icon cố định (phím F)
import { ICO } from './icons.js';

const $ = id => document.getElementById(id), stage = $('stage');
const can = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
export function toggleFullscreen() {
  if (!can) return;
  try { if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement); } catch (e) { /* bỏ qua */ }
}
function hideBanner() { $('fsBanner').hidden = true; stage.classList.remove('hasbanner'); }
function icon() { $('btnFull').innerHTML = isFs() ? ICO.fullExit : ICO.full; }
export function initFullscreen() {
  const btn = $('btnFull'); icon();
  if (!can) { btn.hidden = true; return; }
  btn.addEventListener('click', toggleFullscreen);
  $('fsYes').addEventListener('click', () => { hideBanner(); toggleFullscreen(); });
  $('fsLater').addEventListener('click', hideBanner); $('fsClose').addEventListener('click', hideBanner);
  const onFs = () => { icon(); if (isFs()) hideBanner(); dispatchEvent(new Event('resize')); };
  document.addEventListener('fullscreenchange', onFs); document.addEventListener('webkitfullscreenchange', onFs);
  if (!isFs()) {
    $('fsBanner').hidden = false; stage.classList.add('hasbanner');
    // tự ẩn khi người dùng bắt đầu tương tác với thí nghiệm
    const away = e => { if (e.target.closest && e.target.closest('#fsBanner')) return; hideBanner(); removeEventListener('pointerdown', away, true); removeEventListener('keydown', away, true); };
    addEventListener('pointerdown', away, true); addEventListener('keydown', away, true);
    setTimeout(hideBanner, 20000);
  }
}
