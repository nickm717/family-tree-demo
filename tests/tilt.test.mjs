import { describe, expect, it, vi } from 'vitest';
vi.mock('../src/js/nav.js', () => ({ reducedMotion: () => false }));
const { lean } = await import('../src/js/tilt.js');

describe('how far a phone leans', () => {
  it('is nothing when held level, flat or upright', () => [0, 45, 90].forEach((b) => expect(lean(b, 0)).toBeCloseTo(0)));
  it('is right when the right side drops, and left the other way', () => { expect(lean(45, 20)).toBeGreaterThan(0.2); expect(lean(45, -20)).toBeCloseTo(-lean(45, 20)); });
  // Past upright a phone reports the same pose with its angles flipped over
  it('does not jump as the phone passes upright', () => expect(Math.abs(lean(89, 80) - lean(91, -80))).toBeLessThan(0.05));
  it('follows the screen when it is turned on its side', () => { expect(lean(0, -45, 90)).toBeCloseTo(0); expect(lean(20, -45, 90)).toBeCloseTo(-lean(-20, -45, 90)); });
});
