// The painted scenes your stories can use, from src/js/live/. Each is loaded only when it is needed.
const scene = (name) => async () => (await import('../js/live/scenes.js'))[name];
export const LIVE = {
  mine: scene('mine'), // a tin mine on a sea cliff at sunset
  light: scene('light'), // a lighthouse, and a steamship passing
  home: scene('home'), // a clapboard house with seven windows to light
  cabins: scene('cabins'), // red cabins over still water, and the northern lights
  boats: scene('boats'), // boats drawn up on a snowy beach
  fiddle: scene('fiddle'), // a fiddle on a table by a lamp
  lucca: scene('lucca'), // a farmhouse among cypresses
  shop: scene('shop'), // a baker’s window on a snowy street
  oven: scene('oven'), // a bakehouse, with a fire in the oven
};
