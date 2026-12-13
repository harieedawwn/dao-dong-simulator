// Động cơ mô phỏng: một tọa độ y (m với lò xo, rad với con lắc đơn), RK4 và nghiệm giải tích cho lò xo điều hòa
import { S, P, isSpring, TAU, D, bus } from '../state.js';
import { rk4 } from './integrator.js';
import * as SH from './springHorizontal.js';
import * as SV from './springVertical.js';
import * as PD from './pendulum.js';

export const sim = { t: 0, y: 0, v: 0, lastCross: null, Tmeas: null, aw: { t0: 0, max: 0 }, Ameas: null, W0: 0, nextStop: 1, edge: 0 };
export const buf = [];                       // lịch sử mẫu cho đồ thị
export const hooks = { onAutoStop: null };
let lastSampleT = -1;

export const XDRAG = 0.10;                   // m — giới hạn kéo vật lò xo
const model = () => (S.module === 'pd' ? PD : S.module === 'sv' ? SV : SH);
export const w0 = () => model().w0(P());
export const bEff = () => (S.mode === 'free' ? 0 : P().b);
export const acc = (y = sim.y, v = sim.v, t = sim.t) => model().acc(y, v, t, P(), S.mode);
export const dl0 = () => (S.module === 'sv' ? SV.dl0(P()) : 0);
export const f0 = () => w0() / TAU;
export const ampForced = Om => model().ampForced(P(), Om);

export function regime() {
  const p = P(), w = w0(), g = bEff() / (2 * p.m);
  if (Math.abs(g - w) / w < 0.01) return 'crit';
  return g < w ? 'under' : 'over';
}
export function Tref() {
  const p = P();
  if (S.mode === 'forced') return 1 / p.f;
  if (S.module === 'pd') return PD.TPend(p);
  const w = w0();
  if (S.mode === 'damped') { const g = bEff() / (2 * p.m); if (g < w * 0.99) return TAU / Math.sqrt(w * w - g * g); }
  return TAU / w;
}
export const graphWin = () => Math.min(20, Math.max(1.5, 2.5 * Tref()));
function sampleDT() {
  const w = graphWin(); let Tm = Tref();
  if (S.mode === 'forced' && P().f > 0) Tm = Math.min(Tm, 1 / P().f);
  return Math.max(w / 20000, Math.min(w / 600, Tm / 20));
}

// biên độ hiện tại của đường bao khi tắt dần (m hoặc rad), null nếu không có
export function envAmp() {
  if (S.mode !== 'damped') return null;
  const p = P();
  if (S.module === 'pd') return p.a0 * Math.exp(-p.b / (2 * p.m) * sim.t);
  if (regime() !== 'under') return null;
  const g = p.b / (2 * p.m), w = w0(), wd = Math.sqrt(w * w - g * g);
  const x0 = p.A * Math.cos(p.phi), v0 = -p.A * w * Math.sin(p.phi);
  return Math.hypot(x0, (v0 + g * x0) / wd) * Math.exp(-g * sim.t);
}

export function quantities() {
  const t = sim.t, y = sim.y, v = sim.v, a = acc(), p = P();
  if (isSpring()) return { t, x: y, v, a, Wd: SH.Wd(v, p), Wt: SH.Wt(y, p) };
  const vl = p.L * v;
  return { t, x: y, v: vl, a: p.L * a, Wd: PD.Wd(vl, p), Wt: PD.Wt(y, p) };
}
export const energyAt = (x, p = P()) => (isSpring() ? SH.Wt(x, p) : PD.Wt(x, p));

// đại lượng tham chiếu để chia thang đồ thị & mô hình (cập nhật mỗi khung hình)
export const ref = { x: 0.05, v: 0.5, a: 5, W: 0.05 };
export function updateRef() {
  const p = P();
  if (S.mode !== 'forced') {
    if (isSpring()) { const w = w0(); ref.x = p.A; ref.v = p.A * w; ref.a = p.A * w * w; ref.W = 0.5 * p.k * p.A * p.A; }
    else { ref.x = p.a0; ref.v = Math.sqrt(2 * p.g * p.L * (1 - Math.cos(p.a0))); ref.a = p.g * Math.sin(p.a0); ref.W = PD.Wt(p.a0, p); }
    return;
  }
  let mx = 0, mv = 0, ma = 0, mw = 0;
  for (const q of buf) { const ax = Math.abs(q.x); if (ax > mx) mx = ax; if (Math.abs(q.v) > mv) mv = Math.abs(q.v); if (Math.abs(q.a) > ma) ma = Math.abs(q.a); const w = q.Wd + q.Wt; if (w > mw) mw = w; }
  const Af = ampForced(TAU * p.f), floorX = isSpring() ? 0.004 : 0.02;
  const steady = isFinite(Af) ? Af : 0;
  ref.x = Math.max(mx, steady * 0.95, floorX);
  const Om = TAU * p.f; ref.v = Math.max(mv, ref.x * Om * 0.5, 1e-3); ref.a = Math.max(ma, ref.x * Om * Om * 0.5, 1e-2);
  ref.W = Math.max(mw, 1e-6);
}

export function clearHistory() { buf.length = 0; lastSampleT = -1; buf.push(quantities()); }
export function resetSim() {
  const p = P();
  sim.t = 0; sim.lastCross = null; sim.Tmeas = null; sim.aw = { t0: 0, max: 0 }; sim.Ameas = null; sim.edge = 0;
  if (isSpring()) {
    const w = w0();
    if (S.mode === 'forced') { sim.y = S.x0f; sim.v = 0; } else { sim.y = p.A * Math.cos(p.phi); sim.v = -p.A * w * Math.sin(p.phi); }
    sim.W0 = SH.Wd(sim.v, p) + SH.Wt(sim.y, p);
  } else { sim.y = p.side * p.a0; sim.v = 0; sim.W0 = PD.Wt(sim.y, p); }
  sim.nextStop = Tref();
  clearHistory(); updateRef();
}

function stepOnce(h) {
  const t0 = sim.t, vp = sim.v, p = P();
  if (isSpring() && S.mode === 'free') { const w = w0(); sim.t = t0 + h; const ph = w * sim.t + p.phi; sim.y = p.A * Math.cos(ph); sim.v = -p.A * w * Math.sin(ph); }
  else { const r = rk4(acc, sim.y, sim.v, t0, h); sim.y = r[0]; sim.v = r[1]; sim.t = t0 + h; }
  // chu kì đo giữa hai lần tới biên dương
  if (vp > 0 && sim.v <= 0) { const tc = t0 + h * vp / (vp - sim.v); if (sim.lastCross !== null) sim.Tmeas = tc - sim.lastCross; sim.lastCross = tc; }
  if ((vp > 0 && sim.v <= 0) || (vp < 0 && sim.v >= 0)) sim.edge++;
  if (S.mode === 'forced') { const a = Math.abs(sim.y); if (a > sim.aw.max) sim.aw.max = a; if (sim.t - sim.aw.t0 >= 1 / p.f) { sim.Ameas = sim.aw.max; sim.aw = { t0: sim.t, max: 0 }; } }
}
function autoHit(yp, vp) {
  switch (S.autoStop) {
    case 'edge': return (vp > 0 && sim.v <= 0) || (vp < 0 && sim.v >= 0);
    case 'center': return (yp < 0 && sim.y >= 0) || (yp > 0 && sim.y <= 0);
    case 'period': return sim.t >= sim.nextStop;
    default: return false;
  }
}
export function advance(dt) {
  if (!(dt > 0)) return;
  const n = Math.min(4000, Math.max(1, Math.ceil(dt / 2.5e-4))), h = dt / n, sw = sampleDT();
  for (let i = 0; i < n; i++) {
    const yp = sim.y, vp = sim.v;
    stepOnce(h);
    if (S.running && S.autoStop !== 'none' && autoHit(yp, vp)) { S.running = false; sim.nextStop = sim.t + Tref(); hooks.onAutoStop && hooks.onAutoStop(S.autoStop); break; }
    if (sim.t - lastSampleT >= sw) { lastSampleT = sim.t; buf.push(quantities()); }
  }
  const cut = sim.t - graphWin() * 1.05; let k = 0;
  while (k < buf.length && buf[k].t < cut) k++;
  if (k) buf.splice(0, k);
  if (buf.length > 24000) buf.splice(0, buf.length - 24000);
}
export function stepFwd() { S.running = false; sim.edge = 0; advance(Tref() / 40); bus.emit('play'); }

// nhảy tới thời điểm T (lùi về trước thì tính lại từ t = 0); mỗi khung hình tính ≲ 35 ms
let jumping = 0;
export const isJumping = () => !!jumping;
export function jumpTo(T, done) {
  if (jumping) return;
  S.running = false; bus.emit('play');
  const back = T < sim.t - 1e-9; if (back) resetSim();
  const run = () => {
    const stop = performance.now() + 35;
    while (sim.t < T - 1e-9 && performance.now() < stop) advance(Math.min(0.5, T - sim.t));
    if (sim.t < T - 1e-9) { jumping = requestAnimationFrame(run); return; }
    jumping = 0; sim.nextStop = sim.t + Tref(); updateRef(); done && done(back);
  };
  run();
}

/* ---- đặt điều kiện đầu bằng thao tác kéo (2D, 3D, vòng tròn) ---- */
const SNAP = [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180];
function snapDeg(deg) {            // hút nhẹ các góc đặc biệt (0, ±π/6, ±π/4, ±π/3, ±π/2, …)
  const s = Math.sign(deg) || 1, a = Math.abs(deg);
  for (const n of SNAP) if (Math.abs(a - n) < 2.5) return s * n;
  return Math.round(deg);
}
// raw: li độ (m) kéo tới; thả không vận tốc đầu → A = |x₀|
export function dragSpring(raw) {
  raw = Math.max(-XDRAG, Math.min(XDRAG, raw));
  if (S.mode === 'forced') S.x0f = Math.round(raw * 1000) / 1000;
  else { const p = P(); p.A = Math.max(0.005, Math.round(Math.abs(raw) * 1000) / 1000); p.phi = raw < 0 ? Math.PI : 0; }
  resetSim(); bus.emit('param');
}
export function dragPhase(theta) {  // kéo điểm M trên vòng tròn: đặt pha ban đầu φ
  let deg = snapDeg(theta / D); if (deg <= -180) deg += 360;
  P().phi = deg * D; resetSim(); bus.emit('param');
}
export function dragPend(a) {
  a = Math.round(Math.max(-60 * D, Math.min(60 * D, a)) / D) * D;
  const p = P(); p.a0 = Math.max(D, Math.abs(a)); p.side = a < 0 ? -1 : 1; resetSim(); bus.emit('param');
}
