// When each panel of the 3D fan stands on its line. Pure.
const GENERATION = 28, LEAST = 12; // years between two people when a birth is not known, and the closest two panels may stand

/** Birth years along a line that starts with the youngest, each earlier than the last. An unknown one is spread evenly between those either side. */
export function yearsAlong(births) {
  const out = births.map((b) => +b || null), first = out.findIndex(Boolean);
  if (first < 0) return births.map((_, i) => 2000 - i * GENERATION);
  for (let i = first - 1; i >= 0; i--) out[i] = out[i + 1] + GENERATION;
  for (let i = first + 1; i < out.length; i++) {
    if (!out[i]) {
      const next = out.findIndex((y, j) => j > i && y);
      out[i] = next < 0 ? out[i - 1] - GENERATION : Math.round(out[i - 1] - (out[i - 1] - out[next]) / (next - i + 1));
    }
    out[i] = Math.min(out[i], out[i - 1] - LEAST);
  }
  return out;
}

/** The decades to mark between two years. */
export function marks(from, to) {
  const out = [];
  for (let y = Math.ceil(from / 10) * 10; y <= to; y += 10) out.push(y);
  return out;
}
