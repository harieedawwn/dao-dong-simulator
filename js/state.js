// Trạng thái dùng chung + bus sự kiện nhỏ
export const TAU = Math.PI * 2, D = Math.PI / 180;
export const GRAV = 9.81;

// thông số mặc định (m, k, A, φ... theo đơn vị SI; pd.a0 tính bằng rad)
export const DEF = {
  sh: { m: 0.4, k: 40, A: 0.05, phi: 0, b: 0.6, F0: 0.2, f: 1.4 },
  sv: { m: 0.2, k: 50, A: 0.06, phi: 0, g: 9.81, b: 0.4, F0: 0.15, f: 2.2 },
  pd: { L: 1.0, m: 0.2, a0: 8 * D, g: 9.81, b: 0.05, F0: 0.02, f: 0.45, side: 1 }
};
const clone = o => JSON.parse(JSON.stringify(o));

export const S = {
  module: 'sh',          // 'sh' lò xo ngang | 'sv' lò xo đứng | 'pd' con lắc đơn
  mode: 'free',          // 'free' điều hòa | 'damped' tắt dần | 'forced' cưỡng bức
  dim: '2d', view: 'tilt',
  theme: 'light', running: true, speed: 0.5, sound: true, panel: true, gOff: false,
  autoStop: 'none',      // 'none' | 'edge' | 'center' | 'period'
  predict: false,
  down: true,            // lò xo đứng: trục Ox hướng xuống
  show: { circle: true, vec: true, special: false },
  gr: { x: true, v: true, a: false, Wt: false, Wx: false, res: false, merge: false },
  p: clone(DEF),
  x0f: 0,                // li độ đầu khi cưỡng bức (lò xo)
  dragging: false        // đang kéo vật: khóa thang vẽ để con trỏ không bị trượt
};
export const isSpring = () => S.module !== 'pd';
export const P = () => S.p[S.module];
export const resetParams = () => { S.p[S.module] = clone(DEF)[S.module]; S.x0f = 0; };

// bus: các module giao diện/đồ họa lắng nghe thay đổi mà không phụ thuộc lẫn nhau
const L = {};
export const bus = {
  on(e, f) { (L[e] ||= []).push(f); },
  emit(e, a) { (L[e] || []).forEach(f => f(a)); }
};
