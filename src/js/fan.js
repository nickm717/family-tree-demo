import { FAMILY } from '#family/index.js';
import { P, ROOT } from './state.js';
import { relation, years, yr } from './helpers.js';
import { closeRef, current, go, isPhone, isProfileOpen, openPerson, profileInset, recentre, reducedMotion } from './nav.js';
import { deepen, fanLayout, keepInView, linePaths, neighbour, rootFor, tint, walk } from './fan-layout.js';
import { fitLabel } from './fan-label.js';
import { fanName } from './names.js';

// The fan chart. Wedges and names are drawn once per layout; zooming and dragging only move the group.
const $ = (id) => document.getElementById(id);
const view = $('v-fan'), svg = $('fan'), group = $('fan-move'), NS = 'http://www.w3.org/2000/svg';
const line = walk(P), MIN_TEXT = 10, MAX_ZOOM = 8;
const PHONE_ROOM = 252; // what a phone keeps clear: the heading above the fan and the tabs below it
const deepest = () => (isPhone() ? 5 : 99);

let root = null, side = 'm', cells = [], items = {}, picked = null, spot = '';
let W = 0, H = 0, fit = { x: 0, y: 0, k: 1 }, T = { ...fit }, drawn = T, bounds = null, raf = 0, rest = 0;

const node = (tag, attrs, parent) => {
  const n = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  parent?.append(n);
  return n;
};
const at = (r, deg) => { const t = deg * Math.PI / 180; return [r * Math.sin(t), -r * Math.cos(t)]; };
const xy = (r, deg) => at(r, deg).map((v) => v.toFixed(2)).join(' ');
function wedge(a0, a1, r0, r1) {
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M${xy(r0, a0)}L${xy(r1, a0)}A${r1} ${r1} 0 ${big} 1 ${xy(r1, a1)}L${xy(r0, a1)}` + (r0 ? `A${r0} ${r0} 0 ${big} 0 ${xy(r0, a0)}Z` : 'Z');
}

// ---------- drawing ----------
function draw(unfurl) {
  cancelAnimationFrame(raf);
  W = svg.clientWidth; H = svg.clientHeight;
  if (!W || !H) return;
  const focused = group.contains(document.activeElement) || document.activeElement === $('fan-home');
  const phone = isPhone();
  const quarter = phone ? (root === ROOT ? side : 'm') : null;
  svg.dataset.quarter = quarter ?? '';
  const plan = phone
    ? { shape: 'quarter', side: root === ROOT ? side : null, maxGen: 5, r0: 78, rMax: Math.max(230, Math.min(W - 10, H - PHONE_ROOM)) }
    : { shape: 'full', side: null, maxGen: 99, r0: 76, rMax: 1180 };
  const fan = fanLayout(P, root, plan);
  cells = fan.cells; items = {}; group.textContent = '';
  place(phone, quarter, fan.rMax);
  // Names near the middle stay readable even with the whole fan on a small laptop
  const size = phone ? 16 : Math.max(25, Math.min(34, 11.5 / fit.k));
  cells.forEach((c) => addWedge(c, size));
  addCentre(phone, quarter);
  heading(phone);
  T = { ...fit }; settle();
  spot = items[spot] ? spot : '';
  items[spot].g.setAttribute('tabindex', '0');
  if (focused) items[spot].g.focus({ preventScroll: true });
  paint();
  if (unfurl && cells.length && !reducedMotion() && !document.hidden) unfold();
  else group.classList.remove('opening');
}

function button(path, id, d, fill) {
  const g = node('g', { class: 'cell', role: 'button', tabindex: '-1', 'data-path': path }, group);
  g.setAttribute('aria-label', [P[id].name, id === ROOT ? '' : relation(id), years(P[id])].filter(Boolean).join(', '));
  const shape = node('path', { d }, g);
  shape.style.fill = fill;
  return (items[path] = { g, shape, id, fill });
}
function write(item, label) {
  const g = node('g', { class: 'name', transform: `translate(${label.x.toFixed(2)} ${label.y.toFixed(2)}) rotate(${label.rotate.toFixed(2)})` }, item.g);
  label.lines.forEach((t, i) => {
    const small = label.hasYears && i === label.lines.length - 1;
    const text = node('text', { y: ((i - (label.lines.length - 1) / 2) * 1.1 * label.font).toFixed(2), 'font-size': (label.font * (small ? 0.8 : 1)).toFixed(2) }, g);
    text.textContent = t;
  });
  item.name = g; item.font = label.font;
}
function addWedge(c, maxFont) {
  const item = button(c.path, c.id, wedge(c.a0, c.a1, c.r0, c.r1), tint(c.branch, c.gen));
  item.cell = c;
  item.strong = deepen(item.fill);
  const label = fitLabel(c, fanName(P, c.id), years(P[c.id]), maxFont, MIN_TEXT / fit.k);
  if (label) write(item, label);
}
function addCentre(phone, quarter) {
  const r = phone ? 74 : 72, name = fanName(P, root);
  const full = !phone, d = full ? `M0 ${-r}A${r} ${r} 0 1 1 -0.01 ${-r}Z` : wedge(quarter === 'f' ? -90 : 0, quarter === 'f' ? 0 : 90, 0, r);
  const item = button('', root, d, root === ROOT ? 'var(--card)' : tint(line[root]?.path.slice(0, 2), 0));
  item.g.classList.add('centre');
  const [x, y] = full ? [0, 0] : at(r * 0.56, quarter === 'f' ? -45 : 45);
  const lines = root === ROOT ? [FAMILY.name] : [name.first, ...name.last.split(' ')].filter(Boolean); // a double surname takes two lines
  const font = Math.min(full ? 30 : 19, lines.length > 2 ? (full ? 23 : 11) : 99, (full ? 122 : 56) / (0.5 * Math.max(...lines.map((l) => l.length))));
  write(item, { lines, font, rotate: 0, x, y, hasYears: false });
}

// ---------- fitting it on the screen ----------
function place(phone, quarter, rMax) {
  if (phone) {
    const spare = Math.max(0, H - PHONE_ROOM - rMax);
    fit = { x: quarter === 'f' ? W - 5 : 5, y: H - 92 - spare * 0.35, k: 1 };
  } else {
    const pts = cells.flatMap((c) => [at(c.r1, c.a0), at(c.r1, c.a1), at(c.r0, c.a0), at(c.r0, c.a1), at(c.r1, Math.max(c.a0, Math.min(c.a1, 0))), at(c.r1, Math.max(c.a0, Math.min(c.a1, -90))), at(c.r1, Math.max(c.a0, Math.min(c.a1, 90)))]);
    pts.push([-76, -76], [76, 76]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    bounds = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    const top = 76, bottom = 84;
    const k = Math.min(1.3, (W - 48) / (bounds.x1 - bounds.x0), (H - top - bottom) / (bounds.y1 - bounds.y0));
    const slack = H - top - bottom - k * (bounds.y1 - bounds.y0);
    fit = { k, x: W / 2 - k * (bounds.x0 + bounds.x1) / 2, y: H - bottom - k * bounds.y1 - slack / 2 };
  }
  const none = $('fan-none');
  none.hidden = cells.length > 0;
  none.style.top = fit.y - (phone ? 130 : 130 * fit.k) + 'px';
}
function heading(phone) {
  const home = root === ROOT, all = home ? line : walk(P, root);
  const ids = Object.keys(all).filter((i) => !all[i].path.includes('s') && (!home || all[i].path[0] === side)); // step-family are not ancestors
  const born = ids.map((i) => +yr(P[i].b)).filter(Boolean), n = ids.length;
  $('fan-title').textContent = home ? '' : Object.values(fanName(P, root)).filter(Boolean).join(' ') + '’s ancestors';
  $('fan-title').hidden = home; // the switch already names the side
  $('fan-sub').textContent = n ? `${n} ancestor${n === 1 ? '' : 's'}${born.length ? ', back to ' + Math.min(...born) : ''}` : '';
  $('fan-head').hidden = home && !phone;
  $('fan-home').hidden = home;
  $('fan-sides').hidden = !home || !phone;
  document.querySelectorAll('#fan-sides button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.side === side)));
}

// ---------- unfurling ----------
function unfold() {
  const begin = performance.now();
  group.classList.add('opening');
  (function frame(now) {
    const t = Math.min(1, Math.max(0, now - begin) / 1100), s = t === 1 ? 1 : 1 - (1 - t) ** 3;
    Object.values(items).forEach(({ cell: c, shape }) => { if (c) shape.setAttribute('d', wedge(c.a0 * s, c.a1 * s, c.r0, c.r1)); });
    if (t > 0.55) group.classList.remove('opening');
    if (t < 1) raf = requestAnimationFrame(frame);
  })(begin);
}

// ---------- moving ----------
// While it moves, the painted fan slides and scales as one picture, which keeps every frame quick; it is redrawn sharp once it stops.
function move(to, glide) {
  T = to;
  const k = T.k / drawn.k, x = T.x - drawn.x * k, y = T.y - drawn.y * k, soft = !!glide && !reducedMotion();
  svg.classList.toggle('glide', soft);
  svg.classList.add('moving');
  svg.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
  clearTimeout(rest);
  rest = setTimeout(settle, soft ? 470 : 140);
  buttons();
}
function settle() {
  clearTimeout(rest);
  drawn = T;
  svg.classList.remove('glide', 'moving');
  svg.style.transform = '';
  group.style.transform = `translate(${T.x}px, ${T.y}px) scale(${T.k})`;
  Object.values(items).forEach((i) => {
    if (!i.name) return;
    const off = i.font * T.k < MIN_TEXT;
    if (off !== i.off) { i.off = off; i.name.style.display = off ? 'none' : ''; }
  });
  buttons();
}
function buttons() {
  $('fan-out').disabled = T.k <= fit.k * 1.001;
  $('fan-in').disabled = T.k >= MAX_ZOOM;
}
function hold({ x, y, k }) { // keep part of the fan on screen
  if (!bounds) return { x, y, k };
  const mx = Math.min(W, H) * 0.3;
  return { k, x: Math.min(W - mx - k * bounds.x0, Math.max(mx - k * bounds.x1, x)), y: Math.min(H - mx - k * bounds.y0, Math.max(mx - k * bounds.y1, y)) };
}
function zoom(by, cx = W / 2, cy = H / 2, glide = false) {
  const k = Math.min(MAX_ZOOM, Math.max(fit.k, T.k * by));
  if (k === fit.k) { move(clear(fit), glide); return; }
  const f = k / T.k;
  move(hold({ k, x: cx - (cx - T.x) * f, y: cy - (cy - T.y) * f }), glide);
}
// Slide just far enough that the chosen person is not under the profile, the heading or the edge
const clear = (from) => (picked !== null && items[picked] && isProfileOpen() ? nudge(from, items[picked].cell) : from);
function nudge(from, c) {
  const phone = isPhone(), inset = profileInset();
  const point = c ? at((c.r0 + c.r1) / 2, (c.a0 + c.a1) / 2) : at(phone ? 42 : 0, svg.dataset.quarter === 'f' ? -45 : 45); // the centre has no cell
  const pad = Math.min(60, 20 + from.k * (c ? (c.r1 - c.r0) / 2 : 40));
  const box = phone
    ? { left: -Infinity, right: Infinity, top: $('fan-head').getBoundingClientRect().bottom, bottom: H - inset.bottom }
    : { left: 0, right: W - inset.right, top: 76, bottom: H };
  return keepInView(from, point, pad, box);
}

// ---------- choosing someone ----------
function paint() {
  const on = new Set(picked === null ? [] : [...linePaths(picked), '']);
  svg.classList.toggle('chosen', picked !== null);
  Object.entries(items).forEach(([path, i]) => {
    i.g.classList.toggle('on', on.has(path));
    if (path === picked) i.g.setAttribute('aria-current', 'true'); else i.g.removeAttribute('aria-current');
    i.shape.style.fill = on.has(path) && i.strong ? i.strong : i.fill;
  });
}
function choose(id) {
  if (!id) picked = null;
  else if (picked === null || items[picked]?.id !== id) picked = Object.keys(items).find((p) => items[p].id === id) ?? null;
  paint();
  move(clear(isPhone() ? { ...fit } : T), true);
}
function press(path) {
  const { id } = items[path];
  if (current().layout === 'depth') { picked = path; rove(path); go({ view: 'tree', layout: 'depth', id }); return; }
  picked = path; // someone who appears twice lights only the line that was pressed
  rove(path);
  if (current().open === 'p:' + id) choose(id); else openPerson(id);
}
function rove(path, focus) {
  items[spot]?.g.setAttribute('tabindex', '-1');
  spot = path;
  items[path].g.setAttribute('tabindex', '0');
  if (focus) items[path].g.focus({ preventScroll: true });
}

// ---------- pointer and keyboard ----------
const down = new Map();
let start = null, dragged = false;
svg.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button) return;
  down.set(e.pointerId, e);
  if (down.size === 1) { start = { x: e.clientX, y: e.clientY, T }; dragged = false; }
});
svg.addEventListener('pointermove', (e) => {
  if (!down.has(e.pointerId) || !start) return;
  const was = down.get(e.pointerId);
  down.set(e.pointerId, e);
  if (!dragged && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 5) return;
  if (!dragged) { dragged = true; if (!isPhone()) down.forEach((_, id) => svg.setPointerCapture(id)); }
  if (isPhone()) return;
  if (down.size === 1) move(hold({ k: T.k, x: T.x + e.clientX - was.clientX, y: T.y + e.clientY - was.clientY }));
  else if (down.size === 2) {
    const other = [...down.values()].find((o) => o.pointerId !== e.pointerId), box = view.getBoundingClientRect();
    const gap = (p) => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
    zoom(gap(e) / (gap(was) || 1), (e.clientX + other.clientX) / 2 - box.left, (e.clientY + other.clientY) / 2 - box.top);
  }
});
function up(e) {
  if (!down.delete(e.pointerId) || !start || down.size) return;
  const dx = e.clientX - start.x, dy = e.clientY - start.y;
  if (e.type === 'pointerup' && isPhone() && root === ROOT && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) turn(dx < 0 ? 'm' : 'f');
  start = null;
}
svg.addEventListener('pointerup', up);
svg.addEventListener('pointercancel', up);
svg.addEventListener('click', (e) => {
  if (dragged) { dragged = false; return; }
  const g = e.target.closest('.cell');
  if (g) press(g.dataset.path); else closeRef();
});
view.addEventListener('wheel', (e) => {
  if (isPhone() || (e.target !== view && !svg.contains(e.target))) return;
  e.preventDefault();
  const box = view.getBoundingClientRect(), px = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
  zoom(Math.exp(-Math.max(-60, Math.min(60, px)) * (e.ctrlKey ? 0.012 : 0.004)), e.clientX - box.left, e.clientY - box.top);
}, { passive: false });
svg.addEventListener('keydown', (e) => {
  const g = e.target.closest?.('.cell');
  if (!g || e.metaKey || e.ctrlKey || e.altKey) return;
  const dir = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
  if (dir) {
    e.preventDefault();
    const to = neighbour(cells, g.dataset.path, dir);
    if (to === null) return;
    rove(to, true);
    move(nudge(T, items[to].cell), true);
  } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(g.dataset.path); }
});
$('fan-in').addEventListener('click', () => zoom(1.5, W / 2, H / 2, true));
$('fan-out').addEventListener('click', () => zoom(1 / 1.5, W / 2, H / 2, true));
$('fan-whole').addEventListener('click', () => move({ ...fit }, true));
document.querySelectorAll('#fan-sides button').forEach((b) => b.addEventListener('click', () => turn(b.dataset.side)));

function turn(to) {
  if (to === side) return;
  side = to; picked = null;
  if (isProfileOpen()) closeRef();
  draw(true);
}

// ---------- the view ----------
function show(route, prev) {
  const deep = route.layout === 'depth', who = deep ? route.id : route.open?.[0] === 'p' ? route.open.slice(2) : null;
  if (who && isPhone() && !deep) {
    // A link made on a laptop can name someone past the phone's five generations
    const better = rootFor(P, who, deepest(), route.id);
    if (better !== route.id) { recentre(better); return; }
  }
  const from = root;
  let turned = false;
  root = deep ? ROOT : route.id;
  if (who && root === ROOT && line[who] && isPhone() && line[who].path[0] !== side) { side = line[who].path[0]; turned = true; }
  if (from !== root) { picked = null; spot = ''; }
  if (from !== root || turned || !cells.length || !['fan', 'depth'].includes(prev?.layout)) draw(from !== root || turned);
  // The profile hands focus back to what opened it; if that has gone, use the person it was about
  if (!who && prev?.open && document.activeElement === document.body) rove(items[picked] ? picked : spot, true);
  choose(who);
}
new ResizeObserver(() => {
  if (view.hidden || !root || (svg.clientWidth === W && svg.clientHeight === H)) return;
  draw(false); show(current());
}).observe(svg);

// Bring someone into view and open their profile
function reveal(id) {
  const r = current();
  if (r.layout === 'depth' && line[id]) { go({ view: 'tree', layout: 'depth', id }); return; }
  const from = r.layout === 'fan' ? r.id : ROOT, to = rootFor(P, id, deepest(), from);
  if (r.layout !== 'fan' || to !== r.id) go({ view: 'tree', layout: 'fan', id: to });
  openPerson(id);
}

// For the 3D version (depth.js): where someone's wedge is on the screen, and whether the fan is out of use beneath it
function spotOf(path) {
  const c = items[path]?.cell, [x, y] = c ? at((c.r0 + c.r1) / 2, (c.a0 + c.a1) / 2) : [0, 0];
  return { x: T.x + x * T.k, y: T.y + y * T.k, size: Math.max(40, (c ? c.r1 - c.r0 : 100) * T.k) };
}
function asleep(on) {
  svg.parentElement.inert = on;
  if (!on) rove(items[picked] ? picked : spot, !view.hidden);
}

const FAN = { show, reveal, spot: spotOf, asleep, chosen: (id) => (items[picked]?.id === id ? picked : null) };
export { FAN };
