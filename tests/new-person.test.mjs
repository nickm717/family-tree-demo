import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createPerson } from '../scripts/new-person.mjs';
import { validateData } from '../scripts/validate.mjs';
import { readDataDir } from '../scripts/lib/data-io.mjs';

const copyOfData = () => {
  const root = mkdtempSync(join(tmpdir(), 'np-'));
  cpSync(new URL('../data', import.meta.url).pathname, root, { recursive: true });
  return root;
};

describe('createPerson', () => {
  it('creates a file that passes validation', () => {
    const root = copyOfData();
    const path = createPerson(root, { id: 'zz1', name: 'Test Person', f: readDataDir(root).config.rootId });
    expect(path.endsWith('people/zz1.json')).toBe(true);
    expect(validateData(readDataDir(root)).errors).toEqual([]);
  });
  it('throws when the id already exists', () => {
    const root = copyOfData();
    createPerson(root, { id: 'zz1', name: 'A' });
    expect(() => createPerson(root, { id: 'zz1', name: 'B' })).toThrow(/exists/);
  });
});
