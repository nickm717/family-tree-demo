// Fits a name into a wedge. Widths are estimated, so this needs no browser.
const CHAR = 0.5, LINE = 1.1, PAD = 0.94;

export function fitLabel(cell, { first, last }, years, maxFont, minFont = 0) {
  const depth = cell.r1 - cell.r0, r = (cell.r0 + cell.r1) / 2;
  const arc = (cell.a1 - cell.a0) * Math.PI / 180 * r, a = (cell.a0 + cell.a1) / 2;
  if (arc < 3) return null;
  const across = arc > 1.25 * depth, width = (across ? arc : depth) * PAD, height = (across ? depth : arc) * PAD;
  const size = (lines) => {
    const w = CHAR * Math.max(...lines.map((l) => l.length)) / 2, h = LINE * lines.length / 2;
    let font = Math.min(maxFont, height / (2 * h), width / (2 * w));
    while (!inside(cell, r, across ? w * font : h * font, across ? h * font : w * font)) font *= 0.96;
    return font;
  };
  const options = first ? [[first, last], [`${first} ${last}`]] : [[last]];
  let lines = options.reduce((best, o) => (size(o) > size(best) ? o : best));
  // Years are left out if they would shrink the name much, or below the size that can be read
  const alone = size(lines), all = years ? size([...lines, years]) : 0;
  const hasYears = all > 0.72 * alone && (all >= minFont || alone < minFont);
  if (hasYears) lines = [...lines, years];
  const rotate = across ? (Math.abs(a) > 90 ? a - 180 * Math.sign(a) : a) : a < 0 ? a + 90 : a - 90;
  const t = a * Math.PI / 180;
  return { lines, font: size(lines), rotate, x: r * Math.sin(t), y: -r * Math.cos(t), hasYears };
}

// Whether a box centred in the wedge, `u` either side of its middle line and `v` in and out, stays within its curved edges
function inside({ a0, a1, r0, r1 }, r, u, v) {
  const spread = Math.atan2(u, r - v) * 180 / Math.PI;
  return r - v >= r0 && Math.hypot(u, r + v) <= r1 && spread <= (a1 - a0) / 2;
}
