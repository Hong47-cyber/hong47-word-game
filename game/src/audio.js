// audio.js — tiny WebAudio synth for SERPENT SPELL.
// No audio files: every sound is a short oscillator blip made in code.
// Sounds stay silent until the player first interacts (browser autoplay rule).

let context = null;
let muted = false;

/** Create (or reuse) the audio context, on the first user gesture. */
function ensureContext() {
  if (context) return context;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  context = new AudioContext();
  return context;
}

/** Unlock audio on a gesture: call from a key or pointer handler. */
export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}

/** Flip the mute flag; returns the new state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

/** Whether sounds are currently muted. */
export function isMuted() {
  return muted;
}

/**
 * Play one blip: an oscillator that slides from `fromHz` to `toHz` over
 * `seconds`, with a quick fade so it never clicks.
 */
function blip(fromHz, toHz, seconds, type = 'sine', volume = 0.12) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(fromHz, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, toHz), now + seconds);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

/** Game start: a bright two-note jingle. */
export function playStart() {
  blip(523, 523, 0.1, 'triangle', 0.12);
  setTimeout(() => blip(784, 784, 0.14, 'triangle', 0.12), 90);
}

/** A correct letter: a bright rising chirp, higher with a longer combo. */
export function playEat(combo) {
  const base = 520 + Math.min(combo, 8) * 40;
  blip(base, base * 1.6, 0.12, 'sine', 0.14);
}

/** A golden letter: a sparkly two-note chime. */
export function playGolden() {
  blip(880, 1320, 0.14, 'triangle', 0.14);
  setTimeout(() => blip(1320, 1760, 0.16, 'triangle', 0.1), 70);
}

/** A wrong letter: a low dull buzz. */
export function playWrong() {
  blip(180, 90, 0.22, 'sawtooth', 0.08);
}

/** A completed word: a happy four-note fanfare. */
export function playComplete() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((hz, i) => setTimeout(() => blip(hz, hz, 0.16, 'triangle', 0.13), i * 90));
}

/** Tail bump: a soft thud. */
export function playBump() {
  blip(140, 70, 0.15, 'square', 0.07);
}

/** The clock running low: a short tick. */
export function playTick() {
  blip(1000, 1000, 0.05, 'square', 0.05);
}

/** Game over: a slow descending sigh. */
export function playGameOver() {
  blip(392, 196, 0.6, 'triangle', 0.12);
}
