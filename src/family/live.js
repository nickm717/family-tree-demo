// The painted scenes this family’s stories use. Each is loaded only when it is needed.
export const LIVE = {
  crossing: async () => (await import('../js/live/crossing.js')).crossing,
  harbour: async () => (await import('../js/live/harbour.js')).harbour,
  terrace: async () => (await import('../js/live/terrace.js')).terrace,
  quay: async () => (await import('../js/live/quay.js')).quay,
  shore: async () => (await import('../js/live/shore.js')).shore,
  porch: async () => (await import('../js/live/porch.js')).porch,
};
