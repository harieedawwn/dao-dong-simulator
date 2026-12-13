// Khối dựng chung cho cảnh 3D: mũi tên, lò xo xoắn, đường nét, nhãn HTML phủ lên canvas
import * as THREE from 'three';
export { THREE };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2, XP = V3(1, 0, 0);

export function mkArrow(color) {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 12), mat); shaft.rotation.z = -Math.PI / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(.085, .2, 20), mat); head.rotation.z = -Math.PI / 2;
  g.add(shaft, head);
  g.setVec = (dir, len) => {
    if (len < .05) { g.visible = false; return; } g.visible = true;
    const hl = Math.min(.2, len * .5), sl = len - hl;
    shaft.scale.y = Math.max(sl, 1e-3); shaft.position.x = sl / 2; head.scale.set(1, hl / .2, 1); head.position.x = sl + hl / 2;
    g.quaternion.setFromUnitVectors(XP, dir.clone().normalize());
  };
  return g;
}
export function mkSpring(turns, R, rw, segs, rad, mat) {
  const geo = new THREE.BufferGeometry(), nV = (segs + 1) * (rad + 1), pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), idx = [];
  for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = (i + 1) * (rad + 1) + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.frustumCulled = false; let last = -1;
  mesh.setLength = L => {
    L = Math.max(L, .05); if (Math.abs(L - last) < 1e-5) return; last = L; const ap = turns * TAU;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, a = u * ap, ca = Math.cos(a), sa = Math.sin(a), cx = L * u, cy = R * sa, cz = R * ca;
      let tx = L, ty = R * ap * ca, tz = -R * ap * sa; const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
      const ny = -sa, nz = -ca, bx = ty * nz - tz * ny, by = -tx * nz, bz = tx * ny;
      for (let j = 0; j <= rad; j++) { const ph = j / rad * TAU, c = Math.cos(ph), s = Math.sin(ph), ox = s * bx, oy = c * ny + s * by, oz = c * nz + s * bz, k = (i * (rad + 1) + j) * 3; pos[k] = cx + rw * ox; pos[k + 1] = cy + rw * oy; pos[k + 2] = cz + rw * oz; nor[k] = ox; nor[k + 1] = oy; nor[k + 2] = oz; }
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true;
  };
  return mesh;
}
export const lineMat = (color, opacity = 1, dashed = false, d = .09) => dashed ? new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize: d, gapSize: d * .7 }) : new THREE.LineBasicMaterial({ color, transparent: true, opacity });
export function mkLine(pts, mat) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat); if (mat.isLineDashedMaterial) l.computeLineDistances(); l.frustumCulled = false; return l; }
export function setLine(l, pts) {
  const pos = l.geometry.attributes.position;
  if (!pos || pos.count !== pts.length) { l.geometry.dispose(); l.geometry = new THREE.BufferGeometry().setFromPoints(pts); }
  else { for (let i = 0; i < pts.length; i++) pos.setXYZ(i, pts[i].x, pts[i].y, pts[i].z); pos.needsUpdate = true; }
  if (l.material.isLineDashedMaterial) l.computeLineDistances();
}
export const arcPts = (cx, cy, r, a0, a1, n = 48, fromDown = false) => { const pts = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push(fromDown ? V3(cx + r * Math.sin(a), cy - r * Math.cos(a), 0) : V3(cx + r * Math.cos(a), cy + r * Math.sin(a), 0)); } return pts; };

// nhãn HTML chiếu từ tọa độ 3D (không cần CSS2DRenderer)
export class Labels {
  constructor(overlay) { this.ov = overlay; this.list = []; }
  add(html, cls = '', pos = V3(0, 0, 0)) { const el = document.createElement('div'); el.className = 'l3 ' + cls; el.innerHTML = html; this.ov.appendChild(el); const o = { el, pos, show: true, html }; this.list.push(o); return o; }
  set(o, html) { if (o.html !== html) { o.html = html; o.el.innerHTML = html; } }
  clear() { this.ov.innerHTML = ''; this.list = []; }
  update(camera, w, h) {
    const v = new THREE.Vector3();
    for (const o of this.list) {
      if (!o.show) { if (!o.hidden) { o.el.style.display = 'none'; o.hidden = true; } continue; }
      v.copy(o.pos).project(camera);
      if (v.z > 1) { o.el.style.display = 'none'; o.hidden = true; continue; }
      if (o.hidden) { o.el.style.display = ''; o.hidden = false; }
      o.el.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px) translate(-50%,-50%)`;
    }
  }
}
export const vecH = (s, sub = '') => `<span class="vec">${s}${sub ? `<sub>${sub}</sub>` : ''}</span>`;
export const mi = (s, sub = '') => `<i style="font-family:'Cambria Math','STIX Two Math',serif;font-weight:600">${s}${sub ? `<sub>${sub}</sub>` : ''}</i>`;
export const M = {
  metal: new THREE.MeshStandardMaterial({ color: 0xaab6c4, metalness: .7, roughness: .32 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x3b4a60, metalness: .5, roughness: .45 }),
  spring: new THREE.MeshStandardMaterial({ color: 0xd9e2ec, metalness: .85, roughness: .26, side: THREE.DoubleSide }),
  block: new THREE.MeshPhysicalMaterial({ color: 0x7fa3cc, metalness: .25, roughness: .28, clearcoat: .8, clearcoatRoughness: .2 }),
  ball: new THREE.MeshPhysicalMaterial({ color: 0xe9eff6, metalness: .55, roughness: .2, clearcoat: 1 }),
  string: new THREE.MeshStandardMaterial({ color: 0x475569, metalness: .1, roughness: .6 }),
  hit: new THREE.MeshBasicMaterial({ visible: false })
};
