// About the demo family only. `npm run new-family` deletes this file.
import { cpSync, existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FAMILY } from '#family/index.js';
import { MAP } from '#family/map.js';
import { PAGE } from '#family/page.js';
import { readDataDir } from '../scripts/lib/data-io.mjs';
import { newFamily } from '../scripts/new-family.mjs';
import { validateData } from '../scripts/validate.mjs';

it('says that every source is invented', () => expect(Object.values(readDataDir('data').data.sources).filter((s) => !s.endsWith('(Invented for this demo.)'))).toEqual([]));
it('has no warnings', () => expect(validateData(readDataDir('data')).warnings).toEqual([]));

describe('starting a new family', () => {
  const copy = () => { const root = mkdtempSync(join(tmpdir(), 'family-')); ['data', 'src/family', 'starter', 'tests'].forEach((d) => cpSync(d, join(root, d), { recursive: true })); return root; };
  const who = { name: "Rosa Ellen O'Hara", father: 'Samuel O’Hara', mother: 'Ana (Ruiz) O’Hara', born: '4 May 2020', their: 'her' };
  it('leaves only the new family, and valid data', async () => {
    const root = copy(); newFamily(root, who);
    const now = readDataDir(join(root, 'data'));
    expect(validateData(now)).toEqual({ errors: [], warnings: [] });
    expect(Object.keys(now.data.people).toSorted()).toEqual(['father', 'home', 'mother']);
    expect(now.config.sides).toEqual({ f: 'O’Hara', m: 'Ruiz' });
    expect(existsSync(join(root, 'src/family/tregarth.js'))).toBe(false);
    const page = await import(join(root, 'src/family/page.js')), mine = await import(join(root, 'src/family/index.js')), map = await import(join(root, 'src/family/map.js'));
    expect(page.PAGE.title).toBe('Rosa’s Family Tree');
    expect(Object.keys(page.PAGE).toSorted()).toEqual(Object.keys(PAGE).toSorted());
    expect(Object.keys(mine.FAMILY).toSorted()).toEqual(Object.keys(FAMILY).toSorted());
    expect(Object.keys(map.MAP).toSorted()).toEqual(Object.keys(MAP).toSorted());
    expect(readFileSync(join(root, 'src/family/index.js'), 'utf8')).not.toMatch(/__[A-Z]+__/);
  });
  it('never replaces a family that is not the demo', () => { const root = copy(); newFamily(root, who); expect(() => newFamily(root, who)).toThrow('no longer the demo'); });
  it('changes nothing without both parents', () => { const root = copy(); expect(() => newFamily(root, { name: 'A B' })).toThrow('--father'); expect(readDataDir(join(root, 'data')).config.rootId).toBe('juniper'); });
});
