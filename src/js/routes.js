// Turns links into view descriptions and back. Pure, so it can be tested without a browser.
// An open profile is added to the end of any link: ~p.<person id>, ~k.<chart id>
// ~l.<region> for a list of everyone born there, or ~m.<place> for what happened at a place on the map
// (several places close together are joined with +).
// A story told scene by scene has the scene after its name: #stories/tregarth/4.
// An open artifact goes after that: ~a.<artifact id>. It lies over whatever is open beneath.
import { FAMILY } from '#family/index.js';
const HOME = FAMILY.home, FIRST = 'k0', CHART = FAMILY.chart.slug;

const ref = (s) => { const m = /^([pk])\.(.+)$/.exec(s || ''); return m ? m[1] + ':' + m[2] : undefined; };
const open = (s) => { const m = /^([lm])\.(.+)$/.exec(s || ''); return m ? m[1] + ':' + m[2] : ref(s); };
const item = (s) => /^a\.(.+)$/.exec(s || '')?.[1];
const LIST = 'list', SIDE = ['f', 'm'];
const unref = (r) => r[0] + '.' + encodeURIComponent(r.slice(2)).replaceAll('%2B', '+');
const decode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
const tidy = (route) => Object.fromEntries(Object.entries(route).filter(([, v]) => v));

export function parseRoute(hash) {
  const [path, ...tails] = decode((hash || '').replace(/^#/, '')).split('~');
  const [a, b, c, d] = path.split('/');
  return tidy({ ...view(a, b, c, d), open: open(tails.find(open)), item: item(tails.find(item)) });
}

function view(a, b, c, d) {
  const fan = (id) => ({ view: 'tree', layout: 'fan', id: id || HOME });
  const side = (s) => (SIDE.includes(s) ? s : undefined);
  const descendants = (id, hl) => ({ view: 'tree', layout: CHART, id: id || FIRST, hl });
  if (a === 'tree' && b === 'chart') return { view: 'tree', layout: 'chart', id: ref(c) };
  if (a === 'tree' && b === CHART) return descendants(c, d);
  if (a === 'tree' && b === 'fan') return fan(c);
  if (a === 'tree' && b === 'depth') return { view: 'tree', layout: 'depth', id: c };
  if (a === 'places' || a === 'map') return { view: 'places', id: b === LIST ? LIST : ref(b) };
  if (a === 'artifacts') return { view: 'artifacts', side: side(b) };
  if (a === 'timeline') return { view: 'timeline', mode: b === 'all' ? 'all' : undefined, side: side(b) || side(c) };
  if (a === 'stories') return { view: 'stories', id: b, scene: c };
  if (a === 'notes' || a === 'research') return { view: 'notes' };
  // Links from before the redesign
  if (a === 'explore') return fan(b);
  if (a === 'chart') return { view: 'tree', layout: 'chart' };
  if (a === CHART) return descendants(b, c);
  return fan();
}

export function formatRoute(r) {
  const parts = [r.view];
  if (r.view === 'tree') {
    parts.push(r.layout);
    if (r.id) parts.push(r.layout === 'chart' ? unref(r.id) : r.id);
    if (r.hl) parts.push(r.hl);
  } else if (r.view === 'artifacts' || r.view === 'timeline') {
    if (r.view === 'timeline' && (r.mode || r.side)) parts.push(r.mode || 'highlights');
    if (r.side) parts.push(r.side);
  } else if (r.view === 'stories') {
    if (r.id) parts.push(r.id);
    if (r.id && r.scene) parts.push(r.scene);
  } else if (r.id) parts.push(r.id === LIST ? r.id : unref(r.id));
  return '#' + parts.join('/') + (r.open ? '~' + unref(r.open) : '') + (r.item ? '~a.' + encodeURIComponent(r.item) : '');
}

export function cleanRoute(route, has) {
  const places = (keys) => keys.split('+').every(has.place);
  const known = (r) => r && { p: has.person, k: has.chart, l: has.region, m: places }[r[0]](r.slice(2)) ? r : undefined;
  const r = { ...route, open: known(route.open), item: route.item && has.artifact(route.item) ? route.item : undefined };
  if (r.layout === 'fan') r.id = has.person(r.id) ? r.id : HOME;
  else if (r.layout === 'depth') r.id = has.person(r.id) && r.id !== HOME ? r.id : undefined; // nobody chosen yet: the flat fan
  else if (r.layout === CHART) { r.id = has.chart(r.id) ? r.id : FIRST; r.hl = has.chart(r.hl) ? r.hl : undefined; }
  else if (r.view === 'stories') {
    r.id = /^[a-z-]+$/.test(r.id) ? r.id : undefined;
    // The first scene is the story's own address
    r.scene = /^\d+$/.test(r.scene) && r.scene > 1 && r.scene <= (has.scenes?.(r.id) ?? 0) ? +r.scene : undefined;
  }
  else if (r.id !== LIST || r.view !== 'places') r.id = known(r.id);
  return tidy(r);
}
