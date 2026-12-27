import { FAMILY } from '#family/index.js';
import { K, KIDS, KLINK, P, PLINK, ROOT } from './state.js';
import { el, shortOf, siblingsOf, years } from './helpers.js';
import { kc } from './descendants.js';
import { closeRef, openOnChart, openPerson, profileInset, reducedMotion } from './nav.js';
import { branches, deepen, tint } from './fan-layout.js';
import { popover } from './popover.js';

  // ---------- family chart ----------
  var FC = (function () {
    var wrap = document.getElementById('fc-wrap'), canvas = document.getElementById('fc-canvas'), ruler = document.getElementById('fc-ruler');
    var SECOND = FAMILY.chart.second;
    var LINEK = {}; Object.keys(PLINK).forEach(function (pid) { if (PLINK[pid] !== 'k0') LINEK[pid] = PLINK[pid]; }); // line person -> their chart node
    var GENLAB = [FAMILY.name, 'Parents', 'Grandparents', 'Great-grandparents'];
    function genLabel(g) { return g < 4 ? GENLAB[g] : (g - 2) + '\u00d7 great-grandparents'; }
    var ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'];
    function parentsOf(id) { var p = P[id], out = []; if (!p) return out; if (p.f && P[p.f]) out.push({ id: p.f, k: 0 }); if (p.m && P[p.m]) out.push({ id: p.m, k: 1 }); var st = FAMILY.step[id]; if (st && P[st]) out.push({ id: st, step: true }); return out; }
    // Ahnentafel numbers and generations for everyone shown as an ancestor box
    var AHN = {}, GEN = {}, CHAIN = {};
    (function walk(id, n, g, chain) { if (AHN[id] != null) return; AHN[id] = n; GEN[id] = g; CHAIN[id] = chain; parentsOf(id).forEach(function (q, i) { walk(q.id, q.step ? null : (n == null ? null : 2 * n + q.k), g + 1, chain.concat([q.id])); }); })(ROOT, 1, 0, [ROOT]);
    var hid = {}; function hidden(id) { if (hid[id] != null) return hid[id]; var s = 0; parentsOf(id).forEach(function (q) { s += 1 + hidden(q.id); }); return (hid[id] = s); }
    // D’Aboville numbers
    var DAB = { k0: '1' }; (function w(k) { (KIDS[k] || []).forEach(function (c, i) { DAB[c] = DAB[k] + '.' + (i + 1); w(c); }); })('k0');
    // m.1 / m.2 tags for children of people with more than one union
    function unionTag(k) {
      var c = K[k], par = K[c.par]; if (!par) return '';
      if (c.par === 'k0') return SECOND.ids.includes(k) ? 'm.2' : '';
      var names = (par.sp || par.note || '').replace(/^m\.\s*/, '').split(/,?\s+then\s+/i);
      if (names.length < 2) return '';
      var m = (c.note || '').match(/with\s+(.+)$/i); if (!m) return '';
      for (var i = 0; i < names.length; i++) if (names[i].toLowerCase().indexOf(m[1].toLowerCase().split(' ')[0]) >= 0) return 'm.' + (i + 1);
      return '';
    }
    function kTotal(k) { return kc(k); }
    // collateral relatives (brothers and sisters) for each person on the home person's line
    function collOf(id) {
      if (LINEK[id]) { var kk = LINEK[id], par = K[kk].par; return (KIDS[par] || []).filter(function (x) { return x !== kk; }).map(function (x) { return { t: 'k', id: x }; }); }
      if (id === ROOT || !AHN.hasOwnProperty(id)) return [];
      return siblingsOf(id).filter(function (x) { return !AHN.hasOwnProperty(x); }).map(function (x) { return { t: 'p', id: x }; });
    }
    // owner (line person) of each collateral, for selection
    var OWNER = {}, KPATH = {};
    Object.keys(AHN).forEach(function (id) { collOf(id).forEach(function (c) { OWNER[c.t + ':' + c.id] = id; if (c.t === 'k') (function w(k, path) { KPATH[k] = path; OWNER['k:' + k] = id; (KIDS[k] || []).forEach(function (x) { w(x, path.concat([x])); }); })(c.id, [c.id]); }); });

    var S = { exp: {}, sib: {}, kx: {}, sel: 'p:' + ROOT, compact: false };
    [ROOT].concat(FAMILY.openInChart).forEach(function (i) { S.exp[i] = 1; });

    // Boxes take the colour of their branch, as in the fan; brothers and sisters are paler
    var HOME = branches(P);
    function wash(key) {
      var id = key.slice(2), line = key.charAt(0) === 'p' && AHN.hasOwnProperty(id) ? id : OWNER[key];
      return line === ROOT ? 'var(--moss-soft)' : tint((HOME[line] || {}).branch, line === id ? GEN[id] : 11);
    }
    function selChain() {
      var t = S.sel.split(':')[0], id = S.sel.slice(t.length + 1);
      if (t === 'p' && AHN.hasOwnProperty(id)) return { anc: CHAIN[id], coll: [] };
      var own = OWNER[S.sel]; if (!own) return { anc: [ROOT], coll: [] };
      return { anc: CHAIN[own], coll: t === 'k' ? KPATH[id] : [id] };
    }
    function box(opts) {
      var b = el('div', 'ft-box' + (opts.step ? ' step' : '')); b.dataset.key = opts.key; var fill = wash(opts.key); b.style.setProperty('--wash', fill); b.style.setProperty('--deep', deepen(fill));
      var main = el('button', 'ft-main'); main.type = 'button';
      var nm = el('span', 'ft-nm'); if (opts.tag) { var tg = el('span', 'ft-tag', opts.tag); tg.title = opts.tagTitle || ''; nm.appendChild(tg); } nm.appendChild(document.createTextNode(opts.name)); main.appendChild(nm);
      if (opts.yr || opts.num) { var yrw = el('span', 'ft-yr'); yrw.appendChild(el('span', '', opts.yr || '')); if (opts.num) yrw.appendChild(el('span', 'fc-num', opts.num)); main.appendChild(yrw); }
      (opts.sp || []).forEach(function (s) { main.appendChild(el('span', 'ft-sp', s)); });
      main.setAttribute('aria-label', opts.name + (opts.yr ? ', ' + opts.yr : ''));
      main.addEventListener('click', function () { if (drag && drag.moved) return; select(opts.key); openKey(opts.key); });
      b.appendChild(main);
      if (opts.tog) { var t = el('button', 'ft-tog', opts.tog.open ? '\u2212' : '+' + opts.tog.n); t.type = 'button'; t.setAttribute('aria-expanded', String(!!opts.tog.open)); t.setAttribute('aria-label', (opts.tog.open ? 'Collapse ' : 'Expand ') + opts.name + (opts.tog.what ? ', ' + opts.tog.what : '')); t.addEventListener('click', function (e) { e.stopPropagation(); opts.tog.fn(); }); b.appendChild(t); }
      if (opts.kids) { var kb = el('button', 'ft-sib', opts.kids.open ? 'Hide descendants' : opts.kids.n + (opts.kids.n === 1 ? ' descendant' : ' descendants') + ' \u203a'); kb.type = 'button'; kb.setAttribute('aria-expanded', String(!!opts.kids.open)); kb.setAttribute('aria-label', (opts.kids.open ? 'Hide ' : 'Show ') + opts.kids.n + ' descendants of ' + opts.name); kb.addEventListener('click', function (e) { e.stopPropagation(); opts.kids.fn(); }); b.appendChild(kb); }
      if (opts.sib) { var sb = el('button', 'ft-sib', (opts.sib.open ? 'Hide ' : '') + opts.sib.n + (opts.sib.n === 1 ? ' brother or sister' : ' brothers and sisters') + (opts.sib.open ? '' : ' \u203a')); sb.type = 'button'; sb.setAttribute('aria-expanded', String(!!opts.sib.open)); sb.addEventListener('click', function (e) { e.stopPropagation(); opts.sib.fn(); }); b.appendChild(sb); }
      return b;
    }
    function collNode(c) {
      var wrapc = el('div', 'ft-c'), key = c.t + ':' + c.id, b;
      if (c.t === 'k') {
        var n = K[c.id], tot = kTotal(c.id), tag = unionTag(c.id);
        b = box({ key: key, name: n.name, yr: n.dates, sp: [n.sp].filter(Boolean), num: DAB[c.id], tag: tag, tagTitle: tag === 'm.2' ? (SECOND.ids.includes(c.id) ? SECOND.title : 'Child of the second marriage') : (tag ? 'Child of the first marriage' : ''),
          kids: tot ? { n: tot, open: !!S.kx[c.id], fn: function () { toggle(S.kx, c.id, key); } } : null });
        wrapc.appendChild(b);
        if (tot && S.kx[c.id]) { var ck = el('div', 'ft-ck'); (KIDS[c.id] || []).forEach(function (x) { ck.appendChild(collNode({ t: 'k', id: x })); }); wrapc.appendChild(ck); }
      } else {
        var p = P[c.id]; b = box({ key: key, name: p.name, yr: years(p) });
        wrapc.appendChild(b);
      }
      return wrapc;
    }
    function node(id, step, depth) {
      var p = P[id], nd = el('div', 'ft-node' + (step ? ' step' : '')), cell = el('div', 'ft-cell'), key = 'p:' + id;
      var pars = parentsOf(id), open = !!S.exp[id] && pars.length > 0, colls = collOf(id);
      var sps = FAMILY.laterSpouses[id] || [];
      cell.appendChild(box({ key: key, name: p.name, yr: years(p), sp: sps, step: step, num: AHN[id] != null ? String(AHN[id]) : (step ? 'step' : ''),
        tog: pars.length ? { n: hidden(id), open: open, what: (open ? 'hide' : 'show') + ' parents', fn: function () { toggle(S.exp, id, key); } } : null,
        sib: colls.length ? { n: colls.length, open: !!S.sib[id], fn: function () { toggle(S.sib, id, key); } } : null }));
      if (colls.length && S.sib[id]) { var sg = el('div', 'ft-sibs'); sg.appendChild(el('div', 'ft-sh', 'Brothers and sisters of ' + shortOf(id))); colls.forEach(function (c) { sg.appendChild(collNode(c)); }); cell.appendChild(sg); }
      nd.appendChild(cell);
      maxDepth = Math.max(maxDepth, depth);
      if (open) { nd.classList.add('open'); var pc = el('div', 'ft-par'); pars.forEach(function (q) { pc.appendChild(node(q.id, q.step, depth + 1)); }); nd.appendChild(pc); }
      return nd;
    }
    var maxDepth = 0;
    function render(anchorKey) {
      var before = anchorKey ? keyRect(anchorKey) : null;
      maxDepth = 0; canvas.textContent = ''; canvas.appendChild(node(ROOT, false, 0));
      ruler.textContent = ''; for (var g = 0; g <= maxDepth; g++) { var s = el('span'); s.appendChild(el('b', '', 'Gen ' + (ROMAN[g] || g + 1))); s.appendChild(el('i', 'rl-full', genLabel(g))); s.appendChild(el('i', 'rl-short', g < 3 ? genLabel(g) : (g === 3 ? 'Great-grand.' : (g - 2) + '\u00d7 great'))); s.title = genLabel(g); ruler.appendChild(s); }
      paintSel();
      if (before) { var after = keyRect(anchorKey); if (after) { wrap.scrollLeft += after.left - before.left; wrap.scrollTop += after.top - before.top; } }
    }
    function keyRect(k) { var e = canvas.querySelector('[data-key="' + cssEsc(k) + '"]'); return e ? e.getBoundingClientRect() : null; }
    function cssEsc(s) { return s.replace(/["\\]/g, '\\$&'); }
    function toggle(set, id, key) { if (set[id]) delete set[id]; else set[id] = 1; render(key); }
    function paintSel() {
      var ch = selChain(), on = {};
      ch.anc.forEach(function (i) { on['p:' + i] = 1; }); ch.coll.forEach(function (i) { on[(i.charAt(0) === 'k' && K[i] ? 'k:' : 'p:') + i] = 1; });
      canvas.querySelectorAll('.ft-box').forEach(function (b) { b.classList.toggle('onpath', !!on[b.dataset.key]); b.classList.toggle('sel', b.dataset.key === S.sel); });
    }
    function select(key) { S.sel = key; paintSel(); }
    function openKey(key) { if (key.charAt(0) === 'k') openOnChart(key.slice(2)); else openPerson(key.slice(2)); }
    // The part of the window not under the profile or the buttons
    function clearing() {
      var w = wrap.getBoundingClientRect(), inset = profileInset();
      return { left: w.left, right: Math.min(w.right, innerWidth - inset.right), top: w.top + 34, bottom: Math.min(w.bottom - (inset.bottom ? 0 : 84), innerHeight - inset.bottom) };
    }
    // Centre the chosen person, or with `gently` only move if some of their box is out of sight
    function jump(smooth, gently) {
      var e = canvas.querySelector('[data-key="' + cssEsc(S.sel) + '"]'); if (!e) return;
      var c = clearing(), r = e.getBoundingClientRect();
      if (gently && r.left >= c.left + 8 && r.right <= c.right - 8 && r.top >= c.top + 8 && r.bottom <= c.bottom - 8) return;
      wrap.scrollBy({ left: (r.left + r.right - c.left - c.right) / 2, top: (r.top + r.bottom - c.top - c.bottom) / 2, behavior: smooth && !reducedMotion() ? 'smooth' : 'instant' });
    }
    function reveal(key) {
      var t = key.split(':')[0], id = key.slice(t.length + 1);
      if (t === 'p' && AHN.hasOwnProperty(id)) { CHAIN[id].slice(0, -1).forEach(function (i) { S.exp[i] = 1; }); }
      else { var own = OWNER[key]; if (!own) return; CHAIN[own].slice(0, -1).forEach(function (i) { S.exp[i] = 1; }); S.sib[own] = 1; if (t === 'k') KPATH[id].slice(0, -1).forEach(function (k) { S.kx[k] = 1; }); }
      S.sel = key; render(); requestAnimationFrame(function () { jump(false); });
    }
    document.getElementById('fc-jump').addEventListener('click', function () { jump(true); });
    document.getElementById('fc-collapse').addEventListener('click', function () {
      var key = S.sel, ch = selChain(); S.exp = {}; S.sib = {}; S.kx = {};
      ch.anc.slice(0, ch.coll.length ? ch.anc.length : -1).forEach(function (i) { S.exp[i] = 1; });
      if (ch.coll.length) { S.sib[ch.anc[ch.anc.length - 1]] = 1; ch.coll.slice(0, -1).forEach(function (k) { S.kx[k] = 1; }); }
      delete S.exp[ch.anc[ch.anc.length - 1]];
      render(); requestAnimationFrame(function () { jump(true); });
    });
    document.getElementById('fc-expand').addEventListener('click', function () {
      Object.keys(AHN).forEach(function (i) { if (parentsOf(i).length) S.exp[i] = 1; if (collOf(i).length) S.sib[i] = 1; });
      Object.keys(KPATH).forEach(function (k) { if (KIDS[k]) S.kx[k] = 1; });
      render(S.sel);
    });
    var cbtn = document.getElementById('fc-compact');
    cbtn.addEventListener('click', function () { S.compact = !S.compact; wrap.classList.toggle('compact', S.compact); cbtn.setAttribute('aria-pressed', String(S.compact)); render(S.sel); });
    // drag to pan with a mouse (touch uses native scrolling)
    var drag = null;
    wrap.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, l: wrap.scrollLeft, t: wrap.scrollTop, moved: false, on: true }; });
    window.addEventListener('pointermove', function (e) { if (!drag || !drag.on) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return; drag.moved = true; wrap.classList.add('drag'); wrap.scrollLeft = drag.l - dx; wrap.scrollTop = drag.t - dy; });
    window.addEventListener('pointerup', function () { if (!drag) return; drag.on = false; wrap.classList.remove('drag'); setTimeout(function () { drag = null; }); }); // the click that follows still needs to know it was a drag
    canvas.addEventListener('click', function (e) { if (!e.target.closest('button') && !(drag && drag.moved)) closeRef(); });
    // zoom
    S.zoom = 1;
    
    function setZoom(z, cx, cy) {
      z = Math.max(0.35, Math.min(1.6, Math.round(z * 100) / 100));
      var w = wrap.clientWidth, h = wrap.clientHeight; if (cx == null) { cx = w / 2; cy = h / 2; }
      var x = (wrap.scrollLeft + cx) / S.zoom, y = (wrap.scrollTop + cy) / S.zoom;
      S.zoom = z; canvas.style.zoom = z; ruler.style.zoom = z;
      wrap.scrollLeft = x * z - cx; wrap.scrollTop = y * z - cy;
    }
    document.getElementById('fc-zin').addEventListener('click', function () { setZoom(S.zoom + 0.1); });
    document.getElementById('fc-zout').addEventListener('click', function () { setZoom(S.zoom - 0.1); });
    document.getElementById('fc-zreset').addEventListener('click', function () { setZoom(1); });
    document.getElementById('fc-fit').addEventListener('click', function () {
      var natural = canvas.scrollWidth / S.zoom, nh = canvas.scrollHeight / S.zoom;
      var z = Math.min(1, (wrap.clientWidth - 8) / natural, Math.max(0.35, (wrap.clientHeight - 90) / nh));
      setZoom(z, 0, 0); wrap.scrollLeft = 0; wrap.scrollTop = 0;
    });
    wrap.addEventListener('wheel', function (e) { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); var r = wrap.getBoundingClientRect(); setZoom(S.zoom * (e.deltaY < 0 ? 1.08 : 0.926), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    var closeMenu = popover(document.getElementById('fc-morebtn'), document.getElementById('fc-menu')), nb = document.getElementById('fc-nums');
    ['fc-jump', 'fc-collapse', 'fc-expand', 'fc-zreset'].forEach(function (id) { document.getElementById(id).addEventListener('click', closeMenu); });
    function setNums(on, save) { wrap.classList.toggle('nums', on); nb.setAttribute('aria-pressed', String(on)); if (save) { try { localStorage.setItem('chart-nums', on ? '1' : '0'); } catch (e) {} } }
    nb.addEventListener('click', function () { setNums(nb.getAttribute('aria-pressed') !== 'true', true); });
    (function () { var v = '0'; try { v = localStorage.getItem('chart-nums') || '0'; } catch (e) {} setNums(v === '1', false); })();
    // The chart's own box for someone named in a link; people on the descendants chart can have either kind of name
    function keyFor(ref) {
      if (!ref || (ref.charAt(0) !== 'p' && ref.charAt(0) !== 'k')) return null;
      var id = ref.slice(2), chart = 'k:' + (ref.charAt(0) === 'k' ? id : PLINK[id]);
      return ref.charAt(0) === 'p' && (AHN.hasOwnProperty(id) || OWNER[ref]) ? ref : OWNER[chart] ? chart : null;
    }
    var started = false;
    function show(r) {
      var key = keyFor(r.open) || keyFor(r.id), first = !started;
      if (first) { started = true; render(); }
      if (key && (key !== S.sel || !keyRect(key))) {
        if (keyRect(key)) { select(key); requestAnimationFrame(function () { jump(true, true); }); } else reveal(key);
      } else if (first || key) requestAnimationFrame(function () { jump(!first, !first); });
    }
    return { show: show, has: function (ref) { return !!keyFor(ref); } };
  })();

export { FC };
