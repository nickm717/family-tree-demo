// The words of a story told scene by scene (src/family/). Pure, so tests can check every story against data/.
// Links are written {p:<person id>|words}, {k:<chart id>|words} or {a:<artifact id>|words}; without words, the name is used.
const LINK = /\{([pka]:[^}|]+)(?:\|([^}]+))?\}/;

export function parse(text) {
  const out = [];
  for (let rest = text; rest;) {
    const m = LINK.exec(rest);
    if (!m) { out.push(rest); break; }
    if (m.index) out.push(rest.slice(0, m.index));
    out.push({ ref: m[1], label: m[2] });
    rest = rest.slice(m.index + m[0].length);
  }
  return out;
}

// Every piece of a scene that is written with links
const words = (s) => [...(s.text ?? []), s.weigh?.answer, s.know?.unsure].filter(Boolean);
const links = (story) => story.scenes.flatMap((s) => [
  ...words(s).flatMap(parse).filter((x) => x.ref).map((x) => x.ref),
  ...(s.record ? ['a:' + s.record.artifact] : []),
  ...(s.house ?? []).filter((w) => w.ref).map((w) => w.ref),
  ...(s.line ?? []).flat().map((id) => 'p:' + id),
  ...(s.open ?? []).map((id) => 'p:' + id),
]);
export const refsIn = (story) => [...new Set(links(story).filter((r) => r[0] !== 'a'))];
export const artifactsIn = (story) => [...new Set(links(story).filter((r) => r[0] === 'a').map((r) => r.slice(2)))];

export function minutes(story) {
  const text = story.scenes.flatMap((s) => [s.title, ...words(s), s.history?.text ?? '']).join(' ');
  return Math.max(1, Math.round(text.split(/\s+/).length / 200));
}

// What a story points at that does not exist, or that a scene is missing. `known` answers for each kind of thing.
export function check(story, known) {
  const errors = [], kinds = { p: ['person', known.person], k: ['chart entry', known.chart], a: ['artifact', known.artifact] };
  story.scenes.forEach((s, i) => {
    const at = `${story.id} scene ${i + 1}`, bad = (what) => errors.push(`${at}: ${what}`);
    if (!s.title) bad('no title');
    links({ scenes: [s] }).forEach((r) => { const [name, ok] = kinds[r[0]]; if (!ok(r.slice(2))) bad(`no ${name} “${r.slice(2)}”`); });
    words(s).flatMap(parse).forEach((x) => { if (!x.ref && /[{}]/.test(x)) bad(`stray brace in “${x}”`); });
    (s.know?.src ?? []).forEach((id) => { if (!known.source(id)) bad(`no source “${id}”`); });
    if (s.history && !s.history.src?.length) bad('history without a source');
    if (s.map) [...(s.map.stops ?? []).map((x) => x.at), ...(s.map.routes ?? []).flat()].forEach((p) => { if (!known.place(p)) bad(`no place “${p}”`); });
  });
  return errors;
}
