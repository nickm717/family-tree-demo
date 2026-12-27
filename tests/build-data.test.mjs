import { describe, it, expect } from 'vitest';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildData } from '../scripts/build-data.mjs';

describe('buildData scores', () => {
  it('writes a score for every person', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'build-data-'));
    try {
      buildData('data', tmp);
      const json = JSON.parse(readFileSync(join(tmp, 'data.json'), 'utf8'));
      expect(json.scores).toBeDefined();
      expect(Object.keys(json.scores).sort()).toEqual(Object.keys(json.people).sort());
      for (const [id, s] of Object.entries(json.scores)) {
        expect(Number.isInteger(s.pct)).toBe(true);
        expect(s.pct).toBeGreaterThanOrEqual(5);
        // 100 is reserved for people marked `known`; everyone else tops out at 99.
        if (json.people[id].known) expect(s.pct).toBe(100);
        else expect(s.pct).toBeLessThanOrEqual(99);
        expect(Array.isArray(s.why)).toBe(true);
        expect(s.why.length).toBeGreaterThan(0);
        expect(s.why.every((w) => typeof w === 'string' && w.length > 0)).toBe(true);
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
