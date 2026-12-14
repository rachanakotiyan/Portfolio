// Projects: a tilted spiral galaxy (inspired by cross-stitch pixel art),
// stationary with twinkling stars and shimmering arms.
import { clamp, rng, T, TAU } from "./util.js";

const GALAXY_RAMP = " .:+*x#";

export default function create() {
  let cells = [];
  let stars = [];

  return {
    cell: 6,
    still: 4.5,

    setup(g) {
      const rand = rng(5);
      const gauss = () => (rand() + rand() + rand() + rand() - 2) * 0.85;
      const count = clamp(Math.floor((g.W * g.H) / 0.75), 1400, 5600);
      const acc = new Float32Array(g.cols * g.rows);
      const accR = new Float32Array(g.cols * g.rows);
      const accBand = new Float32Array(g.cols * g.rows);

      const cx = g.W * 0.5;
      const cy = g.H * 0.5;
      const radius = Math.min(g.W * 0.5, (g.H * 0.5) / 0.55) * 0.92;
      const tilt = -0.46;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      for (let i = 0; i < count; i++) {
        let r, th, w, band;
        if (rand() < 0.28) {
          // Bright, elongated oval core
          r = Math.abs(gauss()) * 0.16;
          th = rand() * TAU;
          w = 1.35;
          band = 0;
        } else {
          r = 0.08 + 0.92 * rand() ** 0.78;
          const arm = rand() < 0.5 ? 0 : Math.PI;
          th = arm + 4.4 * Math.sqrt(r) + gauss() * (0.24 - 0.08 * r);
          w = 0.5 + 0.55 * (1 - r);
          // Alternate teal & lilac lanes like the reference
          band = Math.sin(th * 2 + r * 6) > 0 ? 1 : 2;
        }

        const x1 = Math.cos(th) * r * radius;
        const y1 = Math.sin(th) * r * radius * 0.48;
        const X = cx + x1 * cosT - y1 * sinT;
        const Y = cy + x1 * sinT + y1 * cosT;
        const c = Math.floor(X);
        const row = Math.floor(Y / g.aspect);
        if (c < 0 || row < 0 || c >= g.cols || row >= g.rows) continue;
        const idx = row * g.cols + c;
        acc[idx] += w;
        accR[idx] += r * w;
        accBand[idx] += band * w;
      }

      cells = [];
      for (let r = 0; r < g.rows; r++) {
        for (let c = 0; c < g.cols; c++) {
          const idx = r * g.cols + c;
          if (acc[idx] <= 0) continue;
          const v = 1 - Math.exp(-acc[idx] * 0.65);
          const ch = GALAXY_RAMP[Math.min(GALAXY_RAMP.length - 1, Math.floor(v * GALAXY_RAMP.length))];
          if (ch === " ") continue;
          const meanR = accR[idx] / acc[idx];
          const meanBand = accBand[idx] / acc[idx];
          let tone = T.INDIGO;
          if (meanR < 0.24) tone = T.WHITE;
          else if (meanR < 0.56) tone = meanBand < 1.5 ? T.TEAL : T.LILAC;
          else if (meanR < 0.8) tone = meanBand < 1.35 ? T.TEAL : T.LILAC;
          cells.push({
            c,
            r,
            ch,
            base: 0.28 + 0.72 * v,
            tone,
            f: 0.8 + rand() * 1.8,
            ph: rand() * TAU,
          });
        }
      }

      stars = Array.from({ length: Math.floor((g.W * g.H) / 130) }, () => ({
        x: rand() * g.W,
        y: rand() * g.H,
        f: 0.7 + rand() * 2.1,
        p: rand() * TAU,
        big: rand() < 0.14,
        ringed: rand() < 0.04,
      }));
    },

    frame(g, t) {
      for (const cell of cells) {
        const shimmer = 0.78 + 0.22 * Math.sin(t * cell.f + cell.ph);
        g.plotCell(cell.c, cell.r, cell.ch, cell.base * shimmer, cell.tone);
      }

      for (const star of stars) {
        const s = Math.max(0, Math.sin(t * star.f + star.p)) ** 2.6;
        if (star.ringed && s > 0.45) {
          g.plot(star.x, star.y, "o", 0.5 + 0.5 * s, T.WHITE);
          g.plot(star.x - 1.2, star.y, "-", 0.6 * s, T.WHITE);
          g.plot(star.x + 1.2, star.y, "-", 0.6 * s, T.WHITE);
          g.plot(star.x, star.y - g.aspect, "|", 0.6 * s, T.WHITE);
          g.plot(star.x, star.y + g.aspect, "|", 0.6 * s, T.WHITE);
        } else if (star.big && s > 0.45) {
          g.plot(star.x, star.y, "+", 0.45 + 0.55 * s, T.WHITE);
          g.plot(star.x - 1, star.y, "-", 0.55 * s, T.WHITE);
          g.plot(star.x + 1, star.y, "-", 0.55 * s, T.WHITE);
          g.plot(star.x, star.y - g.aspect, "|", 0.55 * s, T.WHITE);
          g.plot(star.x, star.y + g.aspect, "|", 0.55 * s, T.WHITE);
        } else {
          g.plot(star.x, star.y, s > 0.78 ? "*" : ".", 0.15 + 0.65 * s, s > 0.78 ? T.WHITE : T.TEAL);
        }
      }
    },
  };
}
