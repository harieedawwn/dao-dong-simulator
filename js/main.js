// Điểm vào: nối vật lí – vẽ 2D/3D – đồ thị – giao diện
import { S, DEF, bus } from './state.js';
import { advance, resetSim, updateRef, hooks, sim, Tref } from './physics/engine.js';
import { draw2d, resize2d, drag2d, dbg } from './render2d/renderer2d.js';
import { drawGraphs, syncGraphs } from './graphs/graphManager.js';
import { initPanel, setModule } from './ui/rightPanel.js';
import { initPlaybar, refreshPlay, togglePlay, doStep, doReset } from './ui/playbar.js';
import { initTopbar, applyDim, applyTheme, applyPanel, applySound } from './ui/topbar.js';
import { initFullscreen, toggleFullscreen } from './ui/fullscreenPrompt.js';
import { updateHud, toast } from './ui/hud.js';
import { load3d } from './render3d/loader3d.js';
import { sfx } from './utils/sfx.js';
import { store } from './utils/format.js';

const $ = id => document.getElementById(id);
let r3d = null, loading = false;

/* ---- khởi tạo trạng thái ---- */
S.theme = store.get('ddh-theme') === 'dark' ? 'dark' : 'light';
S.panel = innerWidth <= 900 ? false : store.get('ddh-panel') ? store.get('ddh-panel') === '1' : true;
S.gOff = store.get('ddh-gOff') === '1';
sfx.load(); sfx.unlock();
resetSim();
initTopbar(setDim); initPanel(); initPlaybar(); initFullscreen(); syncGraphs();

/* ---- 2D ⇄ 3D ---- */
async function setDim(d) {
  if (d === S.dim || loading) return;
  if (d === '2d') { S.dim = '2d'; applyDim(); resize(); return; }
  const btn = document.querySelector('#dimSeg [data-dim="3d"]');
  loading = true; btn.textContent = '3D…';
  try {
    const mod = await load3d(); if (!r3d) r3d = mod.create($('stage3d'));
    S.dim = '3d'; applyDim(); resize(); r3d.rebuild();
  } catch (e) {
    console.warn('Không nạp được Three.js:', e);
    btn.disabled = true; btn.title = 'Không tải được Three.js (mất mạng hoặc bị chặn). Chế độ 2D và đồ thị vẫn hoạt động.'; btn.style.opacity = .45;
    toast('Chưa tải được chế độ 3D (cần mạng). 2D và đồ thị vẫn chạy bình thường.', 4200); S.dim = '2d'; applyDim();
  }
  btn.textContent = '3D'; loading = false; applyDim();
}
function resize() { resize2d(); r3d && r3d.resize(); }
addEventListener('resize', resize);
new ResizeObserver(resize).observe($('stage'));
bus.on('theme', () => { r3d && r3d.theme(); });
bus.on('module', () => r3d && r3d.rebuild());
bus.on('mode', () => r3d && r3d.rebuild());
bus.on('view', () => r3d && r3d.setView());
bus.on('paramchanged', () => r3d && r3d.rebuild());
bus.on('param', () => r3d && r3d.rebuild());
hooks.onAutoStop = k => { bus.emit('play'); sfx.play('tap'); toast({ edge: 'Tự dừng: vật ở biên, v = 0', center: 'Tự dừng: vật qua vị trí cân bằng, x = 0', period: 'Tự dừng sau đúng 1 chu kì' }[k] + ' · bấm Chạy để chạy tiếp'); };
$('graphs').addEventListener('click', () => { if (S.predict) { S.predict = false; document.body.classList.remove('predict'); const i = document.querySelector('[data-tg=predict] input'); if (i) i.checked = false; } });

/* ---- phím tắt ---- */
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tg = e.target; if (tg.matches && tg.matches('input[type=text],input:not([type]),input[inputmode],select,textarea')) return;
  const k = e.key;
  if (k === ' ') { if (tg.tagName === 'BUTTON') return; e.preventDefault(); togglePlay(); return; }
  if (tg.matches && tg.matches('input[type=range]') && k.startsWith('Arrow')) return;
  if (k === 'ArrowRight') { e.preventDefault(); doStep(); return; }
  const m = { r: doReset, f: toggleFullscreen, d: () => setDim(S.dim === '2d' ? '3d' : '2d'), m: () => { S.panel = !S.panel; applyPanel(); }, '1': () => setModule('sh'), '2': () => setModule('sv'), '3': () => setModule('pd') }[k.toLowerCase()];
  if (m) { e.preventDefault(); m(); }
});

/* ---- âm thanh giao diện ---- */
document.addEventListener('click', e => {
  const b = e.target.closest('button, .seg button'); if (!b || b.disabled) return;
  if (b.classList.contains('pm') || b.closest('#dock') || b.id === 'btnSound') return;   // đã có âm riêng
  sfx.play('click');
}, true);

/* ---- vòng lặp ---- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
  if (document.hidden) { requestAnimationFrame(frame); return; }
  try {
    if (S.running && !drag2d.dragging()) advance(dt * S.speed);
    updateRef();
    if (S.dim === '3d' && r3d) r3d.render(dt); else draw2d();
  } catch (e) { if (!frame.warned) { frame.warned = true; console.error(e); } }
  try { drawGraphs(); updateHud(); refreshPlay(); } catch (e) { if (!frame.warned2) { frame.warned2 = true; console.error(e); } }
  requestAnimationFrame(frame);
}
resize2d(); requestAnimationFrame(frame);
window.__sim = { S, sim, resetSim, advance, setDim, setModule, dbg };
