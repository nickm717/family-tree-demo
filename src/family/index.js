// Who the viewer is about. Everything in src/js works for any family; what is particular to this invented one is in this folder.
// Replace this folder and data/ to show another family.
export const FAMILY = {
  home: 'juniper', name: 'Juniper', site: 'Juniper’s Family Tree', born: 'Born in 2024',
  their: 'her', // her, his or their
  storyNote: 'This family is invented, and so are its records. The pictures are imagined. The notes on wider history are real.',
  step: { isla: 'sylvie' },
  laterSpouses: { renzo: ['m.2 Sylvie (Whitlock) Marchetti'] },
  openInChart: ['theo', 'isla', 'callum', 'ingrid', 'renzo', 'eleni', 'sylvie'],
  road: { was: 'HIGH STREET', now: 'HIGH STREET', below: '', alt: 'A drawing of a street of brick and plaster houses.' },
  chart: {
    slug: 'tregarth', title: 'Tregarth descendants', name: 'Tregarth chart', surname: 'Tregarth',
    founder: 'Jory Tregarth', couple: 'Jory Tregarth & Morwenna Nance', short: 'Jory & Morwenna', initials: 'JM',
    second: { ids: [], title: '' },
    sources: (k, researched) => ['tregarth-chart', ...(researched && ['k1', 'k10', 'k32'].includes(k) ? ['redruth-bap'] : [])],
  },
};
