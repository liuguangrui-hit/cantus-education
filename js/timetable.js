// 排课，查冲突，找代课，都在浏览器里真实计算。每班 40 格，下标 = 星期 * 8 + 节次
export const NEED = { 语: 6, 数: 6, 英: 6, 物: 4, 生: 3, 史: 3, 地: 2, 政: 2, 体: 3, 音: 1, 美: 1, 自: 3 };
export const SUB = { 语: ['语文', '沈时安', 'n'], 数: ['数学', '陈砚秋', 'b'], 英: ['英语', '江照野', 'o'], 物: ['物理', '何听雨', 'a'], 生: ['生物', '叶临川', 'a'], 史: ['历史', '温故之', 'n'], 地: ['地理', '陆远舟', 'n'], 政: ['道法', '方静言', 'n'], 体: ['体育', '韩冬野', 'o'], 音: ['音乐', '白若溪', 'o'], 美: ['美术', '黎青禾', 'o'], 自: ['自习', '', 'z'] };
export const TIME = ['08:00', '08:55', '09:50', '10:45', '14:00', '14:55', '15:50', '16:40'];
const KEYS = Object.keys(NEED), FIX = '语数英物生语体自'; // 三班周四
export const RULES = [['math', '数学排在上午'], ['pe', '体育避开上下午第一节'], ['self', '自习放在下午'], ['two', '主科一天不超过两节']];
function attempt(seed, r) {
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const N = Array.from({ length: 15 }, () => ({})), put = (c, t, s) => { T[c][t] = s; L[c][s]--; const k = N[c * 5 + Math.floor(t / 8)]; k[s] = (k[s] || 0) + 1; };
  const T = [0, 1, 2].map(() => Array(40).fill('')), L = [0, 1, 2].map(() => ({ ...NEED }));
  [...FIX].forEach((s, p) => put(2, 24 + p, s));
  const ok = (c, t, s) => { const p = t % 8, d = t - p; if (!L[c][s]) return false; const n = N[c * 5 + d / 8][s] || 0;
    if (n >= ('语数英'.includes(s) ? (r.two ? 2 : 3) : 1) || (r.math && s === '数' && p > 3) || (r.self && s === '自' && p < 4) || (r.pe && s === '体' && p % 4 === 0)) return false;
    return s === '自' || ![0, 1, 2].some((k) => k !== c && T[k][t] === s); };
  const todo = []; for (let c = 0; c < 3; c++) for (let t = 0; t < 40; t++) if (!T[c][t]) todo.push([c, t]);
  while (todo.length) { let b = -1, best = null;
    for (let i = 0; i < todo.length; i++) { const o = KEYS.filter((s) => ok(...todo[i], s)); if (!o.length) return null; if (!best || o.length < best.length || (o.length === best.length && rnd() < 0.3)) { b = i; best = o; } }
    const [c, t] = todo.splice(b, 1)[0], s = best.map((x) => [x, L[c][x] * (x === '数' ? 2.2 : x === '自' || x === '体' ? 1.4 : 1) * (0.5 + rnd())]).sort((x, y) => y[1] - x[1])[0][0]; put(c, t, s); }
  return T.map((x) => x.join(''));
}
export function make(r, seed = 1 + Math.floor(Math.random() * 1e6)) { for (let i = 0; i < 6000; i++) { const T = attempt(seed + i * 7919, r); if (T) return { T, tries: i + 1 }; } return null; }
export const clashes = (T) => { let n = 0; for (let t = 0; t < 40; t++) for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) if (T[a][t] === T[b][t] && T[a][t] !== '自') n++; return n; };
export const rate = (T) => { const all = (s, f) => { let n = 0, k = 0; T.forEach((x) => [...x].forEach((y, t) => { if (y === s) { n++; if (f(t % 8)) k++; } })); return Math.round(k / n * 100); };
  return { math: all('数', (p) => p < 4), pe: all('体', (p) => p % 4 !== 0), self: all('自', (p) => p > 3), two: Math.round(T.flatMap((x) => [0, 1, 2, 3, 4].map((d) => ['语', '数', '英'].every((s) => [...x.slice(d * 8, d * 8 + 8)].filter((y) => y === s).length < 3))).filter(Boolean).length / 15 * 100) }; };
// 同一班两节课能否互换：换过去以后两位教师都不撞课
export const canSwap = (T, c, a, b) => { if (a === b || T[c][a] === T[c][b]) return false; const free = (s, t) => s === '自' || ![0, 1, 2].some((k) => k !== c && T[k][t] === s); return free(T[c][a], b) && free(T[c][b], a); };
export const swap = (T, c, a, b) => T.map((x, k) => { if (k !== c) return x; const y = [...x]; [y[a], y[b]] = [y[b], y[a]]; return y.join(''); });
const KIN = { 物: '生数', 生: '物地', 数: '物', 语: '史政', 史: '语政', 政: '史语', 地: '史生', 英: '语', 体: '音美', 音: '美体', 美: '音体' };
// 某节课的代课人选：先看有没有空，再看学科远近和当天课时
export function subs(T, c, t, taken = []) { const s = T[c][t], d = Math.floor(t / 8), L = [];
  const day = (k) => T.reduce((n, x) => n + [...x.slice(d * 8, d * 8 + 8)].filter((y) => y === k).length, 0);
  if (s === '物') L.push({ who: '宋怀远', sub: '物理', n: 2, v: 100 });
  for (const k of Object.keys(SUB)) if (k !== '自' && k !== s && !T.some((x) => x[t] === k)) { const n = day(k); L.push({ who: SUB[k][1], sub: SUB[k][0], n, v: ((KIN[s] || '').includes(k) ? 50 : 10) - n * 4 }); }
  return L.filter((x) => !taken.includes(x.who + t)).sort((x, y) => y.v - x.v).slice(0, 3); }
