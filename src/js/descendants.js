import { FAMILY } from '#family/index.js';
import { K, KIDS, KLINK } from './state.js';
import { el } from './helpers.js';
import { openOnChart } from './nav.js';
import { monogram } from './names.js';

  // ---------- everyone descended from one couple ----------
  var CHART = FAMILY.chart, PATH = '#tree/' + CHART.slug + '/';
  var kcount = {}; function kc(i) { if (kcount[i] != null) return kcount[i]; var n = 0; (KIDS[i] || []).forEach(function (k) { n += 1 + kc(k); }); return (kcount[i] = n); }
  function kchain(i) { var p = []; while (i) { p.unshift(i); i = K[i].par; } return p; }
  function kname(i) { return i === 'k0' ? CHART.short : K[i].name; }
  function age(dates) {
    var m = (dates || '').match(/^(\d{1,2}) (\w{3}) (\d{4}) – (\d{1,2}) (\w{3}) (\d{4})$/); if (!m) return '';
    var M = 'JanFebMarAprMayJunJulAugSepOctNovDec'; var b = new Date(+m[3], M.indexOf(m[2]) / 3, +m[1]), d = new Date(+m[6], M.indexOf(m[5]) / 3, +m[4]);
    var a = d.getFullYear() - b.getFullYear(); if (d.getMonth() < b.getMonth() || (d.getMonth() === b.getMonth() && d.getDate() < b.getDate())) a--;
    return a >= 1 ? ', aged ' + a : '';
  }
  function renderDescendants(id, hl) {
    if (!K[id]) id = 'k0';
    var n = K[id], at = function (i) { return document.getElementById(i); };
    ['kcrumbs', 'kfocus', 'kgrid'].forEach(function (i) { at(i).textContent = ''; });
    var link = function (label, k, cls) { var a = el('a', cls, label); a.href = KIDS[k] ? PATH + k : PATH + K[k].par + '/' + k; return a; };
    kchain(id).forEach(function (k, i, all) {
      if (i) at('kcrumbs').append(el('span', 'sep', '›'));
      at('kcrumbs').append(i === all.length - 1 ? el('span', 'cur', kname(k)) : link(kname(k), k, ''));
    });

    at('kcrumbs').hidden = !n.par;

    // The person or couple in focus
    var box = at('kfocus'), head = el('div', 'pf-head'), text = el('div');
    box.classList.toggle('direct', !!n.direct);
    head.append(mark(id === 'k0' ? CHART.initials : monogram(n.name)), text);
    text.append(el('h3', 'nm', id === 'k0' ? CHART.couple : n.name));
    if (n.direct) text.append(el('p', 'own', FAMILY.name + '’s line'));
    box.append(head);
    var d = kc(id);
    [n.dates ? n.dates + age(n.dates) : '', n.sp, n.note, d ? d + (d === 1 ? ' descendant' : ' descendants') + ' on the chart' : 'No descendants on the chart'].filter(Boolean).forEach(function (t) { box.append(el('p', 'meta', t)); });
    var acts = el('div', 'dw-actions'), know = el('button', 'pill go', 'What we know ›');
    know.type = 'button'; know.addEventListener('click', function () { openOnChart(id); });
    if (id !== 'k0' || KLINK[id]) acts.append(know);
    if (KLINK[id]) { var up = el('a', 'pill', 'Their ancestors ›'); up.href = '#tree/fan/' + KLINK[id]; acts.append(up); }
    box.append(acts);
    var sibs = (KIDS[n.par] || []).filter(function (k) { return k !== id; });
    if (sibs.length) {
      var row = el('div', 'dw-actions');
      sibs.forEach(function (k) { var y = (K[k].dates.match(/\d{4}/) || [''])[0]; row.append(link(K[k].name + (y ? ' (' + y + ')' : ''), k, 'pill')); });
      box.append(el('h4', 'sub', sibs.length > 1 ? 'Siblings' : 'Sibling'), row);
    }

    // Their children: a row opens that branch, or the profile of someone with no children on the chart
    var ks = KIDS[id] || [], list = at('kgrid');
    at('kgrid-h').textContent = ks.length ? (ks.length === 1 ? 'Their child' : 'Their ' + ks.length + ' children') : '';
    list.hidden = !ks.length;
    ks.forEach(function (k) {
      var c = K[k], cnt = kc(k), r = el(cnt ? 'a' : 'button', 'kc' + (c.direct ? ' direct' : '') + (k === hl ? ' hl' : '')), t = el('span', 'kt');
      if (cnt) r.href = PATH + k; else { r.type = 'button'; r.addEventListener('click', function () { openOnChart(k); }); }
      t.append(el('span', 'nm', c.name));
      if (c.direct) t.append(el('span', 'own', FAMILY.name + '’s line'));
      [c.dates ? c.dates + age(c.dates) : '', c.sp, c.note].filter(Boolean).forEach(function (x) { t.append(el('span', 'meta', x)); });
      r.append(mark(monogram(c.name)), t, el('span', 'cnt', (cnt ? cnt + ' descendant' + (cnt === 1 ? '' : 's') : '') + ' ›'));
      list.append(r);
    });
    if (hl) { var h = list.querySelector('.hl'); if (h) h.scrollIntoView({ block: 'center' }); }
  }
  function mark(letters) { var m = el('span', 'pf-mark', letters); m.setAttribute('aria-hidden', 'true'); return m; }

export { age, kc, kname, renderDescendants };
