// data/ -> public/data.json + public/mapdata.json (the two files the viewer fetches), and scans -> public/artifacts/.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { mergeArtifacts } from './lib/artifacts.mjs';
import { readDataDir } from './lib/data-io.mjs';
import { scorePeople } from './lib/confidence.mjs';

export function buildData(root = 'data', outDir = 'public') {
  const { data, mapdata, config, sourceTypes, artifacts } = readDataDir(root);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(`${outDir}/data.json`, JSON.stringify({
    ...data,
    config,
    artifacts: mergeArtifacts(artifacts, data.people, data.sources),
    ...(sourceTypes ? { scores: scorePeople(data.people, sourceTypes) } : {}),
  }));
  writeFileSync(`${outDir}/mapdata.json`, JSON.stringify(mapdata));
  rmSync(`${outDir}/artifacts`, { recursive: true, force: true });
  artifacts.filter((a) => a.image).forEach((a) => cpSync(`${root}/artifacts/${a.image}`, `${outDir}/artifacts/${a.image}`));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  buildData(process.argv[2], process.argv[3]);
  console.log('Built public/data.json and public/mapdata.json');
}
