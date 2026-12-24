import { html, tips, useState, useEffect } from './ui.js';
import { render } from '../vendor/preact-htm.js';
import { Frame, NAV } from './frame.js';
import { Home, MapPage } from './home.js';
import * as Te from './teacher.js';
import * as St from './student.js';
import * as Pa from './parent.js';
import * as Of from './office.js';
import { Live } from './class.js';
import { Chat, Workshop, Forum } from './chat.js';

const PAGES = {
  t: { today: Te.Today, students: Te.Students, student: ({ sub }) => html`<${Te.Student} key=${sub} id=${sub} />`, probes: ({ sub, more }) => html`<${Te.Probes} tab=${sub} mis=${more} />`, me: Te.Me },
  s: { today: St.Today, sky: St.MySky, wrong: St.Wrong }, p: { today: Pa.Today, grow: Pa.Grow, talk: Pa.Talk }, o: { table: Of.Table, leave: Of.Leave, school: Of.School },
};
const parse = () => location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
function App() {
  const [h, setH] = useState(parse); useEffect(() => { const f = () => setH(parse()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const [role, page, sub, more] = h;
  if (role === 'map') return html`<${MapPage} />`;
  if (!NAV[role]) return html`<${Home} />`;
  if (role === 't' && page === 'class') return html`<${Live} />`;
  const p = page || NAV[role][0][0], One = PAGES[role][p];
  return html`<${Frame} role=${role} page=${p} sub=${sub}>${p === 'workshop' ? html`<${Workshop} key=${role} role=${role} />` : p === 'chat' ? html`<${Chat} key=${role + sub} role=${role} id=${sub} />` : p === 'forum' ? html`<${Forum} role=${role} />` : One ? html`<${One} key=${role + p} sub=${sub} more=${more} />` : html`<${Workshop} role=${role} />`}<//>`;
}
render(html`<${App} />`, document.getElementById('app')); tips();
