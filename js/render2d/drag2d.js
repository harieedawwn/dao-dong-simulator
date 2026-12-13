// Kéo thả trực tiếp trên canvas 2D: kéo vật (đặt li độ / góc lệch) hoặc kéo điểm M trên vòng tròn (đặt pha φ)
import { S, bus } from '../state.js';
import { dragSpring, dragPend, dragPhase } from '../physics/engine.js';
import { sfx } from '../utils/sfx.js';

export function initDrag2d(cv, getHit, getGeom) {
  let drag = null, hover = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const test = (pt, h) => {
    if (!h) return null;
    if (h.M && Math.hypot(pt.x - h.M.x, pt.y - h.M.y) < h.M.r + 4) return 'M';
    const b = h.body; if (!b) return null;
    if (b.r != null) return Math.hypot(pt.x - b.x, pt.y - b.y) < b.r ? 'body' : null;
    return pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h ? 'body' : null;
  };
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const pt = pos(e), what = test(pt, getHit()); if (!what) return;
    e.preventDefault(); drag = { id: e.pointerId, what, was: S.running, last: null, moved: false };
    S.running = false; S.dragging = true; bus.emit('play'); cv.style.cursor = 'grabbing';
    try { cv.setPointerCapture(e.pointerId); } catch (er) { /* bỏ qua */ }
    bus.emit('dragstart');
  });
  cv.addEventListener('pointermove', e => {
    const pt = pos(e);
    if (!drag) { const w = test(pt, getHit()); if (w !== hover) { hover = w; cv.style.cursor = w ? 'grab' : ''; } return; }
    if (e.pointerId !== drag.id) return;
    const G = getGeom(), h = getHit();
    if (drag.what === 'M' && h.M) {
      const th = Math.atan2(-(pt.y - h.M.cy), pt.x - h.M.cx); dragPhase(th);
      if (drag.last !== S.p[S.module].phi) { if (drag.moved) sfx.play('tap', { gain: .5 }); drag.last = S.p[S.module].phi; }
    } else if (S.module === 'sh') dragSpring((pt.x - G.xO) / G.s);
    else if (S.module === 'sv') dragSpring(((pt.y - G.yO) / G.s) * (S.down ? 1 : -1));
    else dragPend(Math.atan2(pt.x - G.px, pt.y - G.py));
    drag.moved = true;
  });
  const end = e => { if (!drag || (e && e.pointerId !== drag.id)) return; const d = drag; drag = null; S.dragging = false; cv.style.cursor = hover ? 'grab' : ''; S.running = d.was && d.moved ? d.was : d.was; bus.emit('play'); bus.emit('dragend', d); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('lostpointercapture', end);
  return { dragging: () => !!drag };
}
