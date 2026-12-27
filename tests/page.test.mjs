import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { PAGE } from '#family/page.js';
import { fillPage } from '../scripts/lib/page.mjs';

it('fills each mark, as often as it appears', () => expect(fillPage('<p>{{a}} {{b}} {{a}}</p>', { a: 'x', b: '' })).toBe('<p>x  x</p>'));
it('stops the build when a word is missing', () => expect(() => fillPage('{{nope}}', {})).toThrow('nope'));
it('has every word the page asks for, and none it does not', () => {
  const asked = new Set([...readFileSync('src/index.html', 'utf8').matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]));
  expect(Object.keys(PAGE).toSorted()).toEqual([...asked].toSorted());
});
