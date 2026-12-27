import { describe, expect, it } from 'vitest';
import { artifactsIn, check, minutes, parse, refsIn } from '../src/js/story-text.js';

const story = { id: 's', scenes: [
  { kind: 'art', title: 'One', text: ['{p:1|Tamsin} met {k:k7}.', 'See {a:doc|the record}.'], know: { src: ['chart'] } },
  { kind: 'map', title: 'Two', text: ['{p:1} again'], map: { stops: [{ at: 'x' }], routes: [['x', 'y']] } },
  { kind: 'record', title: 'Three', text: ['Words.'], record: { artifact: 'other', rows: [['Name', 'A']], mark: 0 } },
] };
const known = { person: (i) => i === '1', chart: (k) => k === 'k7', artifact: (a) => ['doc', 'other'].includes(a), source: (s) => s === 'chart', place: (p) => ['x', 'y'].includes(p) };

describe('story text', () => {
  it('splits text into words and links', () => {
    expect(parse('{p:1|Tamsin} met {k:k7}.')).toEqual([{ ref: 'p:1', label: 'Tamsin' }, ' met ', { ref: 'k:k7', label: undefined }, '.']);
    expect(parse('No links')).toEqual(['No links']);
  });
  it('lists each person and record once, in order', () => {
    expect(refsIn(story)).toEqual(['p:1', 'k:k7']);
    expect(artifactsIn(story)).toEqual(['doc', 'other']);
  });
  it('never says a story takes no time', () => expect(minutes(story)).toBe(1));
});

describe('checking a story', () => {
  const broken = (change) => { const s = structuredClone(story); change(s.scenes); return check(s, known); };
  it('passes a sound one', () => expect(check(story, known)).toEqual([]));
  it.each([
    ['person', (s) => { s[0].text[0] = '{p:9}'; }],
    ['artifact', (s) => { s[2].record.artifact = 'gone'; }],
    ['source', (s) => { s[0].know.src = ['nope']; }],
    ['place', (s) => { s[1].map.routes = [['x', 'z']]; }],
    ['title', (s) => { s[1].title = ''; }],
    ['brace', (s) => { s[0].text[0] = 'A {q:1} slip'; }],
    ['source', (s) => { s[0].history = { text: 'In 1883…', src: [] }; }],
  ])('catches a missing %s', (word, change) => expect(broken(change).join()).toContain(word));
});
