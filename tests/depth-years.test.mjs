import { describe, expect, it } from 'vitest';
import { marks, yearsAlong } from '../src/js/depth-years.js';

describe('where the panels of the 3D fan stand', () => {
  it('uses birth years', () => expect(yearsAlong(['2024', '1991', '1962'])).toEqual([2024, 1991, 1962]));
  it('spreads unknown births between the known ones', () => expect(yearsAlong(['2000', '', '', '1910'])).toEqual([2000, 1970, 1940, 1910]));
  it('guesses a generation at either end, and copes with none known', () => { expect(yearsAlong(['', '1900', ''])).toEqual([1928, 1900, 1872]); expect(yearsAlong(['', ''])).toEqual([2000, 1972]); });
  it('keeps two panels apart', () => expect(yearsAlong(['1900', '1899'])).toEqual([1900, 1888]));
  it('marks each decade', () => expect(marks(1895, 1920)).toEqual([1900, 1910, 1920]));
});
