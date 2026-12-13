// Xuất số liệu: dấu phẩy thập phân, dấu chấm phẩy ngăn cột (Excel tiếng Việt mở đúng)
import { S, P, D, isSpring } from '../state.js';
import { buf, sim } from '../physics/engine.js';
import { fx } from '../utils/format.js';
import { toast } from './hud.js';

export function exportCsv() {
  if (!buf.length) { toast('Chưa có số liệu: hãy cho mô phỏng chạy một lúc'); return; }
  const sp = isSpring(), p = P(), n = v => String(+(+v).toFixed(5)).replace('.', ',');
  const head = sp ? ['t (s)', 'x (cm)', 'v (cm/s)', 'a (m/s²)', 'Wđ (mJ)', 'Wt (mJ)', 'W (mJ)'] : ['t (s)', 'α (°)', 's (cm)', 'v (cm/s)', 'aₜ (m/s²)', 'Wđ (mJ)', 'Wt (mJ)', 'W (mJ)'];
  const rows = buf.map(q => (sp ? [q.t, q.x * 100, q.v * 100, q.a, q.Wd * 1000, q.Wt * 1000, (q.Wd + q.Wt) * 1000] : [q.t, q.x / D, q.x * p.L * 100, q.v * 100, q.a, q.Wd * 1000, q.Wt * 1000, (q.Wd + q.Wt) * 1000]).map(n).join(';'));
  const name = { sh: 'Con lắc lò xo ngang', sv: 'Con lắc lò xo đứng', pd: 'Con lắc đơn' }[S.module], mode = { free: 'Dao động điều hòa', damped: 'Dao động tắt dần', forced: 'Dao động cưỡng bức' }[S.mode];
  const info = name + ' · ' + mode + ' · ' + Object.entries(p).filter(([k]) => k !== 'side').map(([k, v]) => k + ' = ' + n(k === 'a0' ? v / D : v)).join('; ');
  const blob = new Blob(['﻿' + info + '\n' + head.join(';') + '\n' + rows.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'dao-dong-' + S.module + '-' + S.mode + '.csv';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast('Đã tải ' + rows.length + ' dòng số liệu (' + fx(buf[buf.length - 1].t - buf[0].t, 1) + ' s gần nhất)');
}
