// Contact: a server rack with blinking lights, sending small packets across to a turning globe.
import { hash, T, TAU } from "./util.js";

const UNITS = 4;

export default function create() {
  return {
    cell: 11,
    still: 2.4,

    setup() {},

    frame(g, t) {
      const c0 = Math.floor(g.cols * 0.06);
      const c1 = Math.floor(g.cols * 0.4);
      const r0 = Math.max(1, Math.floor(g.rows * 0.08));
      const r1 = Math.min(g.rows - 3, Math.floor(g.rows * 0.9));
      const slot = (r1 - r0) / UNITS;

      // the cabinet
      for (let c = c0; c <= c1; c++) {
        g.plotCell(c, r0, c === c0 || c === c1 ? "+" : "-", 0.75, T.LILAC);
        g.plotCell(c, r1, c === c0 || c === c1 ? "+" : "-", 0.75, T.LILAC);
      }
      for (let r = r0 + 1; r < r1; r++) {
        g.plotCell(c0, r, "|", 0.75, T.LILAC);
        g.plotCell(c1, r, "|", 0.75, T.LILAC);
      }
      for (let c = c0 + 2; c <= c1 - 2; c += 3) g.plotCell(c, r1 + 1, "=", 0.4, T.MUTED);

      for (let u = 0; u < UNITS; u++) {
        const rs = Math.round(r0 + u * slot);
        const re = Math.round(r0 + (u + 1) * slot);
        if (u > 0) {
          for (let c = c0 + 1; c < c1; c++) g.plotCell(c, rs, "-", 0.35, T.LILAC);
        }
        const mid = Math.floor((rs + re) / 2);

        // status lights
        for (let led = 0; led < 5; led++) {
          const rate = 2 + ((u * 5 + led) % 4);
          const lit = hash(u, led, Math.floor(t * rate)) > 0.55;
          const red = u === 2 && led === 4;
          const on = red ? Math.sin(t * 2.2) > 0 : lit;
          g.plotCell(c0 + 3 + led * 2, mid, on ? "*" : ".", on ? 0.95 : 0.25, on ? (red ? T.RED : T.WHITE) : T.LILAC);
        }

        // vents
        for (let r = rs + 1; r < re; r++) {
          if (r === mid && u !== 0) {
            // drive label
            continue;
          }
          for (let c = c0 + 15; c < c1 - 1; c++) {
            if ((c + r) % 2 === 0) g.plotCell(c, r, ":", 0.2, T.LILAC);
          }
        }
      }

      // name plate on the top unit
      const label = "srv-01";
      for (let i = 0; i < label.length; i++) g.plotCell(c0 + 15 + i, Math.floor((r0 + Math.round(r0 + slot)) / 2), label[i], 0.7, T.WHITE);

      // the wire to the globe, with small packets running along it
      const rowMid = Math.floor((r0 + r1) / 2);
      const gc = g.W * 0.78;
      const gr = Math.min(g.W * 0.15, g.H * 0.28);
      const wireStart = c1 + 2;
      const wireEnd = Math.floor(gc - gr - 2);
      const wireLen = Math.max(1, wireEnd - wireStart);
      for (let c = wireStart; c <= wireEnd; c += 2) g.plotCell(c, rowMid, ".", 0.28, T.LILAC);
      for (let p = 0; p < 3; p++) {
        const pos = (t * 9 + (p * wireLen) / 3) % wireLen;
        const c = wireStart + Math.floor(pos);
        g.plotCell(c, rowMid, "#", 0.95, T.WHITE);
        g.plotCell(c - 1, rowMid, "=", 0.55, T.LILAC);
        g.plotCell(c - 2, rowMid, "-", 0.3, T.LILAC);
      }

      // the globe: an outline, turning meridians and a few city lights
      const cy = g.H * 0.5;
      for (let a = 0; a < TAU; a += 0.9 / gr) {
        g.plot(gc + Math.cos(a) * gr, cy + Math.sin(a) * gr, "o", 0.65, T.LILAC);
      }
      const spin = t * 0.45;
      for (let m = 0; m < 4; m++) {
        const lon = spin + (m * Math.PI) / 4;
        for (let lat = -Math.PI / 2; lat <= Math.PI / 2; lat += 0.7 / gr) {
          const x = Math.cos(lat) * Math.sin(lon);
          const z = Math.cos(lat) * Math.cos(lon);
          if (z <= 0) continue;
          g.plot(gc + gr * x, cy - gr * Math.sin(lat), ".", 0.2 + 0.4 * z, T.LILAC);
        }
      }
      for (const lat of [-0.7, 0, 0.7]) {
        for (let lon = -Math.PI / 2; lon <= Math.PI / 2; lon += 0.8 / gr) {
          g.plot(gc + gr * Math.cos(lat) * Math.sin(lon), cy - gr * Math.sin(lat), ".", 0.18, T.LILAC);
        }
      }
      for (let i = 0; i < 5; i++) {
        const lon = i * 1.3 + spin;
        const lat = Math.sin(i * 2.1) * 0.8;
        const z = Math.cos(lat) * Math.cos(lon);
        if (z <= 0.15) continue;
        const twinkle = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
        g.plot(gc + gr * Math.cos(lat) * Math.sin(lon), cy - gr * Math.sin(lat), "*", 0.4 + 0.6 * twinkle, T.WHITE);
      }
    },
  };
}
