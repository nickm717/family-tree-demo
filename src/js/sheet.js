// Where a dragged phone sheet comes to rest. `y` is its top edge in px, `velocity` is px/ms (down is positive).
const STOPS = [['full', 0.08], ['peek', 0.6], ['closed', 1]];

export function sheetStop(y, velocity, height) {
  const off = STOPS.map(([, at]) => Math.abs(at - y / height));
  const near = off.indexOf(Math.min(...off));
  const flick = Math.abs(velocity) > 0.5 ? Math.sign(velocity) : 0;
  return STOPS[Math.max(0, Math.min(2, near + flick))][0];
}
