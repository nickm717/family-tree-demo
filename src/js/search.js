import { FAMILY } from '#family/index.js';
import { K, KIDS, KLINK, P, ROOT } from './state.js';
import { el, relation, years } from './helpers.js';
import { buildIndex, findPeople } from './search-index.js';
import { FAN } from './fan.js';
import { walk } from './fan-layout.js';
import { FC } from './chart.js';
import { current, go, openRef } from './nav.js';

// One search for everyone, in a small window over whatever is showing.
const box = document.getElementById('find'), q = document.getElementById('q'), list = document.getElementById('q-list'), msg = document.getElementById('q-msg');
const index = buildIndex({ P, K, KLINK, relation, years });
const inFan = walk(P);
let hits = [], act = 0;

function open() { if (!box.open) { q.value = ''; update(); box.showModal(); } q.focus(); }
function update() {
  hits = findPeople(index, q.value); act = 0;
  list.textContent = '';
  hits.forEach((h, i) => {
    const li = el('li'); li.id = 'q-' + i; li.setAttribute('role', 'option');
    li.append(el('span', 'fn', h.label), el('span', 'fs', h.sub));
    li.addEventListener('click', () => choose(h));
    list.append(li);
  });
  msg.textContent = !hits.length && q.value.trim() ? 'No one by that name yet.' : '';
  q.setAttribute('aria-expanded', String(!!hits.length));
  mark();
}
function mark() {
  [...list.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === act)));
  if (hits.length) { q.setAttribute('aria-activedescendant', 'q-' + act); list.children[act].scrollIntoView({ block: 'nearest' }); }
  else q.removeAttribute('aria-activedescendant');
}
function choose({ ref }) {
  box.close();
  const id = ref.slice(2), chart = { view: 'tree', layout: FAMILY.chart.slug };
  if (ref[0] === 'k') go(KIDS[id] ? { ...chart, id } : { ...chart, id: K[id].par, hl: id });
  else if (current().layout === 'chart' && FC.has(ref)) openRef(ref);
  else if (id === ROOT || inFan[id]) FAN.reveal(id);
  else {
    if (FC.has(ref) && current().layout !== 'chart') go({ view: 'tree', layout: 'chart' });
    openRef(ref);
  }
}

q.addEventListener('input', update);
q.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (hits.length) { act = (act + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; mark(); }
  } else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (hits[act]) choose(hits[act]); }
  // The browser would clear the box first; one press should close it
  else if (e.key === 'Escape') { e.preventDefault(); box.close(); }
});
box.addEventListener('keydown', (e) => e.stopPropagation()); // keys here are not for the view underneath
box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
document.getElementById('find-close').addEventListener('click', () => box.close());
document.getElementById('find-btn').addEventListener('click', open);
document.addEventListener('keydown', (e) => {
  const typing = e.target.closest?.('input, textarea, select');
  if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey)) { e.preventDefault(); open(); }
});
if (!/Mac|iPhone|iPad/.test(navigator.platform)) document.getElementById('find-key').textContent = 'Ctrl K';
