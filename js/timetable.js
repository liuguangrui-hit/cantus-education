// A real week for six classes, arranged in the browser: random start, swaps inside a class, slowly cooled until nobody is in
// two places at once. 40 slots a class: day * 8 + period.
import { get } from './store.js';
import { seeded } from './data.js';

export const CLS = [1, 2, 3, 4, 5, 6].map((n) => `八年级${n}班`);
export const WEEK = ['周一', '周二', '周三', '周四', '周五'];
export const SUBJ = { 语: ['语文', 6, 'a'], 数: ['数学', 6, 'a'], 英: ['英语', 5, 'a'], 物: ['物理', 3, 'b'], 生: ['生物', 2, 'b'], 地: ['地理', 2, 'b'], 信: ['信息', 1, 'b'], 史: ['历史', 2, 'c'], 政: ['道法', 2, 'c'], 班: ['班会', 1, 'c'], 体: ['体育', 3, 'd'], 音: ['音乐', 1, 'd'], 美: ['美术', 1, 'd'], 劳: ['劳动', 1, 'd'], 自: ['自习', 4, 'e'] };
export const FAM = [['a', '语数英'], ['b', '科学'], ['c', '人文'], ['d', '艺体'], ['e', '自习']];
const TT = { 语: ['顾清和', '顾清和', '沈时安', '沈时安', '梁月白', '梁月白'], 数: ['宋怀远', '宋怀远', '陈砚秋', '罗致和', '陈砚秋', '罗致和'], 英: ['秦若水', '秦若水', '江照野', '江照野', '季听雪', '季听雪'], 物: ['方知远', '方知远', '方知远', '何听雨', '何听雨', '何听雨'], 生: '叶临川', 地: '许问渠', 信: '程一舟', 史: '傅长安', 政: '温如言', 体: ['韩冬野', '韩冬野', '韩冬野', '雷鸣', '雷鸣', '雷鸣'], 音: '苏念', 美: '白露', 劳: '石磊', 班: ['顾清和', '宋怀远', '陈砚秋', '沈时安', '梁月白', '罗致和'] };
export const teacher = (s, c) => (Array.isArray(TT[s]) ? TT[s][c] : TT[s] || '');
export const TEACHERS = [...new Set(Object.values(TT).flat())];
export const HOME = { 陈砚秋: '数学', ...Object.fromEntries(Object.entries(TT).filter(([k]) => k !== '班').flatMap(([k, v]) => [v].flat().map((n) => [n, SUBJ[k][0]]))) };
const PIN = [...CLS.map((_, c) => [c, 7, '班']), [2, 25, '数'], [4, 27, '数'], [2, 26, '英'], [2, 31, '自'], [4, 31, '自'], [0, 33, '物'], [1, 34, '物'], [2, 37, '物']];
const PINNED = new Set(PIN.map((p) => p[0] * 40 + p[1]));
export const pinned = (c, a) => PINNED.has(c * 40 + a);
const CAPS = { 语: 2, 数: 2, 英: 2, 自: 2 }, CAP = (s) => CAPS[s] || 1;

const TID = Object.fromEntries(Object.keys(SUBJ).map((s) => [s, CLS.map((_, c) => { const t = teacher(s, c); return t ? TEACHERS.indexOf(t) : -1; })])), seat = new Int32Array(64); let stamp = 0;
// two lessons at once for one teacher, maths while the maths teachers meet, or an extra lesson on Chen's Thursday
function hardAt(g, a) { let n = 0; stamp++; for (let c = 0; c < 6; c++) { const s = g[c][a], t = TID[s][c]; if (t >= 0) { if (seat[t] === stamp) n++; seat[t] = stamp; } if (s === '数' && (a === 22 || (a >> 3 === 3 && (c === 2 || c === 4) && !pinned(c, a)))) n++; } return n; }
export const clashes = (g) => { let n = 0; for (let a = 0; a < 40; a++) n += hardAt(g, a); return n; };
function soft(s, a) { const p = a % 8; if (s === '体') return p === 0 || p === 4 ? 3 : 0; if (s === '数') return p > 5 ? 2 : p > 3 ? .5 : 0; if (s === '语' || s === '英') return p > 5 ? 1 : 0; if (s === '自') return p < 6 ? 2.5 - p * .2 : 0; if (s === '音' || s === '美' || s === '劳') return p < 3 ? 1.5 : 0; return 0; }
// how many too many of the same subject on that day, counted for the lesson in slot a
function crowd(row, a) { const s = row[a], d = a & ~7; let n = 0; for (let p = d; p < d + 8; p++) if (row[p] === s) n++; return n > CAP(s) ? 5 * (n - CAP(s)) : 0; }
export function solve(seed) {
  for (let k = 0; k < 12; k++) {
    const r = seeded(seed * 97 + k * 13 + 1), free = [], g = CLS.map((_, c) => { const bag = Object.entries(SUBJ).flatMap(([s, v]) => Array(v[1]).fill(s)), row = Array(40).fill(''); for (const [pc, a, s] of PIN) if (pc === c) { row[a] = s; bag.splice(bag.indexOf(s), 1); } for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } free[c] = []; for (let a = 0; a < 40; a++) if (!row[a]) { row[a] = bag.pop(); free[c].push(a); } return row; });
    const copy = () => g.map((x) => x.slice()), snaps = [{ g: copy(), n: clashes(g) }], N = 26000, cost = (c, a, b) => (hardAt(g, a) + hardAt(g, b)) * 8 + crowd(g[c], a) + crowd(g[c], b) + soft(g[c][a], a) + soft(g[c][b], b);
    let mark = 40;
    for (let i = 0; i < N; i++) {
      if (i >= mark) { snaps.push({ g: copy(), n: clashes(g) }); mark *= 1.2; }
      const c = Math.floor(r() * 6), a = free[c][Math.floor(r() * free[c].length)], b = free[c][Math.floor(r() * free[c].length)], row = g[c]; if (row[a] === row[b]) continue;
      const T = 3 * (1 - i / N) ** 2 + .02, was = cost(c, a, b), x = row[a]; row[a] = row[b]; row[b] = x; const d = cost(c, a, b) - was; if (d > 0 && r() > Math.exp(-d / T)) { row[b] = row[a]; row[a] = x; }
    }
    if (!clashes(g)) { snaps.push({ g: copy(), n: 0 }); return { g, snaps }; }
  }
  return null;
}
const memo = new Map();
export const solved = (seed) => { if (!memo.has(seed)) memo.set(seed, solve(seed)); return memo.get(seed); };
export function gridOf(s = get()) { const g = solved(s.seed || 1).g.map((x) => x.slice()); for (const [c, a, b] of s.swaps) [g[c][a], g[c][b]] = [g[c][b], g[c][a]]; return g; }
// may these two lessons of one class trade places, and if not, who is in the way
export function why(g, c, a, b) {
  const A = g[c][a], B = g[c][b]; if (A === B) return '同一门课'; if (A === '班' || B === '班') return '班会全校同一时间';
  if ((A === '数' && b === 22) || (B === '数' && a === 22)) return '数学组在教研';
  for (const [s, to] of [[A, b], [B, a]]) { const t = teacher(s, c); if (!t) continue; for (let o = 0; o < 6; o++) if (o !== c && teacher(g[o][to], o) === t) return `${t}在${o + 1}班上课`; }
  for (const [s, from, to] of [[A, a, b], [B, b, a]]) if (from >> 3 !== to >> 3 && s !== '自') { let n = 0; for (let p = 0; p < 8; p++) if (g[c][(to >> 3) * 8 + p] === s) n++; if (n >= CAP(s)) return `那天已经有${SUBJ[s][0]}`; }
  return '';
}
export const placeOf = (a) => `${WEEK[a >> 3]} 第${a % 8 + 1}节`;
// who could stand in for Fang on Friday: free that period, same subject first, then whoever knows the class and has the lightest day
export function subsFor(s = get()) {
  const g = gridOf(s), out = [], used = {};
  for (let a = 32; a < 40; a++) for (let c = 0; c < 6; c++) if (teacher(g[c][a], c) === '方知远') {
    const cand = TEACHERS.filter((t) => t !== '方知远' && !g.some((row, o) => teacher(row[a], o) === t)).map((t) => { let day = 0; for (let p = 32; p < 40; p++) if (g.some((row, o) => teacher(row[p], o) === t)) day++; const same = HOME[t] === '物理', knows = Object.values(TT).some((v) => Array.isArray(v) && v[c] === t); return { name: t, sub: HOME[t], day, score: (same ? 50 : 0) + (knows ? 22 : 0) + (['叶临川', '许问渠'].includes(t) ? 9 : 0) - day * 4 - (used[t] || 0) * 30, why: [same ? '同科' : HOME[t], knows ? '教这个班' : '', `当天\u00a0${day}\u00a0节`].filter(Boolean).join(' ') }; }).sort((x, y) => y.score - x.score);
    used[cand[0].name] = (used[cand[0].name] || 0) + 1; out.push({ slot: a, p: a % 8 + 1, c, cls: CLS[c], best: cand.slice(0, 4) });
  }
  return out;
}
