// About: a star map. Rays leave a blinking centre; each carries a short
// binary "signal" and a pulse of light that travels outward.
import { rng, T, TAU } from "./util.js";

const ANGLES = [-3, 24, 47, 71, 96, 121, 148, 173, 199, 223, 246, 271, 296, 321, 343];

function glyphFor(theta) {
  const deg = (((theta * 180) / Math.PI) % 180 + 180) % 180;
  if (deg < 22.5 || deg >= 157.5) return "-";
  if (deg < 67.5) return "\\";
  if (deg < 112.5) return "|";
  return "/";
}

export default function create() {
  let cx = 0;
  let cy = 0;
  let rays = [];
  let stars = [];

  return {
    cell: 12,
    still: 3.2,

    setup(g) {
      const rand = rng(11);
      cx = g.W * 0.36;
      cy = g.H * 0.5;
      rays = ANGLES.map((deg, i) => {
        const theta = ((deg + (rand() - 0.5) * 8) * Math.PI) / 180;
        const dx = Math.cos(theta);
        const dy = Math.sin(theta);
        const lx = dx > 1e-6 ? (g.W - 1.5 - cx) / dx : dx < -1e-6 ? (1.5 - cx) / dx : Infinity;
        const ly = dy > 1e-6 ? (g.H - 3 - cy) / dy : dy < -1e-6 ? (3 - cy) / dy : Infinity;
        const len = Math.min(lx, ly) * (i === 0 ? 1 : 0.55 + rand() * 0.45);
        return {
          dx,
          dy,
          len,
          glyph: glyphFor(theta),
          bits: Array.from({ length: 6 + Math.floor(rand() * 5) }, () => (rand() < 0.5 ? "0" : "1")),
          bitStart: len * 0.34,
          phase: rand() * 40,
          speed: 5 + rand() * 5,
          wobble: rand() * TAU,
        };
      });
      stars = Array.from({ length: Math.floor((g.W * g.H) / 230) }, () => ({ x: rand() * g.W, y: rand() * g.H, f: 0.6 + rand() * 1.8, p: rand() * TAU }));
    },

    frame(g, t) {
      for (const star of stars) {
        const s = Math.max(0, Math.sin(t * star.f + star.p)) ** 2;
        g.plot(star.x, star.y, s > 0.92 ? "+" : ".", 0.1 + 0.32 * s, s > 0.92 ? T.WHITE : T.LILAC);
      }

      for (const ray of rays) {
        const n = Math.floor(ray.len);
        const head = (t * ray.speed + ray.phase) % (ray.len + 16);
        const breathe = 0.5 + 0.5 * Math.sin(t * 1.3 + ray.wobble);
        for (let s = 1.5; s <= n; s += 0.8) {
          const x = cx + ray.dx * s;
          const y = cy + ray.dy * s;
          const pulse = Math.exp(-((s - head) ** 2) / 9);
          let ch = ray.glyph;
          let v = 0.3 + 0.12 * breathe;
          const k = Math.round((s - ray.bitStart) / 2.2);
          if (s >= ray.bitStart && k >= 0 && k < ray.bits.length && Math.abs(s - ray.bitStart - k * 2.2) < 0.45) {
            ch = ray.bits[k];
            v = 0.65 + 0.25 * breathe;
          }
          v = Math.max(v, pulse * 0.95);
          g.plot(x, y, ch, v, pulse > 0.45 ? T.WHITE : T.LILAC);
        }
        g.plot(cx + ray.dx * ray.len, cy + ray.dy * ray.len, "+", 0.45 + 0.3 * Math.sin(t * 2 + ray.wobble), T.LILAC);
      }

      // the blinking heart of the map
      const beat = 0.5 + 0.5 * Math.sin(t * 2.6);
      g.plot(cx, cy, "*", 0.55 + 0.45 * beat, T.RED);
      g.plot(cx - 1.2, cy, "-", 0.3 + 0.4 * beat, T.WHITE);
      g.plot(cx + 1.2, cy, "-", 0.3 + 0.4 * beat, T.WHITE);
      g.plot(cx, cy - g.aspect, "|", 0.3 + 0.4 * beat, T.WHITE);
      g.plot(cx, cy + g.aspect, "|", 0.3 + 0.4 * beat, T.WHITE);
    },
  };
}
