import { FAMILY } from '#family/index.js';
import { P, ROOT } from './state.js';
import { el, relation, years, yr } from './helpers.js';
import { go, isPhone, isProfileOpen, onRoute, openPerson, profileInset } from './nav.js';
import { FAN } from './fan.js';
import { tint, walk } from './fan-layout.js';
import { fanName } from './names.js';
import { marks, yearsAlong } from './depth-years.js';

// A trial version of the fan, at #tree/depth. Choosing someone tips the fan away and stands the line down to
// them up as panels, one behind another, as far apart as the years between their births: the past is at the back, on the left.
const view = document.getElementById('v-fan'), line = walk(P);
const room = el('div', 'dp'), stage = el('div', 'dp-stage'), bar = el('div', 'dp-bar'), ways = el('div', 'dp-ways'), say = el('p', 'sr');
const ctl = (text, onClick, cls = 'ctl') => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', onClick); return b; };
const back = ctl('‹ Back to the fan', () => go({ view: 'tree', layout: 'depth' }), 'ctl dp-back');
const older = ctl('‹ Earlier', () => step(1)), younger = ctl('Later ›', () => step(-1));
room.hidden = true; stage.tabIndex = 0; stage.setAttribute('role', 'group');
stage.setAttribute('aria-label', 'One line of the family, by year of birth. Use the left and right arrow keys to move through it.');
say.setAttribute('role', 'status'); bar.append(ways, older, younger); ways.setAttribute('role', 'group'); ways.setAttribute('aria-label', 'Other lines from here'); room.append(stage, back, bar, say); view.append(room);

const RISE = 16, TURN = 38; // how far the eye looks down on the panels, and from the side
let shown = null, panels = [], signs = [], floor = null, at = 0, leaving = 0, tall = 0;

const size = () => { const s = sizes(); return { ...s, h: Math.max(s.h, tall) }; };
const sizes = () => (isPhone() ? { w: 240, h: 344, year: 5.4, x: 0.66, pull: 0.3, aside: 84 } : { w: Math.max(250, Math.min(330, innerHeight * 0.42)), h: Math.min(430, innerHeight * 0.55), year: 8.6, x: 0.5, pull: 0.42, aside: 46 });
// Every part has the same list of steps, so the browser can move smoothly from any one to any other
const put = (x, y, rise, turn, [px, py, pz], spin = 0, scale = 1, flat = 0, all = 1) => `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${all.toFixed(3)}) rotateX(${-rise}deg) rotateY(${turn}deg) translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, ${pz.toFixed(1)}px) rotateY(${spin}deg) rotateX(${flat}deg) scale(${scale.toFixed(3)})`;

// ---------- the panels ----------
const fact = (word, date, place) => { if (!date && !place) return null; const p = el('p', 'dp-fact'); p.append(el('b', null, word), ' ' + [date, place].filter(Boolean).join(', ')); return p; };
function panel(id, i) {
  const p = P[id], path = line[id]?.path ?? '', box = el('article', 'dp-panel'), inner = el('div', 'dp-in'), name = fanName(P, id);
  box.style.setProperty('--tint', path ? tint(path.slice(0, 2), path.length) : 'var(--card)');
  box.classList.toggle('home', !path);
  const h = el('h3'); h.append(name.first, name.first ? el('br') : '', name.last);
  inner.append(el('p', 'dp-rel', id === ROOT ? '' : relation(id)));
  [fact('Born', p.b, p.bp), fact('Died', p.d, p.dp)].forEach((f) => f && inner.append(f));
  const more = el('div', 'dp-more'); const about = ctl('More', () => openPerson(id), 'tb'); about.setAttribute('aria-label', 'More about ' + p.name); more.append(about);
  inner.append(more); box.append(h, el('p', 'dp-years', years(p)), inner);
  box.addEventListener('click', (e) => { if (!dragged && !e.target.closest('button')) focus(i); });
  return { id, box, inner, path };
}
function build(ids) {
  const births = yearsAlong(ids.map((id) => yr(P[id].b))), kept = new Map(panels.map((p) => [p.id, p]));
  stage.textContent = '';
  floor = el('div', 'dp-floor'); stage.append(floor);
  signs = marks(births.at(-1) - 8, births[0] + 6).map((y) => { const box = el('span', 'dp-sign', y); stage.append(box); return { y, box }; });
  panels = ids.map((id, i) => ({ ...panel(id, i), year: births[i], fresh: !kept.has(id) }));
  panels.toReversed().forEach((p) => stage.append(p.box)); // the nearest is painted last
}

// All the panels are as tall as the one with most to say
function measure() {
  room.style.setProperty('--w', sizes().w + 'px');
  room.classList.add('measuring');
  tall = Math.max(...panels.map((p) => p.box.offsetHeight));
  room.classList.remove('measuring');
}
// From whoever is being read to people off this line: their parents, and the other parent of their child
const parentsOf = (id) => (id ? [['father', P[id].f], ['mother', P[id].m], ['step-parent', FAMILY.step[id]]].filter(([, x]) => line[x]) : []);
function offer(i) {
  const here = panels[i].id, child = panels[i - 1]?.id, inLine = new Set(panels.map((p) => p.id));
  const all = [...parentsOf(child).map(([role, x]) => [`${fanName(P, child).first}’s ${role}`, x, '']), ...parentsOf(here).map(([role, x]) => [role[0].toUpperCase() + role.slice(1), x, '‹ '])];
  ways.replaceChildren(...all.filter(([, x]) => !inLine.has(x)).map(([role, x, mark]) => {
    const b = ctl('', () => go({ view: 'tree', layout: 'depth', id: x })); b.append(el('span', null, mark + role), el('b', null, fanName(P, x).first)); b.setAttribute('aria-label', `${role}: ${P[x].name}`);
    return b;
  }));
}

// ---------- where everything stands ----------
// `at` is the panel being read, counting back from the youngest; between two of them while it is dragged
function place() {
  const s = size(), n = Math.floor(at), part = at - n, y = panels[n].year + ((panels[n + 1]?.year ?? panels[n].year) - panels[n].year) * part;
  const inset = profileInset(), wide = stage.clientWidth - inset.right, high = stage.clientHeight - inset.bottom;
  // The panel being read fits between what is above and below it, and within the left edge
  const top = isPhone() && !inset.bottom ? 116 : 66, free = (inset.bottom ? high : room.offsetTop + bar.offsetTop) - top - 8, all = Math.min(1, free / (s.h * 1.14));
  const cx = Math.max(wide * s.x, 12 + s.w * 0.97 * all), cy = top + free * 0.5, ahead = Math.min(1, at) * s.w * 0.36; // leave room on the right for those who came after
  const depth = (year) => (year - y) * s.year;
  room.style.setProperty('--w', s.w + 'px'); room.style.setProperty('--h', s.h + 'px');
  stage.style.perspectiveOrigin = `${cx}px ${cy}px`;
  panels.forEach((p, i) => {
    const near = Math.max(0, 1 - Math.abs(i - at)), z = depth(p.year), on = i === Math.round(at);
    p.box.style.transform = put(cx - s.w / 2 - ahead * 0.5, cy - s.h / 2, RISE, TURN, [Math.max(0, Math.min(1, at - i)) * s.aside - near * Math.min(1, at) * s.w * s.pull, -near * 6, z], -near * 16, 1, 0, all);
    p.box.style.opacity = z > 0 ? Math.max(0, Math.min(1, 1.9 - z / 420)).toFixed(3) : Math.max(0.35, 1 + z / 2200).toFixed(3);
    p.box.style.pointerEvents = +p.box.style.opacity < 0.2 ? 'none' : '';
    p.box.classList.toggle('on', on); p.inner.inert = !on;
  });
  const left = -s.w * 0.5 - 60;
  signs.forEach(({ y: year, box }) => {
    const z = depth(year);
    box.style.transform = put(cx - 30 - ahead * 0.5, cy - 11, RISE, TURN, [left - 34, s.h / 2 - 11, z], 0, 1, 0, all);
    box.style.opacity = z > 330 ? 0 : Math.max(0.15, 1 - Math.abs(z) / 1500).toFixed(3);
  });
  const begin = Math.floor(panels.at(-1).year / 10) * 10 - 10, from = depth(begin);
  floor.style.height = depth(Math.min(panels[0].year + 10, y + 70)) - from + 'px'; // it stops short of the eye
  floor.style.setProperty('--decade', s.year * 10 + 'px');
  floor.style.transform = put(cx - ahead * 0.5, cy, RISE, TURN, [left, s.h / 2, from], 0, 1, 90, all);
  older.disabled = at >= panels.length - 1; younger.disabled = at <= 0;
}
// Before they stand up, and after they lie down again, the panels are wedges of the fan
function fold(list) {
  const s = size();
  list.forEach((p) => { const w = FAN.spot(p.path); p.box.style.transform = put(w.x - s.w / 2, w.y - s.h / 2, 0, 0, [0, 0, 0], 0, w.size / s.w); p.box.style.opacity = 0; });
}
function focus(i) {
  at = Math.max(0, Math.min(panels.length - 1, i));
  offer(at);
  place();
  const p = panels[at];
  say.textContent = [P[p.id].name, years(P[p.id])].join(', ');
}
const step = (by) => focus(Math.round(at) + by);

// ---------- opening and closing ----------
function show(route) {
  const id = line[route.id] ? route.id : null;
  if (!id) { close(); return; }
  if (shown === id) { place(); return; }
  clearTimeout(leaving);
  const first = shown === null, ids = [ROOT, ...line[id].chain.slice(1)], was = first ? -1 : ids.indexOf(panels[Math.round(at)].id);
  at = first ? 0 : was < 0 ? Math.min(Math.round(at), ids.length - 1) : was; // from where the eye already is
  shown = id; room.hidden = false;
  build(ids);
  room.classList.add('still'); measure();
  place(); fold(first ? panels : panels.filter((p) => p.fresh));
  stage.getBoundingClientRect(); // start from the fan
  room.classList.remove('still');
  view.classList.add('deep');
  FAN.asleep(true);
  panels.forEach((p, i) => p.box.style.setProperty('--wait', first ? i * 70 + 'ms' : '0ms'));
  focus(panels.length - 1);
  setTimeout(() => panels.forEach((p) => p.box.style.setProperty('--wait', '0ms')), 900);
  stage.focus({ preventScroll: true });
}
function close(now) {
  if (shown === null) return;
  shown = null; view.classList.remove('deep'); FAN.asleep(false);
  if (now) { room.hidden = true; stage.textContent = ''; return; }
  fold(panels);
  leaving = setTimeout(() => { room.hidden = true; stage.textContent = ''; }, 700);
}

// ---------- moving through it ----------
let start = null, dragged = false, turned = 0, last = 0;
stage.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button) return; start = { x: e.clientX, at, id: e.pointerId }; dragged = false; });
stage.addEventListener('pointermove', (e) => {
  if (!start || start.id !== e.pointerId) return;
  const dx = e.clientX - start.x;
  if (!dragged && Math.abs(dx) < 6) return;
  if (!dragged) { dragged = true; stage.setPointerCapture(e.pointerId); room.classList.add('still'); }
  at = Math.max(0, Math.min(panels.length - 1, start.at + dx / (isPhone() ? 170 : 260))); // pulling right brings the past closer
  place();
});
function up(e) {
  if (!start || start.id !== e.pointerId) return;
  const from = start.at; start = null;
  if (!dragged) return;
  room.classList.remove('still');
  const moved = at - from;
  focus(Math.abs(moved) > 0.18 && Math.abs(moved) < 0.5 ? from + Math.sign(moved) : Math.round(at)); // a short pull still turns one
  setTimeout(() => { dragged = false; }); // after the click that ends a drag
}
stage.addEventListener('pointerup', up);
stage.addEventListener('pointercancel', up);
room.addEventListener('wheel', (e) => {
  e.preventDefault(); e.stopPropagation();
  if (e.timeStamp - last > 200) turned = 0;
  last = e.timeStamp;
  turned += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (Math.abs(turned) > 60) { step(turned < 0 ? 1 : -1); turned = 0; last = e.timeStamp; }
}, { passive: false });
document.addEventListener('keydown', (e) => {
  if (shown === null || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
  if (e.key === 'Escape' && !isProfileOpen()) { e.preventDefault(); go({ view: 'tree', layout: 'depth' }); return; }
  const by = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
  if (by && room.contains(e.target)) { e.preventDefault(); step(by); }
});
new ResizeObserver(() => { if (shown !== null && !view.hidden) { measure(); place(); } }).observe(stage);
document.fonts?.ready.then(() => { if (shown !== null) { measure(); place(); } });
onRoute((r) => { if (r.layout !== 'depth') close(true); });

export const DEPTH = { show };
