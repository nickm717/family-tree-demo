// A brick house in the evening: seven windows, lit one after another.
// Imagined, and nobody is shown.
import dusk from './porch/dusk.webp';
import night from './porch/night.webp';
import lit from './porch/lit.webp';
import { street } from './street.js';

// Where things are on the painting, from the bottom left, 0 to 1
const WINDOWS = [
  ['attic', [[0.4991, 0.644], [0.5331, 0.6435], [0.5329, 0.7134], [0.4991, 0.714]]],
  ['up1', [[0.4608, 0.4684], [0.4991, 0.4682], [0.4991, 0.5662], [0.4611, 0.5666]]],
  ['up2', [[0.5336, 0.468], [0.5716, 0.4678], [0.571, 0.5654], [0.5333, 0.5658]]],
  ['up3', [[0.6437, 0.4626], [0.6828, 0.4624], [0.6814, 0.5548], [0.6425, 0.5552]]],
  ['down1', [[0.4602, 0.288], [0.499, 0.2882], [0.4991, 0.4039], [0.4605, 0.404]]],
  ['down2', [[0.5341, 0.2883], [0.5727, 0.2885], [0.572, 0.4038], [0.5338, 0.4038]]],
  ['down3', [[0.6838, 0.2928], [0.713, 0.2929], [0.7112, 0.3962], [0.6822, 0.3963]]],
];
const ORDER = ['down1', 'down3', 'down2', 'up3', 'up1', 'attic', 'up2'];

export const porch = (host, opts) => street(host, opts, {
  label: 'A painting of a brick house with a porch, in the evening.',
  images: [dusk, night, lit], windows: WINDOWS, evening: 45, stars: true,
  smoke: [{ at: [0.6521, 0.7895] }],
  leaves: [[1.1378, 0.8394, 0.28, 0.3], [0.0419, 0.9083, 0.23, 0.32]],
  eye: { wide: [[0.56, 0.5, 1.12], [0.565, 0.49, 1.3]], tall: [[0.585, 0.47, 1.0], [0.585, 0.47, 1.1]] },
  light: (name, e) => (e >= 0.06 + ORDER.indexOf(name) * 0.11 ? 1 : 0),
});
