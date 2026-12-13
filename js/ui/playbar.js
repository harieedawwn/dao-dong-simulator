// Thanh phát nổi ở đáy khung mô phỏng: Chạy/Tạm dừng · tốc độ · Từng bước · Đặt lại
import { S, bus } from '../state.js';
import { sim, resetSim, stepFwd, Tref } from '../physics/engine.js';
import { ICO } from './icons.js';
import { sfx } from '../utils/sfx.js';
import { toast } from './hud.js';

const $ = id => document.getElementById(id);
const SPEEDS = [[.1, '×0,1'], [.25, '×0,25'], [.5, '×0,5'], [1, '×1'], [2, '×2']];
let shown = null;
export function refreshPlay() {
  if (shown === S.running) return; shown = S.running;
  $('btnPlay').innerHTML = (S.running ? ICO.pause : ICO.play) + '<span>' + (S.running ? 'Tạm dừng' : 'Chạy') + '</span>';
}
export function togglePlay() {
  S.running = !S.running; if (S.running) sim.nextStop = sim.t + Tref();
  sfx.play('soft', { rate: S.running ? 1.08 : .9 }); bus.emit('play');
}
export function doStep() {
  stepFwd(); sfx.play(sim.edge ? 'tap' : 'tick', { gain: sim.edge ? .9 : 1.1, min: 30 }); if (sim.edge) toast('Vật ở vị trí biên: v = 0', 1400);
}
export function doReset() { resetSim(); sfx.play('soft', { rate: .8 }); bus.emit('reset'); toast('Đã đặt lại về t = 0', 1400); }
export function initPlaybar() {
  $('btnStep').innerHTML = ICO.step + '<span>Từng bước</span>';
  $('btnReset').innerHTML = ICO.reset + '<span>Đặt lại</span>';
  $('speedSel').innerHTML = SPEEDS.map(([v, l]) => `<option value="${v}" ${v === S.speed ? 'selected' : ''}>${l}</option>`).join('');
  $('btnPlay').addEventListener('click', togglePlay);
  $('btnStep').addEventListener('click', doStep);
  $('btnReset').addEventListener('click', doReset);
  $('speedSel').addEventListener('change', e => { S.speed = +e.target.value; e.target.blur(); });
  bus.on('play', () => { shown = null; refreshPlay(); });
  refreshPlay();
}
