// Who the viewer is about. Everything in src/js works for any family; what is particular to yours is in this folder.
export const FAMILY = {
  home: 'home', name: '__FIRST__', site: '__FIRST__’s Family Tree', born: '__BORN__',
  their: '__THEIR__', // her, his or their
  storyNote: 'The pictures are imagined. Everything about the family comes from our research, and each scene says how we know it.', // on a story’s cover
  step: {}, // { childId: stepParentId }
  laterSpouses: {}, // { personId: ['m.2 Their Second Spouse'] }
  openInChart: ['father', 'mother'], // open to begin with on the family chart
  road: { was: 'HIGH STREET', now: 'HIGH STREET', below: '', alt: 'A drawing of a street of brick and plaster houses.' }, // the sign in the “lane” drawing
  // The page listing everyone descended from one couple (data/chart.json). `slug` is part of its links.
  chart: {
    slug: 'descendants', title: '__SURNAME__ descendants', name: '__SURNAME__ chart', surname: '__SURNAME__',
    founder: '__FATHER__', couple: '__FATHER__ & __MOTHER__', short: '__FATHERFIRST__ & __MOTHERFIRST__', initials: '__INITIALS__',
    second: { ids: [], title: '' }, // children of the founder’s second marriage, if there was one
    sources: () => ['family'], // (chart id, researched) → source ids shown on a profile
  },
};
