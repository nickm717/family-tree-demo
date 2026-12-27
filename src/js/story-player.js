import { FAMILY } from '#family/index.js';
import { ARTIFACTS, P, SRC } from './state.js';
import { el, personBtn, refBtn, refName, relation } from './helpers.js';
import { current, go, href, isPhone, isProfileOpen, openItem, reducedMotion } from './nav.js';
import { branches, tint } from './fan-layout.js';
import { KIND } from './artifacts.js';
import { initials } from './names.js';
import { STORIES } from './stories.js';
import { TOLD } from '#family/told.js';
import { parse } from './story-text.js';
import { drawing } from './story-art.js';
import { storyMap } from './story-map.js';
import { LIVE } from '#family/live.js';

// Tells a story scene by scene. The address says which scene (#stories/<id>/<scene>), so links and Back work;
// profiles and artifacts open over the scene and close back to it.
const box = document.getElementById('v-story'), home = branches(P);
const wash = (id, gen) => tint(home[id]?.branch, gen);
const button = (cls, text, onClick) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', onClick); return b; };
const link = (cls, text, to) => { const a = el('a', cls, text); a.href = to; return a; };

const stage = el('div', 'sp-stage'), mapBox = el('div', 'sp-map'), artBox = el('div', 'sp-art'), liveBox = el('div', 'sp-live'), scene = el('div', 'sp-scene');
const bar = el('div', 'sp-top'), steps = el('nav', 'sp-steps'), close = link('sp-close', null, href({ view: 'stories' })), name = el('p', 'sp-name');
const nav = el('div', 'sp-nav'), count = el('p', 'sp-count'), say = el('p', 'sr');
const back = button('ctl', '‹ Back', () => step(-1)), next = button('ctl go', 'Next ›', () => step(1));
steps.setAttribute('aria-label', 'Scenes'); close.setAttribute('aria-label', 'Close the story');
close.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
 say.setAttribute('role', 'status');
bar.append(steps, name, close); nav.append(back, count, next); stage.append(mapBox, artBox, liveBox);
box.append(stage, bar, scene, nav, say);
const map = storyMap(mapBox);

let story = null, at = -1, card = null;
const picks = {}; // what the reader chose, kept if they step back

// Which part of the window the words leave free, for the map and the then-and-now handle
function free() {
  const W = box.clientWidth, H = box.clientHeight, r = card.getBoundingClientRect(), o = box.getBoundingClientRect();
  if (narrow()) return { left: 46, right: W - 70, top: 118, bottom: Math.max(210, r.top - o.top - 34) };
  return { left: Math.min(r.right - o.left + 70, W * 0.6), right: W - 110, top: 130, bottom: H - 120 };
}
const narrow = isPhone;

// ---------- words ----------
function prose(text, tag = 'p') {
  const p = el(tag);
  parse(text).forEach((x) => {
    if (typeof x === 'string') { p.append(x); return; }
    const id = x.ref.slice(2);
    if (x.ref[0] === 'a') p.append(record(id, x.label));
    else if (x.ref[0] === 'p') p.append(personBtn(id, x.label));
    else { const b = refBtn(x.ref); if (x.label) b.textContent = x.label; p.append(b); }
  });
  return p;
}
// A link, not a button, so that long words wrap with the line
function record(id, label) {
  const a = link('lnk', label ?? ARTIFACTS.find((x) => x.id === id).title, href({ ...current(), item: id }));
  a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openItem(id); });
  return a;
}
function outside([label, url]) { const a = link('', label, url); a.target = '_blank'; a.rel = 'noopener'; return a; }
function history({ text, src }) {
  const n = el('aside', 'sp-history'), from = el('p', 'sp-from', src.length > 1 ? 'Sources: ' : 'Source: ');
  src.forEach((s, i) => { if (i) from.append('; '); from.append(outside(s)); });
  n.append(el('h3', '', 'The wider history'), el('p', '', text), from);
  return n;
}
function know({ src, unsure }) {
  const d = el('details', 'sp-know'), ul = el('ul');
  d.append(el('summary', '', 'How we know this'));
  if (unsure) { const p = prose(unsure); p.prepend(el('b', '', 'What is uncertain: ')); d.append(p); }
  src.forEach((s) => { const li = el('li'); li.innerHTML = SRC[s]; ul.append(li); });
  d.append(ul);
  return d;
}

// ---------- the visual beside the words ----------
const visuals = {
  record({ record: r }) {
    const a = ARTIFACTS.find((x) => x.id === r.artifact), doc = el('figure', 'sp-doc'), dl = el('dl');
    r.rows.forEach(([k, v], i) => { const row = el('div', i === r.mark ? 'marked' : ''), dd = el('dd'); dd.append(i === r.mark ? el('mark', '', v) : v); row.append(el('dt', '', k), dd); dl.append(row); });
    const cap = el('figcaption', '', 'What the record says, set out by us. It is not a picture of it.');
    doc.append(el('p', 'sp-doc-kind', KIND[a.kind]), el('h3', '', a.title), dl, cap, button('tb', 'Open the record ›', () => openItem(a.id)));
    return doc;
  },

  weigh({ weigh: w }) {
    const key = story.id + at, wrap = el('div', 'sp-weigh'), list = el('div', 'sp-choices'), out = el('div', 'sp-answer');
    out.setAttribute('role', 'status');
    const buttons = w.choices.map((c, i) => {
      const b = button('sp-choice', null, () => { picks[key] = i; reveal(); });
      b.append(el('span', 'sp-big', c.title), el('span', 'sp-src', c.from), el('span', '', c.says), el('span', 'sp-then', c.then));
      return b;
    });
    function reveal() {
      const pick = picks[key];
      if (pick == null) return;
      wrap.classList.add('shown');
      buttons.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === pick)); b.classList.toggle('best', i === w.best); });
      out.replaceChildren(el('h3', '', pick === w.best ? 'That is the one we use too.' : 'Look at the sums.'), prose(w.answer));
    }
    list.append(...buttons); wrap.append(list, out); reveal();
    return wrap;
  },

  house({ house }) {
    const wrap = el('div', 'sp-house'), front = el('div', 'sp-front'), info = el('div', 'sp-who');
    info.setAttribute('role', 'status');
    info.append(el('p', '', 'Seven windows, seven people.'));
    const windows = house.map((w, i) => {
      const b = button('sp-window', null, () => {
        b.classList.add('lit'); b.querySelector('span').textContent = w.name; b.setAttribute('aria-label', w.name);
        windows.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        const full = refBtn(w.ref, 'tb'); full.textContent = `About ${w.name} ›`; full.setAttribute('aria-label', 'About ' + refName(w.ref));
        info.replaceChildren(el('h3', '', w.name), el('p', '', w.note), full);
      });
      b.setAttribute('aria-label', `Window ${i + 1} of ${house.length}`); b.append(el('i'), el('span'));
      return b;
    });
    const row = (...x) => { const r = el('div', 'sp-floor'); r.append(...x); return r; };
    const door = el('i', 'sp-door');
    front.append(row(windows[0]), row(...windows.slice(1, 4)), row(...windows.slice(4, 5), door, ...windows.slice(5)));
    wrap.append(front, info);
    return wrap;
  },

  line({ line }) {
    const ol = el('ol', line.length > 8 ? 'sp-line long' : 'sp-line');
    line.forEach((ids, i) => {
      const li = el('li'), marks = el('span', 'sp-marks'), text = el('span');
      li.style.setProperty('--i', i);
      ids.forEach((id, j) => {
        const m = el('span', 'pf-mark', initials(P, id)); m.setAttribute('aria-hidden', 'true'); m.style.background = wash(id, line.length - i); marks.append(m);
        if (j) text.append(' and ');
        text.append(personBtn(id));
      });
      text.append(el('span', 'meta', ids[0] === FAMILY.home ? FAMILY.born : relation(ids[0]).replace(/, on (her|his|their) .*$/, '').replace(/(father|mother)$/, (w) => (ids.length > 1 ? 'parents' : w))));
      li.append(marks, text); ol.append(li);
    });
    return ol;
  },

  end({ open }) {
    const wrap = el('div', 'sp-end'), ul = el('ul', 'sp-open');
    open.filter((id) => P[id].open.length).forEach((id) => { const li = el('li'); li.append(personBtn(id), el('p', '', P[id].open[0])); ul.append(li); });
    const more = el('div', 'sp-more');
    more.append(...story.follow.map(([to, text]) => link('tb', text, to)));
    const then = STORIES[(STORIES.findIndex((s) => s.id === story.id) + 1) % STORIES.length], on = link('sp-next', null, href({ view: 'stories', id: then.id }));
    if (then.told.cover) { const art = el('img'); art.src = then.told.cover; art.alt = ''; on.append(art); } else on.innerHTML = drawing(then.art);
    on.firstElementChild.setAttribute('aria-hidden', 'true');
    const words = el('span'); words.append(el('span', 'meta', 'Next story'), el('b', '', then.title)); on.append(words);
    wrap.append(ul, more, on);
    return wrap;
  },
};

// ---------- the scene behind the words ----------
function setArt(s) {
  mapBox.hidden = s.kind !== 'map';
  stage.hidden = !isLive(s) && !['map', 'art', 'cover', 'then'].includes(s.kind);
  if (s.kind !== 'map') map.stop();
  setLive(s);
  const layers = [...artBox.children];
  const drawn = s.art && !isLive(s);
  if (drawn) {
    const layer = el('div', 'sp-layer');
    layer.innerHTML = drawing(s.art, { phone: narrow() });
    if (s.then) layer.append(thenAndNow(s));
    artBox.append(layer);
  }
  // The old drawing stays until the new one has faded in over it
  const drop = () => layers.forEach((l) => l.remove());
  if (drawn && layers.length && !reducedMotion()) setTimeout(drop, 700); else drop();
  if (s.kind === 'map') map.show({ ...s.map, view: (narrow() && s.map.phone) || s.map.view }, free);
}

// A painted scene that moves behind the words. Where it cannot run, the drawing stands in.
const live = {}, failed = new Set();
let webgl;
const isLive = (s) => !!s.live && !failed.has(s.live) && (webgl ??= !!document.createElement('canvas').getContext('webgl'));
const warmLive = (id) => (live[id] ??= LIVE[id]().then((make) => make(liveBox, { still: reducedMotion })));
const stopLive = () => Object.entries(live).forEach(([id, p]) => p.then((x) => { if (story?.scenes[at]?.live !== id) x.stop(); }, () => {}));
function setLive(s) {
  stopLive();
  liveBox.hidden = !isLive(s);
  if (liveBox.hidden) return;
  const fail = (e) => { console.error('The painted scene could not run.', e); failed.add(s.live); if (story?.scenes[at] === s) draw(null); };
  warmLive(s.live).then((x) => {
    if (story?.scenes[at] !== s) return;
    if (!x.canvas.isConnected) { liveBox.replaceChildren(x.canvas); x.canvas.addEventListener('webglcontextlost', () => { x.stop(); fail('graphics lost'); }, { once: true }); }
    if (s.house) lightHouse(s.house, x);
    if (s.then) twoTimes(s.then, x);
    x.start(s.quiet);
  }).catch(fail);
}

// Someone for every window. A name shows as the window lights, then fades; pressing the window says who it is.
function lightHouse(house, x) {
  const names = el('div', 'sp-people'), info = el('div', 'sp-who'), shown = {}; let open = null, placed = false;
  liveBox.querySelector('.sp-people')?.remove(); info.hidden = true; info.setAttribute('role', 'status');
  const show = (w) => {
    open = open === w ? null : w; placed = false; info.hidden = !open; tags.forEach((t) => t.setAttribute('aria-expanded', String(t.dataset.at === open?.at)));
    if (!open) return;
    const full = refBtn(w.ref, 'tb'); full.textContent = `About ${w.name} ›`; full.setAttribute('aria-label', 'About ' + refName(w.ref));
    info.replaceChildren(el('h3', '', w.name), el('p', '', w.note), full); x.light(w.at);
  };
  const tags = house.map((w) => { const b = button('sp-tagname', w.name, () => show(w)); b.dataset.at = w.at; b.setAttribute('aria-expanded', 'false'); return b; });
  const place = (p) => {
    const W = liveBox.clientWidth, H = liveBox.clientHeight, w = info.offsetWidth, h = info.offsetHeight, right = p.x + p.w / 2 + 14, left = right + w > W - 12 ? p.x - p.w / 2 - 14 - w : right;
    info.style.transform = narrow() ? `translate(10px, ${H - h - 40}px)` : `translate(${Math.max(12, left)}px, ${Math.max(96, Math.min(H - h - 24, p.y - h / 2))}px)`;
  };
  x.press = (at) => { const w = house.find((h) => h.at === at); if (w) show(w); else x.light(at); }; // a neighbour’s window only lights
  x.each = (all) => { const taken = []; all.forEach((p) => {
    const t = tags.find((b) => b.dataset.at === p.name);
    if (!t) return;
    if (p.lit > 0.6) shown[p.name] ??= performance.now();
    t.classList.toggle('on', shown[p.name] != null && performance.now() - shown[p.name] < 5000 && !open);
    // A name that would cover another one moves down below it
    const y = p.y + p.h / 2, half = t.offsetWidth / 2, low = t.classList.contains('on') && taken.some((k) => Math.abs(k.x - p.x) < k.half + half + 4 && Math.abs(k.y - y) < t.offsetHeight);
    if (t.classList.contains('on')) taken.push({ x: p.x, y: low ? y + t.offsetHeight + 4 : y, half });
    t.style.transform = `translate(${p.x}px, ${low ? y + t.offsetHeight + 4 : y}px) translate(-50%, -40%)`;
    if (open?.at === p.name && !placed) { place(p); placed = true; } // it stays put while the picture moves
  }); };
  names.append(...tags, info); liveBox.append(names);
}

// A painting of one place at two times. Their names say which is showing, and pressing one brings it back.
function twoTimes(names, x) {
  const row = el('div', 'sp-times'), tags = names.map((t, i) => button('sp-time', t, () => x.turn(i)));
  liveBox.querySelector('.sp-times')?.remove();
  x.when = (now) => tags.forEach((b, i) => b.setAttribute('aria-pressed', String(i === now)));
  row.append(...tags); liveBox.append(row);
}

function thenAndNow(s) {
  const wrap = el('div', 'sp-then-now'), today = el('div', 'sp-today'), range = el('input', 'sp-range'), handle = el('i', 'sp-handle');
  today.innerHTML = drawing(s.art, { phone: narrow(), now: true });
  range.type = 'range'; range.min = 0; range.max = 100; range.value = 80;
  range.setAttribute('aria-label', `${s.then[0]}, or ${s.then[1]}`);
  const labels = s.then.map((t, i) => el('span', 'sp-tag ' + (i ? 'now' : 'was'), t));
  const move = () => {
    const f = free(), W = box.clientWidth, pad = 22, x0 = narrow() ? pad : f.left - 50, x1 = W - pad, x = x0 + (x1 - x0) * range.value / 100;
    wrap.style.setProperty('--x', x + 'px'); wrap.style.setProperty('--x0', x0 - pad + 'px'); wrap.style.setProperty('--w', x1 - x0 + 2 * pad + 'px');
    wrap.style.setProperty('--mid', (f.top + f.bottom) / 2 + 'px'); wrap.style.setProperty('--edge0', x0 + 'px');
    range.setAttribute('aria-valuetext', range.value > 50 ? 'Mostly ' + s.then[0] : 'Mostly ' + s.then[1]);
  };
  range.addEventListener('input', move);
  wrap.append(today, handle, range, ...labels);
  wrap.move = move;
  return wrap;
}
// A phone's drawing or painting fills the space above the words
function fit() {
  if (!card) return;
  liveBox.style.height = artBox.style.height = narrow() ? Math.max(240, card.getBoundingClientRect().top - box.getBoundingClientRect().top + 32) + 'px' : '';
  artBox.querySelectorAll('.sp-then-now').forEach((t) => t.move());
}

// ---------- moving through ----------
function drawSteps() {
  steps.replaceChildren(...story.scenes.map((s, i) => {
    const a = link('', null, href({ view: 'stories', id: story.id, scene: i ? i + 1 : undefined }));
    a.setAttribute('aria-label', `Scene ${i + 1}: ${s.title}`); a.title = s.title;
    a.append(el('i'));
    return a;
  }));
}
const to = (i) => go({ view: 'stories', id: story.id, scene: i ? i + 1 : undefined });
function step(by) {
  if (at + by < 0) return false;
  if (at + by >= story.scenes.length) { go({ view: 'stories' }); return true; }
  to(at + by);
  return true;
}

const flows = (s) => visuals[s.kind] && !isLive(s);
function draw(from) {
  const s = story.scenes[at], onButton = nav.contains(document.activeElement), last = at === story.scenes.length - 1;
  scene.className = `sp-scene is-${s.kind} ${flows(s) ? 'flow' : 'over'}`;
  card = el('article', 'sp-card');
  if (s.kind === 'cover') card.append(el('p', 'sp-kicker', `${story.years} · ${story.places}`));
  else if (s.kicker) card.append(el('p', 'sp-kicker', s.kicker));
  const h = el('h2', '', s.title); h.id = 'sp-title'; h.tabIndex = -1; card.append(h);
  s.text.forEach((t) => card.append(prose(t)));
  if (s.kind === 'cover') card.append(el('p', 'sp-hint', FAMILY.storyNote));
  if (s.history) card.append(history(s.history));
  if (s.kind !== 'cover' && (s.art || isLive(s))) card.append(el('p', 'sp-hint', isLive(s) ? 'The painting is imagined.' : 'The drawing is imagined.'));
  if (s.know) card.append(know(s.know));
  scene.replaceChildren(card);
  if (flows(s)) { const v = el('div', 'sp-visual'); v.append(visuals[s.kind](s)); scene.append(v); }
  scene.scrollTop = 0;
  scene.style.setProperty('--from', (from == null ? 0 : at >= from ? 1 : -1) * 36 + 'px');

  name.hidden = s.kind === 'cover'; // the card says it there
  [...steps.children].forEach((a, i) => { a.classList.toggle('done', i < at); if (i === at) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  back.disabled = at === 0;
  next.textContent = at === 0 ? 'Begin ›' : last ? 'All stories' : 'Next ›';
  count.textContent = `${at + 1} of ${story.scenes.length}`;
  setArt(s); fit();
  // Someone pressing Next with the keyboard keeps the button; everyone else is taken to the new words
  if (onButton) { say.textContent = s.title; if (document.activeElement === document.body) next.focus(); } else { say.textContent = ''; h.focus({ preventScroll: true }); }
}

export function playStory(r) {
  const s = TOLD[r.id], i = (r.scene ?? 1) - 1;
  if (s === story && i === at) return;
  const from = s === story ? at : null;
  document.body.classList.add('in-story');
  if (s !== story) { story = s; name.textContent = s.title; drawSteps(); if (s.scenes.some((x) => x.map)) map.warm(); }
  at = i; draw(from);
  s.scenes.slice(at + 1, at + 3).filter(isLive).forEach((x) => warmLive(x.live).catch(() => {})); // painted before they are reached
}
export function leaveStory() {
  if (!story) return;
  document.body.classList.remove('in-story');
  map.stop(); story = null; at = -1; card = null; stopLive();
  scene.replaceChildren(); artBox.replaceChildren();
}

new ResizeObserver(() => {
  if (!story || !card) return;
  const s = story.scenes[at], svg = s.art && artBox.lastElementChild;
  if (svg && svg.dataset.phone !== String(narrow())) { svg.dataset.phone = narrow(); const keep = svg.querySelector('.sp-range')?.value; svg.innerHTML = drawing(s.art, { phone: narrow() }); if (s.then) { svg.append(thenAndNow(s)); svg.querySelector('.sp-range').value = keep; } }
  fit();
  if (s.kind === 'map') map.resize();
  if (isLive(s)) live[s.live]?.then((x) => x.resize(), () => {});
}).observe(box);

// ---------- keys, taps and swipes ----------
const busy = () => !story || current().item || isProfileOpen() || document.querySelector('dialog[open]');
document.addEventListener('keydown', (e) => {
  if (busy() || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, textarea')) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); if (e.key === 'ArrowLeft' || at < story.scenes.length - 1) step(e.key === 'ArrowLeft' ? -1 : 1); }
  if (e.key === 'Escape') { e.preventDefault(); go({ view: 'stories' }); }
});
// A tap on the picture goes on; near the left edge, back
box.addEventListener('click', (e) => {
  if (busy() || !(stage.contains(e.target) || e.target === scene) || scene.classList.contains('flow') || e.target.closest('button, a, input, canvas[role]')) return;
  const back = e.clientX - box.getBoundingClientRect().left < box.clientWidth * 0.25;
  if (back) step(-1); else step(1);
});
let drag = null;
box.addEventListener('pointerdown', (e) => {
  drag = e.pointerType !== 'mouse' && e.isPrimary && !e.target.closest('input') && (visualViewport?.scale ?? 1) < 1.05 ? { x: e.clientX, y: e.clientY, by: liveBox.contains(e.target) ? e.timeStamp + 450 : Infinity } : null; // on a painting only a quick flick is a swipe
});
box.addEventListener('pointerup', (e) => {
  if (!drag || !e.isPrimary) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y, late = e.timeStamp > drag.by; drag = null;
  if (busy() || late || Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
  if (dx > 0 || at < story.scenes.length - 1) step(dx < 0 ? 1 : -1);
  // The click that ends a swipe should not press whatever is under the finger
  const eat = (c) => { c.preventDefault(); c.stopPropagation(); };
  window.addEventListener('click', eat, { capture: true, once: true });
  setTimeout(() => window.removeEventListener('click', eat, true), 50);
});
box.addEventListener('pointercancel', () => { drag = null; });
