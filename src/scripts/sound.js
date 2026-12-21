// Soft, airy chime sounds for the motifs.
// Off by default. The header toggle turns it on and the choice is remembered.
// Browsers only allow audio after a click or key press on the page, so the
// audio context is created on the first gesture (the toggle click counts).

const KEY = "sound";
// major pentatonic in a light, high register (E5 upward)
const SCALE = [0, 2, 4, 7, 9, 12, 14];
const BASE = 659.25; // E5

let ctx = null;
let master = null;
let send = null;
let enabled = readPref();
let step = 2;
let lastPlay = 0;
const listeners = new Set();

function notifyChange() {
  for (const listener of listeners) listener(enabled);
}

addEventListener("storage", (event) => {
  if (event.key !== KEY && event.key !== null) return;
  enabled = event.newValue === "on";
  if (enabled) wake();
  notifyChange();
});

function readPref() {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

function writePref(value) {
  try {
    localStorage.setItem(KEY, value ? "on" : "off");
  } catch {}
}

function ensureContext() {
  if (ctx) return ctx;
  const AudioCtx = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
  if (!AudioCtx) return null;
  ctx = new AudioCtx();

  master = ctx.createGain();
  master.gain.value = 0.28;
  master.connect(ctx.destination);

  // delicate, airy shimmer echo (high-passed so it never sounds muddy or heavy)
  const delay = ctx.createDelay(0.5);
  delay.delayTime.value = 0.18;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.16;
  const air = ctx.createBiquadFilter();
  air.type = "highpass";
  air.frequency.value = 600;
  const wet = ctx.createGain();
  wet.gain.value = 0.22;

  send = ctx.createGain();
  send.connect(delay);
  delay.connect(air);
  air.connect(feedback);
  feedback.connect(delay);
  air.connect(wet);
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
  notifyChange();
}

// Call once per page: if sound was left on, wake the audio on the first gesture.
export function armOnFirstGesture() {
  const arm = () => {
    if (!enabled) return;
    wake();
    removeEventListener("pointerdown", arm);
    removeEventListener("keydown", arm);
  };
  addEventListener("pointerdown", arm);
  addEventListener("keydown", arm);
}

// One light, crystalline bell note.
export function play(force = false) {
  if (!enabled || !ctx || ctx.state !== "running") return;
  const now = ctx.currentTime;
  if (!force && now - lastPlay < 0.13) return;
  lastPlay = now;

  const moves = [-2, -1, -1, 1, 1, 2];
  step = Math.min(SCALE.length - 1, Math.max(0, step + moves[Math.floor(Math.random() * moves.length)]));
  const freq = BASE * Math.pow(2, SCALE[step] / 12);

  const voice = ctx.createGain();
  voice.gain.setValueAtTime(0.0001, now);
  voice.gain.exponentialRampToValueAtTime(0.06, now + 0.008);
  voice.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
  voice.connect(master);

  const toEcho = ctx.createGain();
  toEcho.gain.value = 0.45;
  voice.connect(toEcho);
  toEcho.connect(send);

  for (const [ratio, level] of [
    [1, 1],
    [2.004, 0.2],
  ]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq * ratio;
    gain.gain.value = level;
    osc.connect(gain);
    gain.connect(voice);
    osc.start(now);
    osc.stop(now + 0.45);
  }
}
