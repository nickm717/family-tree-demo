// Reads dates as they are written in the data ("28 Sep 1893", "about 1871", "1915–1967"). Pure.
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const WORDS = [[/\b(about|abt|circa|c\.)/i, 'about'], [/\bbefore\b/i, 'before'], [/\bafter\b/i, 'after']];

// The first year places it; `key` sorts it, with a bare year ahead of dates within that year
export function when(text) {
  const m = /(?:(\d{1,2})\s+)?(?:([a-z]{3})[a-z]*\.?\s+)?\b(\d{4})\b/i.exec(text ?? '');
  if (!m) return null;
  const year = +m[3], month = MONTHS.indexOf((m[2] ?? '').toLowerCase()) + 1;
  return { year, word: WORDS.find(([re]) => re.test(text))?.[1] ?? '', key: year * 10000 + month * 100 + (month && m[1] ? +m[1] : 0) };
}

export const inOrder = (items) => items.toSorted((a, b) => (when(a.date)?.key ?? Infinity) - (when(b.date)?.key ?? Infinity) || 0);
