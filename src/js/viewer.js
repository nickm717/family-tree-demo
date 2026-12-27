import { ARTIFACTS, SRC } from './state.js';
import { el, refBtn } from './helpers.js';
import { artifactsFor, bySide, KIND, label, picture, toRef } from './artifacts.js';
import { TOLD } from '#family/told.js';
import { artifactsIn } from './story-text.js';
import { closeItem, current, onRoute, openItem, reducedMotion } from './nav.js';

// One artifact, large on a dark background, over whatever page it was opened from.
const box = document.getElementById('viewer'), stage = document.getElementById('vw-stage'), text = document.getElementById('vw-text');
const prevBtn = document.getElementById('vw-prev'), nextBtn = document.getElementById('vw-next'), count = document.getElementById('vw-count');
let list = [], at = -1;

// The arrows follow what the item was opened from: someone's artifacts, the wall as it is filtered, or a story's records
function listFor(r) {
  const from = [
    /^[pk]:/.test(r.open || '') ? artifactsFor(r.open) : [],
    r.view === 'artifacts' || r.view === 'timeline' ? bySide(r.side) : [],
    r.view === 'stories' && TOLD[r.id] ? artifactsIn(TOLD[r.id]).map((id) => ARTIFACTS.find((a) => a.id === id)) : [],
  ];
  return from.find((l) => l.some((a) => a.id === r.item)) || ARTIFACTS;
}

function draw(a) {
  stage.replaceChildren(a.image ? picture(a, () => { if (a === list[at]) stage.replaceChildren(label(a)); }) : label(a));
  stage.style.transform = '';
  const title = el('h2', '', a.title), part = (name, ...nodes) => { const s = el('section'); s.append(el('h3', '', name), ...nodes); text.append(s); };
  title.id = 'vw-title'; title.tabIndex = -1;
  text.replaceChildren(title, el('p', 'vw-when', [a.date || 'Not dated', a.place].filter(Boolean).join(' · ')));
  // The label card already says what kind of thing it is
  if (a.image) text.append(el('p', 'vw-kind', KIND[a.kind]));
  if (a.says) part('What it says', el('p', '', a.says));
  if (a.matters) part('Why it matters', el('p', '', a.matters));
  if (a.people.length) { const row = el('div', 'vw-people'); row.append(...a.people.map((p) => refBtn(toRef(p), 'vw-btn'))); part(a.people.length === 1 ? 'Person' : 'People', row); }
  part('Source', ...a.src.filter((s) => SRC[s]).map((s) => { const p = el('p', 'vw-src'); p.innerHTML = SRC[s]; return p; }));
  const out = (label, url) => { const l = el('a', 'vw-btn', label); l.href = url; l.target = '_blank'; l.rel = 'noopener'; return l; };
  const links = el('div', 'vw-people');
  if (a.link) links.append(out(a.kind === 'headstone' ? 'See it on Find a Grave ›' : 'Find it online ›', a.link));
  if (a.image?.startsWith('/')) links.append(out('Open the scan on its own ›', a.image));
  if (links.children.length) text.append(links);
  text.scrollTop = 0; box.scrollTop = 0;
}

function show(r) {
  const was = at, open = box.open;
  list = listFor(r); at = list.findIndex((a) => a.id === r.item);
  draw(list[at]);
  prevBtn.setAttribute('aria-disabled', String(at === 0));
  nextBtn.setAttribute('aria-disabled', String(at === list.length - 1));
  count.replaceChildren(`${at + 1} of ${list.length}`, el('span', 'sr', ': ' + list[at].title));
  if (!open) { box.showModal(); document.getElementById('vw-title').focus({ preventScroll: true }); }
  else {
    // The title that had the focus has gone
    if (!box.contains(document.activeElement)) box.focus({ preventScroll: true });
    if (!reducedMotion()) stage.animate([{ transform: `translateX(${at > was ? 48 : -48}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' });
  }
}
function step(by) { const to = list[at + by]; if (to) openItem(to.id); return !!to; }

onRoute((r, prev) => {
  if (r.item) { if (r.item !== prev?.item || !box.open) show(r); return; }
  if (!box.open) return;
  box.close();
  // A profile opened from here could not take the focus while this lay over it
  if (r.open && r.open !== prev?.open) document.getElementById('dw-name')?.focus({ preventScroll: true });
});

prevBtn.addEventListener('click', () => step(-1));
nextBtn.addEventListener('click', () => step(1));
document.getElementById('vw-close').addEventListener('click', closeItem);
box.addEventListener('click', (e) => { if (e.target === box || e.target === stage) closeItem(); });
box.addEventListener('cancel', (e) => { e.preventDefault(); closeItem(); });
// Some browsers close a dialog on a second Escape whatever the page says
box.addEventListener('close', () => { if (current().item) closeItem(); });
box.addEventListener('keydown', (e) => {
  e.stopPropagation(); // keys here are not for the page underneath
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
});

// ---------- swiping ----------
let drag = null;
box.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') return;
  drag = e.isPrimary && (window.visualViewport?.scale ?? 1) < 1.05 ? { x: e.clientX, y: e.clientY, on: false } : null;
});
box.addEventListener('pointermove', (e) => {
  if (!drag || !e.isPrimary) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.on) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
    if (Math.abs(dx) < 10) return;
    drag.on = true;
  }
  stage.style.transform = `translateX(${list[at + (dx < 0 ? 1 : -1)] ? dx * 0.7 : dx * 0.2}px)`;
});
function drop(e) {
  if (!drag || !e.isPrimary) return;
  const d = drag, dx = e.clientX - d.x; drag = null;
  if (!d.on) return;
  if (e.type === 'pointercancel' || Math.abs(dx) < 50 || !step(dx < 0 ? 1 : -1)) stage.style.transform = '';
  // The click that ends a swipe should not press whatever is under the finger
  const eat = (c) => { c.preventDefault(); c.stopPropagation(); };
  window.addEventListener('click', eat, { capture: true, once: true });
  setTimeout(() => window.removeEventListener('click', eat, true), 50);
}
box.addEventListener('pointerup', drop);
box.addEventListener('pointercancel', drop);
