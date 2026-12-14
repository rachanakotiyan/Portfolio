// Home: lines of hex addresses and binary that type themselves out, hold, then fade.
import { clamp, hash, rng, T } from "./util.js";

const HEX = "0123456789ABCDEF";

function makeLine(row, cycle, cols) {
  const rand = rng(row * 7919 + cycle * 104729 + 17);
  const address = ((row * 12 + cycle * 496) & 0xffff).toString(16).toUpperCase().padStart(4, "0");
  let line = `0x${address} `;
  while (line.length < cols) {
    let group = "";
    if (rand() < 0.62) {
      for (let i = 0; i < 8; i++) group += rand() < 0.5 ? "0" : "1";
    } else {
      for (let i = 0; i < 4; i++) group += HEX[Math.floor(rand() * 16)] + HEX[Math.floor(rand() * 16)] + (i < 3 ? " " : "");
    }
    line += ` ${group}`;
  }
  return line.slice(0, cols);
}

export default function create() {
  let lines = [];

  return {
    cell: 11,
    still: 7,

    setup(g) {
      const rand = rng(3);
      lines = [];
      // every other row, so the text breathes
      for (let r = 0; r < g.rows; r += 2) {
        lines.push({ r, phase: rand() * 12, period: 10 + rand() * 6, speed: 16 + rand() * 14, cycle: -1, text: "" });
      }
    },

    frame(g, t) {
      for (const line of lines) {
        const local0 = t + line.phase;
        const cycle = Math.floor(local0 / line.period);
        const local = local0 - cycle * line.period;
        if (line.cycle !== cycle) {
          line.cycle = cycle;
          line.text = makeLine(line.r, cycle, g.cols);
        }
        const length = line.text.length;
        const typed = Math.min(length, Math.floor(local * line.speed));
        const fade = clamp((line.period - local) / 1.6);

        for (let i = 0; i < typed; i++) {
          let ch = line.text[i];
          if (ch === " ") continue;
          // a few digits flip now and then, like live data
          if ((ch === "0" || ch === "1") && hash(line.r, i, Math.floor(t * 1.5)) > 0.985) ch = ch === "0" ? "1" : "0";
          const settled = clamp(local - i / line.speed, 0, 2.5) / 2.5;
          const head = typed < length && typed - i < 3;
          g.plotCell(i, line.r, ch, head ? 0.95 : (0.55 - 0.25 * settled) * fade, head ? T.WHITE : T.LILAC);
        }
        // blinking block cursor at the end of the line
        if (typed < length || local < length / line.speed + 3) {
          const on = typed < length || Math.floor(t * 2) % 2 === 0;
          if (on) g.plotCell(Math.min(typed, g.cols - 1), line.r, "█", 0.75 * fade, T.WHITE);
        }
      }
    },
  };
}
