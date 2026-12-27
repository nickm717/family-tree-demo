import { mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const MAP_KEYS = ['kplace', 'places', 'people', 'events', 'lines'];

const writeJson = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

/** Writes `data` and `mapdata` into the data/ layout. */
export function writeDataDir(root, data, mapdata) {
  const people = join(root, 'people');
  rmSync(people, { recursive: true, force: true });
  mkdirSync(people, { recursive: true });
  mkdirSync(join(root, 'map'), { recursive: true });
  for (const [id, person] of Object.entries(data.people)) writeJson(join(people, `${id}.json`), person);
  writeJson(join(root, 'sources.json'), data.sources);
  writeJson(join(root, 'chart.json'), data.chart);
  writeJson(join(root, 'klink.json'), data.klink);
  for (const k of MAP_KEYS) writeJson(join(root, 'map', `${k}.json`), mapdata[k]);
}

/** Reads data/ back into `{ data, mapdata, config, sourceTypes, files, artifacts, images }`. `files` lists `{ filename, person }` for validation; `images` lists what is in data/artifacts/. */
export function readDataDir(root) {
  const dir = join(root, 'people');
  const filenames = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  const files = filenames.map((filename) => ({ filename, person: readJson(join(dir, filename)) }));
  const people = {};
  for (const { person } of files) people[person.id] = person;
  const data = {
    people,
    chart: readJson(join(root, 'chart.json')),
    klink: readJson(join(root, 'klink.json')),
    sources: readJson(join(root, 'sources.json')),
  };
  const mapdata = {};
  for (const k of MAP_KEYS) mapdata[k] = readJson(join(root, 'map', `${k}.json`));
  const configPath = join(root, 'config.json');
  const config = existsSync(configPath) ? readJson(configPath) : null;
  const stPath = join(root, 'source-types.json');
  const sourceTypes = existsSync(stPath) ? readJson(stPath) : null;
  const artPath = join(root, 'artifacts.json');
  const artifacts = existsSync(artPath) ? readJson(artPath) : [];
  const scans = join(root, 'artifacts');
  const images = existsSync(scans) ? readdirSync(scans).filter((f) => !f.startsWith('.')) : [];
  return { data, mapdata, config, sourceTypes, files, artifacts, images };
}

export { writeJson, readJson };
