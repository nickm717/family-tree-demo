import { MD } from './state.js';
import { el } from './helpers.js';
import { openRef, reducedMotion } from './nav.js';
import { loadLibs, loadWorld } from './geo.js';

// The map behind a story: it flies from scene to scene, draws the journeys in order and drops a pin at each stop.
// Coordinates are flattened once; the camera { x, y, w } is a point on that flat map and how much of it is across the window.
export function storyMap(host) {
  const canvas = el('canvas'), pins = el('div', 'sm-pins'), note = el('p', 'sm-note');
  const ctx = canvas.getContext('2d');
  host.append(canvas, pins, note);
  let W = 1, H = 1, proj, land, fine, east, borders, cam, frame = 0, now = null, colours = {}, box, token = 0;

  const flat = (place) => proj([MD.places[place][2], MD.places[place][1]]);
  const onScreen = ([x, y]) => [W / 2 + (x - cam.x) * (W / cam.w), H / 2 + (y - cam.y) * (W / cam.w)];

  async function load() {
    if (proj && land) return;
    await loadLibs();
    proj = d3.geoNaturalEarth1().scale(1000).translate([0, 0]).precision(0.3);
    const world = await loadWorld(), path = d3.geoPath(proj);
    // The world outline is too coarse up close, so Britain and Ireland have a finer one of their own (Natural Earth 1:10m, public domain)
    const isles = (await import('./geo/british-isles.json')).default, rough = new Set(['826', '372', '833']);
    const rest = world.objects.countries.geometries.filter((c) => !rough.has(c.id));
    land = new Path2D(path(topojson.merge(world, rest)) + path(isles));
    // So does the coast from New England to Newfoundland, which replaces everything in its own rectangle
    const [w, s, e, n] = [-77, 40.4, -52, 49.6], side = (a, b) => Array.from({ length: 26 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 25, a[1] + (b[1] - a[1]) * i / 25]);
    east = new Path2D('M' + [...side([w, s], [w, n]), ...side([w, n], [e, n]), ...side([e, n], [e, s]), ...side([e, s], [w, s])].map((p) => proj(p).join()).join('L') + 'Z');
    fine = new Path2D(d3.geoPath(proj)((await import('./geo/north-east.json')).default));
    borders = new Path2D(path(topojson.mesh(world, world.objects.countries, (a, b) => a !== b && !rough.has(a.id) && !rough.has(b.id))));
  }

  function size() {
    const r = host.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const cs = getComputedStyle(host);
    ['sea', 'land', 'moss', 'sheet'].forEach((k) => { colours[k] = cs.getPropertyValue('--' + k).trim(); });
  }

  // The camera that puts the scene's corners inside the part of the window the words leave free
  function aim([[lon0, lat0], [lon1, lat1]], b) {
    const pts = [[lon0, lat0], [lon1, lat0], [lon0, lat1], [lon1, lat1], [(lon0 + lon1) / 2, lat0], [(lon0 + lon1) / 2, lat1]].map(proj);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const k = Math.min((b.right - b.left) / (x1 - x0), (b.bottom - b.top) / (y1 - y0));
    return { w: W / k, x: (x0 + x1) / 2 + (W / 2 - (b.left + b.right) / 2) / k, y: (y0 + y1) / 2 + (H / 2 - (b.top + b.bottom) / 2) / k };
  }

  // A journey as a gentle arc
  function arc([a, b]) {
    const [x0, y0] = flat(a), [x1, y1] = flat(b), bend = 0.2 * (x1 < x0 ? 1 : -1);
    const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
    return Array.from({ length: 61 }, (_, i) => { const t = i / 60, u = 1 - t; return [u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1]; });
  }

  function draw() {
    if (!cam || !land) return;
    const dpr = canvas.width / W, k = W / cam.w;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = colours.sea; ctx.fillRect(0, 0, W, H);
    ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * (W / 2 - cam.x * k), dpr * (H / 2 - cam.y * k));
    ctx.fillStyle = colours.land; ctx.fill(land);
    ctx.fillStyle = colours.sea; ctx.fill(east); ctx.fillStyle = colours.land; ctx.fill(fine);
    ctx.strokeStyle = colours.sea; ctx.lineWidth = 1.3 / k; ctx.stroke(borders);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    now.routes.forEach((r, i) => {
      const done = Math.min(1, Math.max(0, now.t - i)), pts = r.slice(0, Math.max(1, Math.round(done * 60) + 1)).map(onScreen);
      if (!done) return;
      [[colours.sheet, 7], [colours.moss, 3.5]].forEach(([c, w]) => { ctx.beginPath(); pts.forEach((p, j) => ctx[j ? 'lineTo' : 'moveTo'](...p)); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); });
      if (done < 1) { ctx.beginPath(); ctx.arc(...pts.at(-1), 6, 0, 7); ctx.fillStyle = colours.moss; ctx.fill(); }
    });
    now.pins.forEach((p) => {
      const [x, y] = onScreen(p.xy);
      p.node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      p.node.classList.toggle('on', now.t >= p.from);
    });
  }

  function pin(stop, spec) {
    const node = el('button', 'sm-pin'), text = el('span', 'sm-label');
    node.type = 'button'; node.dataset.side = stop.side ?? 'right';
    text.append(el('b', '', stop.label), ...(stop.note ? [el('span', '', stop.note)] : []));
    node.append(el('i'), text);
    node.addEventListener('click', () => openRef('m:' + stop.at));
    // A stop appears when the journey reaches it
    const i = spec.routes.findIndex((r) => r[1] === stop.at);
    return { node, xy: flat(stop.at), from: i < 0 || spec.routes[0]?.[0] === stop.at ? 0 : i + 0.95 };
  }

  // Labels near the edge of the window move in
  function settle() {
    const b = host.getBoundingClientRect();
    now.pins.forEach(({ node }) => {
      const l = node.lastChild; l.style.transform = '';
      const r = l.getBoundingClientRect(), by = Math.max(0, b.left + 8 - r.left) - Math.max(0, r.right - b.right + 8);
      if (by) l.style.transform = `translateX(${by}px)`;
    });
  }

  function stop() { cancelAnimationFrame(frame); token += 1; }

  async function show(spec, freeBox) {
    stop();
    const mine = token;
    try { await load(); note.textContent = ''; }
    catch { if (mine === token) note.textContent = 'The map could not load. The story carries on without it.'; return; }
    if (mine !== token) return;
    size(); box = freeBox;
    now = { spec, t: 0, routes: spec.routes.map(arc), pins: spec.stops.map((s) => pin(s, spec)) };
    pins.replaceChildren(...now.pins.map((p) => p.node));
    const to = aim(spec.view, box()), n = spec.routes.length;
    if (reducedMotion()) { cam = to; now.t = n; draw(); settle(); return; }
    // Arriving for the first time, come in from a little further out
    const from = cam ?? { ...to, w: to.w * 2.2 };
    const flight = d3.interpolateZoom([from.x, from.y, from.w], [to.x, to.y, to.w]), ms = Math.min(2600, Math.max(700, flight.duration * 0.7)), start = performance.now(), each = n > 3 ? 850 : 1100;
    const step = (at) => {
      const f = Math.min(1, (at - start) / ms), landed = cam === to, [x, y, w] = flight(d3.easeCubicInOut(Math.max(0, f)));
      cam = f === 1 ? to : { x, y, w };
      now.t = f === 1 ? Math.min(n, (at - start - ms) / each) : 0;
      draw();
      if (f === 1 && !landed) settle();
      if (f < 1 || now.t < n) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function resize() {
    if (!now || !land) return;
    cancelAnimationFrame(frame);
    size(); cam = aim(now.spec.view, box()); now.t = now.routes.length; draw(); settle();
  }
  // So the first map scene does not have to wait
  const warm = () => load().catch(() => {});
  return { show, stop, resize, warm };
}
