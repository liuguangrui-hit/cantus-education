// The conversations of the showcase: what each side asks, and the scripted answers with their cards.
import { go } from './ui.js';
import { get, set, progress, litCount, mastery, misOf, misName } from './store.js';
import { STUDENTS, ST, TOOLS } from './data.js';

export const MODES = {
  t: [['prep', '备课', '教案 课件 作业'], ['know', '学情', '哪个学生 哪一步'], ['home', '家校', '写给家长的话']],
  s: [['ask', '引导', '只问你 不给答案'], ['tell', '讲解', '一步一步讲']],
  p: [['how', '问情况', '孩子今天怎么样'], ['with', '陪伴', '在家怎么帮']],
  o: [['plan', '排课', '调课 代课 教室'], ['look', '看全校', '出勤 作业 工作量']],
};
export const SAMPLES = {
  t: { ask: '说说这节课想怎么上', say: '明天的课慢一点 多留时间让他们自己说', skills: [['增根三问', '讲检验时用'], ['先听后讲', '每个新概念'], ['错因命名', '批阅时用']], add: [['课本页', 'img', '按这一页备一节课'], ['学生作业', 'file', '看看这份作业卡在哪'], ['上课录音', 'mic', '听听我昨天这节课']] },
  s: { ask: '哪里没想明白', say: '为什么算出来的 3 不能用', skills: [['先想再问', '每次提问前'], ['说给我听', '学完一个点']], add: [['拍一道题', 'img', '这道题我卡在第二步'], ['错题', 'wrong', '再给我一道和它像的']] },
  p: { ask: '想知道孩子的什么', say: '她这两天回家不太说话 是不是遇到什么事了', skills: [['报喜不报分', '每天的信'], ['晚饭聊两句', '聊什么']], add: [['在家看到的', 'eye', '她昨晚十一点才睡'], ['请假', 'leave', '明天上午想请半天假']] },
  o: { ask: '要安排什么', say: '周五物理方老师外出 帮我把课安排好', skills: [['排课规矩', '本校 11 条'], ['代课轮流', '每人每周不超过两节']], add: [['请假单', 'file', '周五方老师请假 谁来代课'], ['教室占用', 'office', '周三下午哪间教室空着']] },
};

const has = (t, ...w) => w.some((x) => t.includes(x));
const who = (t) => STUDENTS.find((x) => t.includes(x.name) || t.includes(x.name.slice(1)));
function reply(role, t, mode) {
  const s = get(), m = mastery('lin', s), pr = progress(s);
  if (has(t, 'Skill')) return { t: '我按你最近三次讲增根的录音整理了一下。你每次都是先让学生自己把数放回去，再说规则，所以我把这一步写成了它的核心。', card: { k: 'skill', id: 'k9' }, next: ['再短一点', '加一个例子'] };
  if (role === 't') {
    const st = who(t);
    const like = t.startsWith('照这个') && TOOLS.find((x) => t.endsWith(x[1])); if (like) return { t: `${like[1]}写好了。我用的是八年级3班这周的真实卡点，错例来自昨晚的作业，名字已经去掉。`, card: { k: 'doc', d: like[0] }, next: ['难度降一点', '换成五班用', '再出一份备用'] };
    if (has(t, '家长', '妈妈', '爸爸', '写信', '信')) return { t: `我按今天课上看得见的事写了一封，没有提分数和名次。${st && st.id !== 'lin' ? st.name : '知夏'}今天有一个很具体的进步，家长看了知道晚上可以聊什么。`, card: { k: 'letter' }, next: ['再短一点', '换成英文', '36 位家长一起写'] };
    const tool = TOOLS.find((x) => t.includes(x[1])); if (tool) return { t: `${tool[1]}写好了。我用的是八年级3班这周的真实卡点，错例来自昨晚的作业，名字已经去掉。`, card: { k: 'doc', d: tool[0] }, next: ['难度降一点', '换成五班用', '再出一份备用'] };
    if (st || has(t, '怎么教', '这个学生', '这孩子')) { const x = st || ST.lin, top = Object.entries(misOf(x.id, s)).sort((a, b) => b[1] - a[1])[0]; return { t: x.id === 'lin' ? '她不是不会算，是急着往下写。过去四周里，让她先讲一遍再动笔，后面那道测试题平均高 18 分。当众追问的两次反而都掉了。\n\n今天可以请她讲那道错例，讲完再练。' : `${x.name}现在有 ${litCount(x.m)} 个点已经稳了。${top ? `最近反复出现的是${misName(top[0])}，` : '最近一周没有新的误解，'}先从一道短题开始，看清是哪一步再讲。`, card: { k: 'person', id: x.id }, next: ['放进今天的课', '出三道给他练', '写给家长'] }; }
    if (has(t, '谁', '哪些', '名单', '卡')) return { t: '去分母这一步还有 11 个人漏乘，其中 4 个人是第三次。往前追，是七年级的方程去分母还没有稳。', card: { k: 'names', m: 'M1' }, next: ['给他们出一组题', '安排一次答疑'] };
    if (has(t, '题', '作业', '练')) return { t: '挑了一对。先做左边这道，过一会儿再做右边那道。两道长得不一样，考的是同一步，这样能看出是会了还是记住了。', card: { k: 'pair', id: 'T01' }, next: ['再难一点', '发给二组', '换成应用题'] };
    if (has(t, '录音', '昨天')) return { t: '昨天这节课你讲了 58% 的时间。有两次提问，问完一秒多就自己接了。其实 09:21 那次周予安已经抬头了。\n\n下周只改一件事就好，问完等满 3 秒。', card: { k: 'link', to: 't/me', h: '昨天的课', p: '每一段是谁在说话' }, next: ['明天提醒我', '和上周比一比'] };
    return { t: '可以。我把老师讲的时间减了 5 分钟，挪给学生说错例。练习没有动，收尾那道题也留着，这样下课前就知道讲通了没有。', card: { k: 'plan' }, next: ['再慢一点', '按五班再来一份', '写成教案'] };
  }
  if (role === 's') {
    if (has(t, '答案', '直接')) return { t: '答案我先替你留着。\n\n我们只看第一步。方程左边一共有几项？你数一数，再告诉我每一项都乘了没有。', next: ['两项', '三项', '我不确定'] };
    if (has(t, '复习', '考试', '计划')) return { t: '离周测还有三天，我按你最容易忘的顺序排了一下。每天 15 分钟就够，做不完也没关系，第二天我会重新排。', card: { k: 'days' }, next: ['周末不想学', '先做最难的'] };
    if (has(t, '两项')) return { t: '对，两项。那个 3 看起来和分母没关系，所以最容易被忘掉。\n\n现在你再写一次，两边同乘以后，3 变成了什么？', next: ['3 乘 x−1', '还是 3'] };
    if (has(t, '还是 3')) return { t: '我们拿数字试一下。让 x 等于 3，原来的方程左边是 1 加 3，也就是 4。两边都乘 2 以后，左边应该是几？', next: ['8', '5'] };
    if (has(t, '3 乘', '8')) return { t: '就是这样。刚才是你自己找到的，我只问了三句。\n\n要不要换一道长得不一样的，看看还记不记得？', card: { k: 'pair', id: 'E01', one: true }, next: ['好', '明天再说'] };
    if (has(t, '3 不能', '增根', '验根')) return { t: '先别急着记规则。你把 3 放回最开始的方程里，看看分母变成了多少？', card: { k: 'eq', t: '$\\frac{x}{x-3}=2+\\frac{3}{x-3}$' }, next: ['变成 0 了', '看不出来'] };
    if (has(t, '0')) return { t: '分母是 0 的式子没有意义，所以 3 不是这个方程的解。\n\n再往前想一步。3 是从哪里来的？我们两边同乘 x−3 的时候，其实悄悄答应了一件事，是什么？', next: ['x−3 不能是 0', '不知道'] };
    if (has(t, '不能是')) return { t: '说得很准。所以解完以后代回分母看一眼，就是在检查当初答应的那件事还算不算数。\n\n你可以把这句话讲给妈妈听，讲得出来就是真的懂了。', next: ['再来一道', '放进错题本'] };
    return { t: '我们一起看。你先告诉我，你已经写到哪一步了？写出来的部分是对的，我就不重复讲。', next: ['第一步就不会', '算出来了但不确定', '看不懂题'] };
  }
  if (role === 'p') {
    if (has(t, '请假', '半天')) return { t: '写好了，提交后陈老师和教务会同时看到。那天错过的内容，我会在晚上补成 10 分钟的版本。', card: { k: 'leave' } };
    if (has(t, '不说话', '情绪', '不高兴', '睡')) return { t: '这两天学校里没有看到特别的事。她在小组里说话是正常的，周三有一会儿有点急，是一道题卡住了，后来自己解开了。\n\n今晚可以先不问学习。问问她最近和谁一起吃午饭，她愿意说的时候自然会往下讲。', next: ['告诉陈老师', '这周都这样怎么办'] };
    if (has(t, '帮', '辅导', '不会教', '在家')) return { t: '不用会解题。她最有用的练习是讲给别人听，您只要听，听不懂的地方就说没听懂。她解释第二遍的时候，常常自己就发现哪里漏了。', next: ['今晚聊什么', '她不愿意讲怎么办'] };
    return { t: `她今天在走去分母这一步，课上第一个说出了错例漏在哪里。练习${pr.over ? '已经做完了' : pr.did.length ? `做了 ${pr.did.length} 道，还剩 ${pr.all.length - pr.did.length} 道` : '还没开始，一般在晚饭后做'}。`, card: { k: 'today' }, next: ['今晚聊什么', '她和以前比怎么样'] };
  }
  if (has(t, '请假', '代课', '外出', '方老师')) return { t: '方老师周五有 3 节课。我先排了有空的同科老师，再避开这周已经代过两节的人。三节都有人能接，不用调课。', card: { k: 'sub' }, next: ['换一位', '改成调课'] };
  if (has(t, '作业', '负担')) return { t: '八年级昨晚平均 77 分钟，在 90 分钟以内。只有 4 班到了 96 分钟，多出来的主要是数学和英语撞在同一天。', card: { k: 'link', to: 'o/school', h: '昨晚的作业', p: '六个班 各科分开看' }, next: ['让两位老师错开', '看上周'] };
  if (has(t, '教室', '空着')) return { t: '周三下午第 6 节到第 8 节，物理实验室和机房都空着。第 7 节数学组在教研，这个时段六个班都没有数学课。', card: { k: 'link', to: 'o/table', h: '课表', p: '全年级一起看' }, next: ['留给数学社', '看周四'] };
  return { t: '可以。先说清楚哪一条不能动，其他的我来挪。现在的课表没有冲突，改动会尽量少，受影响的老师会先收到消息。', card: { k: 'link', to: 'o/table', h: '课表', p: '改之前先看一眼' }, next: ['数学都放上午', '周五下午空出来'] };
}

const DEF = {
  t: [['分式方程的三种错法', '去分母这一步还有谁卡住'], ['给知夏妈妈的话', '写一段给知夏妈妈的话'], ['余小满怎么带', '余小满该怎么教']],
  s: [['为什么 3 不能用', '为什么算出来的 3 不能用'], ['周测前的三天', '离考试还有三天怎么复习']],
  p: [['今天怎么样', '她今天怎么样'], ['在家怎么帮她', '我不会教数学 在家怎么帮她']],
  o: [['周五方老师外出', '周五方老师外出 谁来代课'], ['作业多不多', '这周作业负担怎么样']],
};
export const chatsOf = (role, s = get()) => { const own = s.chats.filter((c) => c.role === role), ids = new Set(own.map((c) => c.id)); return [...own.slice().reverse(), ...DEF[role].map(([title, q], i) => ({ id: `${role}${i}`, role, title, q })).filter((c) => !ids.has(c.id))]; };
export const messages = (c) => c.msgs || [{ me: 1, t: c.q }, reply(c.role, c.q)];
export const live = new Set();
let n = 0;
export function start(role, text, { chat, mode } = {}) {
  const s = get(), old = chat && chatsOf(role, s).find((c) => c.id === chat), id = old ? old.id : 'n' + Date.now().toString(36) + n++;
  const a = { ...reply(role, text, mode), id: id + '-' + Date.now() }; live.add(a.id);
  const next = { id, role, title: old ? old.title : text.slice(0, 22), msgs: [...(old ? messages(old) : []), { me: 1, t: text }, a] };
  set({ chats: [...s.chats.filter((c) => c.id !== id), next] }); if (!old) go(`${role}/chat/${id}`);
}
