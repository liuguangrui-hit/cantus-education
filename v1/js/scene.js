// The picture behind the first page: one cloud of points that becomes a tree, a class of trees, a night sky, a house with a
// lit window or a week of lessons, depending on whose side is picked.
import { html, useEffect, useRef, still } from './ui.js';
import { K, KN, ST, seeded } from './data.js';
import { colors } from './sky.js';

const gauss = (r) => (r() + r() + r() - 1.5) * .82;
function tree(n, r, big = true) {
  const pts = [], tips = [], limbs = [], grow = (x, y, z, ax, az, len, d) => {
    const X = x + Math.sin(ax) * len, Y = y - Math.cos(ax) * Math.cos(az) * len, Zz = z + Math.sin(az) * len; limbs.push([x, y, z, X, Y, Zz, d]);
    if (d === 0) { tips.push([X, Y, Zz]); return; } if (d < 3) tips.push([X, Y, Zz]);
    const kids = big ? (r() < .3 ? 3 : 2) : 2; for (let i = 0; i < kids; i++) grow(X, Y, Zz, ax * .82 + (i - (kids - 1) / 2) * (.72 + r() * .25) + (r() - .5) * .25, az * .8 + (r() - .5) * 1.15, len * (.74 + r() * .1), d - 1);
  };
  grow(0, 1, 0, .02, 0, big ? .46 : .5, big ? 6 : 3);
  const wood = Math.round(n * (big ? .42 : .3)), sum = limbs.reduce((a, l) => a + (l[6] + 1) ** (big ? 1.5 : 1), 0);
  for (const l of limbs) for (let i = 0, c = Math.max(1, Math.round(wood * (l[6] + 1) ** (big ? 1.5 : 1) / sum)); i < c && pts.length < wood; i++) { const u = r(), w = (big ? .006 + (l[6] ** 1.7) * .0034 : (l[6] + .4) * .008); pts.push([l[0] + (l[3] - l[0]) * u + gauss(r) * w, l[1] + (l[4] - l[1]) * u, l[2] + (l[5] - l[2]) * u + gauss(r) * w, 0, big ? .95 : .7]); }
  while (pts.length < n) { const t = tips[Math.floor(r() * tips.length)], s = big ? .085 : .13, q = r(); pts.push([t[0] + gauss(r) * s, t[1] + gauss(r) * s, t[2] + gauss(r) * s, q < .13 ? 1 : q < .2 ? 2 : q < .3 ? 3 : 0, big ? .8 + r() * 1.1 : .6 + r() * .5]); }
  return pts;
}
const line = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const SHAPES = {
  home: (n) => { const r = seeded(21), ground = Math.round(n * .1), out = tree(n - ground, r); for (let i = 0; i < ground; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 1.5; out.push([Math.cos(a) * d, 1 + r() * .015, Math.sin(a) * d, 0, .55]); } return out; },
  t: (n) => { const r = seeded(8), out = [], each = Math.floor(n / 36); for (let i = 0; i < 36; i++) { const c = i % 6 - 2.5, w = Math.floor(i / 6) - 2.5, st = Object.values(ST)[i], s = .2 + (st.st === 'watch' ? .02 : st.st === 'push' ? .07 : .11) , tint = st.st === 'watch' ? 2 : st.st === 'push' ? 1 : 0; for (const p of tree(each, seeded(i + 40), false)) out.push([c * .5 + p[0] * s * 1.05, .5 + w * .24 + (p[1] - 1) * s * 1.7, w * .34 + p[2] * s * 1.05, p[3] ? tint : 0, p[4] * 1.05]); } while (out.length < n) { const z = (r() - .5) * 2.3; out.push([(r() - .5) * 3.2, .5 + z * .7, z, 0, .5]); } return out; },
  s: (n) => { const r = seeded(3), out = [], m = ST.lin.m; for (const k of K) { const z = Math.sin(k.x * 7 + k.y * 5) * .42, c = m[k.id] >= .7 ? 0 : m[k.id] >= .4 ? 1 : 2, many = Math.round(n * .013 * (.5 + m[k.id])); for (let i = 0; i < many; i++) { const s = .012 + r() * r() * .075; out.push([k.x * 1.25 + gauss(r) * s, k.y * .8 + gauss(r) * s, z + gauss(r) * s, c, 1 + r()]); } for (const p of k.pre) { const q = KN[p], A = [k.x * 1.25, k.y * .8, z], B = [q.x * 1.25, q.y * .8, Math.sin(q.x * 7 + q.y * 5) * .42]; for (let i = 0; i < n * .0085; i++) out.push([...line(A, B, r()), 0, .55]); } } while (out.length < n) { const a = r() * 6.28, b = Math.acos(2 * r() - 1), d = 1.3 + r() * .9; out.push([Math.cos(a) * Math.sin(b) * d, Math.cos(b) * d * .8, Math.sin(a) * Math.sin(b) * d, 0, .5 + r() * .7]); } return out.slice(0, n); },
  p: (n) => {
    const r = seeded(5), out = [], w = .66, d = .46, t = .12, top = -.46, b = .86, v = [[-w, b, -d], [w, b, -d], [w, b, d], [-w, b, d], [-w, t, -d], [w, t, -d], [w, t, d], [-w, t, d], [0 - w * 1.08, top, 0], [w * 1.08, top, 0]], ln = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 5], [2, 6], [3, 7], [4, 5], [5, 6], [6, 7], [7, 4], [4, 8], [7, 8], [5, 9], [6, 9], [8, 9]];
    for (const [a, c] of ln) for (let i = 0; i < n * .017; i++) { const p = line(v[a], v[c], r()); out.push([p[0] + gauss(r) * .008, p[1] + gauss(r) * .008, p[2] + gauss(r) * .008, 0, .8]); }
    for (let i = 0; i < n * .13; i++) { const u = r(), q = r(), s = r() < .5 ? 1 : -1; const e = line([-w * 1.08, top, 0], [w * 1.08, top, 0], u), f = line([-w, t, s * d], [w, t, s * d], u); out.push([...line(e, f, Math.round(q * 9) / 9), 0, .5]); }
    for (let i = 0; i < n * .15; i++) { const cx = r() < .62 ? -.24 : .3; out.push([cx + (r() - .5) * .3, .4 + (r() - .5) * .3, d + .004, 2, .8 + r() * .8]); }
    for (let i = 0; i < n * .07; i++) { const u = r(); out.push([-.24 + (r() - .5) * (.3 + u * .9), b + .004, d + u * .95, 2, .6]); }
    for (const p of tree(Math.round(n * .16), seeded(77), false)) out.push([1.18 + p[0] * .42, .86 + (p[1] - 1) * .56, .1 + p[2] * .42, p[3] === 2 ? 0 : p[3], p[4]]);
    while (out.length < n) { const a = r() * 6.28, q = Math.sqrt(r()) * 1.7; if (r() < .6) out.push([Math.cos(a) * q, .87, Math.sin(a) * q, 0, .5]); else out.push([(r() - .5) * 3.4, -.5 - r() * .6, (r() - .5) * 2.4, 0, .5 + r() * .8]); } return out.slice(0, n);
  },
  o: (n) => { const r = seeded(9), out = []; for (let g = 0; g < 3; g++) for (let d = 0; d < 5; d++) for (let q = 0; q < 8; q++) { const a = (d - 2) * .36 + (g - 1) * 2.094, R = 1.08, c = [0, 1, 3, 0, 0, 1, 0, 3, 2, 0, 0][(d * 5 + q * 3 + g * 2) % 11], many = Math.floor(n / 120 * .97); for (let i = 0; i < many; i++) { const u = (r() - .5) * .3, y = (q - 3.5) * .178 + (r() - .5) * .136, edge = r() < .5; const uu = edge ? Math.sign(u) * .15 : u, k = a + uu; out.push([Math.sin(k) * R, y, Math.cos(k) * R, c, c ? .95 : .7]); } } while (out.length < n) out.push([(r() - .5) * 3, (r() - .5) * 2.2, (r() - .5) * 3, 0, .5]); return out; },
};
export function Scene({ role = 'home' }) {
  const cv = useRef(null), S = useRef({}).current;
  useEffect(() => {
    const el = cv.current, n = innerWidth < 700 ? 2600 : 6400, cache = {}, get = (k) => (cache[k] ||= Float32Array.from(SHAPES[k](n).slice(0, n).flat())), rnd = seeded(2), wait = Float32Array.from({ length: n }, () => rnd());
    let from = get(S.role || 'home'), to = from, t0 = -1e5, raf = 0, mx = 0, my = 0, ex = 0, ey = 0; const calm = still(), now = new Float32Array(n * 3);
    const order = () => { const by = [[], [], [], []]; for (let i = 0; i < n; i++) by[to[i * 5 + 3]].push(i); return by; }; let by = order();
    S.turn = (k) => { const snap = new Float32Array(n * 5); snap.set(to); for (let i = 0; i < n; i++) { snap[i * 5] = now[i * 3]; snap[i * 5 + 1] = now[i * 3 + 1]; snap[i * 5 + 2] = now[i * 3 + 2]; } from = snap; to = get(k); by = order(); t0 = performance.now(); if (calm) raf = requestAnimationFrame(step); };
    const step = (t) => {
      const d = Math.min(2, devicePixelRatio || 1), w = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); }
      const g = el.getContext('2d'), C = colors(), ink = [C.on, C.mid, C.mis, C.aqua]; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); ex += (mx - ex) * .04; ey += (my - ey) * .04;
      const a = (calm ? .4 : Math.sin(t * .00017) * .8) + ex * .5, ca = Math.cos(a), sa = Math.sin(a), tilt = .16 + ey * .12, ct = Math.cos(tilt), st = Math.sin(tilt), R = Math.min(w * .3, h * .43), ox = w / 2, oy = h * .5 - (w < 700 ? 0 : 14), breathe = calm ? 0 : Math.sin(t * .0006) * .008;
      for (let c = 0; c < 4; c++) {
        g.fillStyle = ink[c];
        for (const i of by[c]) {
          const j = i * 5, u = calm ? 1 : Math.max(0, Math.min(1, (t - t0 - wait[i] * 700) / 1300)), e = u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2, puff = Math.sin(e * 3.1416) * .22 * (wait[i] - .5);
          const x = from[j] + (to[j] - from[j]) * e + puff, y = from[j + 1] + (to[j + 1] - from[j + 1]) * e + puff * .6 + breathe * (1 - to[j + 1]), z = from[j + 2] + (to[j + 2] - from[j + 2]) * e; now[i * 3] = x; now[i * 3 + 1] = y; now[i * 3 + 2] = z;
          const X = x * ca + z * sa, Zz = -x * sa + z * ca, Y = y * ct - Zz * st * .5, f = 1 / (1.9 - Zz * .42) * 1.9, s = to[j + 4] * f * (w < 700 ? 1.25 : 1.62);
          g.globalAlpha = Math.max(.12, Math.min(1, .72 + Zz * .4)); g.fillRect(ox + X * R * f - s / 2, oy + Y * R * f - s / 2, s, s);
        }
      }
      if (!calm && !document.hidden) raf = requestAnimationFrame(step);
    };
    const move = (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, wake = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(step); }; addEventListener('pointermove', move, { passive: true }); addEventListener('resize', wake); document.addEventListener('visibilitychange', wake); S.wake = wake; wake();
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('resize', wake); document.removeEventListener('visibilitychange', wake); };
  }, []);
  useEffect(() => { if (S.role !== undefined && S.role !== role) S.turn?.(role); S.role = role; }, [role]);
  useEffect(() => { S.wake?.(); });
  return html`<canvas ref=${cv} class="scene" aria-hidden="true"></canvas>`;
}
