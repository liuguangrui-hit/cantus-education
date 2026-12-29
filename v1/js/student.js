import { html, useState, useEffect, useMemo, I, Ib, Btn, Seg, Tag, T, Head, Row, Box, Empty, cx, go, toast, pct } from './ui.js';
import { useStore, set, mastery, misOf, misName, litCount, level, LEVEL, progress, today } from './store.js';
import { Top } from './frame.js';
import { Sky, nameOf } from './sky.js';
import { start } from './talk.js';
import { K, KN, Q, MIS, ST } from './data.js';

// one question: pick, say how sure, see what it means
export function Ask({ id, next, last, test }) {
  const s = useStore(), q = Q[id], saved = s.ans[id], [sel, setSel] = useState(saved ?? null), [sure, setSure] = useState(''), [hint, setHint] = useState(false), done = saved !== undefined, ok = saved === q.ans, m = done && !ok && q.opts[saved].m;
  return html`<div class="ask"><h1 class="stem"><${T} t=${q.stem} /></h1><div class="as-o">${q.opts.map((o, i) => html`<button type="button" key=${i} disabled=${done} class=${cx('ao', sel === i && 'on', done && i === q.ans && 'yes', done && i === saved && !ok && 'no')} onClick=${() => setSel(i)}><i>${'ABCD'[i]}</i><${T} t=${o.t} />${done && i === q.ans && I('check', 17, 2.600)}${done && i === saved && !ok && I('x', 17, 2.600)}</button>`)}</div>
    ${done ? html`<div class="as-r"><h2>${ok ? (s.conf[id] === 'no' ? '对了 你比自己想的更会' : '对了') : misName(m)}</h2><p><${T} t=${q.why} /></p><${Btn} pri cls="lg" onClick=${next}>${last ? '看看今天' : '下一题'}<//></div>`
      : html`${hint && html`<div class="as-h">${I('chat', 16)}<p><${T} t=${q.hint} /></p></div>`}<div class="as-f">${!test && html`<${Btn} on=${hint} onClick=${() => { setHint(!hint); set((x) => ({ hinted: { ...x.hinted, [id]: 1 } })); }}>提示<//>`}<span class="sp"></span>${sel !== null && html`<${Seg} items=${[['yes', '有把握'], ['no', '说不准']]} on=${sure} pick=${setSure} label="有多确定" />`}<${Btn} pri disabled=${sel === null || !sure} onClick=${() => set((x) => ({ ans: { ...x.ans, [id]: sel }, conf: { ...x.conf, [id]: sure } }))}>就选它<//></div>`}</div>`;
}

export function Today() {
  const s = useStore(), p = progress(s), [cur, setCur] = useState(p.next || p.all[0]), [end, setEnd] = useState(p.over), m = mastery('lin', s), i = p.all.indexOf(cur), q = Q[cur];
  useEffect(() => { if (!p.all.includes(cur)) { setCur(p.next || p.all[0]); setEnd(p.over); } }, [p.all.join()]);
  const next = () => { const n = p.all.slice(i + 1).concat(p.all.slice(0, i)).find((x) => s.ans[x] === undefined); if (n) setCur(n); else setEnd(true); document.querySelector('.sc')?.scrollTo({ top: 0 }); };
  if (end) return html`<${Done} back=${() => { setEnd(false); }} m=${m} p=${p} />`;
  return html`<${Top} title="今天" /><div class="pg"><div class="dots" role="tablist" aria-label="今天的题">${p.all.map((x, k) => html`${k === p.train.length && html`<span class="gap"></span>`}<button type="button" role="tab" key=${x} aria-selected=${x === cur} aria-label=${`第 ${k + 1} 题`} data-tip=${nameOf(Q[x].k)} class=${cx(x === cur && 'on', s.ans[x] !== undefined && (s.ans[x] === Q[x].ans ? 'ok' : 'bad'))} onClick=${() => setCur(x)}>${k + 1}</button>`)}<${Tag} c=${q.kind === 'train' ? 'mid' : 'ok'}>${q.kind === 'train' ? '练一练' : '测一测'}<//></div>
    <div class="st2"><${Ask} key=${cur} id=${cur} test=${q.kind === 'test'} next=${next} last=${p.did.length === p.all.length} /><aside><div class="pic"><${Sky} m=${m} mis=${misOf('lin', s)} sel=${q.k} only=${[q.k, ...KN[q.k].pre]} /></div><p><b>${nameOf(q.k)}</b><span class="mut num">${pct(m[q.k])}%</span></p></aside></div></div>`;
}
function Done({ m, p, back }) {
  const s = useStore(), was = ST.lin.m, up = K.map((k) => [k, was[k.id], m[k.id]]).filter((x) => x[2] - x[1] > .025).sort((a, b) => (b[2] - b[1]) - (a[2] - a[1])).slice(0, 4), fresh = K.filter((k) => was[k.id] < .7 && m[k.id] >= .7).sort((a, b) => m[b.id] - was[b.id] - m[a.id] + was[a.id]).map((k) => k.id), [rec, setRec] = useState(0), say = '方程左边有两项，两边同乘的时候 3 也要乘上去，不然左右就不相等了。';
  useEffect(() => { if (!rec || s.told) return; if (rec > say.length) { set({ told: say }); return; } const h = setTimeout(() => setRec(rec + 1), 60); return () => clearTimeout(h); }, [rec]);
  return html`<${Top} title="今天" /><div class="pg"><div class="pic big-sky"><${Sky} pad m=${m} mis=${misOf('lin', s)} today=${p.all.map((x) => Q[x].k)} /><div class="sk-a"><h1>${fresh.length ? `今天点亮了 ${nameOf(fresh[0])}` : '今天往前走了一步'}</h1><p>${`${p.all.length} 道都做完了 有 ${p.did.filter((x) => s.conf[x] === 'yes').length} 道是有把握的`}</p></div></div>
    <div class="two"><section class="sec"><${Head} h="亮了一点" /><div class="dims">${up.map(([k, a, b]) => html`<div data-tip=${`${pct(a)} 到 ${pct(b)}`}><span>${k.name}</span><span class="db"><i class="ln" style=${`left:${a * 100}%;width:${(b - a) * 100}%`}></i><i class="p0" style=${`left:${a * 100}%`}></i><i class="p1" style=${`left:${b * 100}%`}></i></span><b class="num">${pct(b)}</b></div>`)}</div></section>
      <section class="sec"><${Head} h="讲给我听" sub="为什么 3 也要乘" />${rec || s.told ? html`<p class="told">${s.told || say.slice(0, rec)}</p>${s.told && html`<div class="as-h">${I('chat', 16)}<p>你把为什么也讲出来了，这比做对更难。明天我会用一道不一样的题再问你一次。</p></div>`}` : html`<${Btn} icon="mic" cls="lg" onClick=${() => setRec(1)}>开始讲<//>`}</section>
      <section class="sec"><${Head} h="明天" />${[['去分母', '换一种样子再见一次', '2 分'], ['分式通分', '第 3 天 该回头看一眼了', '3 分'], ['检验增根', '讲给妈妈听也算完成', '5 分']].map(([a, b, c]) => html`<${Row}><span class="g"><b>${a}</b><p>${b}</p></span><span class="mut num">${c}</span><//>`)}</section>
      <section class="sec"><${Head} h="妈妈会看到" /><${Row}><span class="g"><b>你今天自己走通了去分母</b><p>不会看到对错和分数</p></span><//><${Row}><span class="g"><b>今晚可以请你讲一道题</b><p>不想讲也可以</p></span><//></section></div>
    <div class="ft mt"><${Btn} onClick=${back}>回看题目<//><${Btn} icon="refresh" onClick=${() => { set((x) => ({ ans: Object.fromEntries(Object.entries(x.ans).filter(([k]) => !p.all.includes(k))), told: '' })); back(); }}>再做一遍<//></div></div>`;
}

const ABOUT = [['我会算 但常常急着往下写', '最近 5 次漏乘 有 4 次在 10 秒内就动笔'], ['讲给别人听的时候 想得最清楚', '讲过的 3 个点 后来都没再错'], ['晚饭后状态最好', '18:30 到 19:30 用时最短 也最准'], ['被点名追问会紧张', '两次之后 那节课没有再举手']];
export function MySky() {
  const s = useStore(), m = mastery('lin', s), mis = misOf('lin', s), [sel, setSel] = useState(null), [f, setF] = useState('all'), k = sel && KN[sel], fade = ['c5', 'c1', 'b4', 'g4'], only = f === 'mid' ? K.filter((x) => level(m[x.id]) === 'mid').map((x) => x.id) : f === 'fade' ? fade : null, q = sel && (Object.values(Q).find((x) => x.k === sel) || null);
  return html`<${Top} title="星空" /><div class="pg"><div class="pic big-sky"><${Sky} pad m=${m} mis=${mis} sel=${sel} only=${only} pick=${setSel} label="我的知识星空" /><div class="sk-a"><h1>你点亮了 ${litCount(m)} 颗</h1><p>上周是 21 颗</p></div>
      ${k && html`<div class="sk-b" key=${sel}><h3>${k.name}</h3><p class="mut">${LEVEL[level(m[sel])]}</p>${Object.keys(mis).filter((a) => MIS[a].k === sel && mis[a] > .3).map((a) => html`<p><i class="dot mis"></i> ${MIS[a].say}</p>`)}${q && html`<${Btn} sm onClick=${() => start('s', `${k.name}这里我想再弄明白一点`)}>问一问<//>`}</div>`}
      <div class="sk-c c2"><${Seg} items=${[['all', '全部'], ['mid', '在学'], ['fade', '快忘了']]} on=${f} pick=${(x) => { setF(x); setSel(null); }} label="看哪些" /></div></div>
    <div class="legend lg1"><span><i class="star"></i>掌握了</span><span><i class="mid"></i>在学</span><span><i class="off"></i>还没到</span><span><i class="ring"></i>要改的</span></div>
    <div class="two"><section class="sec"><${Head} h="它眼里的你" sub="不对就改" />${ABOUT.map(([a, why]) => html`<${Row}><span class=${cx('g', s.flag[a] && 'cross')}><b>${a}</b><p>${why}</p></span><${Btn} sm on=${s.flag[a]} onClick=${() => { set((x) => ({ flag: { ...x.flag, [a]: !x.flag[a] } })); toast(s.flag[a] ? '已撤回' : '陈老师会看到'); }}>${s.flag[a] ? '已说不对' : '不对'}<//><//>`)}</section>
      <section class="sec"><${Head} h="这周想点亮" /><div class="wrap">${['d3', 'c7', 'd4', 'd6', 'g5', 'd1'].map((x) => html`<${Box} on=${s.used['g' + x]} set=${(v) => set((a) => ({ used: { ...a.used, ['g' + x]: v } }))}>${nameOf(x)}<//>`)}</div><p class="mut cap">${['d3', 'c7', 'd4', 'd6', 'g5', 'd1'].filter((x) => s.used['g' + x]).length ? '记下了 每天的题会往这边靠' : '挑一两个就够'}</p></section></div></div>`;
}

const SHOW = { M1: ['$2+3=x$', '$2+3(x-1)=x$'], M2: ['答 $x=3$', '$x=3$ 时分母是 0'], M3: ['$x-x-2$', '$x-(x-2)$'], M4: ['$1-ab$', '$\\frac{a-b}{a}$'], M5: ['$\\frac{2}{a+b}$', '$\\frac{a+b}{ab}$'], M6: ['$(x+2)(x-2)$', '$2(x+2)(x-2)$'], M7: ['$\\frac{120}{1.2x}-\\frac{120}{x}$', '$\\frac{120}{x}-\\frac{120}{1.2x}$'], M8: ['$2-x=x-2$', '$2-x=-(x-2)$'] };
export function Wrong() {
  const s = useStore(), mis = misOf('lin', s), list = Object.entries(mis).sort((a, b) => b[1] - a[1]), [open, setOpen] = useState(list[0]?.[0]);
  return html`<${Top} title="错题" /><div class="pg nar"><h1 class="big">改掉三个习惯 比做三十道题有用</h1><div class="wr">${list.map(([k, v]) => { const pool = Object.values(Q).filter((q) => q.opts.some((o) => o.m === k)), q = pool.find((x) => s.ans[x.id] === undefined) || pool[0], on = open === k, good = v <= .3; return html`<article key=${k} class=${on ? 'on' : ''}><button type="button" class="row" aria-expanded=${on} onClick=${() => setOpen(on ? '' : k)}><span class=${cx('ring1', good && 'good')} style=${`--p:${pct(v)}`}></span><span class="g"><b>${MIS[k].name}</b><p>${MIS[k].say}</p></span><${Tag} c=${good ? 'ok' : 'mis'}>${good ? '快好了' : `${Math.max(1, Math.round(v * 4))} 次`}<//></button>${on && html`<div class="wr-in">${SHOW[k] && html`<div class="pair"><p class="bad"><${T} t=${SHOW[k][0]} /><em>那天写的</em></p><p class="good"><${T} t=${SHOW[k][1]} /><em>应该是</em></p></div>`}<${Ask} key=${q.id} id=${q.id} next=${() => setOpen('')} last=${false} /></div>`}</article>`; })}</div></div>`;
}
