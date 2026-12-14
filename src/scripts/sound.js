// Soft chime sounds for the motifs.
// Off by default. The footer toggle turns it on and the choice is remembered.
// Browsers only allow audio after a click or key press on the page, so the
// audio context is created on the first gesture (the toggle click counts).

const KEY = "sound";
// major pentatonic, in semitones above the base note: it never sounds sour
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
const BASE = 523.25; // C5

let ctx = null;
let master = null;
let send = null;
let enabled = readPref();
let step = 3;
let lastPlay = 0;
const listeners = new Set();

function readPref() {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch (error) {
    return false;
  }
}

function writePref(value) {
  try {
    localStorage.setItem(KEY, value ? "on" : "off");
  } catch (error) {}
}

function ensureContext() {
  if (ctx) return ctx;
  const AudioCtx = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
  if (!AudioCtx) return null;
  ctx = new AudioCtx();

  master = ctx.createGain();
  master.gain.value = 0.55;
  master.connect(ctx.destination);

  // a soft, dark echo gives the notes their shimmer
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.34;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.36;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 2200;
  const wet = ctx.createGain();
  wet.gain.value = 0.5;

  send = ctx.createGain();
  send.connect(delay);
  delay.connect(tone);
  tone.connect(feedback);
  feedback.connect(delay);
  tone.connect(wet);
  wet.connect(master);
  return ctx;
}

function wake() {
  if (!enabled) return;
  const audio = ensureContext();
  if (audio && audio.state === "suspended") audio.resume().catch(() => {});
}

export function isEnabled() {
  return enabled;
}

export function onChange(listener) {
  listeners.add(listener);
}

export function setEnabled(value) {
  enabled = Boolean(value);
  writePref(enabled);
  if (enabled) wake();
  for (const listener of listeners) listener(enabled);
}

// Call once per page: if sound was left on, wake the audio on the first gesture.
export function armOnFirstGesture() {
  if (!enabled) return;
  const arm = () => {
    wake();
    removeEventListener("pointerdown", arm);
    removeEventListener("keydown", arm);
  };
  addEventListener("pointerdown", arm);
  addEventListener("keydown", arm);
}

// One gentle bell note. The melody wanders up and down the scale a step or two
// at a time, so moving the cursor around sounds like a little tune, not noise.
export function play(force = false) {
  if (!enabled || !ctx || ctx.state !== "running") return;
  const now = ctx.currentTime;
  if (!force && now - lastPlay < 0.14) return;
  lastPlay = now;

  const moves = [-2, -1, -1, 1, 1, 2];
  step = Math.min(SCALE.length - 1, Math.max(0, step + moves[Math.floor(Math.random() * moves.length)]));
  const freq = BASE * Math.pow(2, SCALE[step] / 12);

  const voice = ctx.createGain();
  voice.gain.setValueAtTime(0.0001, now);
  voice.gain.exponentialRampToValueAtTime(0.11, now + 0.012);
  voice.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
  voice.connect(master);
  const toEcho = ctx.createGain();
  toEcho.gain.value = 0.7;
  voice.connect(toEcho);
  toEcho.connect(send);

  // fundamental plus a quiet, slightly off octave: a bell-like sparkle
  for (const [ratio, level, type] of [
    [1, 1, "sine"],
    [2.003, 0.28, "sine"],
    [3.01, 0.08, "triangle"],
  ]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq * ratio;
    gain.gain.value = level;
    osc.connect(gain);
    gain.connect(voice);
    osc.start(now);
    osc.stop(now + 1.6);
  }
}
