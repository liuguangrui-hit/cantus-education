import { html, useState, useEffect, useRef, I, Ib, Seg, Tabs, Menu, Av, cx, go, toast, useWide } from './ui.js';
import { createPortal, useLayoutEffect } from '../vendor/preact-htm.js';
import { useStore, set, reset, progress, today } from './store.js';
import { PEOPLE } from './data.js';
import { MODES, SAMPLES, start, chatsOf } from './talk.js';

export const NAV = {
  t: [['today', '今天', 'board'], ['students', '学生', 'sky'], ['probes', '探针', 'probe'], ['me', '画像', 'me']],
  s: [['today', '今天', 'probe'], ['sky', '星空', 'sky'], ['wrong', '错题', 'wrong']],
  p: [['today', '今天', 'letter'], ['grow', '成长', 'trend'], ['talk', '沟通', 'chat']],
  o: [['table', '课表', 'office'], ['leave', '请假代课', 'leave'], ['school', '学校', 'school']],
};
const MORE = [['workshop', '工坊', 'wrench'], ['chat', '对话', 'chat'], ['forum', '论坛', 'globe']];
export const ROLES = [['t', '老师'], ['s', '学生'], ['p', '家长'], ['o', '教务']];
export const EMBED = document.documentElement.dataset.embed === '1';
export const theme = () => set((s) => { const t = s.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; return { theme: t }; });

// what a page puts in the top line: its tabs or name on the left, its own icons on the right
const NAMES = new Set(Object.values(NAV).flat().map((n) => n[1]));
export function Top({ title, tabs, on, pick, back, children }) {
  const [at, setAt] = useState(null); useLayoutEffect(() => { setAt([document.getElementById('tb-l'), document.getElementById('tb-r')]); }, []);
  return at?.[0] ? html`${createPortal(html`${back && html`<${Ib} k="chev" cls="back" label="返回" onClick=${() => go(back)} />`}${tabs ? html`<${Tabs} items=${tabs} on=${on} pick=${pick} label=${title} />` : html`<h1 class=${NAMES.has(title) ? 'same' : ''}>${title}</h1>`}`, at[0])}${children && createPortal(children, at[1])}` : null;
}

function Side({ role, page, shut }) {
  const s = useStore(), me = PEOPLE[role], pr = progress(s), chats = chatsOf(role, s), left = { 's/today': pr.all.length - pr.did.length, 'o/leave': s.sub.done ? 0 : 1 + (s.absent ? 1 : 0), 't/students': 0 };
  return html`<aside class="sb" aria-label="导航">
    <div class="sb-t"><${Menu} items=${[{ t: '首页', icon: 'home', do: () => { location.hash = '#/'; } }, { t: '系统全景', icon: 'map', do: () => go('map') }]} btn=${(p) => html`<button type="button" class="brand" ...${p}>${I('logo', 21)}<b>Cantus Education</b>${I('updown', 14)}</button>`} /><${Ib} k="side" label="收起" onClick=${shut} /></div>
    <div class="sb-who"><${Seg} full items=${ROLES} on=${role} pick=${(r) => go(`${r}/${NAV[r][0][0]}`)} label="身份" /></div>
    <nav>${NAV[role].map(([k, t, i]) => html`<button type="button" key=${k} class=${page === k || (k === 'students' && page === 'student') ? 'on' : ''} onClick=${() => go(`${role}/${k}`)}>${I(i, 18)}${t}${left[`${role}/${k}`] ? html`<em>${left[`${role}/${k}`]}</em>` : ''}</button>`)}</nav><hr />
    <nav>${MORE.map(([k, t, i]) => html`<button type="button" key=${k} class=${page === k && !location.hash.includes('chat/') ? 'on' : ''} onClick=${() => go(`${role}/${k}`)}>${I(i, 18)}${t}</button>`)}</nav><hr />
    <div class="sb-re"><p>最近</p>${chats.map((c) => html`<button type="button" key=${c.id} class=${location.hash.endsWith('chat/' + c.id) ? 'on' : ''} onClick=${() => go(`${role}/chat/${c.id}`)}>${c.title}</button>`)}</div>
    <div class="sb-b"><${Menu} up items=${[{ t: s.theme === 'dark' ? '浅色' : '深色', icon: s.theme === 'dark' ? 'sun' : 'moon', do: theme }, { t: '重置演示', icon: 'refresh', do: () => { reset(); toast('已回到最初'); } }]} btn=${(p) => html`<button type="button" class="acct" ...${p}><${Av} n=${me.av} s=${30} /><span><b>${me.name}</b><em>${me.sub}</em></span></button>`} /></div>
  </aside>`;
}

const PEEK = { t: [['s', '学生端'], ['p', '家长端']], o: [['p', '家长端'], ['s', '学生端']], s: [['p', '家长端'], ['s', '手机上']], p: [['p', '手机上'], ['s', '学生端']] };
function Peek({ role, close }) {
  const [who, setWho] = useState(PEEK[role][0][0]);
  return html`<div class="pk"><div class="pk-h"><${Seg} items=${PEEK[role]} on=${who} pick=${setWho} label="看哪一端" /><${Ib} k="x" label="收起" onClick=${close} /></div><div class="ph"><iframe key=${who} title=${who === 's' ? '学生端' : '家长端'} src=${`?embed=1#/${who}/today`}></iframe></div></div>`;
}

export function Composer({ role, slim, chat, auto, to }) {
  const s = useStore(), [t, setT] = useState(''), [open, setOpen] = useState(!slim), [mode, setMode] = useState(MODES[role][0][0]), [rec, setRec] = useState(false), [who, setWho] = useState(role === 't' ? '八年级3班' : ''), box = useRef(null), ta = useRef(null);
  useEffect(() => { setOpen(!slim); setMode(MODES[role][0][0]); }, [role, slim]);
  useEffect(() => { const el = ta.current; if (!el) return; el.style.height = 'auto'; el.style.height = Math.min(180, Math.max(open ? 52 : 36, el.scrollHeight)) + 'px'; }, [t, open]);
  useEffect(() => { if (!slim || !open) return; const off = (e) => { if (!box.current?.contains(e.target) && !ta.current?.value) setOpen(false); }; addEventListener('pointerdown', off); return () => removeEventListener('pointerdown', off); }, [open, slim]);
  useEffect(() => { if (auto) ta.current?.focus({ preventScroll: true }); }, [auto]);
  const send = () => { const v = t.trim(); if (!v) return; setT(''); if (to) { set((x) => ({ talk: [...x.talk, { by: 'p', t: v, at: '刚刚' }] })); setTimeout(() => set((x) => ({ talk: [...x.talk, { by: 't', t: '收到，谢谢您告诉我。我明天课上会留意，有变化再跟您说。', at: '刚刚' }] })), 2200); return; } start(role, v, { chat, mode, who }); };
  // the microphone writes one spoken sentence, a word at a time
  const talk = () => { if (rec) return; setRec(true); setOpen(true); const say = SAMPLES[role].say; let i = 0; const h = setInterval(() => { i += 2; setT(say.slice(0, i)); if (i >= say.length) { clearInterval(h); setRec(false); ta.current?.focus(); } }, 90); };
  const M = MODES[role], cur = M.find((m) => m[0] === mode) || M[0], model = { auto: '自动', fast: '快', deep: '深想' };
  return html`<div class=${cx('cp', !open && 'slim')}><div class="cp-b" ref=${box}>
    <div class="cp-t">${role === 't' ? html`<${Menu} up btn=${(p) => html`<button type="button" class="pick" ...${p}>${I('users', 14)}${who}${I('down', 12)}</button>`} items=${['八年级3班', '八年级5班', '林知夏', '余小满'].map((x) => ({ t: x, on: x === who, do: () => setWho(x) }))} />` : html`<span class="pick">${I(role === 'o' ? 'school' : 'me', 14)}${PEOPLE[role].sub}</span>`}<span class="sp"></span>
      <${Menu} up right btn=${(p) => html`<${Ib} k="wrench" s=${16} label="Skills" ...${p} />`} items=${[{ head: '正在用' }, ...SAMPLES[role].skills.map(([n, e]) => ({ t: n, sub: e, on: true, stay: true })), '-', { t: '去论坛找', icon: 'globe', do: () => go(`${role}/forum`) }]} /></div>
    <textarea ref=${ta} rows="1" value=${t} placeholder=${rec ? '在听' : to ? `写给${to}` : SAMPLES[role].ask} aria-label="说点什么" onFocus=${() => setOpen(true)} onInput=${(e) => setT(e.target.value)} onKeyDown=${(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } }}></textarea>
    <div class="cp-l"><${Menu} up cls="plus" btn=${(p) => html`<${Ib} k="plus" s=${18} label="添加" ...${p} />`} items=${SAMPLES[role].add.map(([n, i, say]) => ({ t: n, icon: i, do: () => { setOpen(true); setT(say); ta.current?.focus(); } }))} />
      <${Menu} up cls="ex" btn=${(p) => html`<button type="button" class="pick mode" ...${p}>${cur[1]}${I('swap', 13)}</button>`} items=${M.map(([k, n, e]) => ({ t: n, sub: e, on: k === mode, do: () => setMode(k) }))} /><span class="sp"></span>
      <${Menu} up right cls="ex" btn=${(p) => html`<button type="button" class="pick" ...${p}>${model[s.model]}${I('down', 12)}</button>`} items=${[['auto', '自动', '按问题选'], ['fast', '快', '一两句就够的'], ['deep', '深想', '要推敲的']].map(([k, n, e]) => ({ t: n, sub: e, on: s.model === k, do: () => set({ model: k }) }))} />
      ${rec ? html`<span class="rec">${[0, 1, 2, 3].map((i) => html`<i style=${`animation-delay:${i * .13}s`}></i>`)}</span>` : html`<${Ib} k="mic" s=${18} label="说话" onClick=${talk} />`}<button type="button" class="send" aria-label="发送" disabled=${!t.trim()} onClick=${send}>${I('up', 18, 2.200)}</button></div>
  </div></div>`;
}

export function Frame({ role, page, sub, children }) {
  const wide = useWide(), [shut, setShut] = useState(false), [open, setOpen] = useState(false), [peek, setPeek] = useState(false), sc = useRef(null), chat = page === 'chat' && !!sub, big = page === 'workshop' || page === 'chat';
  useEffect(() => { setOpen(false); sc.current?.scrollTo(0, 0); }, [role, page, sub]);
  const nav = !wide && NAV[role].some((n) => n[0] === page);
  return html`<div class=${cx('fr', wide && shut && 'shut', open && 'open')}>
    ${!EMBED && html`<${Side} role=${role} page=${page} shut=${() => (wide ? setShut(true) : setOpen(false))} />`}${open && html`<div class="shade" onClick=${() => setOpen(false)}></div>`}
    <main class="mv"><div class=${cx('tb', nav && 'has')}>${(!wide || shut) && !EMBED && html`<${Ib} k="side" label="导航" onClick=${() => (wide ? setShut(false) : setOpen(true))} />`}${nav && html`<div class="tb-nav" role="tablist">${NAV[role].map(([k, t]) => html`<button type="button" role="tab" key=${k} aria-selected=${k === page} class=${k === page ? 'on' : ''} onClick=${() => go(`${role}/${k}`)}>${t}</button>`)}</div><i class="br"></i>`}<div class="tb-l" id="tb-l"></div><div class="tb-r"><span id="tb-r" style="display:contents"></span>${wide && html`<${Ib} k="phone" label="手机端" on=${peek} onClick=${() => setPeek(!peek)} />`}</div></div>
      <div class="sc" ref=${sc}>${children}</div>${page !== 'workshop' && html`<${Composer} key=${role + (chat ? sub : '') + (page === 'talk')} role=${role} slim=${!big} chat=${chat ? sub : null} auto=${chat && wide} to=${role === 'p' && page === 'talk' ? '陈老师' : ''} />`}</main>
    ${peek && wide && html`<${Peek} key=${role} role=${role} close=${() => setPeek(false)} />`}
  </div>`;
}
