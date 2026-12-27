import { FAMILY } from '#family/index.js';
import { MAP } from '#family/map.js';
import { K, KLINK, MD, P } from './state.js';
import { el, refName, refSub } from './helpers.js';
import { closeRef, current, isPhone, isProfileOpen, onRoute, openOnChart, openPerson, openRef as openAny, profileInset } from './nav.js';
import { popover } from './popover.js';
import { deepen, tint } from './fan-layout.js';
import { loadLibs, loadWorld } from './geo.js';
import { groupPlaces, label, radius, regionOf, ribbons, shoreOf, unitOf } from './map-groups.js';

  // ---------- family map ----------
    var KPLACE = MD.kplace || {};
  var MAPV = (function () {
    var PLC = MD.places, PPL = MD.people;
    var EV = MD.events.map(function (e, i) { return { i: i, t: e[0], y: e[1], ap: !!e[2], pk: e[3], ref: e[4], lab: e[5], conf: e[6] }; });
    var LN = MD.lines.map(function (l, i) { return { i: i, t: l[0], a: l[1], b: l[2], y0: l[3], y: l[4], ref: l[5] }; });
    var Y0 = MAP.from, Y1 = MAP.to, FIRST = EV.length ? EV[0].y : Y0;
    var BR = MAP.lines;
    var GROUPS = [['anc', 'Direct ancestors'], ['rel', 'Their brothers and sisters'], ['chart', FAMILY.chart.title], ['step', 'Step-family']];
    // The fan's own colours
    var HUE = { mo: 'ff', ro: 'fm', de: 'mf', ra: 'mm', step: 'ms' };
    Object.keys(HUE).forEach(function (k) { document.documentElement.style.setProperty('--b-' + k, tint(HUE[k], 0)); });
    var REGIONS = MAP.regions;
    var S = {
      year: Y1, playing: false, speed: 12, groups: { anc: 1, rel: 0, chart: 0, step: 1 }, br: { mo: 1, ro: 1, de: 1, ra: 1, near: 1, step: 1 },
      lines: { l: 1, g: 1 }, focus: null, story: -1, auto: false
    };
    var sec = document.getElementById('v-map'), stage = document.getElementById('mp-stage'), cvB = document.getElementById('mp-base'), cvO = document.getElementById('mp-ov');
    var ctxB = cvB.getContext('2d'), ctxO = cvO.getContext('2d');
    var yrEl = document.getElementById('mp-yr'), yrSub = document.getElementById('mp-yrsub'), range = document.getElementById('mp-range');
    var playBtn = document.getElementById('mp-play'), playLbl = document.getElementById('mp-play-lbl'), playIc = document.getElementById('mp-play-ic');
    var storyEl = document.getElementById('mp-story'), loadingEl = document.getElementById('mp-loading');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var COL = {};
    var W = 0, H = 0, DPR = 1, proj = null, baseS = 1, baseT = [0, 0], zoom = null, T = null, snapT = null, snap = null;
    var GEO = null, started = false, ready = false;

    // ---------- names and people ----------
    function openRef(ref) { var id = ref.slice(2); if (ref.slice(0, 1) === 'p') openPerson(id); else openOnChart(id); }
    function brOf(ref) { var p = PPL[ref]; return p ? p.br : 'near'; }
    function shown(ref) {
      if (S.story >= 0 && S.forced && S.forced[ref]) return true;
      var p = PPL[ref]; if (!p) return false;
      if (!S.groups[p.g]) return false;
      return !!S.br[p.br];
    }
    function color(br) { return COL[br] || COL.near; }
    function count(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
    function placeShort(pk) { return PLC[pk][0].split(',')[0]; }

    // ---------- loading ----------
    function boot() {
      if (started) return; started = true;
      readColors(); size(); buildControls(); setYear(S.year, true);
      loadLibs()
        .then(function () { initMap(); ready = true; loadingEl.textContent = 'Drawing coastlines…'; go(isPhone() ? 'coast' : 'atl', 0); return loadGeo(); })
        .then(function () { loadingEl.hidden = true; renderBase(); })
        .catch(function () { loadingEl.hidden = false; loadingEl.textContent = 'The map outline could not load. The places are still shown; check your connection and reopen this tab.'; if (ready) renderBase(); });
    }
    function loadGeo() {
      var J = 'https://cdn.jsdelivr.net/npm/';
      return Promise.all([
        loadWorld(),
        import(J + 'us-atlas@3.0.1/states-10m.json/+esm').catch(function () { return null; }),
        import(J + '@geo-maps/earth-lakes-10km@0.6.0/map.geo.json/+esm').catch(function () { return null; }),
        import(J + '@geo-maps/earth-rivers-10km@0.6.0/map.geo.json/+esm').catch(function () { return null; })
      ]).then(function (m) {
        var w = m[0], us = m[1] && m[1].default, lakes = m[2] && m[2].default, rivers = m[3] && m[3].default;
        GEO = {
          land: topojson.feature(w, w.objects.land),
          borders: topojson.mesh(w, w.objects.countries, function (a, b) { return a !== b; }),
          states: us ? topojson.mesh(us, us.objects.states, function (a, b) { return a !== b; }) : null,
          lakes: lakes, bigLakes: big(lakes), rivers: rivers
        };
      });
    }
    // From far out only the great lakes are drawn; the thousands of small ones are specks
    function big(geo) {
      if (!geo) return null;
      var out = [];
      (function walk(g) {
        if (!g) return;
        if (g.features) g.features.forEach(walk); else if (g.geometries) g.geometries.forEach(walk); else if (g.geometry) walk(g.geometry);
        else if (g.type === 'Polygon') out.push(g.coordinates); else if (g.type === 'MultiPolygon') out.push.apply(out, g.coordinates);
      })(geo);
      return { type: 'MultiPolygon', coordinates: out.filter(function (c) { return d3.geoArea({ type: 'Polygon', coordinates: c }) > 2.3e-4; }) };
    }
    function readColors() {
      var cs = getComputedStyle(document.documentElement);
      ['sea', 'sea-ink', 'land', 'ink', 'muted', 'rule', 'line', 'sheet', 'card', 'moss', 'rose'].forEach(function (k) { COL[k] = cs.getPropertyValue('--' + k).trim(); });
      ['mo', 'ro', 'de', 'ra', 'step', 'near'].forEach(function (k) { COL[k] = cs.getPropertyValue('--b-' + k).trim(); COL[k + '+'] = HUE[k] ? deepen(COL[k]) : COL[k]; });
      // canvas alpha needs plain rgb: paint each colour once and read it back
      var pc = document.createElement('canvas'); pc.width = pc.height = 1; var px = pc.getContext('2d', { willReadFrequently: true });
      Object.keys(COL).forEach(function (k) { px.clearRect(0, 0, 1, 1); px.fillStyle = '#000'; px.fillStyle = COL[k]; px.fillRect(0, 0, 1, 1); var d = px.getImageData(0, 0, 1, 1).data; COL[k] = 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')'; });
    }
    function alpha(c, a) { var m = c.match(/[\d.]+/g); if (!m || m.length < 3) return c; return 'rgba(' + m[0] + ',' + m[1] + ',' + m[2] + ',' + a + ')'; }

    // ---------- geometry ----------
    function size() {
      var r = stage.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height)); DPR = Math.min(2, window.devicePixelRatio || 1);
      [cvB, cvO].forEach(function (c) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); });
      snap = null;
    }
    function initMap() {
      proj = d3.geoNaturalEarth1().precision(0.4);
      fitBase();
      zoom = d3.zoom().scaleExtent([0.85, 160]).on('zoom', function (e) { T = e.transform; applyT(T); baseDirty(); draw(); });
      d3.select(cvO).call(zoom).on('dblclick.zoom', null);
      T = d3.zoomIdentity; applyT(T);
      cvO.addEventListener('click', onClick);
      cvO.addEventListener('mousemove', onMove);
      new ResizeObserver(function () { if (!sec.hidden) resized(); }).observe(stage);
    }
    function resized() {
      var r = stage.getBoundingClientRect(); if (Math.round(r.width) === W && Math.round(r.height) === H) return;
      var ctr = proj && T ? proj.invert([W / 2, H / 2]) : null, k = T ? T.k : 1;
      size(); if (!proj) return; fitBase();
      if (ctr) { applyT(d3.zoomIdentity); var b = proj(ctr); var t = d3.zoomIdentity.translate(W / 2 - k * b[0], H / 2 - k * b[1]).scale(k); d3.select(cvO).interrupt().call(zoom.transform, t); }
      renderBase(); paintHist(); draw();
    }
    function fitBase() { proj.scale(1).translate([0, 0]).fitExtent([[10, 10], [W - 10, H - 10]], { type: 'Sphere' }); baseS = proj.scale(); baseT = proj.translate(); if (zoom) zoom.translateExtent([[-W, -H], [2 * W, 2 * H]]); }
    function applyT(t) { proj.scale(baseS * t.k).translate([t.x + t.k * baseT[0], t.y + t.k * baseT[1]]); }
    function tFor(b) {
      var keep = T; applyT(d3.zoomIdentity);
      var lon0 = b[0][0], lat0 = b[0][1], lon1 = b[1][0], lat1 = b[1][1], pts = [];
      for (var i = 0; i <= 4; i++) { var lo = lon0 + (lon1 - lon0) * i / 4; pts.push(proj([lo, lat0]), proj([lo, lat1])); }
      for (var j = 0; j <= 4; j++) { var la = lat0 + (lat1 - lat0) * j / 4; pts.push(proj([lon0, la]), proj([lon1, la])); }
      applyT(keep);
      var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
      var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
      // Leave clear whatever floats over the map: the year, the timeline, the story and an open profile
      var phone = isPhone(), inset = profileInset(), told = !storyEl.hidden;
      var top = phone ? 136 : 96, bot = Math.max(inset.bottom, phone ? (told ? storyEl.offsetHeight + 84 : 190) : 140);
      if (H - top - bot < 120) { top = 70; bot = Math.min(bot, H - 190); }
      var left = phone ? 24 : told ? 440 : 60, right = 30 + inset.right;
      if (W - left - right < 200) { left = right = 24; }
      var k = Math.min((W - left - right) / (x1 - x0), Math.max(60, H - top - bot) / (y1 - y0));
      k = Math.max(0.85, Math.min(160, k));
      return d3.zoomIdentity.translate((left + W - right) / 2 - k * (x0 + x1) / 2, (top + H - bot) / 2 - k * (y0 + y1) / 2).scale(k);
    }
    function go(key, ms) { var r = REGIONS.filter(function (x) { return x[0] === key; })[0]; if (r) fly(r[2], ms); }
    function fly(bbox, ms) { if (zoom) flyTo(tFor(bbox), ms); }
    function flyTo(t, ms) {
      var s = d3.select(cvO);
      if (ms == null) ms = 1300; if (reduce) ms = 0;
      if (ms) s.transition().duration(ms).ease(d3.easeCubicInOut).call(zoom.transform, t).on('end', function () { renderBase(); draw(); });
      else { s.interrupt().call(zoom.transform, t); renderBase(); }
    }

    // ---------- base layer ----------
    var baseTimer = 0, lastCrisp = 0;
    function baseDirty() {
      if (!snap) { renderBase(); return; }
      blitSnap();
      clearTimeout(baseTimer);
      var now = performance.now();
      if (now - lastCrisp > 450) renderBase(); else baseTimer = setTimeout(renderBase, 110);
    }
    function blitSnap() {
      var dk = T.k / snapT.k, dx = T.x - dk * snapT.x, dy = T.y - dk * snapT.y;
      ctxB.setTransform(1, 0, 0, 1, 0, 0); ctxB.fillStyle = COL.sea; ctxB.fillRect(0, 0, cvB.width, cvB.height);
      ctxB.setTransform(DPR * dk, 0, 0, DPR * dk, DPR * dx, DPR * dy); ctxB.drawImage(snap, 0, 0, W, H);
    }
    function renderBase() {
      if (!proj) return; lastCrisp = performance.now(); clearTimeout(baseTimer);
      var c = ctxB, k = T ? T.k : 1, path = d3.geoPath(proj, c);
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
      c.fillStyle = COL.sea; c.fillRect(0, 0, W, H);
      if (GEO) {
        var landStr = d3.geoPath(proj)(GEO.land), land = landStr ? new Path2D(landStr) : null;
        if (land) { c.fillStyle = COL.land; c.fill(land); }
        var lakes = k >= 6 ? GEO.lakes : GEO.bigLakes;
        if (lakes) { c.beginPath(); path(lakes); c.fillStyle = COL.sea; c.fill(); }
        if (GEO.rivers && k >= 6) { c.beginPath(); path(GEO.rivers); c.strokeStyle = COL.sea; c.lineWidth = 0.9; c.stroke(); }
        if (GEO.states && k >= 2) { c.beginPath(); path(GEO.states); c.strokeStyle = alpha(COL.sea, 0.8); c.lineWidth = 0.8; c.stroke(); }
        c.beginPath(); path(GEO.borders); c.strokeStyle = COL.sea; c.lineWidth = 1.3; c.stroke();
      }
      // sea names
      c.fillStyle = COL['sea-ink']; c.textAlign = 'center'; c.textBaseline = 'middle';
      [['ATLANTIC  OCEAN', W / degPx() < 70 ? -62 : -38, W / degPx() < 70 ? 28.5 : 34, 0], ['PACIFIC  OCEAN', -140, 20, 0], ['Gulf of Mexico', -90, 25.3, 4]].forEach(function (s) {
        if (k < s[3]) return; var p = proj([s[1], s[2]]); if (!p) return;
        c.font = 'italic ' + (s[3] ? 13 : 15) + 'px "Sorts Mill Goudy", Garamond, serif';
        if (c.letterSpacing !== undefined) c.letterSpacing = s[3] ? '1px' : '4px';
        var half = c.measureText(s[0]).width / 2; if (p[0] - half < 0 || p[0] + half > W) return; // cut off by the edge
        c.fillText(s[0], p[0], p[1]);
      });
      if (c.letterSpacing !== undefined) c.letterSpacing = '0px';
      // keep a snapshot to stretch while the map is moving
      if (!snap) { snap = document.createElement('canvas'); }
      snap.width = cvB.width; snap.height = cvB.height; snap.getContext('2d').drawImage(cvB, 0, 0); snapT = T;
    }

    // ---------- what is visible ----------
    var ribOn = {}, hits = [];
    // Whoever is picked out: a story chapter, someone sent here from their profile, or the profile that is open
    function picked() {
      if (S.focus) return S.focus;
      var open = isProfileOpen() && current().open, one = {};
      if (!open || !/^[pk]:/.test(open) || !EV.some(function (e) { return e.ref === open && shown(e.ref); })) return null;
      one[open] = 1; return one;
    }
    function compute(foc) {
      var people = {}, now = {};
      EV.forEach(function (e) {
        if (!shown(e.ref)) return;
        (people[e.pk] = people[e.pk] || {})[e.ref] = 1;
        if (e.y <= S.year) (now[e.pk] = now[e.pk] || []).push(e);
      });
      var places = Object.keys(people).map(function (pk) { var xy = proj([PLC[pk][2], PLC[pk][1]]) || [-9999, -9999]; return { pk: pk, name: PLC[pk][0], x: xy[0], y: xy[1], w: Object.keys(people[pk]).length }; });
      var towns = degPx() >= TOWNS, where = {};
      var groups = groupPlaces(places, towns);
      groups.forEach(function (g) {
        var who = {}, sel = {}, tell = {}; g.last = -1e9;
        g.pks.forEach(function (pk) { where[pk] = g; (now[pk] || []).forEach(function (e) { who[e.ref] = 1; if (foc && foc[e.ref]) sel[e.ref] = 1; if (!foc || foc[e.ref]) { var u = unitOf(PLC[pk][0], towns); (tell[u] = tell[u] || {})[e.ref] = 1; } g.last = Math.max(g.last, e.y); }); });
        g.on = !foc || Object.keys(sel).length > 0;
        var refs = Object.keys(foc && g.on ? sel : who); g.by = {};
        refs.forEach(function (ref) { var b = brOf(ref); g.by[b] = (g.by[b] || 0) + 1; });
        // named for the places in use this year, and for whoever is picked out
        g.name = label(Object.keys(tell).sort(function (a, b) { return Object.keys(tell[b]).length - Object.keys(tell[a]).length; }));
        g.n = refs.length; g.r = radius(g.n);
        g.vague = towns && g.pks.length === 1 && /[rn]/.test(PLC[g.pks[0]][3]);
      });
      groups = groups.filter(function (g) { return g.n; }).sort(function (a, b) { return b.n - a.n; });
      var lines = LN.filter(function (l) { return l.y <= S.year && S.lines[l.t] && shown(l.ref); });
      var regions = {};
      Object.keys(now).forEach(function (pk) { var r = regionOf(PLC[pk][0]); now[pk].forEach(function (e) { if (!foc || foc[e.ref]) (regions[r] = regions[r] || {})[e.ref] = 1; }); });
      return { regions: regions, groups: groups, ribs: ribbons(lines, where, brOf) };
    }
    var TOWNS = 22; // pixels to a degree at which states give way to towns
    function degPx() { return baseS * (T ? T.k : 1) * Math.PI / 180; }

    // ---------- overlay ----------
    var raf = 0;
    function draw() { if (!raf) raf = requestAnimationFrame(frame); }
    function frame(now) {
      raf = 0; if (!proj) return;
      if (S.playing) { var dt = Math.min(0.1, (now - (S.lastT || now)) / 1000); S.lastT = now; var ny = S.year + dt * S.speed; if (ny >= S.target) { ny = S.target; stopPlay(true); } setYear(ny); }
      var foc = picked(), v = compute(foc), groups = v.groups, c = ctxO, more = S.playing;
      c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H); c.lineCap = 'round';
      // journeys first, the ones picked out on top of the rest
      var nowOn = {};
      v.ribs.forEach(function (q) {
        nowOn[q.key] = q.key in ribOn ? ribOn[q.key] : S.playing ? now : 0;
        q.age = reduce ? 1 : Math.min(1, (now - nowOn[q.key]) / 900); if (q.age < 1) more = true;
        q.sel = foc ? Array.from(q.who).filter(function (ref) { return foc[ref]; }).length : 0;
      });
      ribOn = nowOn;
      v.ribs.forEach(function (q) { ribbon(c, q, q.who.size, alpha(color(q.br), foc ? 0.13 : 0.62)); });
      v.ribs.forEach(function (q) { if (q.sel) ribbon(c, q, q.sel, color(q.br + '+')); });
      hits = groups;
      var chosen = isProfileOpen() && current().open.charAt(0) === 'm' ? current().open.slice(2).split('+') : [];
      groups.slice().reverse().sort(function (a, b) { return a.on - b.on; }).forEach(function (g) {
        if (g.x < -60 || g.x > W + 60 || g.y < -60 || g.y > H + 60) return;
        var top = Object.keys(g.by).sort(function (a, b) { return g.by[b] - g.by[a]; })[0], fresh = Math.max(0, 1 - (S.year - g.last) / 12);
        if (!g.on) c.globalAlpha = 0.2;
        if (g.vague) { disc(c, g, g.r + 7); c.setLineDash([2, 5]); c.strokeStyle = color(top + '+'); c.lineWidth = 1.5; c.stroke(); c.setLineDash([]); }
        if (fresh > 0 && S.playing && !reduce) { disc(c, g, g.r + 3 + 9 * (1 - fresh)); c.strokeStyle = alpha(color(top + '+'), 0.7 * fresh); c.lineWidth = 2.5; c.stroke(); }
        disc(c, g, g.r + 2); c.fillStyle = COL.card; c.fill();
        // a slice for each branch
        var from = -Math.PI / 2;
        ['mo', 'ro', 'de', 'ra', 'step', 'near'].forEach(function (b) {
          if (!g.by[b]) return;
          var to = from + 2 * Math.PI * g.by[b] / g.n;
          c.beginPath(); c.moveTo(g.x, g.y); c.arc(g.x, g.y, g.r, from, to); c.closePath(); c.fillStyle = color(b); c.fill(); from = to;
        });
        if (g.n > 1) { c.fillStyle = COL.ink; c.font = '700 14px "Alegreya Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(g.n), g.x, g.y + 0.5); }
        if (g.pks.some(function (pk) { return chosen.indexOf(pk) >= 0; })) { disc(c, g, g.r + 5); c.strokeStyle = COL.ink; c.lineWidth = 2; c.stroke(); }
        c.globalAlpha = 1;
      });
      // names, biggest first: beside the circle, then under or over it, then at a corner; shortened before being left out
      var boxes = groups.filter(function (g) { return g.on; }).map(function (g) { return (g.box = [g.x - g.r, g.y - g.r, g.x + g.r, g.y + g.r]); });
      c.font = '17px "Sorts Mill Goudy", Garamond, serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      groups.forEach(function (g) {
        if (!g.on || g.x < 0 || g.x > W || g.y < 0 || g.y > H) return;
        var name, w, spot, q = g.r * 0.7;
        [g.name, g.name.split(' and ')[0]].some(function (n) {
          name = n; w = c.measureText(n).width;
          spot = [[g.x + g.r + 6, g.y], [g.x - g.r - 6 - w, g.y], [g.x - w / 2, g.y + g.r + 12], [g.x - w / 2, g.y - g.r - 12], [g.x + q + 5, g.y + q + 9], [g.x - q - 5 - w, g.y + q + 9], [g.x + q + 5, g.y - q - 9], [g.x - q - 5 - w, g.y - q - 9]].find(function (p) {
            return p[0] > 4 && p[0] + w < W - 4 && !boxes.some(function (o) { return o !== g.box && !(p[0] + w + 2 < o[0] || p[0] - 2 > o[2] || p[1] + 9 < o[1] || p[1] - 9 > o[3]); });
          });
          return spot;
        });
        if (!spot) return;
        boxes.push([spot[0] - 2, spot[1] - 9, spot[0] + w + 2, spot[1] + 9]);
        c.lineWidth = 4; c.strokeStyle = alpha(COL.sea, 0.85); c.strokeText(name, spot[0], spot[1]); c.fillStyle = COL.ink; c.fillText(name, spot[0], spot[1]);
      });
      across(v, foc);
      if (more) draw();
    }
    function disc(c, g, r) { c.beginPath(); c.arc(g.x, g.y, r, 0, 7); }
    // The bend of a ribbon: branches that share a route fan out side by side
    function bend(q) { var dx = q.B.x - q.A.x, dy = q.B.y - q.A.y, by = 0.16 + 0.05 * q.lane; return [(q.A.x + q.B.x) / 2 + dy * by, (q.A.y + q.B.y) / 2 - dx * by]; }
    function along(q, t) { var m = bend(q), u = 1 - t; return [u * u * q.A.x + 2 * u * t * m[0] + t * t * q.B.x, u * u * q.A.y + 2 * u * t * m[1] + t * t * q.B.y]; }
    function ribbon(c, q, n, style) {
      c.beginPath(); c.moveTo(q.A.x, q.A.y);
      if (q.age === 1) { var m = bend(q); c.quadraticCurveTo(m[0], m[1], q.B.x, q.B.y); }
      else for (var i = 1; i <= 24; i++) { var p = along(q, i / 24 * q.age); c.lineTo(p[0], p[1]); }
      c.lineWidth = 1 + 1.4 * Math.sqrt(n); c.strokeStyle = style; c.stroke();
    }
    // Where ribbons leave the screen for the other side of the ocean, a button at the edge names the place and goes there
    var edgeEl = document.getElementById('mp-edge'), edgeSig = '';
    function across(v, foc) {
      var far = {};
      if (!isProfileOpen() && S.story < 0 && !S.playing) v.ribs.forEach(function (q) {
        if (foc && !q.sel) return;
        [[q.A, q.B], [q.B, q.A]].forEach(function (z, i) {
          var out = z[0], home = z[1], side = out.x > W ? 'r' : out.x < 0 ? 'l' : '';
          if (!side || home.x < 0 || home.x > W || home.y < 0 || home.y > H || shoreOf(out.region) === shoreOf(home.region)) return;
          var lo = 0, hi = 1; // find where it crosses the edge
          for (var s = 0; s < 14; s++) { var mid = (lo + hi) / 2, x = along(q, i ? 1 - mid : mid)[0]; if (side === 'r' ? x > W : x < 0) lo = mid; else hi = mid; }
          var f = far[out.region] = far[out.region] || { name: out.region, n: Object.keys(v.regions[out.region] || {}).length, at: PLC[out.pks[0]], side: side, y: 0, k: 0 };
          f.y += along(q, i ? 1 - lo : lo)[1] * q.who.size; f.k += q.who.size;
        });
      });
      var list = Object.values(far).sort(function (a, b) { return b.n - a.n; });
      list = list.slice(0, isPhone() ? 2 : 3);
      list.forEach(function (f) { f.y /= f.k; });
      list.sort(function (a, b) { return a.y - b.y; });
      // On a phone they stack under the year, clear of the circles; otherwise beside the ribbons
      var last = 50 * (list.length - 1), y = isPhone() || !list.length ? 158 : Math.max(150, Math.min(H - 170 - last, list[0].y - last / 2));
      var sig = list.map(function (f) { return f.side + f.name + f.n; }).join('|');
      if (sig !== edgeSig) {
        edgeSig = sig; edgeEl.textContent = '';
        list.forEach(function (f) {
          var b = el('button', 'ctl ' + f.side, f.side === 'r' ? f.name + ', ' + f.n + ' ›' : '‹ ' + f.name + ', ' + f.n); b.type = 'button';
          b.setAttribute('aria-label', 'Go to ' + f.name + ', ' + (f.n === 1 ? '1 person' : f.n + ' people'));
          var shore = shoreOf(f.name), box = [f.at[2], f.at[1]];
          b.addEventListener('click', function () { if (shore === 'europe') go('europe'); else if (shore === 'america') go('coast'); else fly([[box[0] - 15, box[1] - 12], [box[0] + 15, box[1] + 12]]); });
          edgeEl.appendChild(b);
        });
      }
      list.forEach(function (f, i) { edgeEl.children[i].style.top = Math.round(y + 50 * i - 22) + 'px'; });
    }

    // ---------- pointer ----------
    function hitAt(x, y) { var best = null, bd = 1e9; hits.forEach(function (g) { var d = Math.hypot(g.x - x, g.y - y); if (d < Math.max(g.r + 8, 16) && d < bd) { bd = d; best = g; } }); return best; }
    function onMove(e) { var r = cvO.getBoundingClientRect(); cvO.classList.toggle('hand', !!hitAt(e.clientX - r.left, e.clientY - r.top)); }
    function onClick(e) {
      var r = cvO.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, g = hitAt(x, y);
      if (!g) { hideCard(); return; }
      if (g.pks.length > 1) {
        var lons = g.pks.map(function (pk) { return PLC[pk][2]; }), lats = g.pks.map(function (pk) { return PLC[pk][1]; });
        var b = [[Math.min.apply(0, lons), Math.min.apply(0, lats)], [Math.max.apply(0, lons), Math.max.apply(0, lats)]];
        var span = Math.max(b[1][0] - b[0][0], b[1][1] - b[0][1]);
        if (T.k < 150 && span > 0.03) {
          var pad = span * 0.15, t = tFor([[b[0][0] - pad, b[0][1] - pad], [b[1][0] + pad, b[1][1] + pad]]), need = T.k * TOWNS * 1.1 / degPx();
          // A whole state always opens into its towns, even if they do not all fit
          if (g.regions.size === 1 && t.k < need) { var c = proj.invert([g.x, g.y]), keep = T; applyT(d3.zoomIdentity); var p = proj(c); applyT(keep); t = d3.zoomIdentity.translate(W / 2 - need * p[0], H / 2 - need * p[1]).scale(need); }
          if (t.k > T.k * 1.15) { flyTo(t, 900); return; }
        }
      }
      openAny('m:' + g.pks.join('+'));
      moveClear(x, y);
    }

    // ---------- a place, for the profile panel ----------
    function placeInfo(pks) {
      var many = pks.length > 1, prec = PLC[pks[0]][3];
      var here = EV.filter(function (e) { return pks.indexOf(e.pk) >= 0 && shown(e.ref); }), evs = here.filter(function (e) { return e.y <= S.year; });
      var later = here.length - evs.length;
      return {
        name: many ? placeShort(pks[0]) + ' and nearby' : PLC[pks[0]][0],
        note: many ? pks.map(function (k) { return PLC[k][0]; }).join(' · ') : prec === 'c' ? 'Recorded as a county or district.' : prec === 'r' || prec === 'n' ? 'Recorded only as ' + PLC[pks[0]][0] + ', so the dot sits at its middle.' : '',
        lists: [['b', 'Born here'], ['r', 'Lived or married here'], ['d', 'Died here']].map(function (t) {
          return { title: t[1], rows: evs.filter(function (e) { return e.t === t[0]; }).sort(function (a, b) { return a.y - b.y; }).map(function (e) {
            var k = e.ref.slice(2);
            return { year: (e.ap ? 'c. ' : '') + e.y, name: refName(e.ref), ref: e.ref.charAt(0) === 'k' && KLINK[k] ? 'p:' + KLINK[k] : e.ref, sub: [refSub(e.ref), e.lab, many ? placeShort(e.pk) : ''].filter(Boolean).join(' · ') };
          }) };
        }).filter(function (l) { return l.rows.length; }),
        later: later ? later + ' more after ' + Math.floor(S.year) + '.' : ''
      };
    }
    function hideCard() { if (isProfileOpen() && current().open.charAt(0) === 'm') closeRef(); }
    // Slide the map if the panel has just covered the place that was pressed
    function moveClear(x, y) {
      var inset = profileInset(), dx = Math.min(0, W - inset.right - 70 - x), dy = Math.min(0, H - inset.bottom - 60 - y);
      if (dx || dy) d3.select(cvO).transition().duration(reduce ? 0 : 450).call(zoom.translateBy, dx / T.k, dy / T.k).on('end', renderBase);
    }

    // ---------- year and playback ----------
    var lastInt = null;
    function setYear(y, force) {
      S.year = Math.max(Y0, Math.min(Y1, y));
      var yi = Math.floor(S.year);
      if (yi !== lastInt || force) {
        lastInt = yi; yrEl.textContent = yi; range.value = yi;
        range.setAttribute('aria-valuetext', String(yi));
        var who = {}, pl = {}; EV.forEach(function (e) { if (e.y <= yi && shown(e.ref)) { who[e.ref] = 1; pl[e.pk] = 1; } }); var n = Object.keys(who).length;
        yrSub.textContent = yi >= Y1 ? 'Everything recorded so far' : n ? (n === 1 ? '1 person' : n + ' people') + ' in ' + count(Object.keys(pl).length, 'place') + ' so far' : 'Before the first record';
        paintHist(); tally();
      }
      draw();
    }
    function play() {
      if (S.year >= Y1 - 0.5) setYear(FIRST - 2);
      S.playing = true; S.target = Y1; S.lastT = 0; playBtn.setAttribute('aria-pressed', 'true'); playLbl.textContent = 'Pause'; playIc.setAttribute('d', 'M3 1.5h3v11H3zM8 1.5h3v11H8z');
      hideCard(); draw();
    }
    function stopPlay(ended) {
      S.playing = false; playBtn.setAttribute('aria-pressed', 'false'); playIc.setAttribute('d', 'M3 1.5v11l9-5.5z');
      playLbl.textContent = S.year >= Y1 - 0.5 ? 'Play from ' + FIRST : 'Play';
      if (ended && S.onEnd) { var f = S.onEnd; S.onEnd = null; f(); }
    }
    function runTo(y, speed, done) { S.target = y; S.speedSaved = S.speedSaved || S.speed; if (speed) S.speed = speed; S.playing = true; S.lastT = 0; S.onEnd = function () { S.speed = S.speedSaved; S.speedSaved = null; if (done) done(); }; playBtn.setAttribute('aria-pressed', 'true'); playLbl.textContent = 'Pause'; playIc.setAttribute('d', 'M3 1.5h3v11H3zM8 1.5h3v11H8z'); draw(); }

    // ---------- histogram under the scrubber ----------
    var hist = document.getElementById('mp-hist');
    function paintHist() {
      var w = hist.getBoundingClientRect().width || 600, bins = {}, max = 1, bw = 5;
      EV.forEach(function (e) { if (!shown(e.ref)) return; var b = Math.floor(e.y / bw) * bw; bins[b] = (bins[b] || 0) + 1; max = Math.max(max, bins[b]); });
      var x = function (y) { return (y - Y0) / (Y1 - Y0) * w; }, svg = '';
      svg += '<line class="base" x1="0" x2="' + w + '" y1="26.5" y2="26.5"/>';
      Object.keys(bins).forEach(function (b) { var h = Math.max(2, 22 * bins[b] / max); svg += '<rect class="hb' + (+b <= S.year ? ' past' : '') + '" x="' + (x(+b) + 0.5).toFixed(1) + '" y="' + (26 - h).toFixed(1) + '" width="' + Math.max(1, x(+b + bw) - x(+b) - 1.2).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="1"/>'; });
      STORY.forEach(function (s) { var sx = x(s.y); svg += '<path class="stop" d="M' + (sx - 3.5).toFixed(1) + ' 30 L' + (sx + 3.5).toFixed(1) + ' 30 L' + sx.toFixed(1) + ' 35 Z"/>'; });
      [1700, 1750, 1800, 1850, 1900, 1950, 2000].forEach(function (t) { if (t < Y0 || (w < 420 && t % 100 !== 0)) return; svg += '<text class="tk" x="' + x(t).toFixed(1) + '" y="52" text-anchor="middle">' + t + '</text>'; });
      hist.setAttribute('viewBox', '0 0 ' + w + ' 56'); hist.style.height = '56px'; hist.innerHTML = svg;
    }

    // ---------- how much is showing ----------
    var countEl = document.getElementById('mp-count');
    function tally() {
      var people = {}, places = {}; EV.forEach(function (e) { if (shown(e.ref)) { people[e.ref] = 1; places[e.pk] = 1; } });
      var total = Object.keys(PPL).filter(function (r) { return shown(r); }).length, placed = Object.keys(people).length;
      countEl.textContent = 'Showing ' + Object.keys(places).length + ' places for ' + placed + ' people. ' + (total - placed > 0 ? (total - placed) + ' more in this selection have no place recorded yet; the Research notes list what to look for.' : '');
    }

    // ---------- controls ----------
    function pressed(b, on) { b.setAttribute('aria-pressed', String(!!on)); }
    function buildControls() {
      var reg = document.getElementById('mp-regions');
      var closeLayers = popover(document.getElementById('mp-layers'), document.getElementById('mp-layers-pop'));
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !e.defaultPrevented && !sec.hidden && !isProfileOpen() && S.story >= 0) { e.preventDefault(); endStory(); } });
      REGIONS.forEach(function (r) { var b = el('button', 'mi', r[1]); b.type = 'button'; b.addEventListener('click', function () { closeLayers(); hideCard(); go(r[0]); }); reg.appendChild(b); });
      document.getElementById('mp-aslist').addEventListener('click', closeLayers);
      var brs = document.getElementById('mp-branches');
      ['mo', 'ro', 'de', 'ra', 'step'].forEach(function (k) {
        var b = el('button', 'tb brt'); b.type = 'button'; b.title = BR[k].side; var sw = el('span', 'sw'); sw.style.background = 'var(--b-' + k + ')'; b.appendChild(sw); b.appendChild(document.createTextNode(BR[k].lab)); pressed(b, 1);
        b.addEventListener('click', function () { S.br[k] = S.br[k] ? 0 : 1; pressed(b, S.br[k]); refresh(); }); brs.appendChild(b);
      });
      var gr = document.getElementById('mp-groups');
      GROUPS.forEach(function (g) {
        if (g[0] === 'anc') return;
        var b = el('button', 'tb', g[1]); b.type = 'button'; pressed(b, S.groups[g[0]]);
        b.addEventListener('click', function () { S.groups[g[0]] = S.groups[g[0]] ? 0 : 1; pressed(b, S.groups[g[0]]); refresh(); }); gr.appendChild(b);
      });
      var ln = document.getElementById('mp-lines');
      [['l', 'Moves in a lifetime'], ['g', 'Parent to child']].forEach(function (t) {
        var b = el('button', 'tb', t[1]); b.type = 'button'; pressed(b, 1);
        b.addEventListener('click', function () { S.lines[t[0]] = S.lines[t[0]] ? 0 : 1; pressed(b, S.lines[t[0]]); draw(); }); ln.appendChild(b);
      });
      playBtn.addEventListener('click', function () { if (S.playing) { S.onEnd = null; if (S.speedSaved) { S.speed = S.speedSaved; S.speedSaved = null; } stopPlay(); } else { if (S.story >= 0) endStory(); play(); } });
      range.addEventListener('input', function () { if (S.playing) { S.onEnd = null; stopPlay(); } hideCard(); setYear(+range.value); });
      document.querySelectorAll('.mp-speed .tb').forEach(function (b) { b.addEventListener('click', function () { S.speed = +b.dataset.speed; if (S.speedSaved) S.speedSaved = S.speed; document.querySelectorAll('.mp-speed .tb').forEach(function (o) { pressed(o, o === b); }); }); });
      document.getElementById('mp-zin').addEventListener('click', function () { if (zoom) d3.select(cvO).transition().duration(reduce ? 0 : 350).call(zoom.scaleBy, 2).on('end', renderBase); });
      document.getElementById('mp-zout').addEventListener('click', function () { if (zoom) d3.select(cvO).transition().duration(reduce ? 0 : 350).call(zoom.scaleBy, 0.5).on('end', renderBase); });
      document.getElementById('mp-story-btn').addEventListener('click', function () { closeLayers(); if (S.story >= 0) endStory(); else startStory(); });
      stage.addEventListener('keydown', function (e) {
        if (e.target !== stage) return;
        if (e.key === ' ') { e.preventDefault(); playBtn.click(); }
        else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); if (S.playing) stopPlay(); hideCard(); setYear(Math.floor(S.year) + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 10 : 1)); }
        else if ((e.key === '+' || e.key === '=') && zoom) d3.select(cvO).call(zoom.scaleBy, 1.6);
        else if (e.key === '-' && zoom) d3.select(cvO).call(zoom.scaleBy, 0.625);
      });
      new ResizeObserver(function () { if (!sec.hidden) paintHist(); }).observe(hist);
    }
    function refresh() { paintHist(); setYear(S.year, true); hideCard(); }

    // ---------- story ----------
    var STORY = MAP.chapters;
    STORY.sort(function (a, b) { return a.y - b.y; });
    document.getElementById('mp-story-btn').hidden = !STORY.length;
    var EXTRA_VIEWS = MAP.extraViews;
    function startStory() {
      if (S.playing) { S.onEnd = null; stopPlay(); }
      sec.classList.add('telling');
      S.story = 0; document.getElementById('mp-story-btn').textContent = 'End the story';
      setTimeout(function () { chapter(0); }, 140);
    }
    function endStory() {
      sec.classList.remove('telling'); clearTimeout(S.autoT); S.story = -1; S.focus = null; S.forced = null; S.auto = false; storyEl.hidden = true; document.getElementById('mp-story-btn').textContent = 'Tell the story';
      if (S.playing) { S.onEnd = null; stopPlay(); } setYear(S.year, true);
    }
    function chapter(i) {
      var c = STORY[i]; S.story = i; hideCard();
      S.focus = {}; S.forced = {}; c.refs.forEach(function (r) { S.focus[r] = 1; S.forced[r] = 1; });
      storyEl.textContent = '';
      var kick = el('div', 'kick'); kick.appendChild(el('span', '', c.k)); kick.appendChild(el('span', 'of', (i + 1) + ' of ' + STORY.length));
      var end = el('button', 'iconbtn', 'End'); end.type = 'button'; end.setAttribute('aria-label', 'End the story'); end.addEventListener('click', endStory); kick.appendChild(end); storyEl.appendChild(kick);
      storyEl.appendChild(el('h3', '', c.h));
      var p = el('p'); c.t.split(/(\{[pk]:[^}]+\})/).forEach(function (part) {
        var m = part.match(/^\{([pk]:[^}]+)\}$/);
        if (m) { var b = el('button', 'lnk', refName(m[1])); b.type = 'button'; b.addEventListener('click', function () { openRef(m[1]); }); p.appendChild(b); }
        else p.appendChild(document.createTextNode(part));
      });
      storyEl.appendChild(p);
      var nav = el('div', 'nav'), dots = el('div', 'mp-dots'); STORY.forEach(function (_, j) { var d = el('i'); if (j === i) d.className = 'on'; dots.appendChild(d); });
      var back = el('button', 'tb', '‹ Back'); back.type = 'button'; back.disabled = i === 0; back.addEventListener('click', function () { S.auto = false; chapter(i - 1); });
      var next = el('button', 'tb strong', i === STORY.length - 1 ? 'Finish' : 'Next ›'); next.type = 'button';
      next.addEventListener('click', function () { S.auto = false; if (i === STORY.length - 1) endStory(); else chapter(i + 1); });
      var auto = el('button', 'tb', S.auto ? 'Stop autoplay' : 'Autoplay'); auto.type = 'button'; pressed(auto, S.auto);
      auto.addEventListener('click', function () { S.auto = !S.auto; pressed(auto, S.auto); auto.textContent = S.auto ? 'Stop autoplay' : 'Autoplay'; if (S.auto) scheduleNext(); else clearTimeout(S.autoT); });
      nav.appendChild(dots); nav.appendChild(el('span', 'grow')); nav.appendChild(back); nav.appendChild(auto); nav.appendChild(next); storyEl.appendChild(nav);
      storyEl.hidden = false; storyEl.scrollTop = 0;
      // travel: camera to the chapter's region, years run up to its date
      fly(EXTRA_VIEWS[c.view] || REGIONS.filter(function (r) { return r[0] === c.view; })[0][2], 1500);
      if (S.playing) { S.onEnd = null; stopPlay(); }
      var from = Math.min(c.from, c.y), span = c.y - from;
      setYear(from, true);
      runTo(c.y, reduce ? 1e6 : Math.max(10, span / 4.5), function () { if (S.auto) scheduleNext(); });
      clearTimeout(S.autoT);
    }
    function scheduleNext() { clearTimeout(S.autoT); S.autoT = setTimeout(function () { if (!S.auto || S.story < 0 || S.playing) return; if (S.story < STORY.length - 1) chapter(S.story + 1); else { S.auto = false; endStory(); } }, 9000); }

    // ---------- from a profile: show someone on the map ----------
    function focusRef(ref) {
      if (S.story >= 0) endStory();
      var evs = EV.filter(function (e) { return e.ref === ref; }); if (!evs.length) return;
      var p = PPL[ref]; if (p && p.g !== 'anc' && !S.groups[p.g]) { S.groups[p.g] = 1; document.querySelectorAll('#mp-groups .tb').forEach(function (b, i) { var g = GROUPS.filter(function (x) { return x[0] !== 'anc'; })[i][0]; pressed(b, S.groups[g]); }); }
      if (p && !S.br[p.br]) S.br[p.br] = 1;
      S.focus = {}; S.focus[ref] = 1; setYear(Y1, true);
      var lons = evs.map(function (e) { return PLC[e.pk][2]; }), lats = evs.map(function (e) { return PLC[e.pk][1]; });
      var b = [[Math.min.apply(0, lons), Math.min.apply(0, lats)], [Math.max.apply(0, lons), Math.max.apply(0, lats)]], pad = Math.max(1.2, (b[1][0] - b[0][0]) * 0.25, (b[1][1] - b[0][1]) * 0.25);
      fly([[b[0][0] - pad, b[0][1] - pad], [b[1][0] + pad, b[1][1] + pad]], 1100);
      yrSub.textContent = 'Places for ' + refName(ref);
      var clear = function () { S.focus = null; setYear(S.year, true); cvO.removeEventListener('pointerdown', clear); };
      setTimeout(function () { cvO.addEventListener('pointerdown', clear); }, 400);
    }
    // A link to a place: bring it into view
    function focusPlace(pks) {
      var lons = pks.map(function (k) { return PLC[k][2]; }), lats = pks.map(function (k) { return PLC[k][1]; }), pad = 3;
      fly([[Math.min.apply(0, lons) - pad, Math.min.apply(0, lats) - pad], [Math.max.apply(0, lons) + pad, Math.max.apply(0, lats) + pad]], 1100);
    }
    function hasPlaces(ref) { return EV.some(function (e) { return e.ref === ref; }); }

    return {
      place: placeInfo,
      show: function (arg) {
        sec.classList.toggle('list', arg === 'list'); document.getElementById('mp-list').hidden = arg !== 'list';
        if (arg === 'list') { if (S.playing) stopPlay(); if (S.story >= 0) endStory(); return; }
        if (!started) boot();
        requestAnimationFrame(function () {
          resized(); paintHist();
var open = (current().open || '').split(':'), look = arg ? function () { focusRef(arg.replace('.', ':')); } : open[0] === 'm' ? function () { focusPlace(open[1].split('+')); } : null;
          if (look && ready) look(); else if (look) { var tries = 0, iv = setInterval(function () { if (ready || ++tries > 60) { clearInterval(iv); if (ready) look(); } }, 100); }
          draw();
        });
      },
      has: hasPlaces, redraw: function () { if (ready) draw(); }
    };
  })();

export { KPLACE, MAPV };
