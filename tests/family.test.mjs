import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FAMILY } from '#family/index.js';
import { LIVE } from '#family/live.js';
import { MAP } from '#family/map.js';
import { TOLD } from '#family/told.js';
import { readDataDir } from '../scripts/lib/data-io.mjs';
import { validateData } from '../scripts/validate.mjs';
import { ART } from '../src/js/story-art.js';
import { check, refsIn } from '../src/js/story-text.js';

const read = readDataDir('data'), { data, mapdata, artifacts } = read;
const chart = new Set(data.chart.map((r) => r[0])), docs = new Set(artifacts.map((a) => a.id));
const person = (i) => Object.hasOwn(data.people, i);
const known = { person, chart: (k) => chart.has(k), artifact: (a) => docs.has(a), source: (s) => s in data.sources, place: (p) => p in mapdata.places };

describe('the family', () => {
  it('has no errors in its data', () => expect(validateData(read)).toMatchObject({ errors: [] }));
  it('names only people who exist', () => {
    const { home, step, laterSpouses, openInChart } = FAMILY, told = Object.values(TOLD);
    const ids = [home, ...Object.entries(step).flat(), ...Object.keys(laterSpouses), ...openInChart, ...told.flatMap((t) => t.refs)];
    expect(ids.filter((i) => !person(i))).toEqual([]);
    expect(MAP.chapters.flatMap((c) => c.refs).filter((r) => !(r[0] === 'p' ? person(r.slice(2)) : chart.has(r.slice(2))))).toEqual([]);
    expect(MAP.chapters.filter((c) => !MAP.regions.some((r) => r[0] === c.view)).map((c) => c.h)).toEqual([]);
  });
});

describe.each(Object.entries(TOLD))('the story “%s”', (id, story) => {
  it('holds together', () => {
    expect(story.id).toBe(id);
    expect(check(story, known)).toEqual([]);
    expect(refsIn(story).length).toBeGreaterThan(0);
    expect(story.scenes.filter((s) => (s.art && !ART[s.art]) || (s.live && !LIVE[s.live]))).toEqual([]);
  });
  it('has a window for everyone at home', () => story.scenes.filter((s) => s.house && s.live).forEach((s) => {
    const { windows } = JSON.parse(readFileSync(`src/js/live/${s.live}/at.json`, 'utf8'));
    expect(s.house.map((h) => h.at).filter((n) => !windows.some(([w]) => w === n))).toEqual([]);
  }));
  it('gives every line in order, parent to child', () => story.scenes.filter((s) => s.line).forEach(({ line }) => line.slice(1).forEach((ids, i) => {
    expect(ids.some((c) => line[i].some((p) => [data.people[c].f, data.people[c].m].includes(p))), ids.join()).toBe(true);
  })));
});
