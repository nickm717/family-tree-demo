import { P, ROOT } from './state.js';
import { el, relation, years, yr } from './helpers.js';
import { current, go, isPhone, isProfileOpen, onRoute, openPerson, profileInset, reducedMotion } from './nav.js';
import { FAN } from './fan.js';
import { fanLayout, tint } from './fan-layout.js';
import { fanName } from './names.js';
import { marks } from './depth-years.js';
import { family, middle, toward } from './depth-layout.js';

// A trial version of the fan, at #tree/depth. Choosing someone tips the fan away and stands the whole family up in its place:
// the past at the back, as far away as the years between births, and each generation side by side as in the fan.
// Whoever is being read is full size in the middle. Dragging moves through the space: down and up through time, sideways to other lines.
// A phone shows only that person, their parents behind and their child in front, and is swiped down and up one person at a time.
const view = document.getElementById('v-fan');
const CELLS = fanLayout(P, ROOT, { shape: 'full', side: null, maxGen: 99, r0: 76, rMax: 1180 }).cells;
const F = family(CELLS, ROOT, (id) => yr(P[id].b)), everyone = [...F.people.values()];
const pathOf = (id) => everyone.find((p) => p.id === id)?.path ?? null; // the shortest line comes first

const room = el('div', 'dp'), stage = el('div', 'dp-stage'), say = el('p', 'sr'), map = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
const ctl = (text, onClick, cls = 'ctl') => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', onClick); return b; };
const back = ctl('‹ Back to the fan', () => go({ view: 'tree', layout: 'depth' }), 'ctl dp-back');
room.hidden = true; stage.tabIndex = 0; stage.setAttribute('role', 'group');
stage.setAttribute('aria-label', 'The family in 3D, by year of birth. Use the up and down arrow keys to move through time, and left and right to change line.');
say.setAttribute('role', 'status'); room.append(stage, back, map, say); view.append(room);

const RISE = 28, SMALL = 0.62, GLIDE = 420; // how far the eye looks down; how big the others are; ms to move
const turnOf = () => (isPhone() ? 12 : 30); // how far to the side it stands: flatter on a phone, for reading
const rad = Math.PI / 180, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), mix = (a, b, t) => a + (b - a) * t;
let here = null, trail = '', panels = null, decades = [], now = null, tall = 0, short = 0, raf = 0, leaving = 0, opened = 0;

const sizes = () => (isPhone() ? { w: 246, h: 240, year: 0 } : { w: 290, h: 330, year: 8.4 });
const size = () => { const s = sizes(); return { ...s, h: Math.max(s.h, tall) }; };

// ---------- what is in it ----------
const fact = (word, date, place) => { if (!date && !place) return null; const p = el('p', 'dp-fact'); p.append(el('b', null, word), ' ' + [date, place].filter(Boolean).join(', ')); return p; };
function panel({ path, id }) {
  const p = P[id], box = el('article', 'dp-panel'), inner = el('div', 'dp-in'), name = fanName(P, id), h = el('h3');
  box.classList.toggle('home', !path);
  box.style.setProperty('--tint', path ? tint(path.slice(0, 2), path.length) : 'var(--card)');
  h.append(name.first, name.first ? el('br') : '', name.last);
  inner.append(el('p', 'dp-rel', id === ROOT ? '' : relation(id)));
  [fact('Born', p.b, p.bp), fact('Died', p.d, p.dp)].forEach((f) => f && inner.append(f));
  const more = el('div', 'dp-more'), about = ctl('More', () => openPerson(id), 'tb');
  about.setAttribute('aria-label', 'More about ' + p.name);
  more.append(about); inner.append(more); inner.inert = true;
  box.append(h, el('p', 'dp-years', years(p)), inner);
  box.addEventListener('click', (e) => { if (!dragged && !e.target.closest('button')) travel(path); });
  return { box, inner, link: path ? el('i', 'dp-link') : null };
}
function build() {
  const all = everyone.map((p) => p.year);
  decades = marks(Math.min(...all) - 9, Math.max(...all) + 9).map((year) => ({ year, rule: el('i', 'dp-rule'), sign: el('span', 'dp-sign', year) }));
  panels = new Map(everyone.map((p) => [p.path, panel(p)]));
  stage.append(...decades.flatMap((d) => [d.rule, d.sign]), ...[...panels.values()].map((p) => p.link).filter(Boolean));
  everyone.toSorted((a, b) => a.year - b.year).forEach((p) => stage.append(panels.get(p.path).box)); // they all face the same way, so the nearest is painted last
}
function measure() { // all as tall as the one with most to say
  room.style.setProperty('--w', sizes().w + 'px');
  room.classList.add('measuring');
  tall = Math.max(...[...panels.values()].map((p) => p.box.offsetHeight));
  room.classList.add('closed');
  short = Math.max(...[...panels.values()].map((p) => p.inner.offsetTop)) + 8; // a name and years, and no more
  room.classList.remove('measuring', 'closed');
  room.style.setProperty('--h', size().h + 'px');
}

// ---------- where everything stands ----------
// The whole room as seen while reading `path`: for each person { x, z, big, seen }
function scene(path) {
  if (isPhone()) return nearest(path);
  const s = size(), few = stage.clientHeight < 520, /* a phone on its side */ slot = s.w * SMALL * 1.1, gen = path.length, year = F.people.get(path).year, at = new Map();
  const middles = F.rows.map((_, g) => middle(F, path, g)), turn = turnOf() * rad;
  everyone.forEach((p) => {
    const off = p.at - middles[p.gen], z = (p.year - year) * s.year, big = p.path === path ? 1 : 0, line = path.startsWith(p.path);
    const dir = Math.sign(off) || (p.path.endsWith('f') ? -1 : 1);
    let x = off * slot;
    if (p.gen < gen) x = ((0.62 + 0.3 * (gen - p.gen - 1)) * s.w - z * Math.sin(turn)) / Math.cos(turn) + (line ? 0 : off * slot); // those who came after stand clear, in front to the right
    else if (p.gen === gen) x += big ? 0 : dir * s.w * 0.31; // room for the one being read
    else x += (p.gen === gen + 1 ? (dir < 0 ? -0.46 : 0.72) * s.w : 0) - Math.min(0, z) * Math.tan(turn) * 0.85; // parents to either side, and the past straight behind
    const across = x * Math.cos(turn) + z * Math.sin(turn), hides = z > 0 && p.gen >= gen && !big && Math.abs(across) < s.w * 0.6;
    let seen = big ? 1 : hides ? 0 : clamp(4.2 - Math.abs(off), 0, 1) * clamp(z > 0 ? 2 - z / 330 : 2.2 + z / 600, 0, 1);
    if ((p.gen < gen && !line) || (few && !isNear(p.path, path))) seen = 0;
    at.set(p.path, { x, z, big, k: big ? 1 : SMALL, seen });
  });
  return { year, at, past: s.year, since: s.year };
}
const isNear = (p, path) => p === path || p === path.slice(0, -1) || p.slice(0, -1) === path;
// On a phone generations stand a fixed way apart, so that parents are always in full above, and the child below
function nearest(path) {
  const s = size(), gen = path.length, at = new Map(), gap = s.h * 2.75, ahead = s.h * 0.74, tan = Math.tan(turnOf() * rad);
  const parents = everyone.filter((p) => p.gen === gen + 1 && p.path.startsWith(path)), k = parents.length > 2 ? 0.84 : 1.28, { year } = F.people.get(path);
  everyone.forEach((p) => {
    const by = p.gen - gen, i = parents.indexOf(p), big = p.path === path ? 1 : 0, child = by === -1 && path.startsWith(p.path);
    const side = i >= 0 ? (i - (parents.length - 1) / 2) * (s.w * k + 12) : big ? 0 : child ? s.w * 0.36 : Math.sign(p.at - middle(F, path, p.gen)) * s.w * 1.7;
    const z = by > 0 ? -gap * by : -ahead * by;
    at.set(p.path, { x: side - z * tan, z, big, k: big ? 1 : child ? 0.84 : k, seen: isNear(p.path, path) ? 1 : 0 });
  });
  const before = parents.length ? year - parents.reduce((n, p) => n + p.year, 0) / parents.length : 30, after = path ? F.people.get(path.slice(0, -1)).year - year : 30;
  return { year, at, past: gap / before, since: ahead / after };
}
const blend = (a, b, t) => ({ year: mix(a.year, b.year, t), past: mix(a.past, b.past, t), since: mix(a.since, b.since, t), at: new Map([...a.at].map(([k, p]) => { const q = b.at.get(k); return [k, { x: mix(p.x, q.x, t), z: mix(p.z, q.z, t), big: mix(p.big, q.big, t), k: mix(p.k, q.k, t), seen: mix(p.seen, q.seen, t) }]; })) });

const px = (n) => n.toFixed(1) + 'px';
function place(to) {
  now = to;
  const s = size(), inset = profileInset(), phone = isPhone(), wide = stage.clientWidth - inset.right;
  const tight = stage.clientHeight < 520, foot = s.h / 2; // a phone on its side
  const top = inset.bottom ? 60 : phone ? map.getBoundingClientRect().bottom + 8 : tight ? 84 : 170, low = stage.clientHeight - (inset.bottom ? inset.bottom + 14 : phone ? 72 : tight ? 92 : 146);
  const all = Math.min(1, (low - top) / (s.h * (phone ? 1.9 : 1.02)), phone ? wide / (s.w * 1.66) : 1), cx = wide * (phone ? 0.5 : 0.48), cy = phone ? (top + low) / 2 + s.h * 0.06 * all : low - s.h * 0.5 * all;
  const eye = `translate3d(${px(cx)}, ${px(cy)}, 0) scale(${all.toFixed(3)}) rotateX(${-RISE}deg) rotateY(${turnOf()}deg)`;
  stage.style.perspectiveOrigin = `${px(cx)} ${px(cy)}`;
  const show = (box, seen, transform) => { const off = seen < 0.02; box.style.visibility = off ? 'hidden' : ''; if (!off) { box.style.opacity = seen.toFixed(3); box.style.transform = transform; } };
  to.at.forEach((p, path) => {
    const { box, link } = panels.get(path), k = p.k, high = phone ? mix(short, s.h, p.big) : s.h, lean = phone ? 4 : 10;
    if (p.seen >= 0.02) { box.style.height = phone ? px(high) : ''; box.style.setProperty('--away', (1 - p.big).toFixed(2)); }
    show(box, p.seen, `${eye} translate3d(${px(p.x)}, ${px(foot - high * k / 2)}, ${px(p.z)}) rotateY(${(-lean * p.big).toFixed(2)}deg) rotateX(${(10 * p.big).toFixed(2)}deg) scale(${k.toFixed(3)}) translate(-50%, -50%)`);
    if (!link) return;
    // A line on the ground from each person to their child
    const c = to.at.get(path.slice(0, -1)), dx = c.x - p.x, dz = c.z - p.z;
    show(link, Math.min(p.seen, c.seen), `${eye} translate3d(${px(p.x)}, ${px(foot)}, ${px(p.z)}) rotateX(90deg) rotateZ(${(Math.atan2(dz, dx) / rad).toFixed(2)}deg) scaleX(${Math.hypot(dx, dz).toFixed(1)})`);
  });
  decades.forEach(({ year, rule, sign }) => {
    const z = (year - to.year) * (year > to.year ? to.since : to.past), seen = phone ? (year % 20 ? 0 : clamp(z > 0 ? 1.6 - z / 140 : 1.6 + z / 400, 0, 1)) : clamp(z > 0 ? 1.6 - z / 330 : 1.3 + z / 1100, 0, 1);
    show(rule, seen * 0.8, `${eye} translate3d(${px(-s.w * 2.6 - (phone ? z * Math.tan(turnOf() * rad) : 0))}, ${px(foot)}, ${px(z)}) rotateX(90deg)`);
    show(sign, seen, `${eye} translate3d(${px(-s.w * 0.5 - (phone ? 32 + z * Math.tan(turnOf() * rad) : 44))}, ${px(foot - 11)}, ${px(z)}) translate(-50%, -50%)`);
  });
}
// What changes once, as someone is reached, rather than on every frame
function settleOn(path) {
  here = path;
  if (!trail.startsWith(path)) trail = path;
  everyone.forEach((p) => {
    const { box, inner, link } = panels.get(p.path), on = p.path === path, line = path.startsWith(p.path), next = p.path.startsWith(path) && p.gen === path.length + 1;
    box.classList.toggle('on', on); inner.inert = !on;
    if (on) box.removeAttribute('role'); else box.setAttribute('role', 'button');
    box.classList.toggle('dim', !line && !next);
    link?.classList.toggle('strong', line || next);
  });
  map.querySelectorAll('path').forEach((w) => { w.classList.toggle('on', w.dataset.path === path); w.classList.toggle('line', path.startsWith(w.dataset.path)); });
  const p = P[F.people.get(path).id];
  say.textContent = [p.name, relation(F.people.get(path).id), years(p)].filter(Boolean).join(', ');
}

// ---------- moving ----------
function glide(to, ms = GLIDE) {
  cancelAnimationFrame(raf);
  if (reducedMotion() || document.hidden) { place(to); return; }
  const from = now, begin = performance.now();
  (function frame(t0) {
    const t = clamp((t0 - begin) / ms, 0, 1);
    place(t === 1 ? to : blend(from, to, 1 - (1 - t) ** 3));
    if (t < 1) raf = requestAnimationFrame(frame);
  })(begin);
}
function travel(path) {
  if (path === null) return;
  awake();
  const same = path === here;
  settleOn(path);
  glide(scene(path));
  if (!same) address();
}
const step = (dir) => travel(toward(F, here, dir, trail));
// The address follows, without adding a Back step for every move. An open profile follows too.
function address() {
  const { id } = F.people.get(here), r = current();
  go({ ...r, id, open: r.open ? 'p:' + id : undefined }, { replace: true, state: history.state });
}
const awake = () => { room.classList.remove('rising'); clearTimeout(opened); };

// ---------- opening and closing ----------
function show(route) {
  const path = route.id ? (F.people.get(here ?? '')?.id === route.id && here !== null ? here : FAN.chosen(route.id) ?? pathOf(route.id)) : null;
  if (path === null) { close(); return; }
  if (here !== null) { if (path !== here) { settleOn(path); glide(scene(path)); } else glide(scene(here)); return; }
  clearTimeout(leaving);
  if (!panels) build();
  room.hidden = false; room.classList.remove('rising');
  trail = path; settleOn(path); measure(); fold();
  stage.getBoundingClientRect(); // start from the fan
  room.classList.add('rising');
  view.classList.add('deep');
  FAN.asleep(true);
  place(scene(path));
  opened = setTimeout(awake, 720);
  stage.focus({ preventScroll: true });
}
// Before they stand up, and after they lie down again, the panels are wedges of the fan
function fold() {
  const s = size();
  panels.forEach(({ box }, path) => {
    const w = FAN.spot(path);
    box.style.visibility = ''; box.style.opacity = 0;
    box.style.transform = `translate3d(${px(w.x)}, ${px(w.y)}, 0) scale(1) rotateX(0deg) rotateY(0deg) translate3d(0px, 0px, 0px) rotateY(0deg) rotateX(0deg) scale(${(w.size / s.w).toFixed(3)}) translate(-50%, -50%)`;
  });
}
function close(at_once) {
  if (here === null) return;
  cancelAnimationFrame(raf); clearTimeout(opened);
  here = null; start = null; view.classList.remove('deep'); FAN.asleep(false);
  if (at_once) { room.hidden = true; return; }
  room.classList.add('rising'); fold();
  leaving = setTimeout(() => { room.hidden = true; room.classList.remove('rising'); }, 480);
}

// ---------- dragging: the room moves with the finger, and stops at whoever is nearest ----------
let start = null, dragged = false, turned = [0, 0], last = 0;
stage.addEventListener('pointerdown', (e) => { if ((e.pointerType === 'mouse' && e.button) || start) return; start = { x: e.clientX, y: e.clientY, id: e.pointerId, from: here, to: null, t: 0 }; dragged = false; });
stage.addEventListener('pointermove', (e) => {
  if (!start || start.id !== e.pointerId) return;
  const dx = e.clientX - start.x, dy = e.clientY - start.y;
  if (!dragged) {
    if (Math.hypot(dx, dy) < 7) return;
    dragged = true; stage.setPointerCapture(e.pointerId); awake(); cancelAnimationFrame(raf);
  }
  const phone = isPhone(), side = !phone && Math.abs(dx) > Math.abs(dy), reach = side ? 200 : 130;
  const to = toward(F, start.from, side ? (dx > 0 ? 'left' : 'right') : dy > 0 ? 'earlier' : 'later', trail), t = Math.min(1, Math.abs(side ? dx : dy) / reach);
  Object.assign(start, { to, t });
  if (to === null) { place(scene(start.from)); return; }
  if (t === 1 && !phone) { settleOn(to); place(scene(to)); Object.assign(start, { x: e.clientX, y: e.clientY, from: to, to: null, t: 0 }); return; } // and on to the next
  place(blend(scene(start.from), scene(to), t));
});
function up(e) {
  if (!start || start.id !== e.pointerId) return;
  const { from, to, t } = start; start = null;
  if (!dragged) return;
  setTimeout(() => { dragged = false; }); // after the click that ends a drag
  settleOn(to !== null && t > 0.22 && e.type === 'pointerup' ? to : from); // a short swipe is enough
  glide(scene(here), 260); address();
}
stage.addEventListener('pointerup', up);
stage.addEventListener('pointercancel', up);
room.addEventListener('wheel', (e) => {
  e.preventDefault(); e.stopPropagation();
  if (e.timeStamp - last > 160) turned = [0, 0];
  last = e.timeStamp;
  turned = [turned[0] + e.deltaX, turned[1] + e.deltaY];
  const side = Math.abs(turned[0]) > Math.abs(turned[1]), by = side ? turned[0] : turned[1];
  if (Math.abs(by) < 70) return;
  turned = [0, 0];
  if (side && isPhone()) return;
  step(side ? (by > 0 ? 'right' : 'left') : by < 0 ? 'earlier' : 'later');
}, { passive: false });
document.addEventListener('keydown', (e) => {
  if (here === null || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
  if (e.key === 'Escape' && !isProfileOpen()) { e.preventDefault(); go({ view: 'tree', layout: 'depth' }); return; }
  const dir = { ArrowUp: 'earlier', ArrowDown: 'later', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
  if (dir && room.contains(e.target)) { e.preventDefault(); step(dir); }
});

// ---------- the small fan: where you are, and a way to anywhere ----------
(function small() {
  const at = (r, deg) => [r * Math.sin(deg * rad), -r * Math.cos(deg * rad)].map((v) => v.toFixed(1)).join(' '), xs = [], ys = [];
  const wedge = (path, d) => { const w = document.createElementNS(map.namespaceURI, 'path'), t = document.createElementNS(map.namespaceURI, 'title'); w.setAttribute('d', d); w.dataset.path = path; w.style.fill = path ? tint(path.slice(0, 2), path.length) : 'var(--desk)'; t.textContent = P[F.people.get(path).id].name; w.append(t); map.append(w); };
  wedge('', 'M0 -70A70 70 0 1 1 -0.1 -70Z');
  CELLS.forEach((c) => {
    const big = c.a1 - c.a0 > 180 ? 1 : 0;
    wedge(c.path, `M${at(c.r0, c.a0)}L${at(c.r1, c.a0)}A${c.r1} ${c.r1} 0 ${big} 1 ${at(c.r1, c.a1)}L${at(c.r0, c.a1)}A${c.r0} ${c.r0} 0 ${big} 0 ${at(c.r0, c.a0)}Z`);
    for (let i = 0; i <= 4; i++) { const [x, y] = at(c.r1, mix(c.a0, c.a1, i / 4)).split(' ').map(Number); xs.push(x); ys.push(y); }
  });
  const x0 = Math.min(-80, ...xs), y0 = Math.min(-80, ...ys);
  map.setAttribute('viewBox', [x0 - 20, y0 - 20, Math.max(80, ...xs) - x0 + 40, Math.max(80, ...ys) - y0 + 40].map(Math.round).join(' '));
  map.setAttribute('class', 'dp-map'); map.setAttribute('aria-hidden', 'true'); // the arrow keys reach the same people
  map.addEventListener('click', (e) => { const w = e.target.closest('path'); if (w) travel(w.dataset.path); });
})();

const again = () => { if (here !== null && !view.hidden) { measure(); awake(); place(scene(here)); } };
new ResizeObserver(() => { if (now && !room.classList.contains('rising')) again(); }).observe(stage);
document.fonts?.addEventListener('loadingdone', again); // names wrap differently once their lettering arrives
onRoute((r) => { if (r.layout !== 'depth') close(true); });

export const DEPTH = { show };
