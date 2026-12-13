// Âm thanh giao diện nhẹ, êm cho lớp học — tổng hợp theo sự kiện vật lí (không nhạc nền, không bíp 8-bit).
// Mỗi âm = "tách" (tiếp xúc ngắn, nhiễu lọc) + "cộc" (thân thấp tắt nhanh). Dựng sẵn thành buffer, phát với biến thiên cao độ nhỏ.
// Im lặng có chủ đích: khi mô phỏng đang chạy, khi kéo thanh trượt liên tục (chỉ tích nhẹ theo từng nấc), khi gõ phím.
import { store } from './format.js';

const SR = 44100;
function mulberry(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// bộ lọc một cực
const lp = (x, f) => { const a = 1 - Math.exp(-2 * Math.PI * f / SR), y = new Float32Array(x.length); let s = 0; for (let i = 0; i < x.length; i++) { s += a * (x[i] - s); y[i] = s; } return y; };
const hp = (x, f) => { const l = lp(x, f), y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] - l[i]; return y; };
const bp = (x, f1, f2) => hp(lp(x, f2), f1);

class Snd {
  constructor(dur, seed) { this.n = Math.ceil(dur * SR); this.d = new Float32Array(this.n); this.r = mulberry(seed); }
  // tiếp xúc: nhiễu băng thông [f1,f2], tắt theo hàm mũ tau (giây)
  contact(t, tau, gain, f1, f2) {
    const n = Math.min(this.n - Math.round(t * SR), Math.ceil(tau * 9 * SR)), x = new Float32Array(n);
    for (let i = 0; i < n; i++) x[i] = this.r() * 2 - 1;
    const y = bp(x, f1, f2), at = Math.round(t * SR);
    for (let i = 0; i < n; i++) { const e = Math.min(1, i / (SR * .0004)) * Math.exp(-i / SR / tau); this.d[at + i] += y[i] * e * gain; }
  }
  // thân: sin tắt nhanh, cao độ trượt nhẹ f0→f1
  body(t, f0, f1, tau, gain) {
    const at = Math.round(t * SR), n = Math.min(this.n - at, Math.ceil(tau * 8 * SR)); let ph = 0;
    for (let i = 0; i < n; i++) { const u = i / SR, f = f1 + (f0 - f1) * Math.exp(-u / .02); ph += 2 * Math.PI * f / SR; this.d[at + i] += Math.sin(ph) * Math.min(1, i / (SR * .0015)) * Math.exp(-u / tau) * gain; }
  }
}
// hoàn thiện: lọc DC, cân bằng độ lớn theo RMS của 100 ms mạnh nhất, giới hạn mềm, tắt dần cuối
function finish(s, targetRms) {
  const x = hp(s.d, 40); let best = 1e-9, sum = 0; const w = Math.round(SR * .1);
  for (let i = 0; i < x.length; i++) { sum += x[i] * x[i]; if (i >= w) sum -= x[i - w] * x[i - w]; best = Math.max(best, sum / w); }
  const g = targetRms / Math.sqrt(best), fade = Math.round(SR * .012);
  for (let i = 0; i < x.length; i++) { const v = x[i] * g; x[i] = Math.tanh(v * 1.2) * .9 * Math.min(1, (x.length - 1 - i) / fade); }
  return x;
}
// ---- danh mục âm: 6 âm cho toàn bộ giao diện ----
export const RECIPES = {
  // bấm nút / chọn tab: "tách" khô trên "cộc" ấm (≈ phím cơ êm)
  click() { const s = new Snd(.11, 11); s.contact(0, .0018, 1, 1400, 6500); s.body(0, 230, 150, .02, .9); s.body(0, 420, 330, .008, .25); return finish(s, .11); },
  // công tắc: hai tiếp xúc cách ~40 ms (chốt → nắp); bật: trầm rồi cao, tắt: ngược lại
  on() { const s = new Snd(.14, 21); s.contact(0, .0016, .6, 900, 4200); s.body(0, 200, 140, .018, .9); s.contact(.042, .0012, .9, 2000, 7000); s.body(.042, 330, 260, .012, .5); return finish(s, .105); },
  off() { const s = new Snd(.14, 22); s.contact(0, .0012, .9, 2000, 7000); s.body(0, 300, 240, .012, .5); s.contact(.042, .0018, .7, 800, 3800); s.body(.042, 175, 120, .02, .9); return finish(s, .1); },
  // nấc thanh trượt: rất ngắn, rất nhẹ
  tick() { const s = new Snd(.04, 31); s.contact(0, .0011, 1, 2200, 7500); s.body(0, 360, 300, .006, .35); return finish(s, .05); },
  // chạm biên / điểm đặc biệt: thân nỉ-gỗ, không vang
  tap() { const s = new Snd(.2, 41); s.contact(0, .004, .55, 300, 1800); s.body(0, 150, 92, .04, 1); s.body(0, 300, 190, .016, .22); return finish(s, .13); },
  // chạy / dừng / đặt lại: tiếp xúc mềm hơn, nặng hơn
  soft() { const s = new Snd(.16, 51); s.contact(0, .003, .5, 600, 3000); s.body(0, 180, 110, .03, 1); return finish(s, .1); }
};

let ctx = null, master = null, bufs = null, on = true, last = {};
const vol = 0.7;
function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    try { ctx = new AC(); } catch (e) { return false; }
    master = ctx.createGain(); master.gain.value = vol; master.connect(ctx.destination);
    bufs = {}; for (const k in RECIPES) { const d = RECIPES[k](), b = ctx.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); bufs[k] = b; }
  }
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => { });
  return true;
}
export const sfx = {
  get enabled() { return on; },
  setEnabled(v) { on = !!v; store.set('ddh-sound', on ? '1' : '0'); },
  load() { on = store.get('ddh-sound') !== '0'; return on; },
  // phát âm `name`; rate: hệ số cao độ (biến thiên nhẹ), min: khoảng cách tối thiểu giữa hai lần (ms)
  play(name, o = {}) {
    if (!on || document.hidden) return;
    const now = performance.now(), gap = o.min ?? 45; if (last[name] && now - last[name] < gap) return; last[name] = now;
    if (!ensure()) return;
    const src = ctx.createBufferSource(), gn = ctx.createGain(); src.buffer = bufs[name]; if (!src.buffer) return;
    src.playbackRate.value = (o.rate ?? 1) * (1 + (Math.random() - .5) * .05); gn.gain.value = o.gain ?? 1;
    src.connect(gn); gn.connect(master); src.start();
  },
  // mở khóa AudioContext ở cử chỉ đầu tiên của người dùng
  unlock() { const f = () => { if (on) ensure(); removeEventListener('pointerdown', f, true); removeEventListener('keydown', f, true); }; addEventListener('pointerdown', f, true); addEventListener('keydown', f, true); }
};
