import { ARTIFACTS, K, KLINK, MD, P } from './state.js';
import { cleanRoute, formatRoute, parseRoute } from './routes.js';
import { TOLD } from '#family/told.js';

// The one place that reads and writes the address bar. Views subscribe with onRoute.
const regions = new Set(Object.values(P).map((p) => p.region).filter(Boolean));
const items = new Set(ARTIFACTS.map((a) => a.id));
const has = { artifact: (id) => items.has(id), person: (id) => Object.hasOwn(P, id), chart: (k) => Object.hasOwn(K, k), region: (r) => regions.has(r), place: (k) => Object.hasOwn(MD.places, k), scenes: (id) => (Object.hasOwn(TOLD, id) ? TOLD[id].scenes.length : 0) };
const subscribers = [];
let route = null, closing = false;

const current = () => route;
const href = (r) => formatRoute(r);
const onRoute = (fn) => { subscribers.push(fn); };
const isProfileOpen = () => !!route?.open;
const isPhone = () => matchMedia('(max-width: 760px)').matches;
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function read() {
  closing = false;
  const next = cleanRoute(parseRoute(location.hash), has), hash = formatRoute(next);
  // Old and mistyped links become their new address without adding a Back step
  if (location.hash !== hash) history.replaceState(history.state, '', hash);
  if (route && formatRoute(route) === hash) return;
  const prev = route;
  route = next;
  subscribers.forEach((fn) => fn(route, prev));
}

function go(r, { replace = false, state = null } = {}) {
  const hash = formatRoute(cleanRoute(r, has));
  if (!replace && hash === location.hash) return;
  history[replace ? 'replaceState' : 'pushState'](state, '', hash);
  read();
}

// Opening a profile adds one Back step; moving between profiles does not add more.
// An artifact is a layer above: opened over a profile it closes back to it, and a profile opened from it closes back to the artifact.
function openRef(ref) {
  if (route.item) {
    if (ref === route.open) closeItem();
    else go({ ...route, item: undefined, open: ref }, { state: { profile: true } });
    return;
  }
  if (route.open) go({ ...route, open: ref }, { replace: true, state: history.state });
  else go({ ...route, open: ref }, { state: { profile: true } });
}
// Centre the fan on someone else without closing the profile. The new centre sits beneath the profile, so closing keeps it.
function recentre(id) {
  const to = { ...route, id };
  history.replaceState(null, '', formatRoute(cleanRoute({ ...to, open: undefined }, has)));
  history.pushState({ profile: true }, '', formatRoute(cleanRoute(to, has)));
  read();
}
function openItem(id) {
  if (route.item) go({ ...route, item: id }, { replace: true, state: history.state });
  else go({ ...route, item: id }, { state: { profile: true } });
}
function close(layer) {
  if (!route[layer] || closing) return;
  if (history.state?.profile) { closing = true; history.back(); }
  else go({ ...route, [layer]: undefined }, { replace: true });
}
const closeRef = () => close('open');
const closeItem = () => close('item');
// How much of the window an open profile covers, so what is behind it can move clear
function profileInset() {
  if (!isProfileOpen()) return { right: 0, bottom: 0 };
  return isPhone() ? { right: 0, bottom: innerHeight * 0.4 } : { right: document.getElementById('profile').offsetWidth + 12, bottom: 0 };
}
const openPerson = (id) => openRef('p:' + id);
const openOnChart = (k) => (KLINK[k] ? openPerson(KLINK[k]) : openRef('k:' + k));

function start() {
  window.addEventListener('popstate', read);
  window.addEventListener('hashchange', read);
  read();
}

export { closeItem, closeRef, current, go, href, isPhone, isProfileOpen, onRoute, openItem, openOnChart, openPerson, openRef, profileInset, recentre, reducedMotion, start };
