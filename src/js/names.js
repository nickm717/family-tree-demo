// How names are shortened for the fan. Pure: every function takes the people data.
const words = (name) => name
  .replace(/\([^)]*\)/g, ' ').replace(/["“][^"”]*["”]/g, ' ')
  .trim().split(/\s+/).filter((w) => !/^(Rev|Sr|Jr)\.?$/.test(w));
const surname = (name) => words(name).at(-1) || '';

// "Mary Ann (Smith) Jones": a bracketed word with more name after it is a birth surname,
// unless the last word already matches the father's surname; then it is a nickname, as in "Mary Elizabeth (Lizzie) Jones".
export function birthSurname(P, id) {
  const p = P[id], m = /\(([^)]+)\)\s+\S/.exec(p.name);
  if (!m) return '';
  const father = P[p.f];
  return father && surname(father.name) === surname(p.name) ? '' : m[1];
}

export function fanName(P, id) {
  const w = words(P[id].name), double = P[id].surname; // set when the surname is more than one word
  if (double) return { first: w[0], last: double };
  return { first: w.length > 1 ? w[0] : '', last: birthSurname(P, id) || w.at(-1) };
}

export function initials(P, id) {
  return monogram(P[id].name);
}

export function monogram(name) {
  const w = words(name).map((x) => x.match(/\p{L}/u)?.[0].toUpperCase()).filter(Boolean);
  return (w.length > 1 ? w[0] + w.at(-1) : w[0]) || '?';
}
