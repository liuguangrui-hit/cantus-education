import { html, useState, useEffect, useRef, I, Ib, Btn, Seg, Head, Tag, cx, go, still } from './ui.js';
import { useStore, mastery, misOf } from './store.js';
import { Scene } from './scene.js';
import { MiniSky } from './sky.js';
import { Composer, ROLES, NAV, theme } from './frame.js';

export function Home() {
  const s = useStore(), [r, setR] = useState('');
  useEffect(() => { document.body.classList.add('at-home'); return () => document.body.classList.remove('at-home'); }, []);
  return html`<div class="hm"><header><span class="brand">${I('logo', 22)}<b>Cantus Education</b></span><span class="sp"></span><${Btn} onClick=${() => go('map')}>系统全景<//><${Ib} k=${s.theme === 'dark' ? 'sun' : 'moon'} label=${s.theme === 'dark' ? '浅色' : '深色'} onClick=${theme} /></header>
    <div class="hm-s"><${Scene} role=${r || 'home'} /></div>
    <div class="hm-b"><h1>你来定调<span></span>我来演奏</h1><div class="hm-r"><${Seg} items=${ROLES} on=${r} pick=${setR} label="身份" /><${Btn} pri onClick=${() => go(`${r || 't'}/${NAV[r || 't'][0][0]}`)}>${`进入${{ t: '老师', s: '学生', p: '家长', o: '教务' }[r || 't']}端`}<//></div><${Composer} key=${r || 't'} role=${r || 't'} /></div></div>`;
}

const LOOP = [
  ['画像', '每答一题 就动一点', '32 个知识点 15 种误解 都有来处 学生能看 也能说不对', 's/sky', '学生'], ['备课', '按这个班卡住的地方 写好整节课', '补漏 巩固 拔高 老师定一个调 45 分钟跟着变', 't/today', '老师'], ['课堂', '36 个座位 一眼看清谁没跟上', '一道题收上来 立刻知道该不该往下讲', 't/class', '老师'],
  ['探针', '训练一道 测试一道 成对出现', '误解 遗忘 难度 信息量 四个理由选出今天最该做的', 't/probes', '老师'], ['批阅', '先看错在哪一步 再给分', '跟着错的只扣一次 拿不准的留给老师', 't/probes/mark', '老师'], ['家里', '每天一封信', '只写看得见的事 不写名次 在家看到的也会回到课堂', 'p/today', '家长'], ['教务', '让每个人都在该在的地方', '排课 代课 作业总量 全年级一起看', 'o/table', '教务'],
];
const ALL = [['学生', 's', [['今日练习', 'today'], ['知识星空', 'sky'], ['错因本', 'wrong'], ['引导式问答', 'chat'], ['讲给我听', 'today']]], ['老师', 't', [['每日上课建议', 'today'], ['学生画像', 'students'], ['怎么教每个人', 'student/lin'], ['训练与测试探针', 'probes'], ['题库与标签', 'probes/bank'], ['手写批阅', 'probes/mark'], ['实时课堂', 'class'], ['老师画像', 'me'], ['教案课件工坊', 'workshop']]], ['家长', 'p', [['每日一封信', 'today'], ['成长曲线', 'grow'], ['和老师说话', 'talk'], ['请假 约见面', 'talk'], ['中英双语', 'today']]], ['教务', 'o', [['自动排课', 'table'], ['调课查冲突', 'table'], ['代课推荐', 'leave'], ['作业总量', 'school'], ['老师课时', 'school']]]];
export function MapPage() {
  const s = useStore(), [on, setOn] = useState(0), [hold, setHold] = useState(false), N = LOOP.length, at = (i) => { const a = -Math.PI / 2 + i / N * Math.PI * 2; return [50 + Math.cos(a) * 41, 50 + Math.sin(a) * 41]; }, l = LOOP[on];
  useEffect(() => { if (hold || still()) return; const h = setInterval(() => setOn((x) => (x + 1) % N), 2600); return () => clearInterval(h); }, [hold]);
  return html`<div class="mp"><header><button type="button" class="brand" onClick=${() => { location.hash = '#/'; }}>${I('logo', 22)}<b>Cantus Education</b></button><span class="sp"></span><${Ib} k=${s.theme === 'dark' ? 'sun' : 'moon'} label=${s.theme === 'dark' ? '浅色' : '深色'} onClick=${theme} /></header>
    <div class="mp-t"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="41" fill="none" stroke="var(--line2)" stroke-width=".3" /><circle class="go" cx="50" cy="50" r="41" fill="none" stroke="var(--blue)" stroke-width=".7" stroke-linecap="round" stroke-dasharray=${`${257.600 / N} 257.600`} style=${`transform:rotate(${-90 + on * 360 / N}deg)`} /></svg><div class="ring-c pic"><${MiniSky} m=${mastery('lin', s)} mis=${misOf('lin', s)} theme=${s.theme} /></div>${LOOP.map(([n], i) => { const [x, y] = at(i); return html`<button type="button" class=${i === on ? 'on' : ''} style=${`left:${x}%;top:${y}%`} onMouseEnter=${() => { setOn(i); setHold(true); }} onClick=${() => { setOn(i); setHold(true); }}>${n}</button>`; })}</div>
      <div class="mp-w" key=${on}><p class="eye">${l[4]}</p><h1>${l[1]}</h1><p>${l[2]}</p><${Btn} pri cls="lg" onClick=${() => go(l[3])}>去看看<//></div></div>
    <div class="mp-a">${ALL.map(([n, r, list]) => html`<section><h2>${n}</h2>${list.map(([t, to]) => html`<button type="button" onClick=${() => go(`${r}/${to}`)}>${t}${I('chev', 14)}</button>`)}</section>`)}</div></div>`;
}
