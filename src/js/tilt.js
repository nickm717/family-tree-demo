// Leaning a phone to one side looks further that way across a picture. `tilt.x` runs from -1 (left) to 1 (right).
// iPhones ask the person first, and only just after a tap, so a story being opened is what asks. Nothing on screen explains it.
import { reducedMotion } from './nav.js';

const KEY = 'tilt', FULL = 0.27, REST = 14; // how far to lean for the whole picture; seconds until a new way of holding it is level
const listeners = new Set(), kept = { get: () => { try { return localStorage.getItem(KEY); } catch { return null; } }, set: (v) => { try { localStorage.setItem(KEY, v); } catch { /* private window */ } } };
export const tilt = { x: 0 };
let level = null, last = 0, on = false, asking = false;

/** Sideways lean, from the angles a phone reports: the share of its weight that pulls to the right of the screen. */
export function lean(beta, gamma, turned = 0) {
  const r = Math.PI / 180, x = Math.cos(beta * r) * Math.sin(gamma * r), y = Math.sin(beta * r), a = turned * r;
  return x * Math.cos(a) - y * Math.sin(a) || 0;
}
function moved(e) {
  if (e.beta == null || e.gamma == null) return;
  const v = lean(e.beta, e.gamma, screen.orientation?.angle ?? 0), dt = Math.min(1, (e.timeStamp - last) / 1000); last = e.timeStamp;
  if (level === null) level = v;
  level += (v - level) * (1 - Math.exp(-dt / REST));
  const x = Math.max(-1, Math.min(1, (v - level) / FULL));
  if (Math.abs(x - tilt.x) < 0.004) return;
  tilt.x = x; listeners.forEach((f) => f());
}
function listen() { if (on) return; on = true; addEventListener('deviceorientation', moved); const fresh = () => { level = null; }; screen.orientation?.addEventListener?.('change', fresh); document.addEventListener('visibilitychange', fresh); }

const phone = () => matchMedia('(pointer: coarse)').matches && !reducedMotion() && 'DeviceOrientationEvent' in window;
async function ask() {
  if (on || asking) return;
  asking = true;
  try { const said = await DeviceOrientationEvent.requestPermission(); kept.set(said); if (said === 'granted') listen(); } catch { /* not after a tap: ask at the next one */ }
  asking = false;
}
/** Calls `f` whenever the phone is leaned. */
export function onTilt(f) {
  listeners.add(f);
  if (listeners.size > 1 || !phone()) return;
  if (!DeviceOrientationEvent.requestPermission) { listen(); return; }
  // Someone who said no is not asked again; someone who said yes is let straight in at their next tap
  addEventListener('click', (e) => { const said = kept.get(); if (said === 'granted' || (said !== 'denied' && e.target.closest?.('.story.cover, .sp-nav'))) ask(); }, true);
}
