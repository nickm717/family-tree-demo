import { FAMILY } from '#family/index.js';
import { CONF, K, KLINK, P, ROOT } from './state.js';
import { openOnChart, openPerson } from './nav.js';

  // ---------- helpers ----------
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function yr(s) { var m = (s || '').match(/\d{4}/); return m ? m[0] : ''; }
  function years(p) { var b = yr(p.b), d = yr(p.d); if (b && d) return b + '–' + d; if (b) return 'b. ' + b; if (d) return 'd. ' + d; return ''; }
  function place2(s) { return (s || '').split(',').slice(0, 2).join(',').trim(); }
  var kidsOf = {}; Object.keys(P).forEach(function (i) { [P[i].f, P[i].m].forEach(function (x) { if (x) (kidsOf[x] = kidsOf[x] || []).push(i); }); });
  var memo = {};
  function earlier(id) { if (memo[id] != null) return memo[id]; var s = {}; (function w(i) { if (!i || s[i] || !P[i]) return; s[i] = 1; w(P[i].f); w(P[i].m); })(id); return (memo[id] = Object.keys(s).length - 1); }
  function chainTo(id) {
    var q = [[ROOT]], seen = {}; seen[ROOT] = 1;
    while (q.length) { var p = q.shift(), c = p[p.length - 1]; if (c === id) return p; var n = P[c]; if (!n) continue; [n.f, n.m].forEach(function (x) { if (x && P[x] && !seen[x]) { seen[x] = 1; q.push(p.concat([x])); } }); }
    return null;
  }
  function isAnc(id) { return !!chainTo(id); }
  function genWord(g, male) {
    var base = male ? ['', 'father', 'grandfather', 'great-grandfather'] : ['', 'mother', 'grandmother', 'great-grandmother'];
    if (g <= 3) return base[g];
    return (g - 2) + '× great-grand' + (male ? 'father' : 'mother');
  }
  function relation(id) {
    var p = P[id]; if (p.rel) return p.rel;
    var ch = chainTo(id);
    if (ch) {
      if (ch.length === 1) return FAMILY.name;
      var g = ch.length - 1, male = P[ch[g - 1]].f === id;
      var side = ch[1] === P[ROOT].f ? 'father’s side' : 'mother’s side';
      if (g === 1) return FAMILY.name + '’s ' + (male ? 'father' : 'mother');
      return FAMILY.name + '’s ' + genWord(g, male) + ', on ' + FAMILY.their + ' ' + side;
    }
    var par = P[p.f] || P[p.m];
    if (par) return 'Sibling of ' + shortOf(kidsOf[p.f || p.m].filter(function (k) { return k !== id && isAnc(k); })[0] || '') ;
    return '';
  }
  function shortOf(id) { var p = P[id]; if (!p) return ''; return p.short || p.name.replace(/\s*\(.*?\)\s*/g, ' ').split(' ')[0]; }
  function nameOf(id) { var p = P[id]; if (p.short) return p.short; var w = p.name.replace(/\s*\(.*?\)\s*/g, ' ').replace(/"[^"]*"/g, ' ').trim().split(/\s+/); return w.length > 1 ? w[0] + ' ' + w[w.length - 1] : w[0]; }
  function roleOf(id, childId) { if (!childId) return ''; var c = P[childId]; return nameOf(childId) + '\u2019s ' + (c.f === id ? 'father' : 'mother'); }
  function chip(conf) { var c = CONF[conf] || CONF.doc; return el('span', 'chip ' + c[1], c[0]); }
  function spousesOf(id) {
    var s = {}; (P[id].spouse || []).forEach(function (x) { if (P[x]) s[x] = 1; });
    (kidsOf[id] || []).forEach(function (c) { var o = P[c].f === id ? P[c].m : P[c].f; if (o && P[o]) s[o] = 1; });
    return Object.keys(s);
  }
  function siblingsOf(id) { var n = P[id], out = []; Object.keys(P).forEach(function (i) { if (i === id) return; var q = P[i]; if ((n.f && q.f === n.f) || (n.m && q.m === n.m)) out.push(i); }); return out.sort(byBirth); }
  function byBirth(a, b) { return (+yr(P[a].b) || 9999) - (+yr(P[b].b) || 9999); }
  function personBtn(id, label) { var b = el('button', 'lnk', label || P[id].name); b.type = 'button'; b.addEventListener('click', function () { openPerson(id); }); return b; }

  // A ref is p:<person id>, or k:<chart id> for someone only on the descendants chart
  function kParentName(k) { var par = K[k] && K[k].par; if (!par) return ''; if (par === 'k0') return FAMILY.chart.founder; if (KLINK[par]) return P[KLINK[par]].name; return K[par].name; }
  function refName(ref) { var t = ref.slice(0, 1), id = ref.slice(2); if (t === 'p') return P[id] ? P[id].name : id; if (!K[id]) return id; return K[id].par === 'k0' ? (K[id].name.includes(FAMILY.chart.surname) ? K[id].name : K[id].name + ' ' + FAMILY.chart.surname) : K[id].name; }
  function refSub(ref) { if (ref.slice(0, 1) !== 'k') return ''; var k = ref.slice(2); if (!K[k] || K[k].par === 'k0') return FAMILY.chart.name; return 'child of ' + kParentName(k); }
  function refBtn(ref, cls) { var b = el('button', cls || 'lnk', refName(ref)); b.type = 'button'; b.addEventListener('click', function () { if (ref.charAt(0) === 'k') openOnChart(ref.slice(2)); else openPerson(ref.slice(2)); }); return b; }

export { byBirth, chainTo, chip, earlier, el, isAnc, kidsOf, nameOf, personBtn, place2, refBtn, refName, refSub, relation, roleOf, shortOf, siblingsOf, spousesOf, years, yr };
