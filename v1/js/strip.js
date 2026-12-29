// A lesson as one strip: 45 minutes wide, a block per part, the clock underneath.
import { html, cx } from './ui.js';
import { BY } from './data.js';
const clock = (at, add) => { const [h, m] = at.split(':').map(Number), t = h * 60 + m + add; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
export function Strip({ plan, on, pick, small, at }) {
  let sum = 0; const cols = `grid-template-columns:${plan.map((x) => `minmax(0,${x.min}fr)`).join(' ')}`;
  return html`<div class=${cx('strip', small && 'small')}><div class="st-b" style=${cols}>${plan.map((x, i) => html`<button type="button" key=${i} tabindex=${small ? -1 : 0} class=${cx('by-' + x.by, i === on && 'on', x.min < 6 && 'thin')} aria-label=${`${x.n} ${x.min} 分钟`} data-tip=${`${x.n} ${x.min} 分钟`} onClick=${() => pick?.(i)}><b>${x.n}</b><em>${x.min}</em></button>`)}</div>
    ${at && html`<div class="st-t" style=${cols}>${plan.map((x, i) => { const t = sum; sum += x.min; return html`<span key=${i} class=${cx(i && x.min < 4 && plan[i - 1].min < 4 && 'hide', i && plan[i - 1].min < 6 && 'near')}>${clock(at, t)}</span>`; })}</div>`}</div>`;
}
export const Keys = () => html`<div class="legend">${Object.entries(BY).map(([k, t]) => html`<span><i class=${'by-' + k}></i>${t}</span>`)}</div>`;
