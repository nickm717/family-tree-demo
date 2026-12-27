// Where everyone sits in the fan. Pure: every function takes the people data.
// A cell is named by its path from the centre ('mfm' = mother's father's mother), so someone
// reached by two lines has two cells. Angles are degrees from straight up, negative to the left.
// A step-parent is not an ancestor. Their line is marked 's' for step and sits beside the parents.
import { FAMILY } from '#family/index.js';
const { home: HOME, step: STEP } = FAMILY;
const parents = (P, id) => [['f', P[id].f], ['m', P[id].m], ['s', STEP[id]]].filter(([, x]) => x && P[x]);

export function fanLayout(P, rootId, { shape, side, maxGen, r0, rMax, maxRing = 150 }) {
  const leaves = {};
  const count = (id) => (leaves[id] ??= parents(P, id).reduce((n, [, x]) => n + count(x), 0) || 1);
  const home = branches(P);
  const cells = [];
  (function place(id, path, a0, a1) {
    if (path.length >= maxGen) return;
    let ps = parents(P, id);
    if (!path && rootId === HOME && side && shape === 'quarter') ps = ps.filter(([s]) => s === side);
    const share = ps.map(([, x]) => count(x) ** 0.72), step = ps.findIndex(([s]) => s === 's');
    // A short line still needs room for names
    if (step > 0) share[step] = Math.max(share[step], 0.14 * share.reduce((a, b) => a + b, 0));
    const total = share.reduce((a, b) => a + b, 0);
    let a = a0;
    ps.forEach(([s, x], i) => {
      const end = i === ps.length - 1 ? a1 : a + (a1 - a0) * share[i] / total, p = path + s;
      const known = parents(P, x).map(([k]) => k).filter((k) => k !== 's');
      const at = rootId === HOME ? { side: p[0], branch: p.slice(0, 2) } : home[x];
      cells.push({
        path: p, id: x, gen: p.length, a0: a, a1: end,
        side: at?.side, branch: at?.branch, missing: known.length === 1 ? (known[0] === 'f' ? 'm' : 'f') : null,
      });
      place(x, p, a, end);
      a = end;
    });
  })(rootId, '', ...(shape === 'full' ? [-101, 101] : side === 'f' ? [-90, 0] : [0, 90]));
  const gens = cells.reduce((g, c) => Math.max(g, c.gen), 0);
  const ring = Math.min(maxRing, (rMax - r0) / Math.max(4, gens));
  cells.forEach((c) => { c.r0 = r0 + ring * (c.gen - 1); c.r1 = r0 + ring * c.gen; });
  return { cells, rMax: r0 + ring * gens };
}

export function linePaths(path) {
  return [...path].map((_, i) => path.slice(0, path.length - i));
}

// Every ancestor's path and line of ids from the root. Breadth-first, so the shortest line wins for anyone reached twice.
export function walk(P, rootId = HOME) {
  const found = {}, queue = P[rootId] ? [[rootId, '', [rootId]]] : [];
  for (const [id, path, chain] of queue) {
    parents(P, id).forEach(([s, x]) => {
      if (found[x]) return;
      found[x] = { path: path + s, chain: [...chain, x] };
      queue.push([x, path + s, found[x].chain]);
    });
  }
  return found;
}

export function branches(P, rootId = HOME) {
  return Object.fromEntries(Object.entries(walk(P, rootId)).map(([id, { path }]) => [id, { side: path[0], branch: path.slice(0, 2) }]));
}

const HUES = { ff: [140, 0.075], fm: [172, 0.05], mf: [12, 0.085], mm: [48, 0.08], ms: [335, 0.045], f: [150, 0.065], m: [25, 0.08] };
export function tint(branch, gen) {
  const [hue, chroma] = HUES[branch] || [75, 0.03], n = (x) => +x.toFixed(3);
  return `oklch(${n(Math.min(0.95, 0.79 + 0.014 * gen))} ${n(Math.max(0.02, chroma - 0.004 * gen))} ${hue})`;
}

// Which person to centre on so that `id` can be seen.
export function rootFor(P, id, maxGen, currentRoot) {
  const here = walk(P, currentRoot)[id];
  if (id === currentRoot || (here && here.path.length <= maxGen)) return currentRoot;
  const line = walk(P)[id];
  if (id === HOME) return HOME;
  if (!line) return currentRoot;
  return line.path.length <= maxGen ? HOME : line.chain[line.path.length - 4];
}

export function neighbour(cells, path, dir) {
  const has = (p) => cells.some((c) => c.path === p);
  if (dir === 'up') return ['f', 'm'].map((s) => path + s).find(has) ?? null;
  if (!path) return null;
  if (dir === 'down') return path.length > 1 ? path.slice(0, -1) : '';
  const ring = cells.filter((c) => c.gen === path.length).sort((a, b) => a.a0 - b.a0);
  return ring[ring.findIndex((c) => c.path === path) + (dir === 'left' ? -1 : 1)]?.path ?? null;
}

// Slide the fan just far enough to bring a point on it at least `pad` inside a box on the screen
export function keepInView({ x, y, k }, [px, py], pad, box) {
  const shift = (at, lo, hi) => {
    if (hi - lo < 2 * pad) return (lo + hi) / 2 - at;
    return at < lo + pad ? lo + pad - at : at > hi - pad ? hi - pad - at : 0;
  };
  return { k, x: x + shift(x + px * k, box.left, box.right), y: y + shift(y + py * k, box.top, box.bottom) };
}

// The same colour, deeper, for the line to whoever is chosen
export const deepen = (fill) => fill.replace(/oklch\(\S+ (\S+)/, (_, chroma) => `oklch(0.72 ${+(+chroma + 0.035).toFixed(3)}`);
