import { describe, expect, it } from 'vitest';
import { family, middle, toward } from '../src/js/depth-layout.js';

const born = { root: '2000', dad: '1970', mum: '', gran: '1940', ff: '1941', mf: '1900' };
const cells = [['f', 'dad', -100], ['m', 'mum', 0], ['ff', 'ff', -100], ['fm', 'gran', -50], ['mf', 'mf', 0]].map(([path, id, a0]) => ({ path, id, a0 }));
const F = family(cells, 'root', (id) => born[id]);

describe('the family standing in 3D', () => {
  it('stands each generation in a row, fathers to the left', () => expect(F.rows.map((r) => r.map((p) => p.path))).toEqual([[''], ['f', 'm'], ['ff', 'fm', 'mf']]));
  it('keeps couples closer than families', () => expect(F.rows[2].map((p) => p.at)).toEqual([0, 1, 2.3]));
  it('places an unknown birth between child and parent', () => expect(F.people.get('m').year).toBe(1950));
  it('puts the line being read in the middle, with parents either side', () => { expect(middle(F, 'fm', 1)).toBe(0); expect(middle(F, '', 1)).toBe(0.5); expect(middle(F, 'f', 2)).toBe(0.5); });
  it('finds a middle when no parents are known', () => { const G = family(cells.filter((c) => c.path !== 'mf'), 'root', (id) => born[id]); expect(middle(G, 'm', 2)).toBe(2); });
  it('moves back in time, forward, and across lines', () => {
    expect(toward(F, '', 'earlier')).toBe('f'); expect(toward(F, '', 'earlier', 'mf')).toBe('m'); expect(toward(F, 'm', 'earlier')).toBe('mf'); expect(toward(F, 'mf', 'earlier')).toBe(null);
    expect(toward(F, 'mf', 'later')).toBe('m'); expect(toward(F, '', 'later')).toBe(null);
    expect(toward(F, 'fm', 'right')).toBe('mf'); expect(toward(F, 'ff', 'left')).toBe(null);
  });
});
