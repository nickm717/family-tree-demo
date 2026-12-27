import { FAMILY } from '#family/index.js';
import { CONF, K, KIDS, KLINK, P, PLINK, ROOT, SCORES, SRC } from './state.js';
import { byBirth, chip, el, isAnc, kidsOf, place2, relation, shortOf, siblingsOf, spousesOf, years, yr } from './helpers.js';
import { artifactList, artifactsFor } from './artifacts.js';
import { age } from './descendants.js';
import { KPLACE, MAPV } from './map.js';
import { closeRef, current, href, isPhone, isProfileOpen, onRoute, openRef } from './nav.js';
import { branches, tint } from './fan-layout.js';
import { initials } from './names.js';
import { sheetStop } from './sheet.js';

// The profile: a panel on the right of a laptop, a sheet from the bottom of a phone.
const panel = document.getElementById('profile'), body = document.getElementById('dw-body'), handle = document.getElementById('pf-handle');
const back = document.getElementById('dw-back'), home = branches(P);
const CHART = FAMILY.chart;
let stack = [], opener = null, stop = 'closed';

// ---------- pieces ----------
function sec(title) { const s = el('section', 'dw-sec'); s.append(el('h3', '', title)); body.append(s); return s; }
function fold(title) { const d = el('details', 'dw-sec dw-fold'), s = el('summary'); s.append(el('h3', '', title)); d.append(s); body.append(d); return d; }
function bullets(items) { const ul = el('ul', 'plain'); items.forEach((n) => ul.append(el('li', '', n))); return ul; }
function sources(ids) {
  const ol = el('ol');
  ids.filter((k) => SRC[k]).forEach((k) => { const li = el('li'); li.innerHTML = SRC[k]; ol.append(li); });
  return ol;
}
function facts(rows) {
  const dl = el('dl', 'facts');
  rows.filter(([, v]) => v).forEach(([k, v]) => dl.append(el('dt', '', k), el('dd', '', v)));
  if (dl.children.length) body.append(dl);
}
function heading(over, name, mark, colour) {
  const head = el('div', 'pf-head');
  if (mark) { const m = el('span', 'pf-mark', mark); m.style.background = colour; m.setAttribute('aria-hidden', 'true'); head.append(m); }
  const text = el('div'), h = el('h2', 'dw-name', name);
  h.id = 'dw-name'; h.tabIndex = -1;
  text.append(h);
  if (over) text.append(el('p', 'dw-rel', over));
  head.append(text); body.append(head);
}
function pill(label, ref) {
  const b = el('button', 'pill', label);
  b.type = 'button';
  b.addEventListener('click', () => { stack.push(ref); openRef(ref); });
  return b;
}
function row(host, label, pills) { const r = el('div', 'row'); r.append(el('span', 'lab', label), ...pills); host.append(r); }
function link(label, route, main) { const a = el('a', main ? 'pill go' : 'pill', label); a.href = href(route); return a; }
const personPill = (id) => pill(P[id].name + (yr(P[id].b) ? ` (${yr(P[id].b)})` : ''), 'p:' + id);

// ---------- someone in the tree ----------
function person(id) {
  const p = P[id], here = current(), rel = relation(id), father = P[p.f], mother = P[p.m];
  heading(rel === FAMILY.name ? '' : rel, p.name, initials(P, id), id === ROOT ? 'var(--moss-soft)' : tint(home[id]?.branch, 1));
  if (p.aka) body.append(el('p', 'dw-aka', 'Also recorded as ' + p.aka));

  const acts = el('div', 'dw-actions'), fan = { view: 'tree', layout: 'fan' };
  if (here.layout === 'fan' && here.id === id) { if (id !== ROOT) acts.append(link('‹ Back to ' + FAMILY.name, { ...fan, id: ROOT }, true)); }
  else if (father || mother) acts.append(link(id === ROOT ? `Back to ${FAMILY.name} in the fan` : `Centre the fan on ${shortOf(id)}`, { ...fan, id }, true));
  if (MAPV.has('p:' + id)) acts.append(link('See on the map', { view: 'places', id: 'p:' + id }));
  if (PLINK[id]) acts.append(link('Descendants on the ' + CHART.name, { view: 'tree', layout: CHART.slug, id: PLINK[id] }));
  if (acts.children.length) body.append(acts);

  facts([['Born', [p.b, p.bp].filter(Boolean).join(', ')], ['Died', [p.d, p.dp].filter(Boolean).join(', ')]]);
  if (p.notes?.length) sec('What we know').append(bullets(p.notes));

  const fam = el('div', 'dw-fam'), spouses = spousesOf(id), sibs = siblingsOf(id), kids = (kidsOf[id] || []).slice().sort(byBirth);
  if (father) row(fam, 'Father', [personPill(p.f)]);
  if (mother) row(fam, 'Mother', [personPill(p.m)]);
  if (!father !== !mother) fam.append(el('p', 'hint', (father ? 'Mother' : 'Father') + ' not yet found.'));
  if (!father && !mother && isAnc(id)) fam.append(el('p', 'hint', 'Parents not yet found.'));
  if (spouses.length) row(fam, spouses.length > 1 ? 'Spouses' : 'Spouse', spouses.map(personPill));
  if (sibs.length) row(fam, 'Siblings', sibs.map(personPill));
  if (kids.length) row(fam, 'Children', kids.map(personPill));
  if (fam.children.length) sec('Family').append(fam);

  artifacts('p:' + id);
  confidence(id);
  if (p.open?.length) fold('Still open').append(bullets(p.open));
  if (p.src?.length) fold('How we know').append(sources(p.src));
}

function artifacts(ref) { const mine = artifactsFor(ref); if (mine.length) sec('Artifacts').append(artifactList(mine)); }

const TYPE = { primary: 'Official record', derivative: 'Transcription or index', published: 'Published source', family: 'Family record', tree: 'Online tree' };
function confidence(id) {
  const sc = SCORES[id], d = fold('Confidence');
  if (!sc) { const c = CONF[P[id].conf] || CONF.doc; d.append(chip(P[id].conf), el('p', '', c[2])); return; }
  d.classList.add('conf');
  const meter = el('span', 'meter'), fill = el('span');
  meter.setAttribute('aria-hidden', 'true'); fill.style.width = sc.pct + '%'; meter.append(fill);
  d.firstChild.append(el('span', 'pct', sc.pct + '%'), meter);
  d.append(el('p', '', sc.why.join(' ')));
  if (sc.sources.length) {
    const ul = el('ul', 'plain');
    sc.sources.filter((s) => SRC[s.id]).forEach((s) => { const li = el('li'); li.innerHTML = SRC[s.id] + ' '; li.append(el('span', 'tag', TYPE[s.type] || s.type)); ul.append(li); });
    d.append(ul);
  }
}

// ---------- someone only on the descendants chart ----------
function onChart(k) {
  const n = K[k], kp = KPLACE[k] || {}, conf = kp.conf || 'doc', chart = { view: 'tree', layout: CHART.slug };
  heading('On the ' + CHART.name, n.name);
  const acts = el('div', 'dw-actions');
  acts.append(link('Open in ' + CHART.title, KIDS[k] ? { ...chart, id: k } : { ...chart, id: n.par, hl: k }, true));
  if (MAPV.has('k:' + k)) acts.append(link('See on the map', { view: 'places', id: 'k:' + k }));
  body.append(acts);
  facts([['Dates', n.dates ? n.dates + age(n.dates) : ''], ['Born in', kp.bp], ['Died in', kp.dp], ['Married', (n.sp || '').replace(/^m\.\s*/, '')], ['Note', n.note]]);
  if (kp.note) sec('What we found').append(el('p', '', kp.note));
  const fam = sec('Family'), kids = KIDS[k] || [];
  const other = (x) => (x === 'k0' ? pill(CHART.founder, 'p:' + KLINK.k0) : pill(K[x].name, KLINK[x] ? 'p:' + KLINK[x] : 'k:' + x));
  if (n.par) row(fam, 'Parent', [other(n.par)]);
  if (kids.length) row(fam, 'Children', kids.map(other));
  artifacts('k:' + k);
  fold('Confidence').append(chip(conf), el('p', '', (CONF[conf] || CONF.doc)[2]));
  fold('How we know').append(sources(CHART.sources(k, !!KPLACE[k])));
}

// ---------- everyone born in one region ----------
function region(name) {
  const ids = Object.keys(P).filter((i) => P[i].region === name && i !== ROOT && isAnc(i)).sort(byBirth);
  heading('Born in', name);
  body.append(el('p', 'hint', `${ids.length} of ${FAMILY.name}’s ancestors, earliest first.`));
  const list = el('div', 'list-people');
  ids.forEach((i) => {
    const r = el('div'), b = pill(P[i].name, 'p:' + i);
    b.className = 'lnk';
    r.append(b, ' ' + [years(P[i]), place2(P[i].bp)].filter(Boolean).join(', '));
    list.append(r);
  });
  body.append(list);
}

// ---------- what happened at a place on the map ----------
function place(keys) {
  const at = MAPV.place(keys.split('+'));
  heading('', at.name);
  if (at.note) body.append(el('p', 'hint', at.note));
  at.lists.forEach(({ title, rows }) => {
    const ul = el('ul', 'events');
    rows.forEach((r) => {
      const li = el('li'), text = el('span'), who = pill(r.name, r.ref);
      who.className = 'lnk';
      text.append(who, ...(r.sub ? [el('span', 'meta', r.sub)] : []));
      li.append(el('span', 'y', r.year), text); ul.append(li);
    });
    sec(`${title} · ${rows.length}`).append(ul);
  });
  if (at.later) body.append(el('p', 'hint', at.later));
}

// ---------- opening and closing ----------
function show(ref) {
  if (stack.at(-1) !== ref) stack = [ref];
  if (!panel.contains(document.activeElement)) opener = document.activeElement;
  body.textContent = '';
  ({ p: person, k: onChart, l: region, m: place })[ref[0]](ref.slice(2));
  body.scrollTop = 0;
  back.hidden = stack.length < 2;
  panel.inert = false;
  if (stop === 'closed') setStop('peek');
  document.getElementById('dw-name').focus({ preventScroll: true });
}
function hide() {
  const inside = panel.contains(document.activeElement) || document.activeElement === document.body;
  setStop('closed');
  panel.inert = true; stack = [];
  if (inside) { document.activeElement.blur(); if (opener?.isConnected) opener.focus({ preventScroll: true }); }
  opener = null;
}
function setStop(s) {
  stop = s;
  panel.dataset.stop = s;
  panel.style.transform = '';
  handle.setAttribute('aria-expanded', String(s === 'full'));
  handle.setAttribute('aria-label', s === 'full' ? 'Show less of the profile' : 'Show the whole profile');
}
onRoute((r, prev) => {
  if (r.open && (r.open !== prev?.open || r.id !== prev?.id)) show(r.open);
  else if (!r.open && prev?.open) hide();
});

back.addEventListener('click', () => { stack.pop(); openRef(stack.at(-1)); });
document.getElementById('dw-close').addEventListener('click', closeRef);
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.defaultPrevented || !isProfileOpen()) return;
  e.preventDefault(); closeRef();
});
handle.addEventListener('click', () => setStop(stop === 'full' ? 'peek' : 'full'));
// Tabbing past what the half-open sheet shows pulls it up
body.addEventListener('focusin', (e) => {
  if (isPhone() && stop === 'peek' && e.target.id !== 'dw-name' && e.target.getBoundingClientRect().bottom > innerHeight) setStop('full');
});

// ---------- dragging the sheet ----------
let drag = null;
panel.addEventListener('pointerdown', (e) => {
  if (!isPhone() || !e.isPrimary || (stop === 'full' && !e.target.closest('#pf-top'))) return;
  drag = { y: e.clientY, top: panel.getBoundingClientRect().top, last: e.clientY, t: e.timeStamp, v: 0, on: false };
});
window.addEventListener('pointermove', (e) => {
  if (!drag || !e.isPrimary) return;
  if (!drag.on) {
    if (Math.abs(e.clientY - drag.y) < 6) return;
    drag.on = true; panel.classList.add('dragging');
  }
  const dt = e.timeStamp - drag.t;
  if (dt > 0) { drag.v = (e.clientY - drag.last) / dt; drag.last = e.clientY; drag.t = e.timeStamp; }
  panel.style.transform = `translateY(${Math.max(0, drag.top + e.clientY - drag.y - innerHeight * 0.08)}px)`;
});
function drop(e) {
  if (!drag || !e.isPrimary) return;
  const d = drag; drag = null;
  if (!d.on) return;
  panel.classList.remove('dragging');
  const s = sheetStop(d.top + e.clientY - d.y, e.timeStamp - d.t > 80 ? 0 : d.v, innerHeight);
  if (s === 'closed') closeRef(); else setStop(s);
  // The click that ends a drag should not press whatever is under the finger
  const eat = (c) => { c.preventDefault(); c.stopPropagation(); };
  window.addEventListener('click', eat, { capture: true, once: true });
  setTimeout(() => window.removeEventListener('click', eat, true), 50);
}
window.addEventListener('pointerup', drop);
window.addEventListener('pointercancel', drop);

