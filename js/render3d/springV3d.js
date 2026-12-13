// Lò xo đứng 3D: giá treo, lò xo xoắn thẳng đứng, vật, trục Ox, mốc l₀, Δl₀, O, ±A, vùng nén
import { THREE, V3, mkArrow, mkSpring, mkLine, lineMat, vecH, mi, M } from './prims3d.js';
import { S, P } from '../state.js';
import { sim, ref, acc, dl0, dragSpring } from '../physics/engine.js';
import { fx, clamp } from '../utils/format.js';

const YT = 6.0, NAT = 2.7, RB = .27;
let lockU = null;
export function buildSpringV({ scene, labels, col }) {
  const g = new THREE.Group(); scene.add(g);
  const sg = S.down ? 1 : -1, d0 = dl0(), range = Math.max(.05, ref.x * 1.1);
  let Uv = Math.min(15, (YT - NAT - 1.0) / (d0 + range));
  if (S.dragging) { if (lockU == null) lockU = Uv; Uv = lockU; } else lockU = null;
  const yL0 = YT - NAT, yO = yL0 - Uv * d0;
  const yOf = x => yO - sg * Uv * clamp(x, -.2, .2);
  // giá đỡ
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, YT + .1, 20), M.metal); post.position.set(-2.3, (YT + .1) / 2 - .05, 0); post.castShadow = true; g.add(post);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.7, .75, .1, 40), M.dark); base.position.set(-2.3, -.05, 0); base.receiveShadow = true; g.add(base);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(2.4, .12, .12), M.metal); arm.position.set(-1.1, YT + .06, 0); arm.castShadow = true; g.add(arm);
  const hook = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .12, 16), M.dark); hook.position.set(0, YT - .04, 0); g.add(hook);
  // lò xo (dựng theo +x rồi xoay xuống)
  const sw = new THREE.Group(); sw.position.set(0, YT - .1, 0); sw.rotation.z = -Math.PI / 2; g.add(sw);
  const spring = mkSpring(14, .24, .03, 640, 8, M.spring); sw.add(spring);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(RB, 40, 28), M.ball); ball.castShadow = true; g.add(ball);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 10), M.hit); ball.add(hit);
  labels.add(mi('m'), 'muted'); const lm = labels.list[labels.list.length - 1];
  // trục Ox thẳng đứng + mốc
  const xa = 1.9, yEnd = S.down ? .3 : YT + .2;
  const ox = mkArrow(col.axis); ox.setVec(V3(0, S.down ? -1 : 1, 0), YT - .5); ox.position.set(xa, S.down ? YT - .2 : .3, 0); g.add(ox);
  labels.add(mi('x'), '', V3(xa + .25, yEnd, 0));
  const A = P().A, lines = [[yL0, mi('l', '0'), col.mark], [yO, mi('O'), col.mark]];
  if (S.mode !== 'forced') lines.push([yO + sg * Uv * -A, mi('−A'), col.x], [yO + sg * Uv * A, mi('+A'), col.x]);
  for (const [y, t, c] of lines) { g.add(mkLine([V3(-.9, y, -.02), V3(xa + .1, y, -.02)], lineMat(c, .6, true, .08))); labels.add(t, '', V3(xa + .5, y, 0)); }
  const dA = mkArrow(col.axis), dB = mkArrow(col.axis); dA.setVec(V3(0, -1, 0), yL0 - yO - .02); dA.position.set(xa + 1.25, yL0 - .01, 0); dB.setVec(V3(0, 1, 0), yL0 - yO - .02); dB.position.set(xa + 1.25, yO + .01, 0); dA.scale.set(1, .5, .5); dB.scale.set(1, .5, .5); g.add(dA, dB);
  labels.add(mi('Δl', '0') + `<span class="vec" style="all:unset"> = ${fx(d0 * 100, 1)} cm</span>`, 'muted', V3(xa + 2.15, (yL0 + yO) / 2, 0));
  if (S.mode !== 'forced' && A > d0 + 1e-4) { const yt = yO + Uv * A, band = new THREE.Mesh(new THREE.PlaneGeometry(2.8, yt - yL0), new THREE.MeshBasicMaterial({ color: col.a, transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide })); band.position.set(.5, (yt + yL0) / 2, -.05); g.add(band); labels.add('lò xo bị nén', 'a', V3(-1.55, (yt + yL0) / 2, 0)); }
  const vA = mkArrow(col.v), aA = mkArrow(col.a); g.add(vA, aA); const lv = labels.add(vecH('v'), 'v'), la = labels.add(vecH('a'), 'a');
  return {
    group: g, fit: { w: 8.0, h: YT + .9, cx: .9, cy: YT / 2 - .1 }, hit: [hit], dragY: null,
    update() {
      const y = yOf(sim.y); ball.position.set(0, y, 0); spring.setLength(Math.max(.1, YT - .1 - (y + RB))); lm.pos.set(0, y, .3);
      const a = acc(), sv = S.show.vec, Lf = (q, r) => Math.min(1.4, Math.abs(q) / r * 1.2), Lv = Lf(sim.v, ref.v), La = Lf(a, ref.a);
      const dv = (sim.v >= 0 ? 1 : -1) * -sg, da = (a >= 0 ? 1 : -1) * -sg;   // +1: hướng lên màn hình
      vA.position.set(.55, y, 0); vA.setVec(V3(0, dv, 0), sv ? Lv : 0); aA.position.set(.95, y, 0); aA.setVec(V3(0, da, 0), sv ? La : 0);
      lv.show = sv && vA.visible; la.show = sv && aA.visible; lv.pos.set(.55, y + dv * (Lv + .26), 0); la.pos.set(.95, y + da * (La + .26), 0);
    },
    dragTo(pt) { dragSpring(sg * (yO - pt.y) / Uv); }
  };
}
