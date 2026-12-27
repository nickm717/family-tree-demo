// The Artifacts tab: data/artifacts.json, plus the headstone photos already on people's pages.
export const KINDS = ['record', 'family', 'published', 'headstone'];
const FIELDS = ['id', 'title', 'date', 'place', 'kind', 'people', 'src', 'says', 'matters', 'link', 'image'];
const SCAN = /^[a-z0-9][a-z0-9-]*\.(jpe?g|png|webp|gif|avif)$/;

/** One item per headstone photo. The stone's own dates win over those of the person whose page it is on. */
export function headstones(people, sources) {
  const found = new Map();
  for (const p of Object.values(people)) {
    [].concat(p.img ?? []).forEach((g, i) => {
      const seen = found.get(g.u);
      if (seen) { if (!seen.people.includes(p.id)) seen.people.push(p.id); return; }
      const src = Object.keys(sources).filter((s) => g.link && sources[s].includes(`"${g.link}"`));
      const sharing = Object.values(people).filter((q) => q.id !== p.id && q.src.some((s) => src.includes(s))).map((q) => q.id);
      const died = /\bdied (\d[^,]*\d{4})/.exec(g.cap)?.[1] ?? [...g.cap.matchAll(/–(\d{4})\)/g)].at(-1)?.[1];
      found.set(g.u, {
        id: `headstone-${p.id}${i ? `-${i + 1}` : ''}`,
        title: g.cap.split(/, | photo:/i)[0].replace(/\s*\([^)]*\)/g, '').replace(/^Headstone photo for/, 'Headstone of').replace(/\.$/, ''),
        date: died ?? p.d,
        place: /, ([^,.]*(?:St\.[^,.]*)?Cemetery)/.exec(g.cap)?.[1] ?? '',
        kind: 'headstone', people: [p.id, ...sharing], src, says: g.cap, link: g.link, image: g.u,
      });
    });
  }
  return [...found.values()];
}

/** What the site gets: scans point at /artifacts/, headstones are added. */
export function mergeArtifacts(artifacts, people, sources) {
  return [...artifacts.map((a) => (a.image ? { ...a, image: '/artifacts/' + a.image } : a)), ...headstones(people, sources)];
}

export function checkArtifacts({ artifacts, images, data }) {
  const errors = [], warnings = [], seen = new Set(), used = new Set();
  const chart = new Set(data.chart.map((r) => r[0]));
  artifacts.forEach((a, i) => {
    const at = `artifacts.json: ${a.id || `item ${i + 1}`}`, bad = (msg) => errors.push(`${at}: ${msg}`);
    if (!/^[a-z0-9][a-z0-9-]*$/.test(a.id ?? '')) bad('"id" must be lower-case letters, numbers and hyphens');
    else if (a.id.startsWith('headstone-')) bad('ids starting "headstone-" are kept for the photos on people’s pages');
    if (seen.has(a.id)) bad(`duplicate id "${a.id}"`);
    seen.add(a.id);
    for (const k of Object.keys(a)) if (!FIELDS.includes(k)) bad(`unknown field "${k}"`);
    if (typeof a.title !== 'string' || !a.title.trim()) bad('"title" is missing');
    for (const k of ['date', 'place']) if (typeof a[k] !== 'string') bad(`"${k}" must be text ("" if not known)`);
    for (const k of ['says', 'matters', 'link', 'image']) if (a[k] !== undefined && typeof a[k] !== 'string') bad(`"${k}" must be text`);
    if (!KINDS.includes(a.kind)) bad(`unknown kind "${a.kind}" (use ${KINDS.join(', ')})`);
    for (const k of ['people', 'src']) if (!Array.isArray(a[k])) bad(`"${k}" must be a list`);
    for (const p of [].concat(a.people ?? [])) {
      const k = /^k:(.+)$/.exec(p)?.[1];
      if (k ? !chart.has(k) : !Object.hasOwn(data.people, p)) bad(`person "${p}" does not exist (use a person id, or k:<chartId>)`);
      else if (k && data.klink[k]) bad(`person "${p}" has a page of their own: use "${data.klink[k]}"`);
    }
    if (Array.isArray(a.src) && !a.src.length) bad('needs a source');
    for (const s of [].concat(a.src ?? [])) if (!Object.hasOwn(data.sources, s)) bad(`source "${s}" is not in sources.json`);
    if (typeof a.link === 'string' && !/^https?:\/\//.test(a.link)) bad('"link" must start with https://');
    if (typeof a.image === 'string') {
      used.add(a.image);
      if (!SCAN.test(a.image) || !images.includes(a.image)) bad(`image "${a.image}" is not a scan in data/artifacts/`);
    }
  });
  for (const f of images) if (!used.has(f) && f !== 'README.md') warnings.push(`data/artifacts/${f} is not used by any item`);
  return { errors, warnings };
}
