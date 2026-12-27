import { it, expect } from 'vitest';
import { sheetStop } from '../src/js/sheet.js';

it.each([
  ['rests at peek', 480, 0, 'peek'], ['settles open', 100, 0, 'full'], ['settles closed', 700, 0, 'closed'],
  ['flicks up', 470, -0.8, 'full'], ['flicks shut', 490, 0.8, 'closed'], ['flicks down one stop', 80, 0.8, 'peek'],
  ['cannot go above full', 60, -0.8, 'full'], ['cannot go below closed', 790, 0.8, 'closed'],
])('%s', (_, y, velocity, want) => expect(sheetStop(y, velocity, 800)).toBe(want));
