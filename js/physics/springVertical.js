// Con lắc lò xo treo thẳng đứng: chọn gốc O tại VTCB thì phương trình giống lò xo ngang (trọng lực được triệt tiêu),
// W_t = ½kx² là thế năng toàn phần (đàn hồi + trọng trường) theo SGK Vật lí 11 KNTT.
export { w0, acc, Wt, Wd, ampForced } from './springHorizontal.js';
export const dl0 = p => p.m * p.g / p.k;                     // Δl₀ = mg/k (độ dãn tại VTCB)
