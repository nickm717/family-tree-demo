// Boots the viewer. state.js fetches the data (top-level await), so nothing else runs until it has arrived;
// router.js then draws whatever the address asks for.
const LOADERS = [
  () => import('./state.js'),
  () => import('./helpers.js'),
  () => import('./descendants.js'),
  () => import('./research.js'),
  () => import('./chart.js'),
  () => import('./map.js'),
  () => import('./artifacts.js'),
  () => import('./profile.js'),
  () => import('./viewer.js'),
  () => import('./timeline.js'),
  () => import('./fan.js'),
  () => import('./search.js'),
  () => import('./story-player.js'),
  () => import('./router.js'),
];

(async function boot() {
  const note = document.getElementById('boot');
  try {
    for (const load of LOADERS) await load();
    note.remove();
  } catch (err) {
    console.error(err);
    note.textContent = 'Something went wrong loading the family tree. Please reload; if the problem continues, sign in again, and if that fails the data may need fixing (see the browser console).';
  }
})();
