// Bảng điều khiển phải duy nhất: mô hình · chế độ · thanh trượt thông số · Hiển thị · Đồ thị (2 nhóm)
import { S, P, D, TAU, DEF, bus, isSpring, resetParams } from '../state.js';
import { resetSim, f0, jumpTo, isJumping } from '../physics/engine.js';
import { syncGraphs } from '../graphs/graphManager.js';
import { fx, piFrac, phiLabel, clamp } from '../utils/format.js';
import { ICO } from './icons.js';
import { sfx } from '../utils/sfx.js';
import { exportCsv } from './exportCsv.js';
import { toast } from './hud.js';

const root = document.getElementById('panel');
const ALL = ['free', 'damped', 'forced'];
const vecH = (s, sub = '') => `<span class="vec">${s}${sub ? `<sub>${sub}</sub>` : ''}</span>`;
const m = (s, sub = '') => `<i>${s}${sub ? `<sub>${sub}</sub>` : ''}</i>`;

// Mỗi tham số: giá trị hiển thị theo đơn vị quen thuộc (cm, °, ...) ↔ giá trị lưu trữ (SI)
const PARAMS = {
  sh: [
    { id: 'm', lab: () => `Khối lượng ${m('m')}`, unit: 'kg', min: .1, max: 2, step: .05, dec: 2, get: p => p.m, set: (p, v) => p.m = v, reset: true, modes: ALL },
    { id: 'k', lab: () => `Độ cứng ${m('k')}`, unit: 'N/m', min: 5, max: 200, step: 1, dec: 0, get: p => p.k, set: (p, v) => p.k = v, reset: true, modes: ALL },
    { id: 'A', lab: () => S.mode === 'damped' ? `Biên độ đầu ${m('A', '0')}` : `Biên độ ${m('A')}`, unit: 'cm', min: .5, max: 10, step: .1, bs: .5, dec: 1, get: p => p.A * 100, set: (p, v) => p.A = v / 100, reset: true, modes: ['free', 'damped'] },
    { id: 'phi', lab: () => `Pha ban đầu ${m('φ')}`, min: -180, max: 180, step: 1, bs: 15, get: p => Math.round(p.phi / D), set: (p, v) => p.phi = v * D, fmt: v => phiLabel(v * D), reset: true, modes: ['free', 'damped'] },
    { id: 'b', lab: () => `Lực cản (hệ số ${m('b')})`, unit: 'kg/s', min: () => S.mode === 'forced' ? .05 : 0, max: () => Math.max(10, Math.ceil(5 * Math.sqrt(P().k * P().m))), step: .05, dec: 2, get: p => p.b, set: (p, v) => p.b = v, reset: false, modes: ['damped', 'forced'] },
    { id: 'F0', lab: () => `Ngoại lực ${m('F', '0')}`, unit: 'N', min: 0, max: 1, step: .01, bs: .05, dec: 2, get: p => p.F0, set: (p, v) => p.F0 = v, reset: false, modes: ['forced'] },
    { id: 'f', lab: () => `Tần số lực ${m('f')}`, unit: 'Hz', min: .1, max: 5, step: .01, bs: .05, dec: 2, get: p => p.f, set: (p, v) => p.f = v, reset: false, modes: ['forced'], f0: true }
  ],
  pd: [
    { id: 'L', lab: () => `Chiều dài ${m('ℓ')}`, unit: 'm', min: .2, max: 2, step: .01, bs: .05, dec: 2, get: p => p.L, set: (p, v) => p.L = v, reset: true, modes: ALL },
    { id: 'm', lab: () => `Khối lượng ${m('m')}`, unit: 'kg', min: .05, max: 1, step: .01, bs: .05, dec: 2, get: p => p.m, set: (p, v) => p.m = v, reset: true, modes: ALL },
    { id: 'a0', lab: () => S.mode === 'forced' ? `Góc lệch đầu ${m('α', '0')}` : `Biên độ góc ${m('α', '0')}`, unit: '°', min: 1, max: 60, step: 1, dec: 0, get: p => Math.round(p.a0 / D), set: (p, v) => p.a0 = v * D, reset: true, modes: ALL },
    { id: 'g', lab: () => `Gia tốc ${m('g')}`, unit: 'm/s²', min: 1.6, max: 25, step: .01, bs: .1, dec: 2, get: p => p.g, set: (p, v) => p.g = v, reset: true, modes: ALL, planets: true },
    { id: 'b', lab: () => `Lực cản (hệ số ${m('b')})`, unit: 'kg/s', min: () => S.mode === 'forced' ? .005 : 0, max: .5, step: .005, dec: 3, get: p => p.b, set: (p, v) => p.b = v, reset: false, modes: ['damped', 'forced'] },
    { id: 'F0', lab: () => `Ngoại lực ${m('F', '0')}`, unit: 'N', min: 0, max: .1, step: .001, bs: .005, dec: 3, get: p => p.F0, set: (p, v) => p.F0 = v, reset: false, modes: ['forced'] },
    { id: 'f', lab: () => `Tần số lực ${m('f')}`, unit: 'Hz', min: .05, max: 2, step: .01, bs: .02, dec: 2, get: p => p.f, set: (p, v) => p.f = v, reset: false, modes: ['forced'], f0: true }
  ]
};
PARAMS.sv = [
  PARAMS.sh[0],
  { id: 'k', lab: () => `Độ cứng ${m('k')}`, unit: 'N/m', min: 10, max: 100, step: 1, dec: 0, get: p => p.k, set: (p, v) => p.k = v, reset: true, modes: ALL },
  PARAMS.sh[2], PARAMS.sh[3],
  { id: 'g', lab: () => `Gia tốc ${m('g')}`, unit: 'm/s²', min: 1.6, max: 25, step: .01, bs: .1, dec: 2, get: p => p.g, set: (p, v) => p.g = v, reset: true, modes: ALL, planets: true },
  PARAMS.sh[4], PARAMS.sh[5], PARAMS.sh[6]
];
PARAMS.sv[0] = { ...PARAMS.sh[0], min: .05, max: 1 };

const PLANETS = [['Trái Đất', 9.81], ['Mặt Trăng', 1.62], ['Sao Hỏa', 3.71], ['Sao Mộc', 24.79]];
const val = d => (typeof d === 'function' ? d() : d);
const defs = () => PARAMS[S.module].filter(d => d.modes.includes(S.mode));
const fmtVal = d => { const v = d.get(P()); return (d.fmt ? d.fmt(v) : fx(v, d.dec)) + (d.unit ? ' ' + d.unit : ''); };

function sliderHTML(d) {
  const mn = val(d.min), mx = val(d.max);
  return `<div class="sl" data-id="${d.id}"><span class="lab">${d.lab()}${d.f0 ? `<button type="button" class="btn mini" id="btnF0" title="Đặt tần số lực bằng tần số riêng">Đặt ${m('f')} = ${m('f', '0')}</button>` : ''}${d.planets ? `<select class="sel mini" data-planet aria-label="Hành tinh">${PLANETS.map(([n, g]) => `<option value="${g}">${n}</option>`).join('')}<option value="">Tùy chỉnh</option></select>` : ''}</span><span class="val"></span>
  <div class="ctl"><button type="button" class="pm" data-d="-1" aria-label="Giảm">−</button><input type="range" min="${mn}" max="${mx}" step="${d.step}" aria-label="${d.id}"><button type="button" class="pm" data-d="1" aria-label="Tăng">+</button></div></div>`;
}
const tgHTML = (id, label, sub = '', checked = false, off = false) => `<label class="tg ${off ? 'off' : ''}" data-tg="${id}"><span>${label}${sub ? `<span class="sub">${sub}</span>` : ''}</span><span class="sw"><input type="checkbox" ${checked ? 'checked' : ''}><i></i></span></label>`;
const chipHTML = (k, label, col) => `<button type="button" class="chip ${k === 'merge' ? 'merge' : ''}" data-g="${k}" style="--c:${col}" aria-pressed="${!!S.gr[k]}">${ICO.check}${label}</button>`;

export function renderPanel() {
  const sp = isSpring(), sv = S.module === 'sv', circOk = S.module === 'sh' && S.mode === 'free', forced = S.mode === 'forced';
  root.innerHTML = `
  <div class="psec" style="gap:8px">
    <div class="seg full" id="modSeg" role="tablist" aria-label="Mô hình">
      ${[['sh', 'Lò xo ngang'], ['sv', 'Lò xo đứng'], ['pd', 'Con lắc đơn']].map(([k, l]) => `<button type="button" role="tab" data-mod="${k}" aria-selected="${S.module === k}">${l}</button>`).join('')}
    </div>
    <div class="seg full" id="modeSeg" role="tablist" aria-label="Chế độ">
      ${[['free', 'Điều hòa'], ['damped', 'Tắt dần'], ['forced', 'Cưỡng bức']].map(([k, l]) => `<button type="button" role="tab" data-mode="${k}" aria-selected="${S.mode === k}">${l}</button>`).join('')}
    </div>
  </div>
  <div class="psec" id="pParams">${defs().map(sliderHTML).join('')}
  </div>
  <div class="psec"><h4>Hiển thị</h4>
    ${S.module === 'sh' ? tgHTML('circle', 'Vòng tròn tròn đều', circOk ? '' : 'chỉ ở chế độ điều hòa', S.show.circle && circOk, !circOk) : ''}
    ${tgHTML('vec', `Vectơ ${vecH('v')}, ${vecH('a')}`, '', S.show.vec)}
    ${sv ? tgHTML('down', 'Trục Ox hướng xuống', '', S.down) : ''}
    <details class="more"><summary>Tùy chọn khác</summary><div class="body">
      ${tgHTML('special', 'Mốc góc đặc biệt', '', S.show.special, S.module !== 'sh' || !circOk || !S.show.circle)}
      <div class="row"><span>Tự dừng</span><select class="sel" id="autoSel"><option value="none">Không</option><option value="edge">Ở biên</option><option value="center">Ở vị trí cân bằng</option><option value="period">Sau 1 chu kì</option></select></div>
      ${tgHTML('predict', 'Ẩn đồ thị để dự đoán', '', S.predict)}
      <div class="row"><span>Nhảy tới <i style="font-family:serif">t</i></span><span style="display:flex;gap:6px;align-items:center"><input class="num" id="jumpT" inputmode="decimal" placeholder="s" aria-label="Thời điểm t (giây)"><button type="button" class="btn sm" id="btnJump">Đi</button></span></div>
      <div class="row"><button type="button" class="btn sm" id="btnDef">Thông số mặc định</button><button type="button" class="btn sm" id="btnCsv">Xuất CSV</button></div>
    </div></details>
  </div>
  <div class="psec"><h4>Đồ thị</h4>
    <h5>${sp ? 'x, v, a' : 'α, v, a'}</h5>
    <div class="chips tight">${chipHTML('x', sp ? 'x(t)' : 'α(t)', 'var(--x)')}${chipHTML('v', 'v(t)', 'var(--v)')}${chipHTML('a', 'a(t)', 'var(--a)')}${chipHTML('merge', 'Gộp pha', 'var(--ink)')}</div>
    <h5>Năng lượng W</h5>
    <div class="chips">${chipHTML('Wt', 'W(t)', 'var(--w)')}${chipHTML('Wx', sp ? 'W(x)' : 'W(α)', 'var(--w)')}${forced ? chipHTML('res', 'Cộng hưởng A(f)', 'var(--w)') : ''}</div>
  </div>`;
  const as = root.querySelector('#autoSel'); if (as) as.value = S.autoStop;
  syncPanel();
}

export function syncPanel() {
  const p = P();
  root.querySelectorAll('.sl').forEach(el => {
    const d = defs().find(q => q.id === el.dataset.id); if (!d) return;
    const inp = el.querySelector('input'), v = d.get(p), mn = val(d.min), mx = val(d.max);
    inp.min = mn; inp.max = mx; if (document.activeElement !== inp || +inp.value !== v) inp.value = v;
    inp.style.setProperty('--p', ((v - mn) / (mx - mn) * 100) + '%');
    el.querySelector('.val').textContent = fmtVal(d);
    const sel = el.querySelector('[data-planet]'); if (sel) { const hit = PLANETS.find(([, g]) => Math.abs(g - v) < .006); sel.value = hit ? hit[1] : ''; }
  });
}

function setParam(d, v) {
  const mn = val(d.min), mx = val(d.max), st = d.step;
  v = clamp(Math.round(v / st) * st, mn, mx); v = +v.toFixed(6);
  if (d.get(P()) === v) return;
  d.set(P(), v);
  if (d.reset) resetSim();
  syncPanel(); bus.emit('paramchanged');
}
function setModule(k) { if (S.module === k) return; S.module = k; resetSim(); renderPanel(); syncGraphs(); bus.emit('module'); }
function setMode(k) { if (S.mode === k) return; S.mode = k; S.x0f = 0; resetSim(); renderPanel(); syncGraphs(); bus.emit('mode'); }
export { setModule, setMode };

export function initPanel() {
  renderPanel();
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mod) return setModule(b.dataset.mod);
    if (b.dataset.mode) return setMode(b.dataset.mode);
    if (b.dataset.g) {
      const k = b.dataset.g, G = S.gr;
      if (k === 'merge') { G.merge = !G.merge; if (G.merge && ['x', 'v', 'a'].filter(q => G[q]).length < 2) G.x = G.v = G.a = true; }
      else G[k] = !G[k];
      renderPanel(); syncGraphs(); return;
    }
    if (b.id === 'btnF0') { e.stopPropagation(); P().f = Math.round(f0() * 100) / 100; if (S.mode === 'forced') { /* giữ trạng thái, chỉ đổi tần số */ } syncPanel(); bus.emit('paramchanged'); toast('Đặt f = f₀ = ' + fx(P().f, 2) + ' Hz: cộng hưởng'); return; }
    if (b.id === 'btnDef') { resetParams(); resetSim(); renderPanel(); toast('Đã đặt lại thông số mặc định'); return; }
    if (b.id === 'btnCsv') return exportCsv();
    if (b.id === 'btnJump') return doJump();
  });
  root.addEventListener('change', e => {
    const t = e.target;
    const tg = t.closest('[data-tg]');
    if (tg && t.type === 'checkbox') {
      const k = tg.dataset.tg, v = t.checked;
      if (k === 'circle') { S.show.circle = v; renderPanel(); } else if (k === 'vec') S.show.vec = v;
      else if (k === 'down') { S.down = v; bus.emit('param'); } else if (k === 'special') S.show.special = v;
      else if (k === 'predict') { S.predict = v; document.body.classList.toggle('predict', v); }
      sfx.play(v ? 'on' : 'off'); return;
    }
    if (t.id === 'autoSel') { S.autoStop = t.value; toast(t.value === 'none' ? 'Đã tắt tự dừng' : 'Mô phỏng sẽ tự dừng: ' + t.options[t.selectedIndex].text.toLowerCase()); }
    if (t.dataset.planet !== undefined && t.value) { P().g = +t.value; resetSim(); syncPanel(); bus.emit('paramchanged'); }
  });
  root.addEventListener('input', e => {
    const t = e.target; if (t.type !== 'range') return;
    const d = defs().find(q => q.id === t.closest('.sl').dataset.id); if (d) { setParam(d, +t.value); sfx.play('tick', { rate: .85 + (t.value - t.min) / (t.max - t.min) * .35, min: 55, gain: .8 }); }
  });
  root.addEventListener('pointerdown', e => {
    const b = e.target.closest('.pm'); if (!b || b.dataset.hold) return;
    const sl = b.closest('.sl'), d = defs().find(q => q.id === sl.dataset.id); if (!d) return;
    const dir = +b.dataset.d, bs = d.bs || d.step;
    e.preventDefault();
    const fn = () => { setParam(d, d.get(P()) + dir * bs); sfx.play('tick', { rate: dir > 0 ? 1.1 : .92, min: 40, gain: .8 }); };
    fn(); let t1 = setTimeout(() => { t2 = setInterval(fn, 80); }, 400), t2 = 0;
    const stop = () => { clearTimeout(t1); clearInterval(t2); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); };
    addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
  });
  root.addEventListener('keydown', e => { if (e.target.id === 'jumpT' && e.key === 'Enter') doJump(); e.stopPropagation(); }, true);
  bus.on('param', syncPanel);
  bus.on('paramchanged', syncPanel);
}
function doJump() {
  const i = root.querySelector('#jumpT'); if (!i) return;
  const v = parseFloat(i.value.replace(/\s/g, '').replace(',', '.')); if (!isFinite(v) || v < 0) { toast('Hãy nhập số giây không âm, ví dụ 20'); return; }
  jumpTimeTo(v);
}
export function jumpTimeTo(v) {
  if (isJumping()) return; const T = Math.min(3600, v);
  jumpTo(T, back => toast('Đã tới t = ' + fx(T, T % 1 ? 2 : 0) + ' s' + (back ? ' (tính lại từ t = 0)' : '') + ' · bấm Chạy để chạy tiếp'));
}
