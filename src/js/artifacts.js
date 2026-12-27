import { FAMILY } from '#family/index.js';
import { ARTIFACTS, K, KLINK, MD, P } from './state.js';
import { el, refName } from './helpers.js';
import { current, href, onRoute, openItem } from './nav.js';
import { branches, tint } from './fan-layout.js';
import { onSide, sideOf, sidesOf } from './sides.js';
import { when } from './when.js';

// The wall of documents and records, and the cards used for them everywhere.
export const SIDES_OF = sidesOf(P, Object.keys(K), KLINK, MD.people);
export const KIND = { record: 'Official record', family: 'Family paper', published: 'Published', headstone: 'Headstone' };
const home = branches(P);

export const bySide = (side) => ARTIFACTS.filter((a) => onSide(SIDES_OF, a.people, side));
export const artifactsFor = (ref) => ARTIFACTS.filter((a) => a.people.includes(ref.replace(/^p:/, '')));
export const toRef = (id) => (id.startsWith('k:') ? id : 'p:' + id);
// The first person's branch gives the colour, or failing that their side of the family
export function washFor(refs, gen) {
  const side = sideOf(SIDES_OF, refs), b = refs.map((r) => home[r.replace(/^p:/, '')]?.branch).find(Boolean) || (side.length === 1 && side);
  return b ? tint(b, gen) : 'var(--card)';
}

// "1893", "1915–1967", "about 1871" or "Undated"
export function yearOf(date) {
  const w = when(date);
  if (!w) return 'Undated';
  return /\d{4}–\d{4}/.exec(date)?.[0] ?? (w.word + ' ' + w.year).trim();
}

function peopleLine(people) {
  const names = people.slice(0, 2).map((p) => refName(toRef(p))), more = people.length - names.length;
  return more ? `${names.join(', ')} and ${more} ${more === 1 ? 'other' : 'others'}` : names.join(' and ');
}

// What an archive would write on the folder, for anything without a scan
export function label(a, tag = 'span') {
  const box = el('span', 'art-label');
  box.dataset.side = sideOf(SIDES_OF, a.people);
  box.style.setProperty('--wash', washFor(a.people, 11));
  box.append(el('span', 'art-kind', KIND[a.kind]), el('span', 'art-year', yearOf(a.date)), el(tag, 'art-title', a.title));
  if (a.place) box.append(el('span', 'art-place', a.place));
  if (a.people.length) box.append(el('span', 'art-people', peopleLine(a.people)));
  return box;
}

// The scan, or its label card if the picture will not load
export function picture(a, onFail) {
  const im = el('img');
  im.alt = a.title; im.referrerPolicy = 'no-referrer'; im.decoding = 'async';
  im.addEventListener('error', onFail);
  im.src = a.image;
  return im;
}

function opener(a, cls) {
  const link = el('a', cls);
  link.href = href({ ...current(), item: a.id });
  link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); openItem(a.id);
  });
  return link;
}

export function card(a) {
  const link = opener(a, 'art');
  if (a.image) {
    const shot = el('span', 'art-shot'), cap = el('span', 'art-cap');
    const im = picture(a, () => link.replaceChildren(label(a)));
    im.alt = ''; shot.append(im);
    cap.append(el('span', 'art-year', yearOf(a.date)), el('span', 'art-title', a.title));
    link.append(shot, cap);
  } else link.append(label(a));
  return link;
}

// The section on a profile: a line each, with any photo or scan shown
export function artifactList(items) {
  const ul = el('ul', 'art-list');
  items.forEach((a) => {
    const li = el('li'), link = opener(a, 'art-row'), text = el('span');
    text.append(el('span', 'art-title', a.title), el('span', 'meta', [KIND[a.kind], a.place].filter(Boolean).join(', ')));
    link.append(el('span', 'art-year', yearOf(a.date)), text);
    if (a.image) { const im = picture(a, () => im.remove()); im.alt = ''; link.prepend(im); }
    li.append(link); ul.append(li);
  });
  return ul;
}

// ---------- the family side filter, shared with the timeline ----------
const FILTERS = [[undefined, 'Both sides'], ['f', 'Father’s side'], ['m', 'Mother’s side']];
onRoute((r) => {
  if (r.view !== 'artifacts' && r.view !== 'timeline') return;
  document.querySelector(`[data-view="${r.view}"] [data-sides]`).replaceChildren(...FILTERS.map(([side, text]) => {
    const a = el('a', '', text);
    a.href = href({ ...r, side, item: undefined });
    if (r.side === side) a.setAttribute('aria-current', 'true');
    return a;
  }));
});
export const SIDE_WORDS = { f: ` on ${FAMILY.their} father’s side`, m: ` on ${FAMILY.their} mother’s side` };

let drawn;
export function showArtifacts(r, prev) {
  const key = r.side || 'fm';
  if (drawn !== key) {
    drawn = key;
    const items = bySide(r.side);
    document.getElementById('art-sub').textContent = `${items.length} documents, records and headstones${SIDE_WORDS[r.side] || ''}, oldest first. Choose one to see what it says.`;
    document.getElementById('art-wall').replaceChildren(...items.map((a) => { const li = el('li'); li.append(card(a)); return li; }));
  }
  if (prev && r.side !== prev.side) document.getElementById('v-artifacts').scrollTop = 0;
}
