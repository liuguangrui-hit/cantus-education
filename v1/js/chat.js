import { html, useState, useEffect, useRef, useMemo, I, Ib, Btn, Seg, Tag, Av, T, Head, Row, Drawer, Empty, cx, go, toast, still, pct } from './ui.js';
import { useStore, set, mastery, misOf, misName, litCount, progress, today } from './store.js';
import { Top, Composer } from './frame.js';
import { MiniSky, nameOf } from './sky.js';
import { chatsOf, messages, live, start, SAMPLES } from './talk.js';
import { STUDENTS, ST, Q, MIS, PLANS, TOOLS, SKILLS, BY, DAYS, KN } from './data.js';
import { Cover, Doc, DOCS } from './works.js';
import { Strip } from './strip.js';
import { subsFor } from './timetable.js';

// ---------------------------------------------------------------- cards inside a reply
function LetterCard() {
  const s = useStore(), [en, setEn] = useState(false), zh = '知夏妈妈好，今天课上有一道写错的例子，知夏第一个说出是哪一项漏了，还给同桌解释了为什么。这一步她上周还会卡住。晚上如果有空，可以请她把这道题讲给您听，听不懂的地方直接问她就好。', eng = 'Hello! In class today we looked at a worked example with a mistake in it. Zhixia was the first to spot which term had been missed, and she explained why to her partner. She was still getting stuck on this step last week. If you have a moment tonight, ask her to talk you through it.';
  const [t, setT] = useState(zh), sent = s.talk.some((x) => x.id === 'letter');
  return html`<div class="cd"><header>${I('letter', 16)}<b>给知夏妈妈</b><${Seg} items=${[['zh', '中文'], ['en', 'English']]} on=${en ? 'en' : 'zh'} pick=${(k) => { setEn(k === 'en'); setT(k === 'en' ? eng : zh); }} label="语言" /></header><textarea class="ed" value=${t} aria-label="信的内容" disabled=${sent} onInput=${(e) => setT(e.target.value)} rows="6"></textarea><footer><${Btn} pri disabled=${sent} onClick=${() => { set((x) => ({ talk: [...x.talk, { id: 'letter', by: 't', t, at: '刚刚' }] })); toast('已送到家长端'); }}>${sent ? '已发出' : '发给她'}<//></footer></div>`;
}
function PlanCard() {
  const s = useStore(), on = s.tune.l1 === 'raise', a = PLANS.l1.mend, b = a.map((x) => (x.by === 'teach' ? { ...x, min: x.min - 5 } : x.by === 'talk' ? { ...x, min: x.min + 5 } : x));
  return html`<div class="cd"><header>${I('board', 16)}<b>第2节 八年级3班</b></header><div class="ba"><span>原来</span><${Strip} plan=${a} small /><span>现在</span><${Strip} plan=${b} small /></div><footer><${Btn} onClick=${() => go('t/today')}>看整节课<//><${Btn} pri disabled=${s.used.plan} onClick=${() => { set((x) => ({ used: { ...x.used, plan: true } })); toast('这节课已经改好'); }}>${s.used.plan ? '已用上' : '用这一版'}<//></footer></div>`;
}
function PersonCard({ id }) {
  const s = useStore(), x = ST[id], m = mastery(id, s), mis = misOf(id, s);
  return html`<div class="cd person"><div class="pic"><${MiniSky} m=${m} mis=${mis} theme=${s.theme} /></div><div><b>${x.name}</b><p>${x.line}</p><div class="tags"><${Tag} c="on">点亮 ${litCount(m)}<//>${Object.keys(mis).slice(0, 2).map((k) => html`<${Tag} c="mis">${misName(k)}<//>`)}</div><${Btn} onClick=${() => go('t/student/' + id)}>看画像<//></div></div>`;
}
function NamesCard({ m }) {
  const s = useStore(), list = STUDENTS.map((x) => [x, mastery(x.id, s)]).sort((a, b) => a[1].d3 - b[1].d3);
  return html`<div class="cd"><header>${I('users', 16)}<b>${MIS[m].name}</b><em>11 人</em></header>${list.slice(0, 5).map(([x, k]) => html`<${Row} onClick=${() => go('t/student/' + x.id)}><${Av} n=${x.name[0]} /><span class="g"><b>${x.name}</b></span><span class="mut num">${nameOf('a7')} ${pct(k.a7)}%</span><//>`)}<footer><${Btn} pri onClick=${() => go('t/probes')}>给他们选题<//></footer></div>`;
}
function PairCard({ id, one }) {
  const a = Q[id], b = Q[a.pair], [sel, setSel] = useState(null);
  return html`<div class="cd"><div class=${cx('qs', one && 'one')}>${(one ? [a] : [a, b]).map((q) => html`<div><${Tag} c=${q.kind === 'train' ? 'mid' : 'ok'}>${q.kind === 'train' ? '训练探针' : '测试探针'}<//><p class="stem"><${T} t=${q.stem} /></p>${one && q.opts.map((o, i) => html`<button type="button" class=${cx('op', sel !== null && (i === q.ans ? 'yes' : i === sel ? 'no' : ''))} onClick=${() => sel === null && setSel(i)}><i>${'ABCD'[i]}</i><${T} t=${o.t} /></button>`)}</div>`)}</div>${one ? sel !== null && html`<p class="why">${sel === a.ans ? '对了' : misName(a.opts[sel].m)}<br /><${T} t=${sel === a.ans ? a.why : a.hint} /></p>` : html`<footer><${Btn} pri onClick=${() => go('t/probes')}>放进今天<//></footer>`}</div>`;
}
const CARDS = {
  letter: LetterCard, plan: PlanCard, person: PersonCard, names: NamesCard, pair: PairCard,
  doc: ({ d }) => { const [open, setOpen] = useState(false); return html`<button type="button" class="cd dc" onClick=${() => setOpen(true)}><span class="pic"><${Cover} k=${d} /></span><span><b>${DOCS[d].t}</b><em>${DOCS[d].by}</em></span></button>${open && html`<${Drawer} title=${DOCS[d].t} close=${() => setOpen(false)}><${Doc} k=${d} /><//>`}`; },
  link: ({ to, h, p }) => html`<button type="button" class="cd lk" onClick=${() => go(to)}><span><b>${h}</b><em>${p}</em></span>${I('chev', 16)}</button>`,
  skill: ({ id }) => { const s = useStore(), k = SKILLS.find((x) => x.id === id), on = s.skills[id]; return html`<div class="cd"><header>${I('wrench', 16)}<b>${k.name}</b><em>${k.at}</em></header><p class="told">${k.say}</p><footer><${Btn} onClick=${() => go('t/forum')}>去论坛看<//><${Btn} pri disabled=${on} onClick=${() => { set((x) => ({ skills: { ...x.skills, [id]: true } })); toast('下次备课就会用上'); }}>${on ? '在用' : '用上'}<//></footer></div>`; },
  eq: ({ t }) => html`<div class="cd eq"><${T} t=${t} /></div>`,
  days: () => html`<div class="cd">${[['今晚', '去分母 两道短的', '先做最容易忘的'], ['明天', '验根 一道讲给妈妈听', '讲出来就记住了'], ['周六', '混着来 三道', '不提示是哪一类']].map(([d, a, b]) => html`<${Row}><span class="mut dn">${d}</span><span class="g"><b>${a}</b><p>${b}</p></span><span class="mut num">15 分</span><//>`)}</div>`,
  today: () => { const s = useStore(), p = progress(s); return html`<div class="cd person"><div class="pic"><${MiniSky} m=${mastery('lin', s)} mis=${{}} theme=${s.theme} /></div><div><b>${DAYS[3].head}</b><p>练习 ${p.did.length} / ${p.all.length}</p><${Btn} onClick=${() => go('p/today')}>看今天的信<//></div></div>`; },
  leave: () => { const s = useStore(); return html`<div class="cd"><header>${I('leave', 16)}<b>请假</b></header><${Row}><span class="mut dn">谁</span><span class="g">林知夏 八年级3班</span><//><${Row}><span class="mut dn">什么时候</span><span class="g">周五 上午</span><//><footer><${Btn} pri disabled=${!!s.absent} onClick=${() => { set({ absent: '周五 上午' }); toast('老师和教务都收到了'); }}>${s.absent ? '已提交' : '提交'}<//></footer></div>`; },
  sub: () => { const s = useStore(); return html`<div class="cd"><header>${I('leave', 16)}<b>方老师 周五</b><em>物理</em></header>${subsFor().map((x) => html`<${Row}><span class="mut dn">第${x.p}节</span><span class="g"><b>${x.cls}</b><p>${x.best[0].why}</p></span><${Av} n=${x.best[0].name[0]} /><span>${x.best[0].name}</span><//>`)}<footer><${Btn} onClick=${() => go('o/leave')}>自己挑<//><${Btn} pri disabled=${s.sub.done} onClick=${() => { set({ sub: { done: true, pick: {} } }); toast('三位老师都收到了'); }}>${s.sub.done ? '已安排' : '就这样安排'}<//></footer></div>`; },
};

// ---------------------------------------------------------------- a reply writes itself out once
function Reply({ m, role, chat, last }) {
  const fresh = live.has(m.id) && !still(), [n, setN] = useState(fresh ? 0 : m.t.length), [think, setThink] = useState(fresh), done = n >= m.t.length;
  useEffect(() => { if (!fresh) return; let h; const w = setTimeout(() => { setThink(false); h = setInterval(() => setN((x) => { if (x >= m.t.length) { clearInterval(h); live.delete(m.id); return x; } return x + 2; }), 26); }, 700); return () => { clearTimeout(w); clearInterval(h); }; }, []);
  const C = m.card && CARDS[m.card.k];
  return html`<div class="msg a">${think ? html`<p class="think"><i></i><i></i><i></i></p>` : m.t.slice(0, n).split('\n\n').map((p) => html`<p>${p}</p>`)}${done && C && html`<div class="cdw"><${C} ...${m.card} /></div>`}${done && last && m.next && html`<div class="nx">${m.next.map((x) => html`<${Btn} sm onClick=${() => start(role, x, { chat })}>${x}<//>`)}</div>`}</div>`;
}
export function Chat({ role, id }) {
  const s = useStore(), all = chatsOf(role, s), c = all.find((x) => x.id === id), end = useRef(null), ms = c ? messages(c) : [];
  useEffect(() => { const el = end.current?.closest('.sc'); if (!el) return; let stop = false; const f = () => { if (stop) return; el.scrollTop = el.scrollHeight; if (live.size) requestAnimationFrame(f); }; f(); const h = setTimeout(f, 60), off = (e) => { if (e.deltaY < 0) stop = true; }; el.addEventListener('wheel', off, { passive: true }); return () => { stop = true; clearTimeout(h); el.removeEventListener('wheel', off); }; }, [ms.length, id]);
  if (!id || !c) return html`<${Top} title="对话" /><div class="pg nar"><h1 class="big">${{ t: '今天想从哪里开始', s: '哪里没想明白', p: '想聊聊孩子的什么', o: '要安排什么' }[role]}</h1><div class="rows">${all.map((x) => html`<${Row} onClick=${() => go(`${role}/chat/${x.id}`)}><span class="mut">${I('chat', 17)}</span><span class="g"><b>${x.title}</b></span>${I('chev', 15)}<//>`)}</div></div>`;
  return html`<${Top} title=${c.title} /><div class="pg talk">${ms.map((m, i) => (m.me ? html`<div class="msg me" key=${i}><p>${m.t}</p></div>` : html`<${Reply} key=${m.id || i} m=${m} role=${role} chat=${c.id} last=${i === ms.length - 1} />`))}<div ref=${end}></div></div>`;
}

// ---------------------------------------------------------------- the workshop
const FIT = { t: ['备课', '测评', '沟通'], s: ['测评', '备课'], p: ['沟通'], o: ['沟通', '测评'] };
export function Workshop({ role }) {
  const [open, setOpen] = useState('');
  return html`<${Top} title="工坊" /><div class="pg ws"><h1 class="big">想做点什么</h1><${Composer} role=${role} />${FIT[role].map((g) => html`<section class="sec"><${Head} h=${g} /><div class="cards big4">${TOOLS.filter((t) => t[2] === g && !(role === 's' && ['rubric', 'plan', 'paper'].includes(t[0]))).map(([k, n, , p]) => html`<button type="button" class="card" key=${k} onClick=${() => setOpen(k)}><span class="pic"><${Cover} k=${k} /></span><b>${n}</b><p>${p}</p></button>`)}</div></section>`)}</div>
    ${open && html`<${Drawer} title=${TOOLS.find((t) => t[0] === open)[1]} close=${() => setOpen('')} foot=${role === 't' && html`<${Btn} pri onClick=${() => { setOpen(''); start('t', `照这个给八年级3班做一份${TOOLS.find((t) => t[0] === open)[1]}`); }}>照这个做一份<//>`}><${Doc} k=${open} /><//>`}`;
}

// ---------------------------------------------------------------- shared Skills
export function Forum({ role }) {
  const s = useStore(), [f, setF] = useState('all'), on = (k) => s.skills[k.id] ?? !!k.on, list = SKILLS.filter((k) => (!k.draft || s.skills[k.id] !== undefined) && (f === 'all' || (f === 'on' ? on(k) : k.mine)));
  return html`<${Top} title="论坛" /><div class="pg"><div class="bar1"><${Seg} items=${[['all', '全部'], ['on', '在用'], ['mine', '我写的']]} on=${f} pick=${setF} label="看哪些" /><${Btn} pri icon="plus" onClick=${() => start(role, '把我讲增根的办法写成一个 Skill')}>写一个<//></div><div class="skills">${list.map((k) => html`<article key=${k.id}><h3>${k.name}</h3><p class="by">${k.by} ${k.at}</p><p>${k.say}</p><footer><span class="mut num">${(k.n + (on(k) && !k.on ? 1 : 0)).toLocaleString()} 人在用</span><${Btn} sm on=${on(k)} icon=${on(k) ? 'check' : 'plus'} onClick=${() => { set((x) => ({ skills: { ...x.skills, [k.id]: !on(k) } })); toast(on(k) ? '不再使用' : '下次对话就会用上'); }}>${on(k) ? '在用' : '用上'}<//></footer></article>`)}</div></div>`;
}
