// 路由，外框和事件。整页按状态重画，输入框的内容，焦点和滚动位置在重画时保留
import { S, D, U, A, V, M, save, reset, act, go, onDraw, paint, grow, toast, esc, I, on, to, av, deco } from './core.js';
import './parent.js'; import './life.js'; import './front.js'; import './student.js'; import { tbadge } from './teacher.js'; import { obadge } from './office.js';
const R = [['p', '家长端', '生活 学习 成长 沟通', 'heart'], ['t', '教师端', '批阅 学情 周信 关怀', 'book'], ['s', '学生端', '练习 作业 心情', 'star'], ['o', '教学管理端', '排课 值班 膳食 考核', 'cal']], short = { p: '家长', t: '教师', s: '学生', o: '管理' };
const NAV = {
  t: [['home', '工作台', 'home'], ['book', '作业批阅', 'mark'], ['star', '学情分析', 'learn'], ['mail', '每周信件', 'letter'], ['heart', '学生关怀', 'care'], ['chart', '考试成绩', 'exam'], ['me', '学生评价', 'eval'], ['leave', '工作汇报', 'report'], ['chat', '家校沟通', 'talk']],
  o: [['home', '学校概况', 'home'], ['cal', '课表排课', 'table'], ['clock', '代课安排', 'sub'], ['door', '值班台', 'duty'], ['meal', '膳食管理', 'meal'], ['flag', '家长反馈', 'ticket'], ['bell', '通知公告', 'notice'], ['chart', '教师考核', 'review'], ['me', '学生评价', 'student'], ['leave', '问卷调查', 'survey'], ['star', '体验日', 'visit'], ['chart', '运行看板', 'board'], ['book', '基础信息', 'base']],
  p: [['home', '首页', 'home'], ['sun', '校园生活', 'life'], ['trend', '学业进步', 'learn'], ['heart', '身心与沟通', 'care'], ['mail', '轻简卡与周信', 'card'], ['bell', '通知公告', 'notice'], ['shirt', '课表与着装', 'table'], ['meal', '膳食与忌口', 'meal'], ['bed', '宿舍与作息', 'dorm'], ['clock', '出行与考勤', 'attend'], ['door', '请假与接送', 'leave'], ['book', '作业与成绩', 'hw'], ['ask', '学情提问', 'ask'], ['me', '成长与报告', 'grow'], ['chat', '消息与反馈', 'msg'], ['star', '体验日', 'visit']],
  s: [['home', '首页', 'home'], ['book', '作业', 'hw'], ['star', '练习', 'practice/main'], ['ok', '同类题', 'practice/extra'], ['clip', '提交作业', 'submit/2'], ['heart', '本周心情', 'mood'], ['bed', '归寝打卡', 'check'], ['leave', '问卷', 'survey'], ['cal', '课表', 'table'], ['star', '我的学习', 'map'], ['me', '我的', 'me']] };
const SAME = { letter: 'card', score: 'hw', map: 'learn', advice: 'care', book: 'care', todo: 'home', report: 'grow', fb: 'msg', chat: 'msg', chat2: 'msg' };
const app = document.getElementById('app'), path = () => location.hash.replace(/^#\/?/, '') || '', parts = () => decodeURIComponent(path()).split('/');
let last = null; const pos = {}, trail = [];
const screen = (r, p, a) => (V[`${r}/${p}`] || V[`${r}/home`])(a);
function home() { return `<main class="hm" data-sc><div class="bk">${deco(innerWidth, 420)}</div><div class="hm-i"><div><h1>Cantus Education</h1><h2>智能教育系统</h2><div class="rs">${R.map(([k, t, s, i]) => to(k + '/home', `<div class="ic" style="background:rgba(255,255,255,.12);color:#fff">${I(i, 24)}</div><b>${t}</b><span>${s}</span>`)).join('')}</div></div><div class="pv" inert aria-hidden="true">${innerWidth > 1020 ? screen('p', 'home') : ''}</div></div></main>`; }
function render() {
  const [r, p = 'home', a] = parts(), ok = R.some((x) => x[0] === r), key = path().split('/').slice(0, 2).join('/'), moved = last !== path();
  const act0 = document.activeElement, id = act0?.dataset?.d, sel = id && act0.selectionStart !== undefined && act0.type !== 'file' ? [act0.selectionStart, act0.selectionEnd] : null, sc = app.querySelector('[data-sc]'), sc2 = app.querySelector('[data-sc2]')?.scrollTop; if (sc && last !== null) pos[last] = sc.scrollTop;
  document.body.classList.toggle('at-home', !ok);
  const bar = `<header class="bar">${to('', 'Cantus Education', 'lg')}<span class="sp"></span><nav class="roles" aria-label="身份">${R.map(([k, t]) => to(k + '/home', innerWidth > 760 ? t : short[k], k === r ? 'on' : '')).join('')}</nav>${ok ? on('reset', `${I('redo', 17)}<span>重置</span>`, 're', 'aria-label="重置"') : ''}</header>`;
  let b = ''; if (!ok) b = home(); else if (r === 'p' || r === 's') b = `<main class="pw"><nav class="pl" aria-label="页面">${NAV[r].filter((x) => S.bd || !/^(dorm|check)$/.test(x[2])).map(([k, t, h]) => to(`${r}/${h}`, `${I(k, 18)}${t}`, h.split('/')[0] === ((r === 'p' && SAME[p]) || p) && (h.split('/').length < 2 || p !== 'practice' || h.split('/')[1] === (a || 'main')) ? 'on' : '')).join('')}</nav>${screen(r, p, a)}<div class="pr"></div></main>`;
  else { const g = r === 't' ? tbadge() : obadge(), cur = NAV[r].find((x) => x[2] === p) || NAV[r][0]; b = `<main class="dk"><nav class="sd ${U.menu ? 'open' : ''}" aria-label="菜单">${on('menu', `${I('menu', 20)}${cur[1]}<i>${U.menu ? '收起' : '全部功能'}</i>`, 'mnu')}${NAV[r].map(([k, t, h]) => to(`${r}/${h}`, `${I(k, 18)}${t}${g[h] ? `<u>${g[h]}</u>` : ''}`, 'it ' + (cur[2] === h ? 'on' : ''))).join('')}<div class="us"><div class="av x">${r === 't' ? '陈' : '周'}</div><div>${r === 't' ? '陈砚秋<br><span>八年级数学</span>' : '周慎之<br><span>教务主任</span>'}</div></div></nav><section class="mn" data-sc><div class="mi">${screen(r, p, a)}</div></section></main>`; }
  let m = ''; if (U.modal) { const [t, body, ac] = M[U.modal[0]](...U.modal.slice(1)); m = `<div class="mk" data-mk><div class="md1" role="dialog" aria-modal="true" aria-label="${t}"><div class="hd"><b>${t}</b>${on('mclose', '×', '', 'aria-label="关闭"')}</div>${body}${ac ? `<div class="ac">${ac}</div>` : ''}</div></div>`; }
  const ms = app.querySelector('.md1')?.scrollTop;
  app.innerHTML = bar + b + m + (U.toast ? `<div class="toast" role="status">${esc(U.toast.t)}${U.toast.b ? to(U.toast.h, U.toast.b) : ''}</div>` : '');
  const n = app.querySelector('[data-sc]'); if (n) n.scrollTop = U.top ? 0 : pos[path()] || 0; if (moved && n) n.classList.add('go'); U.top = 0;
  const n2 = app.querySelector('[data-sc2]'); if (n2) n2.scrollTop = moved ? sc2 && key === (last || '').split('/').slice(0, 2).join('/') ? sc2 : n2.matches('.scl') && /talk/.test(p) ? 1e6 : 0 : sc2 || 0;
  if (U.end) { U.end = 0; const e = n2 || n; if (e) e.scrollTop = 1e6; }
  if (/^(chat|ask)$/.test(p) && moved && n) n.scrollTop = 1e6; if (ms) { const x = app.querySelector('.md1'); if (x) x.scrollTop = ms; }
  app.querySelectorAll('[data-grow]').forEach(grow);
  if (id) { const e = app.querySelector(`[data-d="${id}"]`); if (e && !e.disabled) { e.focus({ preventScroll: true }); if (sel) try { e.setSelectionRange(...sel); } catch { /* 下拉框没有光标 */ } } }
  last = path();
}
onDraw(render);
act({
  set: (k, v) => { if (k.startsWith('go:')) { go(k.slice(3) + '/' + v); return; } D[k] = v; }, star: (i) => { D.kp = i; }, mo: (...a) => { U.modal = a; }, mclose: () => { U.modal = null; }, menu: () => { U.menu = !U.menu; },
  back: () => { const c = parts()[0]; while (trail.length && trail.at(-1).split('/')[0] !== c) trail.pop(); const h = trail.pop(); U.back = 1; go(h || c + '/home'); },
  reset: () => { reset(); U.modal = null; for (const k in pos) delete pos[k]; toast('已回到初始状态'); } });
const run = (s) => { const [n, ...a] = s.split('|'); if (!A[n]) return; A[n](...a); save(); paint(); };
addEventListener('click', (e) => { if (e.target.dataset?.mk !== undefined) { U.modal = null; paint(); return; } const b = e.target.closest('[data-go],[data-a]'); if (!b || b.disabled) return; if (b.dataset.go !== undefined) { U.modal = null; U.menu = false; U.toast = null; if (path() === b.dataset.go) paint(); else go(b.dataset.go); } else run(b.dataset.a); });
addEventListener('input', (e) => { const t = e.target, k = t.dataset?.d; if (k) { D[k] = t.value; grow(t); if (t.dataset.live || t.dataset.r) paint(); } });
addEventListener('change', (e) => { const t = e.target; if (t.dataset?.file) { A.addpic([...t.files]); paint(); } if (t.dataset?.sc3) { const v = Math.round(Number(t.value)); if (Number.isFinite(v)) S.sc[t.dataset.sc3] = Math.max(0, Math.min(120, v)); save(); paint(); } });
addEventListener('keydown', (e) => { if (e.isComposing) return; const t = e.target; if (e.key === 'Enter' && t.dataset?.enter) { e.preventDefault(); run(t.dataset.enter); } else if (e.key === 'Escape' && U.modal) { U.modal = null; paint(); } else if ((e.key === 'Enter' || e.key === ' ') && t.matches?.('g[data-a]')) { e.preventDefault(); run(t.dataset.a); } });
addEventListener('hashchange', () => { if (last !== null && !U.back && last && last !== path()) trail.push(last); U.back = 0; save(); render(); });
let w = innerWidth; addEventListener('resize', () => { if ((w > 760) !== (innerWidth > 760) || (w > 1020) !== (innerWidth > 1020)) render(); w = innerWidth; });
render();
