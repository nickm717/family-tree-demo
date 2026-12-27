// Scaffold data/people/<id>.json with empty defaults. Usage: npm run new-person -- <id> "<Name>" [--f id] [--m id]
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeJson } from './lib/data-io.mjs';

export function createPerson(root, { id, name, f = '', m = '' }) {
  const path = join(root, 'people', `${id}.json`);
  if (existsSync(path)) throw new Error(`person ${id} already exists`);
  writeJson(path, {
    id, name, b: '', bp: '', d: '', dp: '', f, m, conf: 'doc', short: '',
    notes: [], src: [], open: [], chart: '', aka: '', rel: '', spouse: [], region: '',
  });
  return path;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [id, name, ...rest] = process.argv.slice(2);
  if (!id || !name) { console.error('usage: npm run new-person -- <id> "<Name>" [--f id] [--m id]'); process.exit(1); }
  const flag = (k) => { const i = rest.indexOf(`--${k}`); return i >= 0 ? rest[i + 1] : ''; };
  console.log('Created', createPerson('data', { id, name, f: flag('f'), m: flag('m') }));
}
