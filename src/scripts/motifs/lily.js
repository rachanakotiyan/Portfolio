// Lab: a lily that blooms from a closed bud, shines, then folds up and begins again.
// Six petals fan out from the base, curl outward at the tips, and are drawn as
// light line art: a bright edge, a soft centre vein and an airy fill.
import { clamp, ramp, smooth, T } from "./util.js";

const CYCLE = 15; // seconds for one bloom

// where each petal points when fully open (radians from straight up), and its length
const OPEN_ANGLE = [-1.3, -0.84, -0.3, 0.3, 0.84, 1.3];
const LENGTH = [0.92, 1, 0.84, 0.84, 1, 0.92];

function openness(t) {
  const u = (t % CYCLE) / CYCLE;
  if (u < 0.05) return 0;
  if (u < 0.36) return smooth(0.05, 0.36, u);
  if (u < 0.86) return 1;
  return 1 - smooth(0.86, 1, u);
}

// progress 0..1 of a shine sweep between two moments of the cycle, or -1 when idle
function sweep(u, from, to) {
  return u >= from && u <= to ? (u - from) / (to - from) : -1;
}

export default function create() {
  return {
    cell: 8,
    still: CYCLE * 0.6,

    setup() {},

    frame(g, t) {
      const open = openness(t);
      const u = (t % CYCLE) / CYCLE;
      const L = Math.min(g.W * 0.42, g.H * 0.46);
      const cx = g.W * 0.5;
      const cy = g.H * 0.56;

      const bands = [sweep(u, 0.4, 0.58), sweep(u, 0.64, 0.78)].filter((s) => s >= 0).map((s) => -L * 1.3 + s * L * 2.6);
      const tips = [];

      // stem and two leaves sit behind everything
      const bend = (y) => 2.4 * Math.sin((y - cy) * 0.07);
      for (let y = cy + 1; y < g.H; y += 1.1) g.plot(cx + bend(y), y, "|", 0.45, T.INDIGO, -500);
      for (const [dir, at] of [
        [-1, 0.45],
        [1, 0.7],
      ]) {
        const y0 = cy + (g.H - cy) * at;
        const x0 = cx + bend(y0);
        const Ls = L * 0.9;
        for (let s = 0; s <= 1; s += 1 / (Ls * 1.5)) {
          const lx = x0 + dir * s * Ls;
          const ly = y0 - Ls * 0.45 * Math.sin(s * 2.1) + s * s * Ls * 0.3;
          const w = Ls * 0.1 * Math.sin(Math.PI * s);
          for (let j = -w; j <= w; j += 0.8) {
            g.plot(lx, ly + j * 0.9, Math.abs(j) > w * 0.7 ? "." : ":", 0.3 + 0.15 * (1 - Math.abs(j) / (w || 1)), T.INDIGO, -400);
          }
        }
      }

      // the petals
      OPEN_ANGLE.forEach((target, k) => {
        const side = Math.sign(target);
        const angle0 = target * open + (k - 2.5) * 0.04 * (1 - open);
        const curl = 1.15 * open;
        const len = L * LENGTH[k];
        const wMax = len * 0.21 * (1 - 0.15 * open);
        const z = -Math.abs(target); // the middle petals sit in front
        const n = Math.ceil(len * 1.6);
        let x = cx;
        let y = cy;
        for (let i = 0; i <= n; i++) {
          const s = i / n;
          const a = angle0 + side * curl * s * s;
          if (i > 0) {
            x += (Math.sin(a) * len) / n;
            y -= (Math.cos(a) * len) / n;
          }
          const w = wMax * Math.sin(Math.PI * Math.pow(s, 0.7));
          const m = Math.max(1, Math.ceil(w * 2.4));
          for (let j = -m; j <= m; j++) {
            const v = j / m;
            const lat = v * w;
            const px = x + Math.cos(a) * lat;
            const py = y + Math.sin(a) * lat;
            const av = Math.abs(v);
            let shade = 0.2 + 0.16 * s;
            if (av > 0.74) shade = 0.62 + 0.25 * s;
            else if (av < 0.14) shade = 0.4 + 0.32 * s;
            let tone = T.LILAC;
            if (open > 0.9) {
              const q = px - cx + (py - cy) * 0.55;
              for (const band of bands) {
                const boost = Math.exp(-((q - band) ** 2) / 22);
                if (boost > 0.1) {
                  shade += boost * 0.5;
                  if (boost > 0.35) tone = T.WHITE;
                }
              }
            }
            if (shade > 0.8) tone = T.WHITE;
            shade = clamp(shade, 0, 0.96);
            g.plot(px, py, ramp(shade), shade, tone, z);
          }
          if (i === n) tips.push({ x, y });
        }
      });

      // stamens with small red anthers, showing once the flower has opened
      const reveal = smooth(0.35, 0.8, open);
      if (reveal > 0) {
        [-0.36, -0.17, 0.02, 0.2, 0.38].forEach((spread, k) => {
          const len = L * (0.5 + 0.08 * Math.sin(k * 2)) * reveal;
          const a = spread * (0.4 + 0.6 * open);
          for (let s = 0; s <= 1; s += 1 / (len * 1.4 || 1)) {
            g.plot(cx + Math.sin(a) * len * s, cy - Math.cos(a) * len * s - 1, ".", 0.6 * reveal, T.WHITE, 50);
          }
          g.plot(cx + Math.sin(a) * len, cy - Math.cos(a) * len - 1, "o", 0.95 * reveal, T.RED, 60);
        });
      }

      // sparkles on the petal tips while the flower is open
      if (open > 0.95) {
        tips.forEach((tip, k) => {
          const s = Math.max(0, Math.sin(t * 2.3 + k * 1.9)) ** 6;
          if (s < 0.15) return;
          g.plot(tip.x, tip.y, "*", 0.5 + 0.5 * s, T.WHITE, 900);
          g.plot(tip.x - 1.2, tip.y, "-", 0.6 * s, T.WHITE, 900);
          g.plot(tip.x + 1.2, tip.y, "-", 0.6 * s, T.WHITE, 900);
          g.plot(tip.x, tip.y - g.aspect, "|", 0.6 * s, T.WHITE, 900);
          g.plot(tip.x, tip.y + g.aspect, "|", 0.6 * s, T.WHITE, 900);
        });
      }
    },
  };
}
