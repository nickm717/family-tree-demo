import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { groupPlaces, label, regionOf, ribbons, shoreOf } from '../src/js/map-groups.js';

const at = (pk, name, x, y, w = 1) => ({ pk, name, x, y, w });

describe('regionOf', () => {
  it('uses the state or country', () => {
    expect(regionOf('Boston, Massachusetts')).toBe('Massachusetts');
    expect(regionOf('Redruth, Cornwall, England')).toBe('England');
    expect(regionOf('Norway')).toBe('Norway');
  });
  it('puts every place on the shore its longitude says', () => {
    const dir = new URL('../data/map/', import.meta.url);
    expect(readdirSync(dir)).toContain('places.json');
    Object.values(JSON.parse(readFileSync(new URL('places.json', dir), 'utf8'))).forEach(([name, lat, lon]) => {
      const shore = shoreOf(regionOf(name));
      expect(shore === 'europe', name).toBe(lat > 34 && lon > -20 && lon < 40);
    });
  });
});

describe('groupPlaces', () => {
  const sc = [at('a', 'Boston, Massachusetts', 0, 0, 3), at('b', 'Lowell, Massachusetts', 100, 0, 1)];
  it('makes one circle for a state, nearer the place with more people', () => {
    const [g, ...rest] = groupPlaces(sc, false);
    expect(rest).toEqual([]);
    expect(g).toMatchObject({ name: 'Massachusetts', x: 25, y: 0, pks: ['a', 'b'] });
  });
  it('splits into towns close in', () => {
    expect(groupPlaces(sc, true).map((g) => g.name)).toEqual(['Boston', 'Lowell']);
  });
  it('merges only circles that would crowd each other, and says so in the name', () => {
    const v = at('v', 'Portland, Maine', 10, 0, 9), m = at('m', 'Concord, New Hampshire', 16, 0, 2), d = at('d', 'Montpelier, Vermont', 12, 4, 1), far = at('o', 'Calumet, Michigan', 300, 0, 2);
    expect(groupPlaces([v, m, far], false).map((g) => g.name)).toEqual(['Maine and New Hampshire', 'Michigan']);
    expect(groupPlaces([v, m, d], false).map((g) => g.name)).toEqual(['Maine and nearby']);
  });
  it('loses nobody', () => {
    const all = [...sc, at('v', 'Portland, Maine', 10, 0)];
    [true, false].forEach((t) => expect(groupPlaces(all, t).flatMap((g) => g.pks).toSorted()).toEqual(['a', 'b', 'v']));
  });
});

describe('label', () => {
  it('drops a county named for its town, and Canada beside a province', () => {
    expect(label(['Aberdeen', 'Aberdeen County'])).toBe('Aberdeen');
    expect(label(['Nova Scotia', 'Canada'])).toBe('Nova Scotia');
    expect(label(['Canada'])).toBe('Canada');
    expect(label(['Maine', 'Vermont'])).toBe('Maine and Vermont');
  });
});

describe('ribbons', () => {
  const A = { key: 'A', x: 0 }, B = { key: 'B', x: 9 }, where = { a: A, a2: A, b: B };
  const branch = (ref) => ref[0];
  it('counts each person once, both ways, per branch', () => {
    const r = ribbons([{ a: 'a', b: 'b', ref: 'm1' }, { a: 'b', b: 'a2', ref: 'm1' }, { a: 'a', b: 'b', ref: 'm2' }, { a: 'a', b: 'b', ref: 'f1' }], where, branch);
    expect(r.map((x) => [x.br, x.who.size, x.lane])).toEqual([['m', 2, 0], ['f', 1, 1]]);
  });
  it('leaves out journeys inside one circle or to a hidden place', () => {
    expect(ribbons([{ a: 'a', b: 'a2', ref: 'm1' }, { a: 'a', b: 'zz', ref: 'm1' }], where, branch)).toEqual([]);
  });
});
