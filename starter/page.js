// Your words for the {{…}} marks in src/index.html.
import { FAMILY } from './index.js';
import { MAP } from './map.js';
import { NOTES } from './notes.js';

export const PAGE = {
  ...NOTES,
  sureNote: '', // a sentence or two on where most of the research comes from
  foot: 'Made with the family tree template.',
  privacy: 'This site has details of living people. Please do not share it outside the family.',
  title: FAMILY.site,
  site: FAMILY.site,
  badge: '', // a label beside the title, such as the demo’s
  their: FAMILY.their,
  chartFounders: FAMILY.chart.short.replace('&', '&amp;'),
  chartTitle: FAMILY.chart.title,
  chartAbout: 'Everyone descended from __FATHER__ and __MOTHER__. Pick anyone to see their children; the green ones are __FIRST__’s own line.',
  chartNote: '',
  fanTitle: 'Fan chart of __FIRST__’s ancestors',
  back: 'Back to __FIRST__',
  familyChartAbout: `            <p>Everyone in one scrollable chart: __FIRST__ on the left, then one generation of ancestors per column, with their brothers and sisters tucked under each person. Select anyone to trace their line back to __FIRST__.</p>`,
  mapAbout: 'Every birth, death and recorded move. Drag the timeline to travel through the years. Press a place to see who was born, lived or died there, and a person to see only their journeys.',
  firstYear: String(MAP.from),
  mapFrom: MAP.from,
  mapTo: MAP.to,
  chartSlug: FAMILY.chart.slug,
  home: FAMILY.home,
};
