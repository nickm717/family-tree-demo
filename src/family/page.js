// This family’s words for the {{…}} marks in src/index.html.
import { FAMILY } from './index.js';
import { MAP } from './map.js';
import { NOTES } from './notes.js';

const FICTION = 'This is a demo. Juniper and all her relatives are invented, and so are their records. The towns and the notes on wider history are real.';

export const PAGE = {
  ...NOTES,
  sureNote: 'Theo’s side comes mostly from a quilt, a hand-drawn chart and the registers of Nova Scotia. Isla’s side comes from her parents’ answers, checked against records in Massachusetts and Italy. Crete has hardly been started.',
  foot: FICTION,
  privacy: FICTION,
  title: 'Juniper’s Family Tree (demo)',
  site: FAMILY.site,
  badge: `<p class="demo-badge">Demo<span>: a fictional family</span></p>
    <style>
      .site { display: flex; align-items: center; gap: 4px; }
      .demo-badge { margin: 0; padding: 4px 10px; border-radius: 999px; background: var(--moss); color: var(--card); font: 500 0.86rem/1.2 var(--f-ui); white-space: nowrap; }
      .sp-name::after { content: " (demo)"; }
      @media (max-width: 1000px) { .demo-badge span { display: none; } }
      @media (max-width: 350px) { .demo-badge { position: absolute; top: calc(100% - 10px); left: 12px; padding: 2px 7px; font-size: 0.72rem; pointer-events: none; } }
    </style>`,
  their: FAMILY.their,
  chartFounders: FAMILY.chart.short.replace('&', '&amp;'),
  chartTitle: FAMILY.chart.title,
  chartAbout: 'Jenifer Tregarth’s 1958 chart lists everyone descended from Jory Tregarth and Morwenna Nance of Cornwall, Juniper’s 4× great-grandparents. Pick anyone to see their children; the green ones are Juniper’s own line.',
  chartNote: 'Dates are as the chart gives them. Later births were added in other hands, one of them in pencil.',
  fanTitle: 'Fan chart of Juniper’s ancestors',
  back: 'Back to Juniper',
  familyChartAbout: `            <p>Everyone in one scrollable chart: Juniper on the left, her ancestors one generation per column, and their brothers and sisters, with their own families, tucked under each person. Select anyone to trace their line back to Juniper.</p>
            <p>Ancestor numbers follow the usual genealogy scheme: Juniper is 1, a person’s father is double their number and their mother double plus one. Tregarth relatives carry their number from the chart (1.4 is Jory and Morwenna’s fourth child). Dashed lines mark step-family.</p>`,
  mapAbout: 'Every birth, death and recorded move, from Cornwall in 1801 to Juniper. Drag the timeline to travel through the years, or let the story walk you through seven chapters. Press a place to see who was born, lived or died there, and a person to see only their journeys.',
  firstYear: '1801',
  mapFrom: MAP.from,
  mapTo: MAP.to,
  chartSlug: FAMILY.chart.slug,
  home: FAMILY.home,
};
