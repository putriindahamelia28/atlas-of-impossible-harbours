// Procedural chart-room sounds: a stamp thud, a harbour bell for a find,
// an ink splat for a spill. No audio files, created on first gesture.

let audioContext = null;
let soundEnabled = true;

export function setSoundEnabled(enabled) {
  soundEnabled = enabled;
}

function ensureContext() {
  if (!soundEnabled) return null;
  if (!audioContext) {
    const Constructor = window.AudioContext || window.webkitAudioContext;
    if (!Constructor) return null;
    audioContext = new Constructor();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(frequency, startOffset, duration, type, gainValue) {
  const ctx = ensureContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playStampThud() {
  tone(96, 0, 0.16, 'sine', 0.5);
  tone(58, 0, 0.22, 'triangle', 0.45);
}

export function playFindBell(streak) {
  const base = 660 + Math.min(streak, 6) * 55;
  tone(base, 0, 0.34, 'sine', 0.24);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.18);
  tone(base * 2, 0.14, 0.46, 'triangle', 0.1);
}

export function playInkSplat() {
  tone(180, 0, 0.18, 'sawtooth', 0.08);
  tone(120, 0.05, 0.24, 'triangle', 0.14);
}

export function playCertificateFanfare() {
  for (const [index, note] of [523, 659, 784, 1047].entries()) {
    tone(note, index * 0.13, 0.5, 'triangle', 0.2);
  }
}

export function playHintCompass() {
  tone(880, 0, 0.2, 'sine', 0.14);
  tone(1175, 0.1, 0.28, 'sine', 0.12);
}
