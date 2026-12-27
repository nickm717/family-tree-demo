import { FAMILY } from '#family/index.js';
import { MAP } from '#family/map.js';
import { P, ROOT } from './state.js';
import { el } from './helpers.js';
import { href, openRef, reducedMotion } from './nav.js';
import { branches, tint } from './fan-layout.js';
import { TOLD, walk } from '#family/told.js';
import { minutes } from './story-text.js';
import { drawing } from './story-art.js';
import { onTilt, tilt } from './tilt.js';

  var HOME = branches(P);
  var STORIES = [];
  // Each story is told scene by scene (see src/family/); it has a cover here and opens in the player.
  // `year` is when the account begins, for the timeline.
  Object.keys(TOLD).forEach(function (id) { var t = TOLD[id]; STORIES.push({ id: t.id, art: t.art, told: t, year: t.year, word: '', title: t.title, follow: t.follow, refs: t.refs }); });
  function washOf(s) { return tint((HOME[s.follow[s.follow.length - 1][0].split('/').pop()] || {}).branch, 8); }
  // A cover in two layers, far and near. They part a little as the page scrolls, and slide across when a phone is leaned; level, in the middle of the window, the picture is whole.
  const DEEP = [], REST = 0.62; // where the frame rests on a picture wider than it, from its left edge (as in story.css)
  function deep(t) {
    const box = el('span', 'deep'), layers = t.layers.map((src) => { const i = el('img'); i.alt = ''; i.loading = 'lazy'; i.src = src; return i; });
    box.append(...layers);
    Promise.all(layers.map((i) => new Promise((ok, no) => { i.onload = ok; i.onerror = no; }))).then(() => box.classList.add('ready'), () => { const i = el('img'); i.alt = ''; i.src = t.cover; box.replaceChildren(i); box.classList.add('ready'); });
    DEEP.push({ box, layers, at: null, x: 0 });
    return box;
  }
  let moving = 0;
  function part() {
    moving = 0; let more = false;
    DEEP.forEach((d) => {
      const r = d.box.parentNode.getBoundingClientRect(); if (!r.height || r.bottom < -80 || r.top > innerHeight + 80) { d.at = null; return; }
      const to = Math.max(-1, Math.min(1, ((r.top + r.bottom) / 2 / innerHeight - 0.5) * 1.6)); d.at = d.at === null ? to : d.at + (to - d.at) * 0.22;
      d.x += (tilt.x - d.x) * 0.16;
      if (Math.abs(to - d.at) > 0.002 || Math.abs(tilt.x - d.x) > 0.003) more = true;
      const spare = Math.max(0, d.box.offsetWidth - r.width - 12), across = -d.x * spare * (d.x < 0 ? REST : 1 - REST);
      d.layers.forEach((img, i) => { img.style.translate = `${(across * [0.8, 1][i]).toFixed(2)}px ${(-d.at * r.height * [0.065, 0.02][i]).toFixed(2)}px`; });
    });
    if (more) wake();
  }
  function wake() { if (!moving && !reducedMotion()) moving = requestAnimationFrame(part); }
  function cover(x) {
    var t = x.told, a = el('a', 'story cover'), art = el('span', 'story-art'), words = el('span', 'cover-words');
    a.id = 'story-' + x.id; a.href = href({ view: 'stories', id: x.id });
    if (t.layers) art.appendChild(deep(t)); else art.innerHTML = drawing(x.art);
    art.setAttribute('aria-hidden', 'true');
    words.appendChild(el('span', 'meta', t.years + ' · ' + t.places)); var h = el('h3', '', t.title); h.tabIndex = -1; words.appendChild(h);
    words.appendChild(el('span', 'cover-about', t.about));
    words.appendChild(el('span', 'ctl go', 'Begin the story ›')); words.appendChild(el('span', 'meta', t.scenes.length + ' scenes, about ' + (minutes(t) > 1 ? minutes(t) + ' minutes' : 'a minute')));
    a.appendChild(art); a.appendChild(words);
    return a;
  }
  function renderStories() {
    var host = document.getElementById('story-list');
    while (host.children.length > 1) host.removeChild(host.lastChild);
    STORIES.forEach(function (x) { host.appendChild(cover(x)); });
    if (!STORIES.length) host.appendChild(el('p', '', 'No stories yet.'));
    if (!DEEP.watched) { DEEP.watched = true; addEventListener('scroll', wake, { passive: true, capture: true }); addEventListener('resize', wake); onTilt(wake); }
    wake();
    if (!MAP.chapters.length) return;
    var m = el('a', 'story card map-walk'); m.href = '#places'; m.appendChild(el('h3', '', 'The whole family on the map')); m.appendChild(el('p', '', walk)); host.appendChild(m);
  }
  function renderOrigins() {
    var host = document.getElementById('origins');
    while (host.children.length > 1) host.removeChild(host.lastChild);
    var anc = {}; (function w(i) { if (!i || anc[i] || !P[i]) return; anc[i] = 1; w(P[i].f); w(P[i].m); })(ROOT); delete anc[ROOT];
    var G = {}, total = 0, withPlace = 0;
    Object.keys(anc).forEach(function (i) { total++; var r = P[i].region; if (!r) return; withPlace++; (G[r] = G[r] || []).push(i); });
    host.appendChild(el('p', '', withPlace + ' of ' + FAMILY.their + ' ' + total + ' known ancestors have a recorded birthplace.' + (withPlace ? ' Tap a place to see who was born there.' : '')));
    var keys = Object.keys(G).sort(function (a, b) { return G[b].length - G[a].length; }), max = G[keys[0]]?.length;
    keys.forEach(function (k) {
      var b = el('button', 'orow'); b.type = 'button';
      b.appendChild(el('span', 'on', k)); b.appendChild(el('span', 'oc', G[k].length));
      var bar = el('span', 'ob'), fill = el('i'); fill.style.width = Math.max(3, Math.round(G[k].length / max * 100)) + '%'; bar.appendChild(fill); b.appendChild(bar);
      b.setAttribute('aria-label', k + ': ' + G[k].length + ' ancestors. Show list.');
      b.addEventListener('click', function () { openRef('l:' + k); });
      host.appendChild(b);
    });
  }

  // A link to one story brings it into view
  function showStory(id) {
    var s = id && document.getElementById('story-' + id);
    if (!s) return;
    s.scrollIntoView({ block: 'start' }); s.querySelector('h3').focus({ preventScroll: true });
  }

export { STORIES, renderOrigins, renderStories, showStory, washOf };
