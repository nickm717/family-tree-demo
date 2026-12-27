// Drawn scenes for the stories: flat paper shapes in the site's colours. They are imagined places, and never show people.
// Pure strings, on a 1600 × 1000 sheet. The subject sits around x = 1080, clear of the words on a laptop; `focus` is what a phone shows.
import { FAMILY } from '#family/index.js';
const W = 1600, H = 1000;
const C = { paper: 'oklch(0.955 0.022 82)', sun: 'oklch(0.88 0.075 75)', haze: 'oklch(0.9 0.03 75)', far: 'oklch(0.82 0.03 150)', mid: 'oklch(0.7 0.05 145)', near: 'oklch(0.56 0.06 142)', deep: 'oklch(0.42 0.055 145)',
  sea1: 'oklch(0.82 0.032 200)', sea2: 'oklch(0.74 0.042 205)', sea3: 'oklch(0.64 0.05 210)', sea4: 'oklch(0.52 0.05 215)', brick: 'oklch(0.6 0.095 35)', brick2: 'oklch(0.52 0.09 32)', roof: 'oklch(0.4 0.03 50)', wall: 'oklch(0.94 0.018 85)', shade: 'oklch(0.86 0.025 78)', ink: 'oklch(0.31 0.03 55)', lamp: 'oklch(0.87 0.12 82)', clay: 'oklch(0.68 0.09 48)' };

const rect = (x, y, w, h, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${more}/>`;
const poly = (pts, f) => `<polygon points="${pts}" fill="${f}"/>`;
const circle = (x, y, r, f, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`;
const line = (d, stroke, w, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const g = (cls, ...s) => `<g class="${cls}">${s.join('')}</g>`;
const at = (x, y, k, ...s) => `<g transform="translate(${x} ${y}) scale(${k})">${s.join('')}</g>`;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

let n = 0;
function sky(top, low) { const id = 'sky' + (n += 1); return `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs>` + rect(-100, -100, W + 200, H + 200, `url(#${id})`); }
// A rolling edge from three waves, filled down to the bottom of the sheet
function land(y, amp, seed, fill) {
  const pts = many(68, (i) => { const x = -100 + i * 27, t = x / 260; return `L${x} ${(y - amp * (0.6 * Math.sin(t + seed) + 0.3 * Math.sin(2.3 * t + seed * 2) + 0.14 * Math.sin(5.1 * t + seed * 3))).toFixed(1)}`; });
  return `<path d="M-100 ${H + 100}${pts}L${W + 100} ${H + 100}Z" fill="${fill}"/>`;
}
function water(y, fill, len = 150, amp = 9) {
  const d = many(16, () => `q${len / 4} ${-amp} ${len / 2} 0t${len / 2} 0`);
  return `<path d="M-300 ${y}${d}V${H + 100}H-300Z" fill="${fill}"/>`;
}
const sea = (y, step, fills) => fills.map((f, i) => g('drift d' + (i % 3), water(y + i * step, f, 130 + i * 40, 5 + i * 3))).join('');
const smoke = (x, y, k = 1, f = 'oklch(0.97 0.008 85)') => at(x, y, k, ...[0, 1, 2, 3].map((i) => g('puff p' + i, circle(0, 0, 20, f, 'opacity="0.75"'))));
const birds = (x, y) => [[0, 0], [70, -34], [128, 12]].map(([a, b]) => line(`M${x + a - 16} ${y + b}q9 -13 16 0q8 -13 16 0`, C.ink, 3)).join('');
const cottage = (x, y, k = 1, wall = C.wall) => at(x, y, k, rect(-92, -72, 184, 74, wall), poly('-104,-70 104,-70 84,-122 -84,-122', C.roof), rect(-78, -144, 20, 30, C.shade), rect(60, -144, 20, 30, C.shade), rect(-12, -48, 24, 50, C.brick2), rect(-62, -50, 26, 26, C.lamp), rect(38, -50, 26, 26, C.lamp));
const pine = (x, y, k = 1, f = C.deep) => at(x, y, k, rect(-5, -40, 10, 44, C.roof), poly('-44,-30 44,-30 0,-100', f), poly('-36,-70 36,-70 0,-140', f), poly('-26,-112 26,-112 0,-172', f));
const tree = (x, y, k = 1, f = C.mid) => at(x, y, k, rect(-6, -90, 12, 94, C.roof), circle(0, -130, 56, f), circle(-38, -102, 38, f), circle(38, -100, 40, f));

function train() {
  const wheel = (x, y, r) => circle(x, y, r, C.ink) + circle(x, y, r * 0.55, C.brick2) + circle(x, y, r * 0.16, C.lamp);
  return g('train', smoke(236, -178, 1.5), rect(222, -160, 26, 44, C.ink), rect(216, -170, 38, 12, C.ink), rect(60, -124, 206, 66, C.deep), circle(266, -91, 33, C.ink), rect(140, -142, 30, 22, C.lamp), rect(-20, -168, 92, 112, C.deep), rect(-30, -178, 112, 14, C.roof), rect(0, -150, 46, 38, C.lamp), rect(-30, -60, 322, 16, C.ink), wheel(20, -28, 28), wheel(92, -28, 28), wheel(164, -28, 28), wheel(244, -18, 18),
    ...[-214, -406, -598].map((x) => rect(x, -146, 176, 90, C.brick) + rect(x - 6, -156, 188, 14, C.roof) + many(4, (i) => rect(x + 14 + i * 40, -132, 28, 34, C.lamp)) + rect(x, -60, 176, 14, C.ink) + wheel(x + 36, -20, 20) + wheel(x + 140, -20, 20) + rect(x + 176, -62, 16, 8, C.ink)));
}
const works = (x, y) => at(x, y, 1, rect(0, -120, 360, 120, C.shade), poly('0,-120 90,-176 90,-120', C.haze), poly('90,-120 180,-176 180,-120', C.haze), poly('180,-120 270,-176 270,-120', C.haze), poly('270,-120 360,-176 360,-120', C.haze), ...[40, 150, 300].map((c, i) => poly(`${c - 14},-120 ${c + 14},-120 ${c + 9},${-330 - i * 34} ${c - 9},${-330 - i * 34}`, C.clay) + smoke(c, -346 - i * 34, 1.1, 'oklch(0.86 0.018 65)')), many(8, (i) => rect(20 + i * 42, -76, 22, 34, C.lamp)));

function steamer() {
  const hull = 'M-330 0H350L300 92H-286Z';
  return g('bob', smoke(18, -214, 2, 'oklch(0.7 0.02 230)'), line('M-190 0V-250M210 0V-250', C.roof, 7), line('M-190 -240L-330 0M-190 -240L18 -130L210 -240L350 0', C.roof, 2), poly('-6,-60 42,-60 38,-200 -2,-200', C.brick2), rect(-4, -200, 44, 26, C.ink), rect(-130, -56, 270, 56, C.wall), rect(-150, -64, 310, 10, C.shade), many(9, (i) => circle(-112 + i * 29, -28, 7, C.lamp)), `<path d="${hull}" fill="${C.ink}"/>`, rect(-318, 0, 660, 8, C.wall), many(17, (i) => circle(-262 + i * 34, 34, 5, C.lamp)));
}

// A row of two-storey lane houses, with the road's name on the corner. `now` is the same row today.
function lane(now) {
  const front = (x, w, h, wall, i) => rect(x, 690 - h, w, h, wall) + rect(x - 10, 676 - h, w + 20, 18, C.roof) + many(3, (j) => rect(x + 24 + j * (w - 90) / 2, 716 - h, 42, 78, C.ink) + rect(x + 28 + j * (w - 90) / 2, 720 - h, 34, 70, now ? C.lamp : C.sea2)) + rect(x + w / 2 - 40, 556, 80, 134, C.roof) + `<path d="M${x + w / 2 - 40} 556a40 40 0 0 1 80 0Z" fill="${C.shade}"/>` + (now ? poly(`${x + 14},568 ${x + w / 2 - 52},568 ${x + w / 2 - 62},604 ${x + 4},604`, i % 2 ? C.brick : C.near) + rect(x + 20, 610, w / 2 - 82, 70, C.lamp) : rect(x + 24, 590, 46, 70, C.sea2));
  const walls = [C.brick, C.shade, C.brick2, C.wall, C.clay];
  const row = many(8, (i) => front(-40 + i * 214, 206, [330, 372, 318, 354, 390][i % 5], walls[i % 5], i));
  const sign = at(1128, 512, 1, rect(-4, 60, 8, 130, C.ink), rect(-122, 0, 244, 66, now ? C.deep : 'oklch(0.36 0.06 250)', 'rx="6"'), `<text x="0" y="${now ? 30 : 43}" text-anchor="middle" fill="${C.paper}" font-family="Alegreya Sans, sans-serif" font-size="${now ? 26 : 32}" font-weight="700">${now ? FAMILY.road.now : FAMILY.road.was}</text>${now ? `<text x="0" y="54" text-anchor="middle" fill="${C.paper}" font-family="Alegreya Sans, sans-serif" font-size="20">${FAMILY.road.below}</text>` : ''}`);
  const street = now
    ? rect(-100, 690, 1800, 420, C.shade) + many(7, (r) => line(`M-100 ${712 + r * r * 7}H1700`, C.haze, 3)) + many(22, (i) => line(`M${800 + (i - 11) * 60} 692L${800 + (i - 11) * 190} 1010`, C.haze, 3)) + tree(900, 716, 1.25, C.mid) + tree(1370, 720, 1.35, C.near) + tree(330, 716, 1.3, C.mid) + at(1010, 742, 1, rect(-70, -44, 140, 44, C.roof), many(9, (i) => rect(-64 + i * 14.4, -66 - (i % 3) * 5, 11, 24 + (i % 3) * 5, [C.brick, C.lamp, C.sea3, C.near][i % 4])))
    : rect(-100, 690, 1800, 420, C.clay) + rect(-100, 690, 1800, 26, C.shade) + line('M-100 830H1700M-100 880H1700', C.brick2, 3, 'opacity="0.4"') + many(4, (i) => at(260 + i * 360, 716, 1, rect(-4, -250, 8, 250, C.ink), rect(-15, -286, 30, 38, C.lamp), poly('-21,-286 21,-286 0,-306', C.ink)));
  return sky(now ? 'oklch(0.86 0.035 220)' : 'oklch(0.88 0.035 75)', now ? 'oklch(0.96 0.015 85)' : 'oklch(0.94 0.04 75)') + (now ? many(5, (i) => rect(840 + i * 130, 150 + (i * 67) % 120, 86, 300, 'oklch(0.86 0.02 220)')) : '') + row + street + sign;
}

const FOCUS = [780, 230, 600, 640];
export const ART = {
  shore: { alt: 'A drawing of a farm cottage above a wide bay, with low islands on the horizon.', focus: FOCUS, body: () => sky('oklch(0.87 0.035 215)', 'oklch(0.94 0.045 78)') + g('sun', circle(1230, 430, 62, C.sun)) + land(510, 26, 1.2, C.far) + sea(520, 38, [C.sea1, C.sea2, C.sea3, C.sea4]) + birds(980, 330) + land(716, 44, 2.6, C.mid) + cottage(1080, 706, 1.15) + smoke(1160, 536, 0.7) + land(800, 40, 4.4, C.near) + land(900, 34, 0.7, C.deep) },
  railway: { alt: 'A drawing of a steam train crossing in front of ironworks chimneys.', focus: [760, 300, 600, 560], body: () => sky('oklch(0.84 0.03 60)', 'oklch(0.93 0.05 72)') + g('sun', circle(780, 420, 54, C.sun)) + land(620, 30, 0.4, C.far) + works(1010, 662) + works(560, 662) + land(668, 12, 3, C.mid) + rect(-100, 760, 1800, 340, C.near) + rect(-100, 752, 1800, 16, C.roof) + many(44, (i) => rect(-80 + i * 42, 766, 24, 8, C.ink)) + at(1060, 754, 1, train()) + at(700, 760, 1, rect(-5, -290, 10, 290, C.ink), g('signal', rect(-100, -282, 104, 22, C.brick), rect(-84, -282, 12, 22, C.wall)), circle(8, -262, 9, C.lamp)) + land(880, 24, 2, C.deep) },
  ship: { alt: 'A drawing of a steamship on the open sea at night.', focus: [700, 190, 640, 640], body: () => sky('oklch(0.36 0.045 250)', 'oklch(0.66 0.05 230)') + many(46, (i) => circle((i * i * 97 + i * 613) % 1600, (i * i * 53 + i * 271) % 430, 1.4 + (i % 3) * 0.7, C.paper, 'opacity="0.7"')) + g('sun', circle(1330, 220, 46, 'oklch(0.93 0.03 85)')) + sea(590, 34, ['oklch(0.55 0.045 225)', 'oklch(0.49 0.045 228)']) + at(1040, 620, 0.9, steamer()) + sea(692, 62, ['oklch(0.43 0.045 230)', 'oklch(0.36 0.042 235)', 'oklch(0.3 0.038 240)']) },
  lane: { alt: FAMILY.road.alt, focus: [820, 280, 560, 560], body: () => lane(false), now: () => lane(true) },
  marsh: { alt: 'A drawing of dyked marshland beside a bay.', focus: FOCUS, body: () => sky('oklch(0.88 0.03 210)', 'oklch(0.95 0.035 80)') + land(500, 40, 5, C.far) + sea(540, 40, [C.sea1, C.sea2]) + land(660, 12, 1, C.near) + rect(-100, 690, 1800, 400, C.sun) + many(9, (i) => line(`M${-100 + i * 220} 1010Q${220 + i * 160} 830 ${430 + i * 100} 692`, C.mid, 7)) + many(3, (i) => at(940 + i * 170, 760 + (i % 2) * 46, 1, `<path d="M-46 0Q-46 -92 0 -104Q46 -92 46 0Z" fill="${C.clay}"/>`)) + cottage(660, 700, 0.8) + land(930, 26, 3, C.deep) },
  harbour: { alt: 'A drawing of wooden houses and fishing stages at the edge of the sea.', focus: FOCUS, body: () => sky('oklch(0.8 0.03 230)', 'oklch(0.92 0.02 85)') + land(520, 70, 3.4, C.far) + land(600, 54, 1.7, C.mid) + [[820, C.wall], [960, C.brick], [1110, C.lamp], [1260, C.wall]].map(([x, f], i) => cottage(x, 618 - (i % 2) * 26, 0.62, f)).join('') + rect(860, 640, 380, 12, C.roof) + many(9, (i) => rect(868 + i * 44, 650, 7, 90, C.roof)) + sea(690, 60, [C.sea2, C.sea3, C.sea4]) + at(1010, 790, 1, g('bob', poly('-90,-20 100,-20 74,24 -66,24', C.brick2), rect(-96, -28, 202, 9, C.wall), line('M10 -28V-130', C.roof, 6))) + birds(1000, 340) },
  fields: { alt: 'A drawing of ploughed red fields and pine trees.', focus: FOCUS, body: () => sky('oklch(0.89 0.03 200)', 'oklch(0.95 0.045 75)') + g('sun', circle(980, 380, 58, C.sun)) + land(560, 34, 2, C.far) + land(620, 26, 4, C.mid) + many(9, (i) => pine(690 + i * 96, 640 + (i * 37) % 24, 0.6 + (i % 3) * 0.13)) + land(690, 14, 1, C.clay) + many(13, (i) => line(`M${-500 + i * 220} 1010L${440 + i * 60} 704`, C.brick, 9, 'opacity="0.55"')) + cottage(1190, 706, 0.85) + land(950, 20, 3, C.deep) },
  names: { alt: 'A drawing of a hillside with three trees of different heights.', focus: FOCUS, body: () => sky('oklch(0.92 0.025 60)', 'oklch(0.96 0.03 82)') + land(640, 40, 2.2, C.far) + land(730, 30, 4, C.mid) + tree(1250, 740, 2, C.near) + tree(1050, 760, 1.35, C.clay) + tree(920, 768, 0.72, C.sun) + land(830, 26, 1, C.near) + land(930, 22, 3, C.deep) },
};

// `box` picks the part of the sheet that must be seen; the rest is cropped to fill whatever holds it
export function drawing(name, { phone = false, now = false } = {}) {
  const a = ART[name], [x, y, w, h] = phone ? a.focus : [0, 0, W, H];
  return `<svg viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${a.alt}">${(now && a.now ? a.now : a.body)()}</svg>`;
}
