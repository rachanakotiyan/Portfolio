// Projects: a tilted spiral galaxy that turns slowly, with twinkling stars.
import { clamp, ramp, rng, T, TAU } from "./util.js";

export default function create() {
  let parts = [];
  let stars = [];
  let acc = new Float32Array(0);
  let accR = new Float32Array(0);
  let cx = 0;
  let cy = 0;
  let radius = 0;

  return {
    cell: 10,
    still: 5,

    setup(g) {
      const rand = rng(5);
      const gauss = () => (rand() + rand() + rand() + rand() - 2) * 0.9;
      const count = clamp(Math.floor((g.W * g.H) / 1.1), 900, 4500);
      parts = [];
      for (let i = 0; i < count; i++) {
        if (rand() < 0.22) {
          // bright, dense core
          parts.push({ r: Math.abs(gauss()) * 0.13, th: rand() * TAU, w: 1.3 });
        } else {
          const r = 0.05 + 0.95 * rand() ** 0.8;
          const arm = rand() < 0.5 ? 0 : Math.PI;
          const th = arm + 4.2 * Math.sqrt(r) + gauss() * (0.3 - 0.12 * r);
          parts.push({ r: Math.max(0.02, r + gauss() * 0.03), th, w: 0.45 + 0.5 * (1 - r) });
        }
      }
      stars = Array.from({ length: Math.floor((g.W * g.H) / 150) }, () => ({ x: rand() * g.W, y: rand() * g.H, f: 0.7 + rand() * 2, p: rand() * TAU, big: rand() < 0.09 }));
      acc = new Float32Array(g.cols * g.rows);
      accR = new Float32Array(g.cols * g.rows);
      cx = g.W * 0.5;
      cy = g.H * 0.5;
      radius = Math.min(g.W * 0.5, (g.H * 0.5) / 0.6) * 0.94;
    },

    frame(g, t) {
      acc.fill(0);
      accR.fill(0);
      const rot = t * 0.22; // the whole pattern turns, so the arms visibly sweep round
      const tilt = -0.5;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      for (const p of parts) {
        const a = p.th + rot;
        const x1 = Math.cos(a) * p.r * radius;
        const y1 = Math.sin(a) * p.r * radius * 0.55;
        const X = cx + x1 * cosT - y1 * sinT;
        const Y = cy + x1 * sinT + y1 * cosT;
        const c = Math.floor(X);
        const r = Math.floor(Y / g.aspect);
        if (c < 0 || r < 0 || c >= g.cols || r >= g.rows) continue;
        const i = r * g.cols + c;
        acc[i] += p.w;
        accR[i] += p.r * p.w;
      }
      for (let r = 0; r < g.rows; r++) {
        for (let c = 0; c < g.cols; c++) {
          const i = r * g.cols + c;
          if (acc[i] <= 0) continue;
          const v = 1 - Math.exp(-acc[i] * 0.7);
          const ch = ramp(v);
          if (ch === " ") continue;
          const mean = accR[i] / acc[i];
          g.plotCell(c, r, ch, 0.25 + 0.75 * v, mean < 0.2 ? T.WHITE : mean < 0.55 ? T.LILAC : T.INDIGO);
        }
      }

      for (const star of stars) {
        const s = Math.max(0, Math.sin(t * star.f + star.p)) ** 3;
        if (star.big && s > 0.55) {
          // four-point sparkle
          g.plot(star.x, star.y, "+", 0.4 + 0.6 * s, T.WHITE);
          g.plot(star.x - 1, star.y, "-", 0.55 * s, T.WHITE);
          g.plot(star.x + 1, star.y, "-", 0.55 * s, T.WHITE);
          g.plot(star.x, star.y - g.aspect, "|", 0.55 * s, T.WHITE);
          g.plot(star.x, star.y + g.aspect, "|", 0.55 * s, T.WHITE);
        } else {
          g.plot(star.x, star.y, s > 0.8 ? "*" : ".", 0.12 + 0.6 * s, s > 0.8 ? T.WHITE : T.LILAC);
        }
      }
    },
  };
}
