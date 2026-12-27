// A button that opens a small panel. Escape or a click elsewhere closes it.
export function popover(btn, panel) {
  const set = (on) => { panel.hidden = !on; btn.setAttribute('aria-expanded', String(on)); };
  btn.addEventListener('click', () => set(panel.hidden));
  document.addEventListener('click', (e) => { if (!panel.hidden && !btn.contains(e.target) && !panel.contains(e.target)) set(false); });
  // Before anything else that listens for Escape
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || panel.hidden) return;
    e.preventDefault(); e.stopPropagation(); set(false); btn.focus();
  }, true);
  return () => set(false);
}
