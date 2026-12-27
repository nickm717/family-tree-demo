import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

// The original artifact got these resets from its host page's first <style> block.
// Without the [hidden] rule, every `hidden` overlay (map card, story panel, drawer back button) shows as an empty box.
describe('base.css host resets', () => {
  const css = readFileSync(new URL('../src/styles/base.css', import.meta.url), 'utf8');
  it('hides [hidden] elements', () => {
    expect(css).toMatch(/\[hidden\][^{]*\{\s*display:\s*none\s*!important/);
  });
  it('keeps images within their container', () => {
    expect(css).toMatch(/img\s*\{\s*max-width:\s*100%/);
  });
});

describe('page and styles', () => {
  const src = (p) => new URL('../src/' + p, import.meta.url);
  const html = readFileSync(src('index.html'), 'utf8');
  it('no longer uses Cormorant Garamond', () => {
    expect(html).not.toContain('Cormorant');
    readdirSync(src('styles')).forEach((f) => expect(readFileSync(src('styles/' + f), 'utf8'), f).not.toContain('Cormorant'));
  });
  it('links only stylesheets that exist, and all of them', () => {
    const linked = [...html.matchAll(/href="\/styles\/([^"]+)"/g)].map((m) => m[1]);
    linked.forEach((f) => expect(existsSync(src('styles/' + f)), f).toBe(true));
    expect(linked.toSorted()).toEqual(readdirSync(src('styles')).filter((f) => f.endsWith('.css')).toSorted());
  });
  it('loads no scripts or map outlines from other sites', () => readdirSync(src('js')).filter((f) => f.endsWith('.js')).forEach((f) => expect(readFileSync(src('js/' + f), 'utf8'), f).not.toMatch(/(cdnjs|jsdelivr|unpkg)\./)));
  it('includes every part of the map library that the code uses', () => {
    const lib = readFileSync(src('js/geo-lib.js'), 'utf8');
    readdirSync(src('js')).filter((f) => f.endsWith('.js')).forEach((f) => [...readFileSync(src('js/' + f), 'utf8').matchAll(/\b(?:d3|topojson)\.(\w+)/g)].forEach((m) => expect(lib, f).toMatch(new RegExp(`\\b${m[1]}\\b`))));
  });
});
