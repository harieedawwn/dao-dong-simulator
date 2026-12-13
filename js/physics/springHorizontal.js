// Con lắc lò xo (li độ x tính từ vị trí cân bằng O). Lò xo đứng dùng chung công thức này.
import { TAU } from '../state.js';
export const w0 = p => Math.sqrt(p.k / p.m);
// a = F/m với F = −kx − bv + F₀cos(2πft)
export function acc(x, v, t, p, mode) {
  let F = -p.k * x;
  if (mode !== 'free') F -= p.b * v;
  if (mode === 'forced') F += p.F0 * Math.cos(TAU * p.f * t);
  return F / p.m;
}
export const Wt = (x, p) => 0.5 * p.k * x * x;               // thế năng W_t = ½kx²
export const Wd = (v, p) => 0.5 * p.m * v * v;
// biên độ dao động cưỡng bức ổn định (m) tại tần số góc Ω
export const ampForced = (p, Om) => (p.F0 / p.m) / Math.sqrt((p.k / p.m - Om * Om) ** 2 + (p.b * Om / p.m) ** 2);
