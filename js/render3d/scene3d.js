// Cảnh 3D (nạp động qua loader3d.js): nền phẳng, đổ bóng mềm, không lưới/ô ly
import { THREE, Labels } from './prims3d.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { S, bus } from '../state.js';
import { buildSpringH } from './springH3d.js';
import { buildSpringV } from './springV3d.js';
import { buildPendulum } from './pendulum3d.js';
import { initDrag3d } from './drag3d.js';

const COL = {
  light: { bg: 0xf8fafc, ink: 0x0f172a, axis: 0x334155, mark: 0x64748b, v: 0x16a34a, a: 0xef4444, x: 0x2563eb, circle: 0x64748b, drop: 0xef4444 },
  dark: { bg: 0x0b1322, ink: 0xe8eef8, axis: 0xa9b7cc, mark: 0x8aa0c0, v: 0x4ade80, a: 0xfb7185, x: 0x38bdf8, circle: 0x7b8fb0, drop: 0xfb7185 }
};
const DIRS = { tilt: [.40, .22, .9], front: [0, .05, 1], top: [0, 1, .001] };
const FOV = 30;

export function create(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);
  const overlay = document.createElement('div'); overlay.className = 'lay3'; container.appendChild(overlay);
  const labels = new Labels(overlay);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, .1, 120);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .09; controls.minDistance = 3; controls.maxDistance = 40; controls.maxPolarAngle = Math.PI * .5;
  try { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .75; pm.dispose(); } catch (e) { /* không có môi trường phản chiếu vẫn vẽ được */ }
  const hemi = new THREE.HemisphereLight(0xffffff, 0x9aa8bb, .55); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(4, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: .5, far: 30 }); sun.shadow.bias = -.0004; sun.shadow.radius = 4; scene.add(sun);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .2 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -1.12; ground.receiveShadow = true; scene.add(ground);

  let model = null, W = 1, H = 1, lastMod = '', moved = false, tw = null;
  controls.addEventListener('start', () => { moved = true; tw = null; });
  const drag = initDrag3d(renderer.domElement, camera, controls, () => model);

  function applyTheme() {
    const c = COL[S.theme]; renderer.setClearColor(c.bg); hemi.intensity = S.theme === 'dark' ? .4 : .55; sun.intensity = S.theme === 'dark' ? 1.5 : 1.9;
    ground.material.opacity = S.theme === 'dark' ? .4 : .14;
  }
  function disposeModel() {
    if (!model) return; scene.remove(model.group);
    model.group.traverse(o => { if (o.geometry && !o.geometry.isShared) o.geometry.dispose(); });
    labels.clear(); model = null;
  }
  function fit(snap) {
    if (!model) return; const f = model.fit, asp = W / H, t = Math.tan(FOV / 2 * Math.PI / 180);
    const dir = new THREE.Vector3(...DIRS[S.view]).normalize(), top = S.view === 'top';
    const hh = top ? 3.4 : f.h, d = Math.max(hh / 2 / t, f.w / 2 / (t * asp)) * 1.04 + .6;
    const target = new THREE.Vector3(f.cx, top ? 0 : f.cy, 0), pos = target.clone().addScaledVector(dir, d);
    camera.up.set(0, top ? 0 : 1, top ? -1 : 0); controls.minPolarAngle = 0;
    if (snap) { camera.position.copy(pos); controls.target.copy(target); controls.update(); tw = null; }
    else tw = { k: 0, fp: camera.position.clone(), tp: pos, ft: controls.target.clone(), tt: target };
    moved = false;
  }
  function rebuild() {
    disposeModel(); const col = COL[S.theme], ctx = { scene, labels, col };
    model = S.module === 'sh' ? buildSpringH(ctx) : S.module === 'sv' ? buildSpringV(ctx) : buildPendulum(ctx);
    const key = S.module; if (key !== lastMod) { lastMod = key; fit(true); }
    ground.position.y = S.module === 'sh' ? -1.12 : -.1;
  }
  function render(dt) {
    if (!model) return;
    if (tw) { tw.k = Math.min(1, tw.k + dt / .8); const e = 1 - Math.pow(1 - tw.k, 3); camera.position.lerpVectors(tw.fp, tw.tp, e); controls.target.lerpVectors(tw.ft, tw.tt, e); if (tw.k >= 1) tw = null; }
    model.update(); controls.update();
    renderer.render(scene, camera); labels.update(camera, W, H);
  }
  function resize() {
    const r = container.getBoundingClientRect(); if (!r.width || !r.height) return;
    W = r.width; H = r.height; renderer.setSize(W, H, false); renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
    camera.aspect = W / H; camera.updateProjectionMatrix(); if (!moved) fit(true);
  }
  applyTheme();
  return { rebuild, render, resize, theme() { applyTheme(); rebuild(); }, setView() { fit(false); }, dragging: drag.dragging };
}
