// Con lắc đơn: α'' = −(g/ℓ)sin α − (b/m)α' + F₀cos(2πft)/(mℓ)
import { TAU } from '../state.js';
import { agm } from './integrator.js';
export function acc(th, w, t, p, mode) {
  let a = -(p.g / p.L) * Math.sin(th);
  if (mode !== 'free') a -= (p.b / p.m) * w;
  if (mode === 'forced') a += p.F0 / (p.m * p.L) * Math.cos(TAU * p.f * t);
  return a;
}
export const w0 = p => Math.sqrt(p.g / p.L);
export const T0 = p => TAU * Math.sqrt(p.L / p.g);
export const TPend = p => T0(p) / agm(1, Math.cos(p.a0 / 2));       // chu kì chính xác theo biên độ góc α₀
export const Wt = (a, p) => p.m * p.g * p.L * (1 - Math.cos(a));
export const Wd = (v, p) => 0.5 * p.m * v * v;                        // v: vận tốc dài
export const ampForced = (p, Om) => (p.F0 / (p.m * p.L)) / Math.sqrt((p.g / p.L - Om * Om) ** 2 + (p.b * Om / p.m) ** 2);
