// Replaces the demo family with yours: one person and their parents, ready to add to.
// Usage: npm run new-family -- "<Name>" --father "<Name>" --mother "<Name>" [--born 2020] [--their her|his|their]
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readDataDir, writeJson } from './lib/data-io.mjs';

const DEMO = 'juniper';
const bare = (name) => name.replace(/\s*\([^)]*\)\s*/g, ' ').trim().split(/\s+/);

export function newFamily(root, { name, father, mother, born = '', their = 'their' }) {
  const { config } = readDataDir(join(root, 'data'));
  if (config.rootId !== DEMO) throw new Error('data/ is no longer the demo family, so nothing was changed');
  if (!name || !father || !mother) throw new Error('give a name, a --father and a --mother');
  if (!['her', 'his', 'their'].includes(their)) throw new Error('--their is her, his or their');
  if (born && !/\d{4}/.test(born)) throw new Error('--born needs a four-digit year');
  [name, father, mother] = [name, father, mother].map((s) => s.replaceAll("'", '’').replace(/[<>&`\\]/g, '').trim());

  const data = join(root, 'data'), family = join(root, 'src/family');
  for (const dir of ['people', 'artifacts']) { rmSync(join(data, dir), { recursive: true, force: true }); mkdirSync(join(data, dir), { recursive: true }); }
  writeFileSync(join(data, 'artifacts/.gitkeep'), '');
  const person = (id, full, more) => writeJson(join(data, 'people', `${id}.json`), {
    id, name: full, b: '', bp: '', d: '', dp: '', f: '', m: '', conf: 'doc', short: bare(full)[0],
    notes: [], src: ['family'], open: [], chart: '', aka: '', rel: '', spouse: [], region: '', ...more,
  });
  person('home', name, { b: born, f: 'father', m: 'mother', chart: 'k1' });
  person('father', father, { chart: 'k0' });
  person('mother', mother);
  writeJson(join(data, 'chart.json'), [['k0', '', `${father} & ${mother}`, '', '', '', '', 1], ['k1', 'k0', name, born, '', '', '', 1]]);
  writeJson(join(data, 'klink.json'), { k0: 'father', k1: 'home' });
  writeJson(join(data, 'sources.json'), { family: 'What the family remembers.' });
  writeJson(join(data, 'source-types.json'), { family: { type: 'family', origin: 'family' } });
  writeJson(join(data, 'artifacts.json'), []);
  writeJson(join(data, 'config.json'), { ...config, rootId: 'home', sides: { f: bare(father).at(-1), m: /\(([^)]+)\)/.exec(mother)?.[1] ?? bare(mother).at(-1) }, pinnedIds: [] });
  for (const [file, empty] of Object.entries({ places: {}, people: {}, events: [], lines: [], kplace: {} })) writeJson(join(data, 'map', `${file}.json`), empty);

  const words = {
    FIRST: bare(name)[0], SURNAME: bare(father).at(-1), FATHER: father, MOTHER: mother, FATHERFIRST: bare(father)[0], MOTHERFIRST: bare(mother)[0],
    INITIALS: bare(father)[0][0] + bare(mother)[0][0], THEIR: their, BORN: born ? `Born in ${/\d{4}/.exec(born)[0]}` : '', YEAR: String(new Date().getFullYear()),
  };
  rmSync(family, { recursive: true, force: true }); mkdirSync(family);
  for (const file of readdirSync(join(root, 'starter'))) {
    writeFileSync(join(family, file), readFileSync(join(root, 'starter', file), 'utf8').replace(/__([A-Z]+)__/g, (_, k) => words[k]));
  }
  rmSync(join(root, 'tests/demo.test.mjs'), { force: true });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [name, ...rest] = process.argv.slice(2);
  const flag = (k) => { const i = rest.indexOf(`--${k}`); return i >= 0 ? rest[i + 1] : undefined; };
  try {
    newFamily('.', { name, father: flag('father'), mother: flag('mother'), born: flag('born'), their: flag('their') });
    console.log('Done. Run “npm run dev” to see it, then read docs/YOUR-FAMILY.md for what to add next.');
  } catch (e) {
    console.error(`${e.message}\nusage: npm run new-family -- "<Name>" --father "<Name>" --mother "<Name>" [--born 2020] [--their her|his|their]`);
    process.exit(1);
  }
}
