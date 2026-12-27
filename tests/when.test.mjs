import { describe, it, expect } from 'vitest';
import { inOrder, when } from '../src/js/when.js';

describe('when', () => {
  it.each([
    ['28 Sep 1893', { year: 1893, word: '', key: 18930928 }],
    ['1893', { year: 1893, word: '', key: 18930000 }],
    ['May 1882', { year: 1882, word: '', key: 18820500 }],
    ['about 1871', { year: 1871, word: 'about', key: 18710000 }],
    ['abt 1906', { year: 1906, word: 'about', key: 19060000 }],
    ['after 1790', { year: 1790, word: 'after', key: 17900000 }],
    ['before 1870', { year: 1870, word: 'before', key: 18700000 }],
    ['1915–1967', { year: 1915, word: '', key: 19150000 }],
  ])('reads %s', (text, out) => expect(when(text)).toEqual(out));
  it.each(['', undefined, 'unknown', '12 May'])('gives nothing for %s', (t) => expect(when(t)).toBeNull());
});

it('puts items in date order, undated last, and leaves the list alone', () => {
  const list = ['', '1911', '9 Jun 1767', '24 Jul 1911', '1779–1783', '3 Feb 1911'].map((date, id) => ({ id, date }));
  expect(inOrder(list).map((a) => a.date)).toEqual(['9 Jun 1767', '1779–1783', '1911', '3 Feb 1911', '24 Jul 1911', '']);
  expect(list[0].date).toBe('');
});
