import { FAMILY } from '#family/index.js';
import { ARTIFACTS, KLINK, MD, P, ROOT } from './state.js';
import { el, refBtn, refSub } from './helpers.js';
import { card, KIND, SIDE_WORDS, SIDES_OF, washFor } from './artifacts.js';
import { href } from './nav.js';
import { STORIES, washOf } from './stories.js';
import { decades, timeline } from './timeline-items.js';

// The years from the oldest birth to the home person. On a laptop her father's side is left of the line and her mother's right, as in the fan.
const view = document.getElementById('v-timeline'), line = document.getElementById('tl'), rail = document.getElementById('tl-rail');
let drawn, marks = [], pin = null;

const VERB = { b: 'Born in ', d: 'Died in ' };
function event(e) {
  const li = el('li', 'tl-event'), place = MD.places[e.place][0], label = e.label && e.label[0].toUpperCase() + e.label.slice(1);
  li.dataset.type = e.type;
  li.style.setProperty('--wash', e.ref === 'p:' + ROOT ? 'var(--moss)' : washFor([e.ref], 0));
  li.append(refBtn(e.ref), el('span', 'meta', VERB[e.type] ? VERB[e.type] + place : label ? `${label}, ${place}` : 'Lived in ' + place));
  const kin = refSub(e.ref);
  if (kin.startsWith('child of')) li.append(el('span', 'meta', kin[0].toUpperCase() + kin.slice(1)));
  return li;
}
function story(s) {
  const li = el('li'), a = el('a', 'tl-story'), t = el('span', 'art-title', s.title);
  a.href = href({ view: 'stories', id: s.id });
  a.style.setProperty('--wash', washOf(s));
  a.append(el('span', 'art-kind', 'Story'), t);
  li.append(a);
  return li;
}
function artifact(item) {
  const li = el('li', 'tl-art'), a = card(item);
  // The year is already on the line
  a.querySelectorAll('.art-year').forEach((y) => { y.textContent = item.date === y.textContent ? '' : item.date; });
  li.append(a);
  return li;
}
const entry = (e) => (e.type === 'story' ? story(e.story) : e.type === 'artifact' ? artifact(e.item) : event(e));

function draw(r) {
  const groups = timeline({ artifacts: ARTIFACTS, stories: STORIES, events: MD.events, P, klink: KLINK, sides: SIDES_OF, root: ROOT, all: r.mode === 'all', side: r.side });
  line.replaceChildren(...groups.map((g) => {
    const li = el('li', 'tl-year'), h = el('h3', '', g.word ? g.word + ' ' : '');
    li.dataset.year = g.year;
    h.append(el('b', '', g.year)); li.append(h);
    ['f', 'm', 'fm'].forEach((side) => {
      const mine = g.entries.filter((e) => (e.side || 'fm') === side);
      if (!mine.length) return;
      const ul = el('ul', 'tl-side'); ul.dataset.side = side;
      ul.append(...mine.map(entry)); li.append(ul);
    });
    return li;
  }));
  line.classList.toggle('one', !!r.side);
  rail.hidden = !groups.length;
  if (!groups.length) { marks = []; rail.replaceChildren(); document.getElementById('tl-sub').textContent = 'Nothing dated yet.'; return; }
  document.getElementById('tl-sub').textContent = `From ${groups[0].year} to ${FAMILY.name}${SIDE_WORDS[r.side] ? ',' + SIDE_WORDS[r.side] : ''}. ` + (r.mode === 'all' ? 'Every dated birth, death and move, with the stories and artifacts among them.' : 'Stories, documents and records, each at its year.');

  marks = decades(groups);
  const most = Math.max(...marks.map((m) => m.count));
  rail.replaceChildren(...marks.map((m) => {
    const t = el('span', 'tl-tick'), bar = el('i');
    if (m.decade % 50 === 0) t.append(el('b', '', m.decade));
    bar.style.width = (m.count ? 5 + 15 * Math.sqrt(m.count / most) : 2) + 'px';
    t.append(bar);
    return t;
  }), el('output', 'tl-now'));
  rail.setAttribute('aria-valuemin', marks[0].decade); rail.setAttribute('aria-valuemax', marks.at(-1).decade);
}

// ---------- where we are ----------
const clear = () => (matchMedia('(max-width: 760px)').matches ? 126 : 100);
const years = () => [...line.children];
function yearHere() {
  const top = view.getBoundingClientRect().top + clear();
  return years().find((li) => li.getBoundingClientRect().bottom > top) || line.lastChild;
}
function goTo(year) {
  const li = years().find((x) => +x.dataset.year >= year) || line.lastChild;
  view.scrollTop += li.getBoundingClientRect().top - view.getBoundingClientRect().top - clear();
}
let now;
function mark() {
  if (!marks.length) return;
  const end = view.scrollTop + view.clientHeight >= view.scrollHeight - 2;
  now = pin ?? (end && view.scrollTop > 0 ? marks.at(-1).decade : Math.floor(+yearHere().dataset.year / 10) * 10);
  const i = marks.findIndex((m) => m.decade === now), { count } = marks[i];
  rail.setAttribute('aria-valuenow', now);
  rail.setAttribute('aria-valuetext', `${now}s, ${count} ${count === 1 ? 'entry' : 'entries'}`);
  [...rail.children].forEach((t, j) => { t.classList.toggle('on', j === i); t.classList.toggle('near', Math.abs(j - i) < 3); });
  const out = rail.querySelector('.tl-now');
  out.textContent = now + 's'; out.style.top = ((i + 0.5) / marks.length * 100) + '%';
}
// A decade near the end cannot reach the top of the window, so remember it was the one asked for until the page is scrolled again
function jump(decade) { pin = decade; goTo(decade); mark(); }
['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((t) => view.addEventListener(t, (e) => { if (!rail.contains(e.target)) pin = null; }, { passive: true }));
let waiting = false;
view.addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; if (!view.hidden) mark(); }); } }, { passive: true });

// ---------- the decade rail ----------
const full = () => marks.filter((m) => m.count).map((m) => m.decade);
function pick(e) {
  const box = rail.getBoundingClientRect(), i = Math.floor((e.clientY - box.top) / box.height * marks.length);
  const d = marks[Math.max(0, Math.min(marks.length - 1, i))].decade, to = full().find((x) => x >= d);
  if (to !== pin) jump(to);
}
rail.addEventListener('pointerdown', (e) => { if (e.button) return; rail.setPointerCapture(e.pointerId); rail.classList.add('held'); pick(e); });
rail.addEventListener('pointermove', (e) => { if (rail.hasPointerCapture(e.pointerId)) pick(e); });
['pointerup', 'pointercancel'].forEach((t) => rail.addEventListener(t, () => rail.classList.remove('held')));
rail.addEventListener('keydown', (e) => {
  const list = full(), i = list.indexOf(now), by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, PageDown: 5, PageUp: -5, Home: -Infinity, End: Infinity }[e.key];
  if (!by) return;
  e.preventDefault();
  jump(list[Math.max(0, Math.min(list.length - 1, i + by))]);
});

export function showTimeline(r, prev) {
  const key = (r.mode || '') + '/' + (r.side || ''), here = prev?.view === 'timeline';
  if (drawn !== key) {
    const year = here && marks.length && view.scrollTop > 0 ? +yearHere().dataset.year : null;
    draw(r); drawn = key; pin = null;
    // Changing what is shown keeps the year you were at
    view.scrollTop = 0;
    if (year && marks.length) goTo(year);
  }
  mark();
}
