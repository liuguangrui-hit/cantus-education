// The knowledge sky: every knowledge point is a star, lines are what stands on what. Bright = mastered, blue = being learned,
// hollow = not there yet, an orange ring = a live misconception. Drawn on one canvas, resting whenever it is off screen.
import { html, useEffect, useRef, still } from './ui.js';
import { level } from './store.js';
import { K, KN, MIS, seeded } from './data.js';

const EDGES = K.flatMap((k) => k.pre.map((p) => [p, k.id]));
const Z = Object.fromEntries(K.map((k, i) => { const r = seeded(i * 77 + 5); return [k.id, (r() - .5) * 1.1]; }));
const DUST = (() => { const r = seeded(4), out = []; for (const k of K) for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = .03 + r() * r() * .2; out.push([k.x + Math.cos(a) * d, k.y + Math.sin(a) * d * .9, Z[k.id] + (r() - .5) * .3, k.id, .4 + r() * .8]); } for (let i = 0; i < 130; i++) out.push([(r() - .5) * 2.9, (r() - .5) * 2.7, (r() - .5) * 2.2, '', .3 + r() * .7]); return out; })();
let inks = {}, inkOf = '';
export function colors() {
  const t = document.documentElement.dataset.theme || 'dark';
  if (t !== inkOf) { const c = getComputedStyle(document.documentElement), v = (n) => c.getPropertyValue(n).trim(); inks = { on: v('--star'), mid: v('--blue'), mis: v('--orange'), off: v('--star-off'), line: v('--star-line'), ink: v('--ink2'), faint: v('--faint'), pic: v('--pic'), aqua: v('--aqua'), dark: t === 'dark' }; inkOf = t; glow = {}; }
  return inks;
}
let glow = {};
function halo(color) {
  if (glow[color]) return glow[color];
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.fillStyle = r; r.addColorStop(0, color); r.addColorStop(.16, color + '8c'); r.addColorStop(.42, color + '2e'); r.addColorStop(1, color + '00'); g.fillRect(0, 0, 64, 64); return (glow[color] = c);
}
function fit(cv) { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h]; }

function paint(cv, S, t) {
  const [g, w, h] = fit(cv); if (!w || !h) return; const C = colors(), { m, mis = {}, sel, path, mini, only, names, today = [] } = S.p, small = w < 520, top = S.p.pad && small ? 58 : 0, foot = S.p.foot || 0; // room for words written over the sky
  const a = mini ? 0 : Math.sin(t * .00011) * .32, ca = Math.cos(a), sa = Math.sin(a), sx = w * (mini ? .43 : small ? .42 : .4), sy = (h - top - foot) * (mini ? .41 : .4), ox = w / 2 - sx * .1, oy = top + (h - top - foot) / 2 + (mini ? 0 : -h * .01);
  const at = (x, y, z) => { const X = x * ca + z * sa * .55, Q = -x * sa + z * ca, f = 1 / (1 - Q * .13); return [ox + X * sx * f, oy + y * sy * f + (mini ? 0 : Math.sin(t * .0005 + x * 3) * 1.6), f]; };
  const hot = new Set(Object.keys(mis).filter((x) => mis[x] > .3).map((x) => MIS[x].k)), on = path?.length ? new Set(path) : only?.length ? new Set(only) : null, P = {};
  for (const k of K) P[k.id] = at(k.x, k.y, Z[k.id]);
  // dust: every practice she ever did
  if (!mini || w > 150) for (const [x, y, z, id, s] of DUST) { if (mini && !id) continue; const [X, Y, f] = at(x, y, z), lit = id ? S.cur[id] : .3; g.globalAlpha = (id ? .1 + lit * .34 : .2) * (on ? .4 : 1) * (C.dark ? 1 : .8); g.fillStyle = id && level(lit) === 'mid' ? C.mid : C.on; const r = s * f * (mini ? .7 : 1.05); g.fillRect(X - r / 2, Y - r / 2, r, r); }
  g.lineWidth = mini ? .7 : 1;
  for (const [p, q] of EDGES) { const A = P[p], B = P[q], v = Math.min(S.cur[p], S.cur[q]), both = on?.has(p) && on.has(q) && path; g.globalAlpha = (on ? (both ? 0 : .12) : .16 + v * .42); if (!g.globalAlpha) continue; g.strokeStyle = C.line; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); }
  if (path?.length > 1) for (let i = 0; i < path.length - 1; i++) {
    const A = P[path[i]], B = P[path[i + 1]], grow = Math.min(1, Math.max(0, (t - S.pathAt) / 420 - i)); if (!grow) break;
    g.globalAlpha = .95; g.strokeStyle = C.mis; g.lineWidth = 2; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(A[0] + (B[0] - A[0]) * grow, A[1] + (B[1] - A[1]) * grow); g.stroke();
    if (grow === 1) for (let j = 0; j < 2; j++) { const u = ((t * .0004 + j * .5) % 1); g.beginPath(); g.arc(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, 2.4, 0, 7); g.fillStyle = C.mis; g.fill(); }
  }
  const tags = [];
  for (const k of K) {
    const [x, y, f] = P[k.id], v = S.cur[k.id], L = level(v), R = (mini ? Math.max(1.5, w / 120) : small ? 3.1 : 4) * f * (.62 + v * .72), dim = on && !on.has(k.id) ? .22 : 1;
    if (L === 'on') { if (C.dark) { const s = R * (mini ? 5.5 : 9.5); g.globalAlpha = .5 * dim * (mini ? .8 : .8 + .2 * Math.sin(t * .0012 + k.x * 9)); g.drawImage(halo(C.on), x - s / 2, y - s / 2, s, s); } g.globalAlpha = dim; g.fillStyle = C.on; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
    else if (L === 'mid') { g.globalAlpha = dim; g.fillStyle = C.mid; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
    else { g.globalAlpha = dim; g.fillStyle = C.pic; g.strokeStyle = C.off; g.lineWidth = mini ? .9 : 1.4; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.stroke(); }
    if (hot.has(k.id)) { g.globalAlpha = dim; g.strokeStyle = C.mis; g.lineWidth = mini ? 1.1 : 1.8; g.beginPath(); g.arc(x, y, R + (mini ? 2.2 : 4.4 + Math.sin(t * .0028) * .8), 0, 7); g.stroke(); }
    if (today.includes(k.id) && !mini) { const u = (t * .0006 + k.x) % 1; g.globalAlpha = (1 - u) * .6 * dim; g.strokeStyle = C.on; g.lineWidth = 1; g.beginPath(); g.arc(x, y, R + 4 + u * 16, 0, 7); g.stroke(); }
    const b = S.burst[k.id]; if (b && t - b < 1500) { const u = (t - b) / 1500; g.globalAlpha = 1 - u; g.strokeStyle = C.on; g.lineWidth = 2 * (1 - u); g.beginPath(); g.arc(x, y, R + 4 + u * 60, 0, 7); g.stroke(); }
    if (k.id === sel) { g.globalAlpha = 1; g.strokeStyle = C.ink; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, R + 9, 0, 7); g.stroke(); }
    if (!mini) tags.push([k, x, y, R, (k.id === S.over || k.id === sel ? 9 : 0) + (on?.has(k.id) ? 5 : 0) + (hot.has(k.id) ? 3 : 0) + (L === 'mid' ? 1.5 : 0) + (L === 'off' ? 1 : 0) + v * .1, dim]);
  }
  // names, the ones that matter first, none on top of another
  if (!mini) {
    g.font = `500 ${small ? 11 : 12}px "Noto Sans SC","PingFang SC",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top'; const put = [];
    for (const [k, x, y, R, rank, dim] of tags.sort((p, q) => q[4] - p[4])) {
      if (k.id !== S.over && (names ? !names.includes(k.id) : on ? !on.has(k.id) : small && rank < 1.4)) continue; const tw = (S.tw[k.id] ||= g.measureText(k.name).width), X = Math.max(tw / 2 + 4, Math.min(w - tw / 2 - 4, x));
      const spot = [[X, y + R + 6], [X, y - R - 20]].find(([cx, cy]) => cy > 2 && cy < h - 14 && !put.some((b) => Math.abs(b[0] - cx) < (b[2] + tw) / 2 + 5 && Math.abs(b[1] - cy) < 15)); if (!spot) continue;
      put.push([spot[0], spot[1], tw]); g.globalAlpha = dim * (rank > 2 ? 1 : .78); g.fillStyle = rank > 2 ? C.ink : C.faint; g.fillText(k.name, spot[0], spot[1]);
    }
  }
  g.globalAlpha = 1; S.P = P;
}

export function Sky(p) {
  const cv = useRef(null), S = useRef({ cur: null, burst: {}, tw: {}, pathAt: 0 }).current;
  if (!S.cur) S.cur = { ...p.m };
  if ((p.path || []).join() !== (S.p?.path || []).join()) S.pathAt = performance.now();
  S.p = p;
  useEffect(() => {
    const el = cv.current; let raf = 0, seen = true, last = 0; const calm = still();
    const step = (t) => {
      raf = 0; const dt = Math.min(60, t - (last || t)); last = t;
      for (const k of K) { const to = S.p.m[k.id], was = S.cur[k.id]; if (Math.abs(to - was) < .002) { S.cur[k.id] = to; continue; } const now = calm ? to : was + (to - was) * Math.min(1, dt * .0042); S.cur[k.id] = now; if (was < .7 && now >= .7 && S.p.burst !== false) S.burst[k.id] = t; }
      paint(el, S, calm ? 0 : t); if (seen && !document.hidden && !calm) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(step); } };
    S.wake = wake; const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(el); const ro = new ResizeObserver(wake); ro.observe(el); document.addEventListener('visibilitychange', wake); wake();
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', wake); };
  }, []);
  useEffect(() => { S.wake?.(); });
  const near = (e, r) => { const b = cv.current.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = null, d0 = r; for (const [id, q] of Object.entries(S.P || {})) { const d = Math.hypot(q[0] - x, q[1] - y); if (d < d0) { d0 = d; best = id; } } return best; };
  return html`<canvas ref=${cv} class="sky" role="img" aria-label=${p.label || '知识星空'} onPointerMove=${(e) => { const id = near(e, 24); if (id !== S.over) { S.over = id; cv.current.style.cursor = id && p.pick ? 'pointer' : ''; S.wake?.(); } }} onPointerLeave=${() => { S.over = null; }} onClick=${(e) => p.pick?.(near(e, 30))}></canvas>`;
}
// the small still version for cards and rows
export function MiniSky({ m, mis, theme }) {
  const cv = useRef(null);
  useEffect(() => { const el = cv.current, draw = () => paint(el, { p: { m, mis, mini: true }, cur: m, burst: {}, tw: {} }, 0), later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }, ro = new ResizeObserver(later); let raf = 0; draw(); ro.observe(el); return () => { cancelAnimationFrame(raf); ro.disconnect(); }; }, [m, mis, theme]);
  return html`<canvas ref=${cv} class="sky" aria-hidden="true"></canvas>`;
}
export const nameOf = (id) => KN[id]?.name || '';
