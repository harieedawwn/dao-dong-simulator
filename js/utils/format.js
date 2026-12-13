// Định dạng số theo chuẩn Việt Nam: dấu phẩy thập phân, dấu trừ −
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const fx = (v, d = 2) => {
  if (v == null || !isFinite(v)) return '—';
  const s = (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d);
  return s.replace('-', '−').replace('.', ',');
};
export const fsgn = (v, d = 2) => { const s = fx(v, d); return s[0] === '−' || +s.replace(',', '.') === 0 ? s : '+' + s; };
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// n tính theo đơn vị π/12 → "π/3", "−π/2", "0"
export function piFrac(n) {
  n = Math.round(n); if (n === 0) return '0';
  const g = gcd(Math.abs(n), 12); let a = n / g; const b = 12 / g; const sg = a < 0 ? '−' : ''; a = Math.abs(a);
  return sg + (a === 1 ? '' : a) + 'π' + (b === 1 ? '' : '/' + b);
}
// rad → "π/3 (60°)" hoặc "37°"
export function phiLabel(r) {
  const d = Math.round(r * 180 / Math.PI);
  return d % 15 === 0 ? piFrac(d / 15) + ' (' + fx(d, 0) + '°)' : fx(d, 0) + '°';
}
export function niceMax(v) {
  if (!(v > 0) || !isFinite(v)) return 1;
  const e = 10 ** Math.floor(Math.log10(v)), m = v / e;
  return ([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(q => m <= q + 1e-9)) * e;
}
export function niceStep(range, target) {
  const raw = range / target, e = 10 ** Math.floor(Math.log10(raw)), m = raw / e;
  return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * e;
}
// số thập phân hợp lí theo độ lớn (dùng cho nhãn trục)
export const fnice = v => { const a = Math.abs(v); if (a < 1e-9) return '0'; return fx(v, a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : a >= .1 ? 3 : 4); };
export const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
};
