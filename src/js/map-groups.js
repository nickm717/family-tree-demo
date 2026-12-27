// Which places share a circle on the map, and which journeys share a ribbon. Pure.
// From far out there is one circle for each state or country; close in, one for each town.
import { MAP } from '#family/map.js';

const EUROPE = new Set(['Scotland', 'Ireland', 'England', 'Wales', 'France', 'Germany', 'Norway', 'Sweden', 'Italy', 'Greece']);
const FAR = new Set(['Australia', 'South Africa']);

export function regionOf(name) {
  const last = name.split(', ').pop();
  return MAP.within[name] || MAP.within[last] || last;
}
export const shoreOf = (region) => (EUROPE.has(region) ? 'europe' : FAR.has(region) ? region : 'america');
export const unitOf = (name, towns) => (towns ? name.split(',')[0] : regionOf(name));
// What to call a circle holding these places, the busiest first
export function label(names) {
  const all = [...new Set(names)], had = (n) => all.includes(n);
  const say = all.filter((n) => !(n === 'Canada' && all.length > 1) && !(n.endsWith(' County') && had(n.slice(0, -7))));
  return say.length < 3 ? say.join(' and ') : say[0] + ' and nearby';
}
export const radius = (people) => 7 + 1.7 * Math.sqrt(people);

// places: [{ pk, name, x, y, w }], w being how many people are recorded there over all years.
// Using all years keeps every circle in one spot while the years play.
export function groupPlaces(places, towns) {
  const units = {};
  places.forEach((p) => {
    const region = regionOf(p.name), name = unitOf(p.name, towns);
    const u = (units[towns ? p.pk : region] ??= { name, region, x: 0, y: 0, w: 0, pks: [] });
    u.x += p.x * p.w; u.y += p.y * p.w; u.w += p.w; u.pks.push(p.pk);
  });
  const groups = [];
  Object.values(units).map((u) => ({ ...u, x: u.x / u.w, y: u.y / u.w })).sort((a, b) => b.w - a.w || (a.name < b.name ? -1 : 1)).forEach((u) => {
    const g = groups.find((q) => Math.hypot(q.x - u.x, q.y - u.y) < (radius(q.w) + radius(u.w)) * 0.62);
    if (!g) { groups.push({ x: u.x, y: u.y, w: u.w, region: u.region, regions: new Set([u.region]), names: [u.name], pks: u.pks }); return; }
    g.w += u.w; g.names.push(u.name); g.regions.add(u.region); g.pks = g.pks.concat(u.pks);
  });
  groups.forEach((g) => { g.key = g.names[0] + '/' + g.pks[0]; g.name = label(g.names); });
  return groups;
}

// One ribbon for each branch between two circles, whichever way people went. lines: [{ a, b, ref, y }]
export function ribbons(lines, groupAt, branchOf) {
  const all = {};
  lines.forEach((l) => {
    let A = groupAt[l.a], B = groupAt[l.b];
    if (!A || !B || A === B) return;
    if (A.x > B.x) [A, B] = [B, A];
    const br = branchOf(l.ref), key = [A.key, B.key, br].join('|');
    (all[key] ??= { key, A, B, br, who: new Set() }).who.add(l.ref);
  });
  const lanes = {};
  return Object.values(all).sort((p, q) => q.who.size - p.who.size || (p.key < q.key ? -1 : 1)).map((r) => {
    const pair = r.A.key + '|' + r.B.key;
    return { ...r, lane: (lanes[pair] = (lanes[pair] ?? -1) + 1) };
  });
}
