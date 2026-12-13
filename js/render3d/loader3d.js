// Nạp Three.js động có thời hạn: mất mạng / CDN bị chặn → từ chối nhẹ, 2D và đồ thị vẫn chạy 100%
let pending = null;
export function load3d(timeoutMs = 9000) {
  if (pending) return pending;
  const task = import('./scene3d.js');
  const timer = new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), timeoutMs));
  pending = Promise.race([task, timer]).catch(e => { pending = null; throw e; });
  return pending;
}
