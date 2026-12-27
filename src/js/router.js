import { FAMILY } from '#family/index.js';
import { FAN } from './fan.js';
import { DEPTH } from './depth.js';
import { FC } from './chart.js';
import { MAPV } from './map.js';
import { showArtifacts } from './artifacts.js';
import { showTimeline } from './timeline.js';
import { renderDescendants } from './descendants.js';
import { renderResearch } from './research.js';
import { renderOrigins, renderStories, showStory } from './stories.js';
import { leaveStory, playStory } from './story-player.js';
import { TOLD } from '#family/told.js';
import { href, onRoute, start } from './nav.js';
import { popover } from './popover.js';

// Shows the view the address asks for. Profiles are handled by profile.js.
const views = document.querySelectorAll('.view'), tabs = document.querySelectorAll('#tabs a'), layouts = document.querySelectorAll('[data-layout]'), maps = document.querySelectorAll('#map-views a'), modes = document.querySelectorAll('#time-views a'), pages = document.querySelectorAll('#site-menu [data-page]');
let centre = FAMILY.home;
const CHART = FAMILY.chart.slug;
const TITLES = { fan: 'Fan', depth: 'Fan in 3D', chart: 'Family chart', [CHART]: FAMILY.chart.title, artifacts: 'Artifacts', timeline: 'Timeline', places: 'Places', stories: 'Stories', notes: 'Research notes' };
const once = (fn) => { let done; return () => { if (!done) { done = true; fn(); } }; };
const stories = once(renderStories), origins = once(renderOrigins), notes = once(renderResearch);
const mark = (links, key, on) => links.forEach((a) => (a.dataset[key] === on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));

// A story told scene by scene has the window to itself
const told = (r) => (r?.view === 'stories' && Object.hasOwn(TOLD, r.id ?? '') ? TOLD[r.id] : null);
const keyOf = (r) => r.layout || (told(r) ? 'story' : r.view);

onRoute((r, prev) => {
  const key = keyOf(r), same = prev && key === keyOf(prev);
  if (!same) {
    views.forEach((v) => { v.hidden = v.dataset.view !== (key === 'depth' ? 'fan' : key); });
    mark(tabs, 'view', key === CHART ? '' : r.view);
    mark(layouts, 'layout', key);
    mark(pages, 'page', key);
    document.getElementById('layouts').hidden = !['fan', 'depth', 'chart'].includes(key);
    document.getElementById('map-views').hidden = key !== 'places';
    document.getElementById('time-views').hidden = key !== 'timeline';
    document.title = (told(r)?.title ?? TITLES[key]) + ' · ' + FAMILY.site;
  }
  mark(modes, 'mode', r.mode || 'highlights');
  modes.forEach((a) => { a.href = href({ view: 'timeline', mode: a.dataset.mode === 'all' ? 'all' : undefined, side: r.side, open: r.view === 'timeline' ? r.open : undefined }); });
  mark(maps, 'map', r.id === 'list' ? 'list' : 'map');
  // The fan and the family chart are two views of one page: whoever is open stays open when you switch.
  // From any other page they open with nobody chosen.
  if (key === 'fan') centre = r.id;
  layouts.forEach((a) => { a.href = href({ view: 'tree', layout: a.dataset.layout, id: a.dataset.layout === 'fan' ? centre : undefined, open: r.view === 'tree' && key !== CHART ? r.open : undefined }); });
  const moved = !same || r.id !== prev.id || r.hl !== prev.hl;
  if (key === 'fan') FAN.show(r, prev);
  else if (key === 'depth') { FAN.show(r, prev); DEPTH.show(r); }
  else if (key === 'chart') FC.show(r);
  else if (moved) {
    if (key === CHART) renderDescendants(r.id, r.hl);
    if (key === 'places') { origins(); MAPV.show(r.id); }
    if (key === 'stories') stories();
    if (key === 'notes') notes();
  }
  if (key === 'places' && !moved) MAPV.redraw();
  if (key === 'artifacts') showArtifacts(r, prev);
  if (key === 'timeline') showTimeline(r, prev);
  if (prev && moved && !r.open && !r.item) {
    const view = [...views].find((v) => !v.hidden);
    if (!r.hl) view.scrollTop = 0;
    if (!same) view.querySelector('h2')?.focus({ preventScroll: true });
  }
  if (key === 'stories' && moved) showStory(r.id ?? (told(prev) ? prev.id : undefined));
  if (key === 'story') playStory(r);
  else leaveStory();
});

const closeMenu = popover(document.getElementById('site-btn'), document.getElementById('site-menu'));
onRoute(closeMenu);
// Choosing the page you are already on does not change the address
document.getElementById('site-menu').addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });

start();
