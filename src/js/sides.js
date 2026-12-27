// Which side of the family everyone is on: 'f' her father's, 'm' her mother's, 'fm' both. Pure.
import { FAMILY } from '#family/index.js';
import { branches } from './fan-layout.js';

const HOME = FAMILY.home;

const MAP = { mo: 'f', ro: 'f', de: 'm', ra: 'm', step: 'm' };

// Ancestors go by their line. Everyone else goes by the relative who joins them to it, or failing that by their branch on the map.
export function sidesOf(P, chartIds, klink, onMap = {}) {
  const sides = {}, queue = [], near = {};
  const join = (a, b) => { if (P[a] && P[b]) { (near[a] ??= []).push(b); (near[b] ??= []).push(a); } };
  Object.values(P).forEach((p) => { join(p.id, p.f); join(p.id, p.m); (p.spouse ?? []).forEach((s) => join(p.id, s)); });
  Object.entries(branches(P)).forEach(([id, b]) => { sides[id] = b.side; queue.push(id); });
  sides[HOME] = 'fm';
  const spread = () => { for (const id of queue.splice(0)) (near[id] ?? []).forEach((x) => { if (!sides[x]) { sides[x] = sides[id]; queue.push(x); } }); if (queue.length) spread(); };
  spread();
  Object.entries(onMap).forEach(([ref, p]) => { const id = ref.replace(/^p:/, ''); if (P[id] && !sides[id] && MAP[p.br]) { sides[id] = MAP[p.br]; queue.push(id); } });
  spread();
  chartIds.forEach((k) => { sides['k:' + k] = sides[klink[k]] ?? sides[klink.k0]; });
  return sides;
}

// refs are person ids, or p:<person id> and k:<chart id> as on the map
export function sideOf(sides, refs) {
  const all = refs.map((r) => sides[r.replace(/^p:/, '')] ?? '').join('');
  return ['f', 'm'].filter((s) => all.includes(s)).join('');
}
export const onSide = (sides, refs, side) => !side || sideOf(sides, refs).includes(side);
