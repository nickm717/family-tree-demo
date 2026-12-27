// What goes on the timeline, and where. Pure.
import { sideOf } from './sides.js';
import { inOrder, when } from './when.js';

const RANK = { story: 0, artifact: 1, b: 2, r: 3, d: 4 }, WORDS = ['before', 'about', '', 'after'];

// The map marks some years as approximate and misses others, so the person's own page decides.
function wordFor(P, type, year, approx, ref) {
  const p = ref[0] === 'p' && type !== 'r' ? P[ref.slice(2)] : null;
  if (!p) return approx ? 'about' : '';
  const own = when(p[type]);
  return own?.year === year ? own.word : 'about';
}

// → [{ year, word, entries: [{ type, side, … }] }] in order. Without `all`: stories and artifacts, between the first birth and the home person.
export function timeline({ artifacts, stories, events, P, klink, sides, root, all, side }) {
  const list = [];
  const add = (year, word, entry, refs) => {
    const s = sideOf(sides, refs);
    if (!side || s.includes(side)) list.push({ year, word, ...entry, side: s });
  };
  stories.forEach((s) => add(s.year, s.word ?? '', { type: 'story', story: s }, s.refs));
  inOrder(artifacts).forEach((a) => { const w = when(a.date); if (w) add(w.year, w.word, { type: 'artifact', item: a }, a.people); });
  const highlights = list.splice(0);
  events.forEach(([type, year, approx, place, on, label]) => {
    const k = on[0] === 'k' && klink[on.slice(2)], ref = k ? 'p:' + k : on;
    add(year, wordFor(P, type, year, approx, ref), { type, ref, place, label }, [ref]);
  });
  const births = list.filter((e) => e.type === 'b').sort((a, b) => a.year - b.year);
  const ends = [births[0], births.find((e) => e.ref === 'p:' + root)].filter((e, i, both) => e && both.indexOf(e) === i);
  const groups = new Map();
  [...highlights, ...(all ? list : ends)]
    .sort((a, b) => a.year - b.year || WORDS.indexOf(a.word) - WORDS.indexOf(b.word) || RANK[a.type] - RANK[b.type])
    .forEach(({ year, word, ...entry }) => {
      const key = word + year;
      if (!groups.has(key)) groups.set(key, { year, word, entries: [] });
      groups.get(key).entries.push(entry);
    });
  return [...groups.values()];
}

export function decades(groups) {
  if (!groups.length) return [];
  const of = (g) => Math.floor(g.year / 10) * 10, first = of(groups[0]), out = [];
  for (let d = first; d <= of(groups.at(-1)); d += 10) out.push({ decade: d, count: 0 });
  groups.forEach((g) => { out[(of(g) - first) / 10].count += g.entries.length; });
  return out;
}
