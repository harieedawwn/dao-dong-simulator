// Pill số đo sống ở góc trên trái khung thí nghiệm + thông báo nhỏ
import { S, P, D, isSpring } from '../state.js';
import { sim, buf, jumpTo, isJumping } from '../physics/engine.js';
import { ICO } from './icons.js';
import { fx, fsgn } from '../utils/format.js';

const hud = document.getElementById('hud'), el = document.getElementById('hudC'), hx = document.getElementById('hudX'), tEl = document.getElementById('toast');
let tt = 0, html = '', editing = false;
export function toast(msg, ms = 2600) { tEl.textContent = msg; tEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => tEl.classList.remove('show'), ms); }

export function updateHud() {
  if (editing) return;
  const q = buf[buf.length - 1]; if (!q) return;
  const sp = isSpring(), p = P(), cells = [`<span class="c clk" id="hudT" title="Bấm để nhảy tới thời điểm t"><em>t</em><b>${fx(sim.t, 2)} s</b></span>`];
  const en = S.gr.Wt || S.gr.Wx;
  if (sp) cells.push(`<span class="c"><em>x</em><b>${fsgn(q.x * 100, 2)} cm</b></span>`);
  else cells.push(`<span class="c"><em>α</em><b>${fsgn(q.x / D, 1)}°</b></span>`);
  if (en) { const u = Math.max(q.Wd + q.Wt, 1e-12) < 0.01 ? [1000, 'mJ', 1] : [1, 'J', 3]; cells.push(`<span class="c wd"><em>W<sub>đ</sub></em><b>${fx(q.Wd * u[0], u[2])} ${u[1]}</b></span>`, `<span class="c wt"><em>W<sub>t</sub></em><b>${fx(q.Wt * u[0], u[2])} ${u[1]}</b></span>`); }
  else if (sp) cells.push(`<span class="c"><em>v</em><b>${fsgn(q.v * 100, 1)} cm/s</b></span>`, `<span class="c"><em>a</em><b>${fsgn(q.a, 2)} m/s²</b></span>`);
  else cells.push(`<span class="c"><em>s</em><b>${fsgn(q.x * p.L * 100, 1)} cm</b></span>`, `<span class="c"><em>v</em><b>${fsgn(q.v * 100, 1)} cm/s</b></span>`);
  const h = cells.join(''); if (h !== html) { html = h; el.innerHTML = h; }
}
// thu gọn / mở pill
function applyHud() { const m = hud.classList.contains('min'); hx.innerHTML = m ? ICO.pulse : ICO.chev; hx.setAttribute('aria-expanded', String(!m)); hx.title = m ? 'Mở số đo' : 'Thu gọn số đo'; hx.setAttribute('aria-label', hx.title); }
hx.addEventListener('click', () => { hud.classList.toggle('min'); applyHud(); });
applyHud();
// bấm vào t để nhập thời điểm cần nhảy tới
el.addEventListener('click', e => {
  const c = e.target.closest('#hudT'); if (!c || editing || isJumping()) return;
  editing = true; S.running = false;
  c.innerHTML = '<input type="text" inputmode="decimal" aria-label="Thời điểm t (giây)"> s'; const i = c.querySelector('input'); i.value = fx(sim.t, 2); i.focus(); i.select();
  const done = go => { if (!editing) return; editing = false; html = ''; const v = parseFloat(i.value.replace(/\s/g, '').replace(',', '.').replace('−', '-')); if (go && isFinite(v) && v >= 0) { const T = Math.min(3600, v); jumpTo(T, back => toast('Đã tới t = ' + fx(T, 2) + ' s' + (back ? ' (tính lại từ t = 0)' : ''))); } else if (go) toast('Hãy nhập số giây không âm, ví dụ 20'); };
  i.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); i.blur(); } else if (ev.key === 'Escape') { i.value = ''; i.blur(); } });
  i.addEventListener('blur', () => done(i.value !== '' ));
});
