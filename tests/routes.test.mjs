import { describe, expect, it } from 'vitest';
import { FAMILY } from '#family/index.js';
import { formatRoute, parseRoute } from '../src/js/routes.js';

const { home, chart: { slug } } = FAMILY;
describe('links', () => {
  it.each([`#tree/fan/${home}`, '#tree/chart', '#tree/depth', '#tree/depth/someone~p.someone', `#tree/depth/${home}`, `#tree/${slug}/k1`, '#artifacts', '#timeline/all', '#places', '#places/list', '#stories/a-story/4', '#notes', `#tree/fan/${home}~p.someone`, '#artifacts~a.a-letter'])('reads and writes %s', (h) => expect(formatRoute(parseRoute(h))).toBe(h));
  it('opens the home person’s fan when there is no link', () => expect(parseRoute('')).toEqual({ view: 'tree', layout: 'fan', id: home }));
});
