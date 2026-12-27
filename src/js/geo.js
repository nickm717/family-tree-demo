// The map library and the outline of the world, shared by the Places map and the stories. Each is fetched once;
// after a failure the next call tries again.
function script(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => { s.remove(); rej(new Error(src)); };
    document.head.append(s);
  });
}
const once = (load) => { let p; return () => (p ??= load().catch((e) => { p = null; throw e; })); };

export const loadLibs = once(async () => {
  await script('https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js');
  await script('https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js');
});
export const loadWorld = once(async () => (await import(/* @vite-ignore */ 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json/+esm')).default);
