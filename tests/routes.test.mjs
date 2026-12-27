import { describe, expect, it } from 'vitest';
import * as routes from '../src/js/routes.js';

const { parseRoute, formatRoute } = routes;
describe('links', () => {
  it.each(['#tree/fan/william', '#tree/chart', '#tree/tregarth/k20', '#artifacts', '#timeline/all', '#places', '#places/list', '#stories/tregarth/4', '#notes', '#tree/fan/juniper~p.william', '#artifacts~a.quilt'])('reads and writes %s', (h) => expect(formatRoute(parseRoute(h))).toBe(h));
  it('opens the home person’s fan when there is no link', () => expect(parseRoute('')).toEqual({ view: 'tree', layout: 'fan', id: 'juniper' }));
});
