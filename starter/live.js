// The painted scenes your stories use, from src/js/live/. Each is loaded only when it is needed.
export const LIVE = {
  crossing: async () => (await import('../js/live/crossing.js')).crossing, // a steamship at sea
  harbour: async () => (await import('../js/live/harbour.js')).harbour, // a fishing village by moonlight
  porch: async () => (await import('../js/live/porch.js')).porch, // a brick house with seven windows to light
  quay: async () => (await import('../js/live/quay.js')).quay, // a sailing ship in the mist
  shore: async () => (await import('../js/live/shore.js')).shore, // a cottage above the sea
  terrace: async () => (await import('../js/live/terrace.js')).terrace, // a row of stone houses by a mill
};
