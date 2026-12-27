// Per-person confidence score. Pure functions: no file or network access.

export const WEIGHTS = {
  bands: {
    rec: { base: 85, min: 80, max: 98 },
    ok: { base: 78, min: 72, max: 92 },
    doc: { base: 45, min: 35, max: 62 },
    mid: { base: 32, min: 22, max: 45 },
    low: { base: 12, min: 5, max: 25 },
  },
  sourceType: { primary: 10, derivative: 6, published: 4, family: 2, tree: 0 },
  corroboration: { each: 5, cap: 10 },
  birth: { year: 3, place: 2 },
  death: 2,
  parent: 3,
  open: { each: -2, cap: -6 },
  ceiling: 99,
  knownPct: 100, // the only way to reach 100: a person the family knows personally (`known` field)
};

const TYPE_NOUN = {
  primary: 'an official record',
  derivative: 'a transcription or index',
  published: 'a published source',
  family: 'a family record',
  tree: 'an online family tree',
};

const LABEL = {
  rec: 'The research notes mark this as an official record.',
  ok: 'The research notes mark this as confirmed by two or more sources.',
  mid: 'The research notes mark this as still to confirm.',
  low: 'The research notes mark this as doubtful.',
};

function sourceSentence(count, bestType) {
  const noun = TYPE_NOUN[bestType];
  if (count === 1) {
    return bestType === 'tree'
      ? `Based on one source: ${noun}, which hasn’t been checked against an outside record.`
      : `Based on one source: ${noun}.`;
  }
  return `Supported by ${count} independent sources, the best being ${noun}.`;
}

function birthSentence(hasYear, hasPlace) {
  if (hasYear && hasPlace) return 'A birth year and place are recorded.';
  if (hasYear) return 'A birth year is recorded but no birthplace.';
  if (hasPlace) return 'A birthplace is recorded but no birth year.';
  return 'No birth date or place is recorded.';
}

function parentSentence(n) {
  if (n === 2) return 'Both parents are linked in the tree.';
  if (n === 1) return 'A parent is linked in the tree.';
  return 'No parents are linked yet.';
}

function openSentence(n) {
  return n === 1 ? 'One question is still open.' : `${n} questions are still open.`;
}

export function scorePerson(person, people, sourceTypes) {
  const band = WEIGHTS.bands[person.conf] || WEIGHTS.bands.doc;
  const sources = (person.src || [])
    .filter((id) => sourceTypes[id])
    .map((id) => ({ id, type: sourceTypes[id].type }));
  const known = typeof person.known === 'string' ? person.known.trim() : '';
  if (known) {
    return { pct: WEIGHTS.knownPct, why: [`Known personally to the family (${known}), so there is no doubt about who this is.`], sources };
  }
  const origins = new Set(sources.map((s) => sourceTypes[s.id].origin));
  const points = sources.map((s) => WEIGHTS.sourceType[s.type] ?? 0);
  const bestIdx = points.indexOf(Math.max(...points));
  const why = [];
  let score = band.base;

  if (sources.length) {
    score += points[bestIdx];
    score += Math.min((origins.size - 1) * WEIGHTS.corroboration.each, WEIGHTS.corroboration.cap);
    why.push(sourceSentence(origins.size, sources[bestIdx].type));
  } else {
    why.push('No source is recorded yet.');
  }

  const hasYear = /\b\d{4}\b/.test(person.b || '');
  const hasPlace = !!person.bp;
  if (hasYear) score += WEIGHTS.birth.year;
  if (hasPlace) score += WEIGHTS.birth.place;
  why.push(birthSentence(hasYear, hasPlace));

  if (person.d || person.dp) {
    score += WEIGHTS.death;
    why.push('A death date or place is recorded.');
  }

  const parents = [person.f, person.m].filter((id) => id && people[id]).length;
  if (parents) score += WEIGHTS.parent;
  why.push(parentSentence(parents));

  const open = (person.open || []).length;
  if (open) {
    score += Math.max(open * WEIGHTS.open.each, WEIGHTS.open.cap);
    why.push(openSentence(open));
  }

  if (LABEL[person.conf]) why.push(LABEL[person.conf]);

  const clamped = Math.min(Math.max(score, band.min), band.max, WEIGHTS.ceiling);
  return { pct: Math.round(clamped), why, sources };
}

export function scorePeople(people, sourceTypes) {
  return Object.fromEntries(
    Object.entries(people).map(([id, p]) => [id, scorePerson(p, people, sourceTypes)]),
  );
}
