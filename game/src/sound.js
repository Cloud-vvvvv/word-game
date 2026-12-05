// Tiny offline sound effects, synthesized with WebAudio — no files, no
// network. Everything is guarded: if audio is unavailable (headless,
// muted tab) every call is a silent no-op.
let ctx = null;
let muted = false;

function audio() {
  if (muted) return null;
  try {
    if (ctx === null) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function blip(freq, at, dur, type = 'sine', vol = 0.06) {
  const ac = audio();
  if (ac === null) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ac.currentTime + at);
    gain.gain.linearRampToValueAtTime(vol, ac.currentTime + at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.05);
  } catch {
    // Sound is garnish; a failure must never break the game.
  }
}

/** Short tick when a letter is picked. Pitch rises with the word length. */
export function tick(n) {
  blip(520 + Math.min(n, 8) * 40, 0, 0.09, 'triangle', 0.05);
}

/** Rising two-note chime when a word links on. */
export function chime() {
  blip(660, 0, 0.14, 'sine', 0.07);
  blip(990, 0.09, 0.22, 'sine', 0.07);
}

/** Low buzz when a word is rejected. */
export function buzz() {
  blip(160, 0, 0.18, 'sawtooth', 0.04);
}

/** Little arpeggio when the round ends with a new best. */
export function fanfare() {
  blip(523, 0, 0.16, 'sine', 0.07);
  blip(659, 0.12, 0.16, 'sine', 0.07);
  blip(784, 0.24, 0.3, 'sine', 0.08);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
