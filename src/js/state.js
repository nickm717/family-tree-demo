import { inOrder } from './when.js';

async function getJson(url) {
  const r = await fetch(url, { credentials: 'same-origin' });
  if (!r.ok) throw new Error(url + ' failed: ' + r.status);
  return r.json();
}

var D = await getJson('/data.json'); var MD = await getJson('/mapdata.json'); var ROOT = D.config.rootId, SIDES = D.config.sides;
  var P = D.people, K = {}, KIDS = {}, KORDER = [], SRC = D.sources;
  D.chart.forEach(function (r) { K[r[0]] = { id: r[0], par: r[1], name: r[2], dates: r[3], sp: r[4], note: r[5], sheet: r[6], direct: r[7] }; KORDER.push(r[0]); if (r[1]) (KIDS[r[1]] = KIDS[r[1]] || []).push(r[0]); });
  var KLINK = D.klink, PLINK = {}; Object.keys(KLINK).forEach(function (k) { PLINK[KLINK[k]] = k; });

  var CONF = D.config.confidence, SCORES = D.scores || {};

  // Documents and records, oldest first and undated last
  var ARTIFACTS = inOrder(D.artifacts || []);

export { ARTIFACTS, CONF, K, KIDS, KLINK, KORDER, MD, P, PLINK, ROOT, SCORES, SIDES, SRC };
