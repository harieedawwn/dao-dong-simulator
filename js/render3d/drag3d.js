// Kéo thả vật trong cảnh 3D: tia từ con trỏ cắt mặt phẳng z = 0 (hoặc mặt nằm ngang ở góc nhìn Trên)
import { THREE } from './prims3d.js';
import { S, bus } from '../state.js';

export function initDrag3d(dom, camera, controls, getModel) {
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), pt = new THREE.Vector3();
  let drag = null, hover = false;
  const setRay = e => { const r = dom.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); };
  const hitTest = () => { const m = getModel(); return !!(m && ray.intersectObjects(m.hit, false)[0]); };
  const plane = () => { const m = getModel(), top = S.view === 'top' && m.dragY != null; return top ? new THREE.Plane(new THREE.Vector3(0, 1, 0), -m.dragY) : new THREE.Plane(new THREE.Vector3(0, 0, 1), 0); };
  dom.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    setRay(e); if (!hitTest()) return;
    e.stopPropagation(); e.preventDefault(); controls.enabled = false; drag = { id: e.pointerId, was: S.running };
    S.running = false; S.dragging = true; bus.emit('play'); dom.style.cursor = 'grabbing';
    try { dom.setPointerCapture(e.pointerId); } catch (er) { /* bỏ qua */ }
  }, true);
  dom.addEventListener('pointermove', e => {
    setRay(e);
    if (drag) { if (e.pointerId !== drag.id) return; if (ray.ray.intersectPlane(plane(), pt)) getModel().dragTo(pt); return; }
    if (e.pointerType !== 'mouse') return;
    const h = hitTest(); if (h !== hover) { hover = h; dom.style.cursor = h ? 'grab' : ''; }
  });
  const end = e => { if (!drag || e.pointerId !== drag.id) return; S.running = drag.was; S.dragging = false; drag = null; controls.enabled = true; dom.style.cursor = hover ? 'grab' : ''; bus.emit('play'); };
  dom.addEventListener('pointerup', end); dom.addEventListener('pointercancel', end);
  return { dragging: () => !!drag };
}
