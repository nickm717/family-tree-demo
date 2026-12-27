// The map library and the outlines of the world, shared by the Places map and the stories. They are part of the site, from the
// packages in package.json, and each is fetched once, when a map is first opened; after a failure the next call tries again.
const once = (load) => { let p; return () => (p ??= load().catch((e) => { p = null; throw e; })); };
const json = (load) => once(async () => (await load()).default);

export const loadLibs = once(async () => { globalThis.d3 = globalThis.topojson = await import('./geo-lib.js'); });
export const loadWorld = json(() => import('world-atlas/countries-50m.json'));
export const loadStates = json(() => import('us-atlas/states-10m.json'));
export const loadLakes = json(() => import('@geo-maps/earth-lakes-10km/map.geo.json'));
export const loadRivers = json(() => import('@geo-maps/earth-rivers-10km/map.geo.json'));
