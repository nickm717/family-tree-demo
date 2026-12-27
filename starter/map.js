// What the map says about your family: its lines, the regions to jump to and the chapters of the walkthrough.
export const MAP = {
  from: 1800, to: __YEAR__,
  within: {}, // places counted with a larger one when the map is far out, such as { Kent: 'England' }
  // One line for each grandparent: father’s father, father’s mother, mother’s father, mother’s mother
  lines: {
    mo: { lab: 'Father’s father', side: 'Father’s father’s side' },
    ro: { lab: 'Father’s mother', side: 'Father’s mother’s side' },
    de: { lab: 'Mother’s father', side: 'Mother’s father’s side' },
    ra: { lab: 'Mother’s mother', side: 'Mother’s mother’s side' },
    near: { lab: '__FIRST__ and __THEIR__ parents' },
    step: { lab: 'Step-family', side: 'Step-family' },
  },
  // [key, label, [[west, south], [east, north]]]. The map opens on `atl` (`coast` on a phone) and also uses `europe`, so keep those three.
  regions: [
    ['world', 'World', [[-125, -45], [150, 70]]],
    ['atl', 'North Atlantic', [[-82, 30], [28, 66]]],
    ['coast', 'East Coast', [[-81, 33], [-60.5, 47]]],
    ['europe', 'Europe', [[-9, 34], [27, 69]]],
  ],
  // { y, from, view, refs, k, h, t }: the years, a region, who to pick out, a small heading, a title, and the words with {p:<person id>} links
  chapters: [],
  extraViews: {}, // more boxes for `view`, not listed among the regions
};
