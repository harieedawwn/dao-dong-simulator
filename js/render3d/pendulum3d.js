// Con lắc đơn 3D: giá đỡ, dây treo dài ≈ 70 % chiều cao giá đỡ ở ℓ = 1,00 m, cung α, li độ dài s
import { THREE, V3, mkArrow, mkLine, setLine, lineMat, arcPts, vecH, mi, M } from './prims3d.js';
import { S, P, D } from '../state.js';
import { sim, ref, acc, envAmp, dragPend } from '../physics/engine.js';
import { fx, clamp } from '../utils/format.js';

const HST = 5.0, PZ = -2.2;                                   // chiều cao giá đỡ (đơn vị 3D)
export const lenFrac3 = L => Math.min(.94, .70 * Math.pow(L, .55));
export function buildPendulum({ scene, labels, col }) {
  const g = new THREE.Group(); scene.add(g); const p = P(), Lw = HST * lenFrac3(p.L), PIV = V3(0, HST, 0), r = .2 + p.m * .1;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, HST + .3, 20), M.metal); post.position.set(0, (HST + .3) / 2 - .05, PZ); post.castShadow = true; g.add(post);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.75, .8, .1, 40), M.dark); base.position.set(0, -.05, PZ); base.receiveShadow = true; g.add(base);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, -PZ), M.metal); arm.position.set(0, HST + .05, PZ / 2); arm.castShadow = true; g.add(arm);
  const clamp3 = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .3), M.dark); clamp3.position.set(0, HST + .05, PZ); g.add(clamp3);
  const swing = new THREE.Group(); swing.position.copy(PIV); g.add(swing);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, Lw, 8), M.string); string.position.y = -Lw / 2; string.castShadow = true; swing.add(string);
  const bob = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), M.ball); bob.position.y = -Lw; bob.castShadow = true; swing.add(bob);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.55, 12, 10), M.hit); bob.add(hit);
  const am = Math.min(Math.PI / 2, S.mode === 'forced' ? ref.x : p.a0);
  g.add(mkLine([PIV.clone(), V3(0, HST - Lw - .5, 0)], lineMat(col.mark, .55, true, .08)));
  for (const sg of [-1, 1]) if (S.mode !== 'forced') g.add(mkLine([PIV.clone(), V3((Lw + .3) * Math.sin(sg * am), HST - (Lw + .3) * Math.cos(sg * am), 0)], lineMat(col.x, .5, true, .07)));
  g.add(mkLine(arcPts(0, HST, Lw, -am, am, 64, true), lineMat(col.mark, .5, true, .06)));
  const angArc = mkLine([V3(), V3(0, -1, 0)], lineMat(col.axis, .95)), sArc = mkLine([V3(), V3(0, -1, 0)], lineMat(col.x, 1)); g.add(angArc, sArc);
  labels.add(mi('O'), '', V3(0, HST - Lw - .75, 0)); labels.add(mi('ℓ'), 'muted'); const lL = labels.list[labels.list.length - 1];
  const lAl = labels.add('', 'x'), lS = labels.add(mi('s'), 'x');
  const vA = mkArrow(col.v), aA = mkArrow(col.a); g.add(vA, aA);
  const lv = labels.add(vecH('v'), 'v'), la = labels.add(vecH('a', 't'), 'a');
  return {
    group: g, fit: { w: 6.6, h: HST + .9, cx: 0, cy: HST / 2 - .1 }, hit: [hit], dragY: null,
    update() {
      const th = sim.y; swing.rotation.z = th;
      const bx = Lw * Math.sin(th), by = HST - Lw * Math.cos(th), t = V3(Math.cos(th), Math.sin(th), 0);
      const v = sim.v * p.L, at = acc() * p.L, Lf = (q, rf) => Math.min(1.5, Math.abs(q) / (rf || 1) * 1.3), Lv = Lf(v, ref.v), La = Lf(at, ref.a), sv = S.show.vec;
      const dv = v >= 0 ? 1 : -1, da = at >= 0 ? 1 : -1;
      vA.position.set(bx + t.x * dv * (r + .05), by + t.y * dv * (r + .05), .25); vA.setVec(t.clone().multiplyScalar(dv), sv ? Lv : 0);
      aA.position.set(bx + t.x * da * (r + .05), by + t.y * da * (r + .05) - .3, .25); aA.setVec(t.clone().multiplyScalar(da), sv ? La : 0);
      lv.show = sv && vA.visible; la.show = sv && aA.visible;
      lv.pos.set(bx + t.x * dv * (r + Lv + .35), by + t.y * dv * (r + Lv + .35) + .22, .25); la.pos.set(bx + t.x * da * (r + La + .35), by + t.y * da * (r + La + .35) - .3, .25);
      const ra = Math.min(.8, Lw * .3); setLine(angArc, arcPts(0, HST, ra, 0, th, 32, true));
      setLine(sArc, arcPts(0, HST, Lw, 0, th, 48, true));
      labels.set(lAl, 'α = ' + fx(th / D, 1) + '°'); lAl.pos.set((th >= 0 ? -1 : 1) * .85, HST - ra - .15, 0);
      lS.show = Math.abs(th) > .02; lS.pos.set((Lw + .3) * Math.sin(th / 2), HST - (Lw + .3) * Math.cos(th / 2), 0);
      lL.pos.set(Lw * .5 * Math.sin(th) + .2 * Math.cos(th), HST - Lw * .5 * Math.cos(th) + .2 * Math.sin(th), 0);
    },
    dragTo(pt) { dragPend(Math.atan2(pt.x, HST - pt.y)); }
  };
}
