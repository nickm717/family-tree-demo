import { FAMILY } from '#family/index.js';
import { birthSurname } from './names.js';
import { walk } from './fan-layout.js';

// Finds people by any of their recorded names. Pure: takes the data as arguments.
const wordsOf = (s) => (s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

export function buildIndex({ P, K, KLINK, relation, years }) {
  const line = walk(P);
  const entry = (ref, label, sub, gen, other) => {
    const own = wordsOf(label);
    return { ref, label, sub, gen, hay: { own, all: [...own, ...other.flatMap(wordsOf)], other: other.filter(Boolean) } };
  };
  const people = Object.keys(P).map((id) => {
    const p = P[id], gen = id === FAMILY.home ? 0 : line[id]?.path.length ?? 50;
    return entry('p:' + id, p.name, [years(p), relation(id)].filter(Boolean).join(' · '), gen, [p.aka, p.short, birthSurname(P, id)]);
  });
  const chart = Object.keys(K).filter((k) => k !== 'k0' && !KLINK[k]).map((k) => {
    const parent = K[k].par === 'k0' ? FAMILY.chart.short : K[K[k].par]?.name;
    return entry('k:' + k, K[k].name, [K[k].dates, `${FAMILY.chart.name}, child of ${parent}`].filter(Boolean).join(' · '), 99, []);
  });
  return [...people, ...chart];
}

export function findPeople(index, query, limit = 8) {
  const want = wordsOf(query);
  if (!want.length) return [];
  const every = (words, test) => want.every((w) => words.some((x) => test(x, w)));
  const starts = (x, w) => x.startsWith(w), within = (x, w) => x.includes(w);
  let hits = index.filter((e) => every(e.hay.all, starts));
  if (!hits.length) hits = index.filter((e) => every(e.hay.all, within));
  const whole = want.join(' ');
  // Ann Smith should not lose to someone also recorded as Ann Smith
  const rank = (e) => (e.hay.own.join(' ') === whole ? 0 : every(e.hay.own, starts) ? 1 : 2);
  return hits.map((e) => [rank(e), e])
    .sort(([a, x], [b, y]) => a - b || x.gen - y.gen || x.label.localeCompare(y.label))
    .slice(0, limit).map(([, e]) => e);
}
