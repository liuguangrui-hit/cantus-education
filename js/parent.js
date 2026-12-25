import { html, useState, useEffect, useRef, I, Ib, Btn, Seg, Tag, Av, T, Head, Row, Box, Menu, cx, go, toast } from './ui.js';
import { useStore, set, mastery, masteryAt, level, litCount, progress } from './store.js';
import { Top } from './frame.js';
import { Sky } from './sky.js';
import { DAYS, DAYLINE, SUBJ, CLIMB, FIELDS, GROW, STONES, TALK0, SEEN, K } from './data.js';

const EN = [
  { head: 'A little tired today, but she finished what mattered', cls: 'She put her hand up once in maths, to explain how to find a lowest common multiple.', told: 'She knows the rule for common denominators now. If she slows down, she gets it right.', talk: ['Which lesson went by the fastest today?', 'How does the lowest common multiple fit with what you learned? Teach me.'], tip: 'An early night will help more than another worksheet.' },
  { head: 'She has got the hang of common denominators', cls: 'She explained her method in her group, and two classmates fixed their work after listening.', told: 'She thinks most clearly when she is explaining to someone.', talk: ['Who did you help today?', 'How did you explain it?'], tip: 'Ask how she did it. No need to ask for a mark.' },
  { head: 'Stuck in the same place three times, then she found out why', cls: 'First lesson on fractional equations. She forgot to multiply one term, and found it herself before the bell.', told: 'Finding your own mistake is harder than getting it right.', talk: ['How did you spot the missing term?', 'How will you remind yourself next time?'], tip: 'No extra work tonight. A short chat before bed is enough.' },
  { head: 'Moving forward today, one step at a time', cls: 'She was the first to say which term had been missed in the worked example.', told: 'Let us get this step steady first. The harder ones can wait.', talk: ['How did you see what was wrong in that example?', 'If you had to write a tricky question, what would it be?'], tip: 'She talked a lot in class today. Let her tell you about it.' },
];
const DAY_EN = ['Mon', 'Tue', 'Wed', 'Today', 'Fri'], MOOD_EN = ['Quiet', 'At ease', 'A bit rushed', 'Steady'], PER = ['08:00', '08:55', '09:50', '10:45', '14:00', '14:55', '15:50', '16:40'];
// drawings are laid out in real pixels, so words in them keep one size on every screen
function useW(first) { const ref = useRef(null), [w, setW] = useState(first); useEffect(() => { const el = ref.current, fit = () => el.clientWidth && setW(el.clientWidth); let raf = 0; fit(); const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }); ro.observe(el); return () => { cancelAnimationFrame(raf); ro.disconnect(); }; }, []); return [ref, w]; }
const flow = (P) => P.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = P[i - 1], c = (a + x) / 2; return `C${c} ${b} ${c} ${y} ${x} ${y}`; }).join('');

function Week({ d, pick, done, E }) {
  return html`<div class="wkr" role="radiogroup" aria-label=${E ? 'Day' : '哪一天'}>${[...DAYS, { d: '周五' }].map((q, i) => { const [a, b] = i === 3 ? done : q.done || [0, 1], u = a / b; return html`<button type="button" role="radio" key=${i} aria-checked=${i === d} aria-label=${E ? DAY_EN[i] : q.d} disabled=${i > 3} class=${cx(i === d && 'on', i > 3 && 'later')} onClick=${() => pick(i)}>
    <span class="rg"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" />${u > 0 && html`<circle class="v" cx="26" cy="26" r="22" pathLength="100" stroke-dasharray=${`${u * 100} 100`} transform="rotate(-90 26 26)" />`}</svg><b>${i > 3 ? '' : u >= 1 ? I('check', 18, 2.4) : `${a}/${b}`}</b></span><strong>${E ? DAY_EN[i] : q.d}</strong><em>${i > 3 ? '' : E ? MOOD_EN[i] : q.mood}</em></button>`; })}</div>`;
}

// her day as one line: the higher, the more she joined in
function DayLine({ d, done, E }) {
  const L = DAYLINE[d], [ref, w] = useW(900), [sel, setSel] = useState(L.pick), H = w < 520 ? 176 : 214, base = H - 30, u = (w - 24) / 10, X = (i) => 12 + u * (i === 8 ? 9.35 : .5 + i + (i > 3 ? .55 : 0)), Y = (v) => base - 8 - v * (base - 38), got = done[0] / done[1], ev = .16 + got * .66;
  const day = [[X(0) - u * .5, Y(.08)], ...L.up.slice(0, 4).map((v, i) => [X(i), Y(v)]), [(X(3) + X(4)) / 2, Y(.12)], ...L.up.slice(4).map((v, i) => [X(i + 4), Y(v)]), [(X(7) + X(8)) / 2, Y(.12)]], eve = [day[day.length - 1], [X(8), Y(ev)], [w - 4, Y(.08)]], line = flow(day), line2 = flow(eve);
  const marks = [...L.at.map(([i, zh, en]) => ({ i, y: Y(L.up[i]), at: PER[i], who: SUBJ[L.sub[i]][E ? 1 : 0], t: E ? en : zh })), { i: 8, y: Y(ev), at: '18:30', who: E ? 'Practice' : '练习', t: got === 0 ? (E ? 'Not started yet, usually after dinner' : '还没开始 一般在晚饭后') : E ? `${done[0]} of ${done[1]} done` : got < 1 ? `做了 ${done[0]} 道 一共 ${done[1]} 道` : `${done[1]} 道都做完了` }], m = marks.find((q) => q.i === sel) || marks[0];
  return html`<section class="dl"><${Head} h=${E ? 'Her day' : '她的这一天'} sub=${E ? 'higher means she joined in more' : '越高 参与得越多'} /><div class="dl-c" ref=${ref} style=${{ height: H + 'px' }}><svg width=${w} height=${H} aria-hidden="true">
      <defs><linearGradient id="dlg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--blue)" stop-opacity=".42" /><stop offset="1" stop-color="var(--blue)" stop-opacity=".02" /></linearGradient><linearGradient id="dle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--aqua)" stop-opacity=".42" /><stop offset="1" stop-color="var(--aqua)" stop-opacity=".02" /></linearGradient></defs>
      <path d=${`${line}V${base}H${day[0][0]}Z`} fill="url(#dlg)" /><path d=${`${line2}V${base}H${eve[0][0]}Z`} fill="url(#dle)" opacity=${got ? 1 : .35} /><path class="dw" pathLength="1" d=${line} stroke="var(--blue)" /><path d=${line2} stroke="var(--aqua)" stroke-dasharray=${got < 1 ? '2 6' : 'none'} />
      <line x1=${X(m.i)} x2=${X(m.i)} y1=${m.y + 9} y2=${base} stroke="var(--mut)" stroke-dasharray="2 4" /><line x1="0" x2=${w} y1=${base} y2=${base} stroke="var(--line)" />
      ${[...L.sub].map((c, i) => html`<text x=${X(i)} y=${H - 9} text-anchor="middle" class=${m.i === i ? 'on' : ''}>${E ? SUBJ[c][1] : w < 640 ? c : SUBJ[c][0]}</text>`)}<text x=${X(8)} y=${H - 9} text-anchor="middle" class=${m.i === 8 ? 'on' : ''}>${E ? 'Eve' : '晚上'}</text></svg>
      ${marks.map((q) => html`<button type="button" key=${q.i} class=${cx('mo', q.i === 8 && 'ev', q === m && 'on')} aria-label=${`${q.at} ${q.who}`} aria-pressed=${q === m} style=${{ left: X(q.i) + 'px', top: q.y + 'px' }} onClick=${() => setSel(q.i)}><i></i></button>`)}</div>
    <p class="dl-t" key=${m.i + m.t} aria-live="polite"><em class="num">${m.at}</em><em>${m.who}</em><b>${m.t}</b></p></section>`;
}

// this week's steps: how full a step is, is how sure she is of it; she stands on the one of that day
function Climb({ d, m, up, E }) {
  const at = up ? 4 : d, n = CLIMB.length, tall = (i) => 30 + i * 19;
  return html`<section class="cb"><${Head} h=${E ? 'This week, step by step' : '这周走到哪一级'} /><div class="cb-c">${CLIMB.map(([k, zh, en], i) => { const v = i > at ? 0 : m[k], on = v >= .7; return html`<div key=${k} class=${cx('st', on ? 'ok' : v ? 'go' : 'no', i === at && 'at')}><i style=${{ height: tall(i) + 'px' }}><u style=${{ height: (on ? 100 : v * 100) + '%' }}></u></i><span>${E ? en : zh}</span></div>`; })}<span class="me" style=${{ left: `${(at + .5) * 100 / n}%`, bottom: `${tall(at) + 41}px` }}><${Av} n="林" s=${32} /></span></div></section>`;
}

export function Today() {
  const s = useStore(), [d, setD] = useState(3), [en, setEn] = useState('zh'), p = progress(s), now = d === 3, x = { ...DAYS[d], ...(en === 'en' ? EN[d] : {}) }, m = mastery('lin', s), live = [p.did.length, p.all.length], done = now ? live : x.done, E = en === 'en';
  const head = now && p.over ? (E ? 'She worked through it on her own today' : '去分母这一步 她今天自己走通了') : x.head;
  return html`<${Top} title=${E ? 'Lin Zhixia' : '林知夏'}><${Seg} items=${[['zh', '中文'], ['en', 'English']]} on=${en} pick=${setEn} label="语言" /><//>
  <div class="pg fam"><${Week} d=${d} pick=${setD} done=${live} E=${E} /><h1 class="fam-h" key=${'h' + d + en}>${head}</h1><${DayLine} key=${d} d=${d} done=${done} E=${E} />
    <div class="fam2"><article class="let"><${Climb} d=${d} m=${m} up=${now && p.over && m.d3 >= .7} E=${E} /><${Btn} sm cls="lit" onClick=${() => go('p/grow')}>${E ? `${litCount(m)} things she can do` : `已经会了 ${litCount(m)} 个知识点`}<//>
        <h3>${E ? 'In class' : '课上'}</h3><p>${x.cls}</p><h3>${E ? 'Practice' : '练习'}</h3><p>${E ? (done[0] === 0 ? 'Not started yet. She usually does it after dinner.' : done[0] < done[1] ? (now ? `${done[0]} of ${done[1]} done so far.` : `${done[0]} of ${done[1]} done. No need to make up the rest.`) : `All ${done[1]} finished, about ${x.focus} minutes of real focus.`) : done[0] === 0 ? '还没开始，她一般在晚饭后做。' : done[0] < done[1] ? `做了 ${done[0]} 道，${now ? '还剩' : '留下'} ${done[1] - done[0]} 道${now ? '。' : '，老师说可以不补。'}` : `${done[1]} 道都做完了，专心的时间大约 ${x.focus} 分钟。`}</p>${now && s.told && !E ? html`<p>她还录了一段讲解，把为什么也讲出来了。</p>` : ''}
        <h3>${E ? 'From Ms Chen' : '陈老师说'}</h3><p>${x.told}</p>${now && s.absent ? html`<h3>${E ? 'Leave' : '请假'}</h3><p>${E ? 'Received by the school.' : `${s.absent}的假已经批了，错过的内容会补成 10 分钟的版本。`}</p>` : ''}</article>
      <div class="fam-r"><section><${Head} h=${E ? 'Tonight' : '今晚聊一聊'} />${x.talk.map((t) => html`<p class="tk">${t}</p>`)}<p class="mut cap">${x.tip}</p></section>
        <section><${Head} h=${E ? 'Seen at home' : '在家看到的'} /><div class="wrap">${SEEN.map((t, i) => html`<${Box} on=${s.seen.includes(t)} set=${(v) => set((a) => ({ seen: v ? [...a.seen, t] : a.seen.filter((q) => q !== t), heard: false }))}>${E ? ['Up late', 'Talked about school', 'Felt lost', 'Finished fast', 'Feeling low', 'Wants a new way'][i] : t}<//>`)}</div><${Btn} cls="mt" pri=${!s.heard && s.seen.length > 0} disabled=${!s.seen.length || s.heard} onClick=${() => { set({ heard: true }); toast(E ? 'Ms Chen has it' : '陈老师收到了'); }}>${s.heard ? (E ? 'Sent' : '已告诉') : E ? 'Tell Ms Chen' : '告诉陈老师'}<//></section>
        <section><${Head} h=${E ? 'Tomorrow' : '明天'} />${(E ? [['Maths', 'A ruler and one question'], ['PE', 'Trainers'], ['Physics', 'Another teacher is covering']] : [['数学', '带直尺 和一个想问的问题'], ['体育', '穿运动鞋'], ['物理', s.sub.done ? '方老师外出 已有老师代课' : '方老师外出 正在安排']]).map(([a, b]) => html`<${Row}><span class="dn mut">${a}</span><span class="g">${b}</span><//>`)}</section></div></div></div>`;
}

const W0 = 8, W1 = 17, STONE = Object.fromEntries(STONES.map(([w, t, k]) => [+w.match(/\d+/)[0], [t, k]]));
// ten weeks to drag through: the sky, the line and the firsts all follow one week
function Replay({ s }) {
  const [w, setW] = useState(W1), [run, setRun] = useState(false), [ref, W] = useW(600), H = 116, m = masteryAt('lin', w, s), n = litCount(m), pts = GROW.map(([k]) => [k, litCount(masteryAt('lin', k, s))]), top = Math.max(...pts.map((q) => q[1])), X = (k) => 18 + (k - W0) * (W - 36) / (W1 - W0), Y = (v) => H - 30 - (v - 9) / (top - 9) * (H - 52), fresh = w === W0 ? [] : K.filter((k) => m[k.id] >= .7 && masteryAt('lin', w - 1, s)[k.id] < .7).map((k) => k.id);
  useEffect(() => { if (!run) return; if (w >= W1) { setRun(false); return; } const t = setTimeout(() => setW(w + 1), 850); return () => clearTimeout(t); }, [run, w]);
  const to = (k) => { setRun(false); setW(k); }, cut = pts.filter(([k]) => k <= w), path = (P) => P.map(([k, v], i) => `${i ? 'L' : 'M'}${X(k)} ${Y(v)}`).join('');
  return html`<div class="rp"><div class="rp-l"><div class="pic"><${Sky} pad foot=${20} m=${m} names=${fresh} today=${fresh} /><div class="rp-n"><b class="num">${n}</b><span>第 ${w} 周</span></div><${Btn} sm cls="rp-p" icon=${run ? 'pause' : 'play'} onClick=${() => { if (run) setRun(false); else { setW(W0); setRun(true); } }}>${run ? '停下' : '放一遍'}<//></div>
      <div class="rp-c" ref=${ref}><svg width=${W} height=${H} aria-hidden="true"><path d=${path(pts)} stroke="var(--line2)" /><path d=${`${path(cut)}V${H - 24}H${X(W0)}Z`} fill="var(--blue-t)" stroke="none" /><path d=${path(cut)} stroke="var(--blue)" /><line x1=${X(w)} x2=${X(w)} y1=${Y(n)} y2=${H - 24} stroke="var(--blue)" />
        ${pts.map(([k, v]) => html`<g>${STONE[k] && html`<circle cx=${X(k)} cy=${Y(v)} r="4.5" fill=${k <= w ? 'var(--orange)' : 'var(--bg)'} stroke=${k <= w ? 'var(--bg)' : 'var(--line2)'} stroke-width="2" />`}<text x=${X(k)} y=${H - 6} text-anchor="middle" class=${k === w ? 'on' : ''}>${k}</text></g>`)}<circle cx=${X(w)} cy=${Y(n)} r="7" fill="var(--blue)" stroke="var(--bg)" stroke-width="3" /></svg><input type="range" min=${W0} max=${W1} step="1" value=${w} aria-label="第几周" aria-valuetext=${`第 ${w} 周 ${n} 颗`} onInput=${(e) => to(+e.currentTarget.value)} /></div></div>
    <section><${Head} h="第一次" />${STONES.map(([wk, t, k]) => { const q = +wk.match(/\d+/)[0]; return html`<${Row} key=${q} cls=${cx('fst', q === w && 'on', q > w && 'later')} aria-pressed=${q === w} onClick=${() => to(q)}><i></i><span class="g"><b>${t}</b><em>${wk} ${k}</em></span><//>`; })}</section></div>`;
}

// every knowledge point is one dot, so the count is exact and nothing is a score
function Fields({ m, was }) {
  const kind = (k) => (m[k] >= .7 ? (was[k] >= .7 ? 'had' : 'new') : level(m[k])), NAME = { had: '原来就会', new: '这十周学会', mid: '正在学', off: '还没到' };
  return html`<section class="sec fd"><${Head} h="每一块长了多少" sub="一个点是一个知识点" />${FIELDS.map(([f, name]) => { const all = K.filter((k) => k.id[0] === f).sort((a, b) => ['had', 'new', 'mid', 'off'].indexOf(kind(a.id)) - ['had', 'new', 'mid', 'off'].indexOf(kind(b.id))), plus = all.filter((k) => kind(k.id) === 'new').length; return html`<div class="fd-r"><span>${name}</span><div>${all.map((k) => html`<i key=${k.id} class=${kind(k.id)} data-tip=${`${k.name} ${NAME[kind(k.id)]}`}></i>`)}</div><b class="num">${plus ? `+${plus}` : ''}</b></div>`; })}<div class="fd-k">${Object.entries(NAME).map(([k, t]) => html`<span><i class=${k}></i>${t}</span>`)}</div></section>`;
}

export function Grow() {
  const s = useStore(), m = mastery('lin', s), was = masteryAt('lin', W0, s), n = litCount(m);
  const days = Array.from({ length: 35 }, (_, i) => (i > 31 ? -1 : [5, 12, 13, 20, 27].includes(i) ? 0 : [3, 9, 17, 23].includes(i) ? 1 : 2));
  return html`<${Top} title="成长" /><div class="pg"><header class="hero"><div><h1>十周里 她多会了 ${n - litCount(was)} 个知识点</h1></div></header><${Replay} s=${s} />
    <div class="two"><${Fields} m=${m} was=${was} />
      <section class="sec"><${Head} h="按自己的计划练习" sub="五周" /><div class="days">${['一', '二', '三', '四', '五', '六', '日'].map((x) => html`<em>${x}</em>`)}${days.map((v) => html`<i class=${`d${v}`} data-tip=${v < 0 ? '' : ['休息', '做了一部分', '做完了'][v]}></i>`)}</div><p class="mut cap">休息的日子也算在计划里</p></section>
      <section class="sec"><${Head} h="现在她能" />${['自己找出错在哪一步', '把通分讲到别人听懂', '遇到难题先画图再列式'].map((t) => html`<${Row}><span class="ok1">${I('check', 15, 2.400)}</span><span class="g">${t}</span><//>`)}</section>
      <section class="sec"><${Head} h="接下来" />${[['检验增根', '解完回头看一眼 正在变成习惯'], ['分式方程应用', '等上一步稳了再开始']].map(([a, b]) => html`<${Row}><span class="g"><b>${a}</b><p>${b}</p></span><//>`)}</section></div></div>`;
}

export function Talk() {
  const s = useStore(), all = [...TALK0.map(([by, t, at]) => ({ by, t, at })), ...s.talk], end = useRef(null);
  useEffect(() => { const el = end.current?.closest('.sc'); if (el) el.scrollTop = el.scrollHeight; }, [all.length]);
  const say = (t, sys) => set((x) => ({ talk: [...x.talk, { by: 'sys', t, at: '刚刚' }], ...sys }));
  return html`<${Top} title="陈老师"><${Menu} right btn=${(p) => html`<${Btn} sm icon="leave" ...${p}>请假<//>`} items=${['周五 上午', '周五 下午', '周五 全天'].map((t) => ({ t, on: s.absent === t, do: () => { say(`请假 ${t} 老师和教务都收到了`, { absent: t }); } }))} /><${Menu} right btn=${(p) => html`<${Btn} sm icon="calendar" ...${p}>见面<//>`} items=${['周五 16:30', '下周一 17:00', '下周三 12:20'].map((t) => ({ t, on: s.meet === t, do: () => say(`约好了 ${t} 在数学办公室`, { meet: t }) }))} /><//>
  <div class="pg talk">${all.map((m, i) => html`<div key=${i} class=${cx('tm', m.by)}>${m.by === 't' && html`<${Av} n="陈" s=${30} />`}<div><p>${m.t}</p>${m.by !== 'sys' && html`<em>${m.at}</em>`}</div></div>`)}<p class="tm sys"><span>晚上九点以后 老师第二天回</span></p><div ref=${end}></div></div>`;
}
