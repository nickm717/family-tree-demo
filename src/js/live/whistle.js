// The only sounds in the stories: a whistle, when a funnel is pressed. `notes` are [pitch, loudness] pairs.
let sound = null;
export function whistle(notes, { tone, long }) {
  try {
    sound ??= new AudioContext(); sound.resume();
    const t = sound.currentTime, g = sound.createGain(), f = sound.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = tone;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.22); g.gain.setValueAtTime(0.16, t + long / 2); g.gain.exponentialRampToValueAtTime(0.0005, t + long); f.connect(g); g.connect(sound.destination);
    notes.forEach(([q, v]) => { const o = sound.createOscillator(), k = sound.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(q * 0.94, t); o.frequency.linearRampToValueAtTime(q, t + 0.25); k.gain.value = v; o.connect(k); k.connect(f); o.start(t); o.stop(t + long + 0.1); });
  } catch { /* no sound here; the steam still shows */ }
}
export const hush = () => sound?.suspend();
