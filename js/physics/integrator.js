// Tích phân Runge–Kutta bậc 4 và trung bình số học–hình học (AGM) — lõi lấy từ bản gốc
export function rk4(f, y, v, t, h) {
  const k1y = v, k1v = f(y, v, t);
  const k2y = v + h / 2 * k1v, k2v = f(y + h / 2 * k1y, v + h / 2 * k1v, t + h / 2);
  const k3y = v + h / 2 * k2v, k3v = f(y + h / 2 * k2y, v + h / 2 * k2v, t + h / 2);
  const k4y = v + h * k3v, k4v = f(y + h * k3y, v + h * k3v, t + h);
  return [y + h / 6 * (k1y + 2 * k2y + 2 * k3y + k4y), v + h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)];
}
export function agm(a, b) {
  for (let i = 0; i < 40 && Math.abs(a - b) > 1e-15; i++) { const m = (a + b) / 2; b = Math.sqrt(a * b); a = m; }
  return a;
}
