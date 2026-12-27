// Where everyone stands in the 3D fan. Pure. A person is named by their path from the youngest, as in the fan ('mf' = mother's father).
// Each generation is a row, in the fan's order. `z` is their year of birth; `x` moves so that whoever is being read, and the line down from them, make the middle.
import { yearsAlong } from './depth-years.js';

const FAMILIES = 1.3; // couples stand one place apart, and families a little further

/** cells: [{ path, id, a0 }] from fanLayout. Returns everyone, with a year and a place in their row. */
export function family(cells, rootId, bornOf) {
  const people = new Map([['', { path: '', id: rootId, gen: 0 }]]), rows = [[people.get('')]];
  cells.toSorted((a, b) => a.path.length - b.path.length || a.a0 - b.a0).forEach(({ path, id }) => {
    const p = { path, id, gen: path.length };
    people.set(path, p); (rows[p.gen] ??= []).push(p);
  });
  // Years are read along each whole line, longest first, so an unknown one can use what is known on both sides
  [...people.keys()].toSorted((a, b) => b.length - a.length).forEach((end) => {
    const line = Array.from({ length: end.length + 1 }, (_, i) => people.get(end.slice(0, i)));
    if (line.at(-1).year) return;
    yearsAlong(line.map((p) => bornOf(p.id))).forEach((y, i) => { line[i].year ??= y; });
  });
  rows.forEach((row) => row.forEach((p, i) => { p.rank = i; p.at = i ? row[i - 1].at + (row[i - 1].path.slice(0, -1) === p.path.slice(0, -1) ? 1 : FAMILIES) : 0; }));
  return { people, rows };
}

/** Where the middle of a row is, for someone being read: on their own line, between their forebears, or where those would be. */
export function middle({ people, rows }, path, gen) {
  if (gen <= path.length) return people.get(path.slice(0, gen)).at;
  const row = rows[gen], theirs = row.filter((p) => p.path.startsWith(path));
  if (theirs.length) return (theirs[0].at + theirs.at(-1).at) / 2;
  // Nobody known: the gap between the families either side, found from the generation before
  const order = rows[gen - 1], here = middle({ people, rows }, path, gen - 1);
  const before = row.filter((p) => order.find((q) => q.path === p.path.slice(0, -1)).at < here).length;
  return before === 0 ? row[0].at - 1 : before === row.length ? row.at(-1).at + 1 : (row[before - 1].at + row[before].at) / 2;
}

/** The next person in a direction, or null. `trail` is the furthest path visited, so going back in time returns the way you came. */
export function toward({ people, rows }, path, dir, trail = '') {
  if (dir === 'later') return path ? path.slice(0, -1) : null;
  if (dir === 'earlier') return [trail.startsWith(path) ? trail.slice(0, path.length + 1) : '', path + 'f', path + 'm', path + 's'].find((p) => p.length > path.length && people.has(p)) ?? null;
  const p = people.get(path);
  return rows[p.gen][p.rank + (dir === 'left' ? -1 : 1)]?.path ?? null;
}
