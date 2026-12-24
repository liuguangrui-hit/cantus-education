import { html, useState, useEffect, useRef, I, Ib, Btn, Seg, Tag, Av, T, Head, Row, Box, Menu, cx, go, toast, useWide } from './ui.js';
import { useStore, set, mastery, litCount, progress } from './store.js';
import { Top } from './frame.js';
import { Sky, nameOf } from './sky.js';
import { DAYS, GROW, STONES, TALK0, SEEN, Q, K } from './data.js';

const EN = [
  { head: 'A little tired today, but she finished what mattered', cls: 'She put her hand up once in maths, to explain how to find a lowest common multiple.', told: 'She knows the rule for common denominators now. If she slows down, she gets it right.', talk: ['Which lesson went by the fastest today?', 'How does the lowest common multiple fit with what you learned? Teach me.'], tip: 'An early night will help more than another worksheet.' },
  { head: 'She has got the hang of common denominators', cls: 'She explained her method in her group, and two classmates fixed their work after listening.', told: 'She thinks most clearly when she is explaining to someone.', talk: ['Who did you help today?', 'How did you explain it?'], tip: 'Ask how she did it. No need to ask for a mark.' },
  { head: 'Stuck in the same place three times, then she found out why', cls: 'First lesson on fractional equations. She forgot to multiply one term, and found it herself before the bell.', told: 'Finding your own mistake is harder than getting it right.', talk: ['How did you spot the missing term?', 'How will you remind yourself next time?'], tip: 'No extra work tonight. A short chat before bed is enough.' },
  { head: 'Moving forward today, one step at a time', cls: 'She was the first to say which term had been missed in the worked example.', told: 'Let us get this step steady first. The harder ones can wait.', talk: ['How did you see what was wrong in that example?', 'If you had to write a tricky question, what would it be?'], tip: 'She talked a lot in class today. Let her tell you about it.' },
];
export function Today() {
  const s = useStore(), [d, setD] = useState(3), [en, setEn] = useState('zh'), p = progress(s), now = d === 3, x = { ...DAYS[d], ...(en === 'en' ? EN[d] : {}) }, m = mastery('lin', s), done = now ? [p.did.length, p.all.length] : x.done, lit = now && p.did.length ? [...new Set(p.did.map((q) => Q[q].k))] : x.lit, E = en === 'en';
  const head = now && p.over ? (E ? 'She worked through it on her own today' : '去分母这一步 她今天自己走通了') : x.head;
  return html`<${Top} title=${E ? 'Lin Zhixia' : '林知夏'}><${Seg} items=${[['zh', '中文'], ['en', 'English']]} on=${en} pick=${setEn} label="语言" /><//>
  <div class="pg fam"><${Seg} full items=${DAYS.map((q, i) => [i, q.d])} on=${d} pick=${setD} label="哪一天" />
    <div class="fam2"><article class="let" key=${d + en}><h1>${head}</h1><div class="pic"><${Sky} foot=${30} m=${m} names=${E ? [] : lit} today=${lit} /><p>${E ? `${litCount(m)} stars lit` : `已经点亮 ${litCount(m)} 颗`}</p></div>
        <h3>${E ? 'In class' : '课上'}</h3><p>${x.cls}</p><h3>${E ? 'Practice' : '练习'}</h3><p>${E ? (done[0] === 0 ? 'Not started yet. She usually does it after dinner.' : done[0] < done[1] ? `${done[0]} of ${done[1]} done so far.` : `All ${done[1]} finished, about ${x.focus} minutes of real focus.`) : done[0] === 0 ? '还没开始，她一般在晚饭后做。' : done[0] < done[1] ? `做了 ${done[0]} 道，${now ? '还剩' : '留下'} ${done[1] - done[0]} 道${now ? '。' : '，老师说可以不补。'}` : `${done[1]} 道都做完了，专心的时间大约 ${x.focus} 分钟。`}</p>${now && s.told && !E ? html`<p>她还录了一段讲解，把为什么也讲出来了。</p>` : ''}
        <h3>${E ? 'From Ms Chen' : '陈老师说'}</h3><p>${x.told}</p>${now && s.absent ? html`<h3>${E ? 'Leave' : '请假'}</h3><p>${E ? 'Received by the school.' : `${s.absent}的假已经批了，错过的内容会补成 10 分钟的版本。`}</p>` : ''}</article>
      <div class="fam-r"><section><${Head} h=${E ? 'Tonight' : '今晚聊一聊'} />${x.talk.map((t) => html`<p class="tk">${t}</p>`)}<p class="mut cap">${x.tip}</p></section>
        <section><${Head} h=${E ? 'Seen at home' : '在家看到的'} /><div class="wrap">${SEEN.map((t, i) => html`<${Box} on=${s.seen.includes(t)} set=${(v) => set((a) => ({ seen: v ? [...a.seen, t] : a.seen.filter((q) => q !== t), heard: false }))}>${E ? ['Up late', 'Talked about school', 'Felt lost', 'Finished fast', 'Feeling low', 'Wants a new way'][i] : t}<//>`)}</div><${Btn} cls="mt" pri=${!s.heard && s.seen.length > 0} disabled=${!s.seen.length || s.heard} onClick=${() => { set({ heard: true }); toast(E ? 'Ms Chen has it' : '陈老师收到了'); }}>${s.heard ? (E ? 'Sent' : '已告诉') : E ? 'Tell Ms Chen' : '告诉陈老师'}<//></section>
        <section><${Head} h=${E ? 'Tomorrow' : '明天'} />${(E ? [['Maths', 'A ruler and one question'], ['PE', 'Trainers'], ['Physics', 'Another teacher is covering']] : [['数学', '带直尺 和一个想问的问题'], ['体育', '穿运动鞋'], ['物理', s.sub.done ? '方老师外出 已有老师代课' : '方老师外出 正在安排']]).map(([a, b]) => html`<${Row}><span class="dn mut">${a}</span><span class="g">${b}</span><//>`)}</section></div></div></div>`;
}

export function Grow() {
  const s = useStore(), wide = useWide(), n = litCount(mastery('lin', s)), pts = GROW.map((x, i) => (i === GROW.length - 1 ? [x[0], n] : x)), W = wide ? 1064 : 640, H = wide ? 270 : 300, X = (i) => 26 + i * (W - 66) / (pts.length - 1), Y = (v) => H - 34 - (v - 8) / 18 * (H - 50), line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(p[1])}`).join('');
  const days = Array.from({ length: 35 }, (_, i) => (i > 31 ? -1 : [5, 12, 13, 20, 27].includes(i) ? 0 : [3, 9, 17, 23].includes(i) ? 1 : 2));
  return html`<${Top} title="成长" /><div class="pg"><header class="hero"><div><h1>十周里 她多点亮了 ${n - 11} 颗</h1></div></header>
    <div class="chart"><svg viewBox=${`0 0 ${W} ${H}`} role="img" aria-label="每周点亮的知识点">${[10, 15, 20, 25].map((v) => html`<g><line x1="26" x2=${W - 40} y1=${Y(v)} y2=${Y(v)} stroke="var(--line)" /><text x="0" y=${Y(v) + 4}>${v}</text></g>`)}<path d=${`${line}L${X(9)} ${H - 34}L${X(0)} ${H - 34}Z`} fill="var(--blue-t)" /><path d=${line} fill="none" stroke="var(--blue)" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round" />${pts.map((p, i) => html`<g>${i === 9 && html`<circle cx=${X(i)} cy=${Y(p[1])} r="5" fill="var(--blue)" stroke="var(--bg)" stroke-width="2.500" /><text x=${X(i) + 11} y=${Y(p[1]) + 5} class="v">${p[1]}</text>`}<text x=${X(i)} y=${H - 6} text-anchor="middle" class=${i % 3 ? 'alt' : ''}>${p[0]} 周</text><rect class="hit" x=${X(i) - 30} y="0" width="60" height=${H - 20} fill="transparent" data-tip=${`第 ${p[0]} 周 ${p[1]} 颗`} /></g>`)}</svg></div>
    <div class="two"><section class="sec"><${Head} h="第一次" />${STONES.map(([w, t, k]) => html`<${Row}><span class="dn mut num">${w}</span><span class="g"><b>${t}</b></span><${Tag}>${k}<//><//>`)}</section>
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
