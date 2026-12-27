// Integrity checks for data/. Exit code 1 on errors (so `npm run build` fails); warnings never fail.
import { pathToFileURL } from 'node:url';
import { checkArtifacts } from './lib/artifacts.mjs';
import { readDataDir } from './lib/data-io.mjs';

const STRING_FIELDS = ['id', 'name', 'b', 'bp', 'd', 'dp', 'f', 'm', 'conf', 'short', 'chart', 'aka', 'rel', 'region'];
const SOURCE_TYPES = ['primary', 'derivative', 'published', 'family', 'tree'];
const ARRAY_FIELDS = ['notes', 'src', 'open', 'spouse'];

export function validateData({ data, mapdata, config, sourceTypes, files, artifacts, images = [] }) {
  const errors = [];
  const warnings = [];
  const people = data.people;
  const confLevels = new Set(Object.keys(config?.confidence ?? {}));
  if (!config || !config.rootId || !config.sides || !config.confidence) errors.push('config.json is missing or lacks rootId, sides or confidence');
  const used = new Set();

  if (files) {
    const seen = new Set();
    for (const { filename, person } of files) {
      if (filename !== `${person.id}.json`) errors.push(`${filename}: file name does not match id "${person.id}"`);
      if (seen.has(person.id)) errors.push(`${filename}: duplicate id "${person.id}"`);
      seen.add(person.id);
    }
  }

  for (const [id, p] of Object.entries(people)) {
    const at = `person ${id}`;
    for (const k of STRING_FIELDS) if (typeof p[k] !== 'string') errors.push(`${at}: "${k}" must be a string`);
    for (const k of ARRAY_FIELDS) {
      if (!Array.isArray(p[k]) || p[k].some((x) => typeof x !== 'string')) errors.push(`${at}: "${k}" must be an array of strings`);
    }
    if (p.surname !== undefined && (typeof p.surname !== 'string' || !p.name.endsWith(p.surname))) errors.push(`${at}: "surname" must be the last words of "name"`);
    if (p.known !== undefined && typeof p.known !== 'string') errors.push(`${at}: "known" must be a string`);
    for (const g of p.img === undefined ? [] : [].concat(p.img)) {
      if (!g || typeof g.u !== 'string' || typeof g.cap !== 'string' || typeof g.link !== 'string') errors.push(`${at}: each "img" needs string fields u, cap and link`);
    }
    if (p.id !== id) errors.push(`${at}: id mismatch "${p.id}"`);
    if (confLevels.size && !confLevels.has(p.conf)) errors.push(`${at}: unknown confidence "${p.conf}"`);
    for (const k of ['f', 'm']) if (p[k] && !people[p[k]]) errors.push(`${at}: ${k} "${p[k]}" is not a person`);
    for (const s of p.spouse ?? []) if (!people[s]) errors.push(`${at}: spouse "${s}" is not a person`);
    for (const s of p.src ?? []) {
      used.add(s);
      if (!(s in data.sources)) errors.push(`${at}: source "${s}" is not in sources.json`);
    }
    for (const k of ['b', 'd']) if (p[k] && !/\d{4}/.test(p[k])) warnings.push(`${at}: ${k} "${p[k]}" has no 4-digit year`);
  }

  for (const id of Object.keys(data.sources)) if (!used.has(id)) warnings.push(`source "${id}" is never cited`);
  if (sourceTypes) {
    for (const id of Object.keys(data.sources)) {
      const st = sourceTypes[id];
      if (!st) { errors.push(`source "${id}" has no entry in source-types.json`); continue; }
      if (!SOURCE_TYPES.includes(st.type)) errors.push(`source-types.json: "${id}" has unknown type "${st.type}"`);
      if (typeof st.origin !== 'string' || !st.origin.trim()) errors.push(`source-types.json: "${id}" needs an origin`);
    }
    for (const id of Object.keys(sourceTypes)) if (!(id in data.sources)) warnings.push(`source-types.json: "${id}" is not in sources.json`);
  }
  if (config?.rootId && !people[config.rootId]) errors.push(`config.rootId "${config.rootId}" is not a person`);

  for (const id of config?.pinnedIds ?? []) if (!people[id]) errors.push(`pinned person "${id}" (referenced by the viewer code) no longer exists`);

  // Descendants chart.
  const chartIds = new Set(data.chart.map((r) => r[0]));
  for (const r of data.chart) if (r[1] && !chartIds.has(r[1])) errors.push(`chart ${r[0]}: parent "${r[1]}" is not a chart row`);
  for (const [k, pid] of Object.entries(data.klink)) {
    if (!chartIds.has(k)) errors.push(`klink: "${k}" is not a chart row`);
    if (!people[pid]) errors.push(`klink ${k}: person "${pid}" does not exist`);
  }
  for (const p of Object.values(people)) if (p.chart && !chartIds.has(p.chart)) errors.push(`person ${p.id}: chart "${p.chart}" is not a chart row`);

  // Map files.
  if (mapdata) {
    const pref = (ref, at) => {
      const [kind, id] = String(ref).split(':');
      const ok = kind === 'p' ? people[id] : kind === 'k' ? chartIds.has(id) : false;
      if (!ok) errors.push(`${at}: ref "${ref}" does not exist (use p:<personId> or k:<chartId>)`);
    };
    const place = (pk, at) => { if (!(pk in mapdata.places)) errors.push(`${at}: place "${pk}" is not in map/places.json`); };
    for (const ref of Object.keys(mapdata.people)) pref(ref, 'map/people.json');
    mapdata.events.forEach((e, i) => { place(e[3], `map/events.json[${i}]`); pref(e[4], `map/events.json[${i}]`); });
    mapdata.lines.forEach((l, i) => { place(l[1], `map/lines.json[${i}]`); place(l[2], `map/lines.json[${i}]`); pref(l[5], `map/lines.json[${i}]`); });
    for (const k of Object.keys(mapdata.kplace)) if (!chartIds.has(k)) errors.push(`map/kplace.json: "${k}" is not a chart row`);
  }

  if (artifacts) {
    const r = checkArtifacts({ artifacts, images, data });
    errors.push(...r.errors); warnings.push(...r.warnings);
  }

  // Ancestry cycles (DFS over f/m).
  const state = {};
  const visit = (id, trail) => {
    if (!people[id]) return;
    if (state[id] === 1) { errors.push(`ancestry cycle: ${[...trail, id].join(' -> ')}`); return; }
    if (state[id] === 2) return;
    state[id] = 1;
    for (const k of ['f', 'm']) if (people[id][k]) visit(people[id][k], [...trail, id]);
    state[id] = 2;
  };
  for (const id of Object.keys(people)) visit(id, []);

  return { errors, warnings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { errors, warnings } = validateData(readDataDir(process.argv[2] || 'data'));
  for (const w of warnings) console.warn(`warn:  ${w}`);
  for (const e of errors) console.error(`ERROR: ${e}`);
  console.log(`${errors.length} errors, ${warnings.length} warnings`);
  process.exit(errors.length ? 1 : 0);
}
