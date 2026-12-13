// Lò xo ngang 3D: tường, thanh ray có thước, lò xo xoắn, vật, vectơ và vòng tròn tròn đều bên trên Ox
import { THREE, V3, mkArrow, mkSpring, mkLine, setLine, lineMat, arcPts, vecH, mi, M } from './prims3d.js';
import { S, P, TAU } from '../state.js';
import { sim, ref, acc, w0, dragSpring } from '../physics/engine.js';
import { fx, clamp } from '../utils/format.js';

const U = 15, WALL_X = -3.7, Y0 = .31;
export function buildSpringH({ scene, labels, col }) {
  const g = new THREE.Group(); scene.add(g); const p = P();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(.28, 1.6, 1.3), M.dark); wall.position.set(WALL_X, .55, 0); wall.castShadow = true; g.add(wall);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(7.8, .12, .5), M.metal); rail.position.set(-.1, -.06, 0); rail.receiveShadow = true; rail.castShadow = true; g.add(rail);
  for (const x of [-3.4, 3.2]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.16, 1.0, .3), M.dark); l.position.set(x, -.62, 0); l.castShadow = true; g.add(l); }
  // thước chia 1 cm trên mặt trước thanh ray
  const pts = []; for (let i = -22; i <= 22; i++) { const h = i % 5 === 0 ? .1 : .055; pts.push(V3(i * .15, -.115, .26), V3(i * .15, -.115 - h, .26)); }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), lineMat(col.ink, .75)));
  const ox = mkArrow(col.axis); ox.setVec(V3(1, 0, 0), 8.0); ox.position.set(-3.9, -.5, .32); ox.scale.set(1, .6, .6); g.add(ox);
  labels.add(mi('Ox'), '', V3(4.3, -.5, .32));
  // mốc O, ±A
  const A = p.A * U, marks = [[0, 'O']]; if (S.mode !== 'forced') marks.push([-A, '−A'], [A, '+A']);
  for (const [x, t] of marks) { g.add(mkLine([V3(x, -.2, .3), V3(x, 1.1, .3)], lineMat(col.mark, .55, true, .07))); labels.add(mi(t), '', V3(x, -.72, .32)); }
  // lò xo + vật
  const spring = mkSpring(13, .22, .03, 560, 8, M.spring); spring.position.set(WALL_X + .14, Y0, 0); g.add(spring);
  const block = new THREE.Mesh(new THREE.BoxGeometry(.64, .62, .62), M.block); block.castShadow = true; g.add(block);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(block.geometry), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 })); block.add(edges);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(.78, .78, .78), M.hit); block.add(hit);
  labels.add(mi('m'), 'muted', V3(0, 0, 0)); const lm = labels.list[labels.list.length - 1];
  const vA = mkArrow(col.v), aA = mkArrow(col.a); g.add(vA, aA);
  const lv = labels.add(vecH('v'), 'v'), la = labels.add(vecH('a'), 'a');
  // vòng tròn tròn đều (R = A đúng tỉ lệ), nằm ngay phía trên Ox
  const circ = S.show.circle && S.mode === 'free', R = A, CY = Y0 + .31 + .75 + R + .35;
  let ring, ptM, ptQ, rad, drop, arc, lM, lQ, lO1;
  if (circ) {
    ring = new THREE.Mesh(new THREE.TorusGeometry(R, .018, 8, 160), new THREE.MeshBasicMaterial({ color: col.circle })); ring.position.set(0, CY, 0); g.add(ring);
    const disk = new THREE.Mesh(new THREE.CircleGeometry(R, 96), new THREE.MeshBasicMaterial({ color: col.circle, transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide })); disk.position.set(0, CY, -.01); g.add(disk);
    const ax = mkLine([V3(-R - .25, CY, 0), V3(R + .25, CY, 0)], lineMat(col.mark, .5)); g.add(ax);
    ptM = new THREE.Mesh(new THREE.SphereGeometry(.09, 20, 14), new THREE.MeshBasicMaterial({ color: col.axis })); g.add(ptM);
    ptQ = new THREE.Mesh(new THREE.SphereGeometry(.06, 16, 12), new THREE.MeshBasicMaterial({ color: col.x })); g.add(ptQ);
    rad = mkLine([V3(), V3(1, 0, 0)], lineMat(col.axis, .95)); drop = mkLine([V3(), V3(0, -1, 0)], lineMat(col.drop, .9, true, .08)); arc = mkLine([V3(), V3(1, 0, 0)], lineMat(col.x, 1)); g.add(rad, drop, arc);
    lM = labels.add(mi('M'), ''); lQ = labels.add(mi('Q'), ''); lO1 = labels.add(mi('O', '1'), 'muted', V3(-.22, CY - .2, 0));
  }
  const fitH = circ ? CY + R + .6 : 3.2;
  return {
    group: g, fit: { w: 8.8, h: fitH + 1.6, cx: 0, cy: (fitH - 1.6) / 2 }, hit: [hit], dragY: Y0,
    update() {
      const x = clamp(sim.y, -.15, .15) * U; block.position.set(x, Y0, 0); spring.setLength(x - .32 - (WALL_X + .14));
      lm.pos.set(x, Y0, .34);
      const a = acc(), sv = S.show.vec, Lf = (q, r) => Math.min(1.5, Math.abs(q) / r * 1.3);
      const Lv = Lf(sim.v, ref.v), La = Lf(a, ref.a);
      vA.position.set(x, Y0 + .62, .1); vA.setVec(V3(sim.v >= 0 ? 1 : -1, 0, 0), sv ? Lv : 0); aA.position.set(x, Y0 + .98, .1); aA.setVec(V3(a >= 0 ? 1 : -1, 0, 0), sv ? La : 0);
      lv.show = sv && vA.visible; la.show = sv && aA.visible;
      lv.pos.set(x + (sim.v >= 0 ? 1 : -1) * (Lv + .28), Y0 + .62, .1); la.pos.set(x + (a >= 0 ? 1 : -1) * (La + .28), Y0 + .98, .1);
      if (circ) {
        const th = Math.atan2(-sim.v / w0(), sim.y), mx = R * Math.cos(th), my = CY + R * Math.sin(th);
        ptM.position.set(mx, my, 0); ptQ.position.set(x, Y0 - .3, .31);
        setLine(rad, [V3(0, CY, 0), V3(mx, my, 0)]); setLine(drop, [V3(mx, my, 0), V3(x, Y0 - .3, .31)]);
        setLine(arc, arcPts(0, CY, Math.min(.5, R * .35), 0, ((th % TAU) + TAU) % TAU, 40));
        lM.pos.set(mx + (mx >= 0 ? .26 : -.26), my + .2, 0); lQ.pos.set(x + .22, Y0 - .5, .31);
      }
    },
    dragTo(pt) { dragSpring((pt.x - 0) / U); }
  };
}
