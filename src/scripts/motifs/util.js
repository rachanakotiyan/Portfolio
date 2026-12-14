// Small helpers shared by the motifs.

// tone numbers understood by the runtime
export const T = { LILAC: 0, WHITE: 1, RED: 2, INDIGO: 3, MUTED: 4, TEAL: 5 };

export const TAU = Math.PI * 2;
export const RAMP = " .:-=+*#%@";

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function smooth(a, b, v) {
  const x = clamp((v - a) / (b - a));
  return x * x * (3 - 2 * x);
}

export const ramp = (v) => RAMP[Math.min(RAMP.length - 1, Math.max(0, Math.floor(v * RAMP.length)))];

// seeded random numbers, so a motif looks the same every visit
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// a stable random number for (a, b, c): used for flicker
export function hash(a, b = 0, c = 0) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
