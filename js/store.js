// One shared state for the four sides: what the student answers here is what the teacher and the family read. Kept in this
// browser only; other tabs and the phone previews (iframes) follow through the storage event.
import { useState, useEffect } from '../vendor/preact-htm.js';
import { K, KN, Q, BANK, ST, MIS, LIT_AT, seeded } from './data.js';

const KEY = 'cantus-edu-1';
const FRESH = { theme: 'dark', ans: {}, conf: {}, hinted: {}, told: '', tune: { l1: 'mend', l2: 'raise' }, sent: {}, used: {}, seen: [], word: '', heard: false, talk: [], letters: {}, flag: {}, mine: true, wait: false,
  lessonOver: false, sub: {}, absent: '', swaps: [], skills: {}, chats: [], graded: {}, meet: '', trim: false, model: 'auto', ask: true };
const load = () => { try { return { ...FRESH, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...FRESH }; } };
let state = load();
const subs = new Set(), tell = () => subs.forEach((f) => f()), keep = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { } };
export const get = () => state;
export function set(patch) { state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }; keep(); tell(); }
export function reset() { state = { ...FRESH, theme: state.theme }; keep(); tell(); }
addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); tell(); } });
export function useStore() { const [, up] = useState(0); useEffect(() => { const f = () => up((n) => n + 1); subs.add(f); return () => subs.delete(f); }, []); return state; }

// ---------------------------------------------------------------- the portrait moves with every answer
const lift = (m, right, sure) => (right ? m + (1 - m) * (sure ? .34 : .2) : m - m * (sure ? .14 : .07));
export function mastery(id, s = state) {
  if (id !== 'lin') return ST[id].m;
  const m = { ...ST.lin.m };
  for (const [qid, a] of Object.entries(s.ans)) { const b = Q[qid]; if (!b) continue; const ok = a === b.ans; m[b.k] = lift(m[b.k], ok, s.conf[qid] !== 'no'); for (const p of KN[b.k].pre) m[p] = Math.min(.98, m[p] + (ok ? .02 : -.01)); }
  return m;
}
export function masteryAt(id, week, s = state) {
  const m = mastery(id, s); if (week >= 17) return m;
  const f = (week - 8) / 9, out = {};
  for (const k of K) { const at = id === 'lin' ? LIT_AT[k.id] : 0; out[k.id] = at ? (week >= at ? m[k.id] : Math.min(.66, m[k.id] * (.2 + .5 * Math.max(0, 1 - (at - week) / 5)))) : m[k.id] * (.3 + .7 * f); }
  return out;
}
export function misOf(id, s = state) {
  if (id !== 'lin') return ST[id].mis;
  const w = { ...ST.lin.mis };
  for (const [qid, a] of Object.entries(s.ans)) { const b = Q[qid], hit = b?.opts[a]?.m; if (!b) continue; if (hit) w[hit] = Math.min(1, (w[hit] || .3) + .15); else for (const o of b.opts) if (o.m && w[o.m]) w[o.m] = Math.max(.12, w[o.m] - .2); }
  return w;
}
export const level = (m) => (m >= .7 ? 'on' : m >= .4 ? 'mid' : 'off');
export const LEVEL = { on: '掌握了', mid: '在学', off: '还没到' };
export const litCount = (m) => K.filter((k) => m[k.id] >= .7).length;
// the point underneath: walk back through the weakest thing it stands on
export function trace(m, id) { const path = [id]; for (;;) { const pre = KN[path[path.length - 1]].pre.filter((p) => !path.includes(p)).sort((a, b) => m[a] - m[b])[0]; if (!pre || (m[pre] >= .7 && path.length > 1)) break; path.push(pre); if (path.length > 5) break; } return path; }

// ---------------------------------------------------------------- choosing today's probes: four reasons, weighted by what the teacher tunes
export const WHY = [['mis', '误解'], ['fade', '快忘了'], ['fit', '难度'], ['info', '信息量']];
const W = { mend: { mis: .5, fade: .12, fit: .23, info: .15 }, firm: { mis: .15, fade: .5, fit: .25, info: .1 }, raise: { mis: .12, fade: .08, fit: .3, info: .5 } };
export const chance = (m, d) => 1 / (1 + Math.exp(-(m - d) * 4.2 - .55));
export function choose({ who = 'lin', tune, mins, hit, skip = [] }, s = state) {
  const m = mastery(who, s), mis = misOf(who, s), r = seeded(17 + (ST[who]?.i || 0) * 31), days = Object.fromEntries(K.map((k) => [k.id, 1 + Math.floor(r() * 12)])), w = W[tune];
  const rows = BANK.filter((b) => b.kind === 'train' && !skip.includes(b.id)).map((b) => {
    const p = chance(m[b.k], b.d), top = Math.max(0, ...b.opts.map((o) => (o.m ? mis[o.m] || 0 : 0)));
    const part = { mis: top, fade: m[b.k] > .55 ? Math.min(1, days[b.k] / 10) : .2, fit: Math.max(0, 1 - Math.abs(p - hit / 100) * 2.4), info: 1 - Math.abs(p - .5) * 1.4 + (tune === 'raise' ? b.d * .5 - .2 : 0) };
    const got = Object.fromEntries(Object.entries(part).map(([k, v]) => [k, Math.max(0, Math.min(1, v)) * w[k]]));
    return { b, p, days: days[b.k], part, got, score: Object.values(got).reduce((x, y) => x + y, 0) };
  });
  const out = []; let left = mins;
  while (rows.length && out.length < 6) {
    const worth = (x) => x.score - out.filter((o) => o.b.k === x.b.k).length * .35;
    rows.sort((x, y) => worth(y) - worth(x));
    const n = rows.shift(), cost = n.b.min + Q[n.b.pair].min;
    if (cost <= left) { out.push(n); left -= cost; }
  }
  return out;
}
// the student's set of today: practice first, then the tests of the same pairs
export function today(s = state) { const train = s.sent.lin || ['T10', 'T01', 'T02', 'T03']; return { train, test: train.map((x) => Q[x].pair) }; }
export function progress(s = state) { const t = today(s), all = [...t.train, ...t.test], did = all.filter((x) => s.ans[x] !== undefined), right = did.filter((x) => s.ans[x] === Q[x].ans); return { ...t, all, did, right, over: did.length === all.length, next: all.find((x) => s.ans[x] === undefined) }; }
export const misName = (id) => MIS[id]?.name || '';
