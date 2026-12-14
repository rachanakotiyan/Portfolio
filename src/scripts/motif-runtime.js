// Draws the dot-matrix motifs. Each motif is a small function that places
// characters on a grid; this file owns the canvas, the timing, the cursor
// hover glow/ripple, and the hover chime.

import { play as chime } from "./sound.js";

const loaders = {
  terminal: () => import("./motifs/terminal.js"),
  pulsar: () => import("./motifs/pulsar.js"),
  galaxy: () => import("./motifs/galaxy.js"),
  lily: () => import("./motifs/lily.js"),
  server: () => import("./motifs/server.js"),
};

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const instances = new Set();
const pointer = { x: -1e5, y: -1e5, chimeX: -1e5, chimeY: -1e5, chimeAt: 0 };
let pointerBound = false;

const GLOW_RADIUS = 68; // px: responsive halo & ripple around cursor
const MIN_CHIME_DISTANCE = 56; // px of cursor travel between notes
const MIN_CHIME_GAP = 190; // ms between notes

function bindPointer() {
  if (pointerBound || reducedMotion) return;
  pointerBound = true;
  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      for (const instance of instances) instance.hover();
    },
    { passive: true },
  );
  document.addEventListener("mouseleave", () => {
    pointer.x = pointer.y = -1e5;
  });
}

function readColors() {
  const style = getComputedStyle(document.documentElement);
  const get = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
  // tone numbers: 0 lilac, 1 white, 2 red, 3 indigo, 4 muted, 5 teal
  return [
    get("--lilac", "#b79cff"),
    get("--text", "#e8e8ec"),
    get("--red", "#ff5a70"),
    get("--indigo-soft", "#8087ff"),
    get("--muted", "#8a8a98"),
    get("--teal", "#7fd4d0"),
  ];
}

function makeGrid() {
  return {
    cols: 0,
    rows: 0,
    W: 0,
    H: 0,
    aspect: 2,
    ch: [],
    val: new Float32Array(0),
    tone: new Uint8Array(0),
    z: new Float32Array(0),
    resize(cols, rows, aspect) {
      this.cols = cols;
      this.rows = rows;
      this.aspect = aspect;
      this.W = cols;
      this.H = rows * aspect;
      this.ch = new Array(cols * rows).fill(" ");
      this.val = new Float32Array(cols * rows);
      this.tone = new Uint8Array(cols * rows);
      this.z = new Float32Array(cols * rows);
    },
    clear() {
      this.val.fill(0);
      this.z.fill(-Infinity);
    },
    plot(x, y, ch, v, tone = 0, z = 0) {
      this.plotCell(Math.floor(x), Math.floor(y / this.aspect), ch, v, tone, z);
    },
    plotCell(c, r, ch, v, tone = 0, z = 0) {
      if (c < 0 || r < 0 || c >= this.cols || r >= this.rows || !(v > 0)) return;
      const i = r * this.cols + c;
      const zb = this.z[i];
      if (z > zb || (z === zb && v > this.val[i])) {
        this.z[i] = z;
        this.val[i] = v;
        this.ch[i] = ch;
        this.tone[i] = tone;
      }
    },
  };
}

function mount(el, make) {
  const canvas = el.querySelector("canvas");
  const ctx = canvas && canvas.getContext("2d");
  if (!canvas || !ctx) return;

  const motif = make();
  const fontPx = motif.cell || 11;
  const cw = fontPx * 0.6;
  const rh = Math.round(fontPx * 1.2);
  const family = getComputedStyle(document.body).fontFamily;
  const colors = readColors();
  const maxAlpha = Number(el.dataset.alpha || 0.9);
  const grid = makeGrid();
  const t0 = performance.now();

  let dpr = 1;
  let glow = 0;
  let visible = false;
  let raf = 0;
  let lastDraw = 0;

  function resize() {
    const rect = el.getBoundingClientRect();
    const cols = Math.floor(rect.width / cw);
    const rows = Math.floor(rect.height / rh);
    if (cols < 8 || rows < 4) {
      grid.resize(0, 0, rh / cw);
      canvas.width = canvas.height = 0;
      return;
    }
    dpr = Math.min(2, window.devicePixelRatio || 1);
    grid.resize(cols, rows, rh / cw);
    canvas.width = Math.round(cols * cw * dpr);
    canvas.height = Math.round(rows * rh * dpr);
    canvas.style.width = `${cols * cw}px`;
    canvas.style.height = `${rows * rh}px`;
    motif.setup(grid);
    draw(reducedMotion ? motif.still || 0 : (performance.now() - t0) / 1000);
  }

  function draw(t) {
    if (!grid.cols) return;
    grid.clear();
    motif.frame(grid, t);
    paint();
  }

  function paint() {
    const { cols, rows, ch, val, tone } = grid;
    const width = cols * cw;
    const height = rows * rh;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = `${fontPx}px ${family}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const rect = canvas.getBoundingClientRect();
    const lx = pointer.x - rect.left;
    const ly = pointer.y - rect.top;
    const inside =
      !reducedMotion &&
      lx >= -GLOW_RADIUS &&
      ly >= -GLOW_RADIUS &&
      lx <= rect.width + GLOW_RADIUS &&
      ly <= rect.height + GLOW_RADIUS;
    glow += ((inside ? 1 : 0) - glow) * 0.22;
    const useGlow = glow > 0.015;

    for (let pass = 0; pass < colors.length; pass++) {
      ctx.fillStyle = colors[pass];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const v = val[i];
          if (v < 0.03) continue;
          let t = tone[i];
          let glyph = ch[i];
          let alpha = Math.min(1, v) * maxAlpha;
          let px = (c + 0.5) * cw;
          let py = (r + 0.5) * rh;

          if (useGlow) {
            const dx = px - lx;
            const dy = py - ly;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < GLOW_RADIUS) {
              const f = (1 - d / GLOW_RADIUS) ** 2 * glow;
              alpha = Math.min(1, alpha + 0.55 * f);
              if (t !== 2 && f > 0.2) t = 1;
              if (d > 0.5) {
                const push = f * 5.2;
                px = Math.min(width - 2, Math.max(2, px + (dx / d) * push));
                py = Math.min(height - 2, Math.max(2, py + (dy / d) * push));
              }
              if (f > 0.58 && (glyph === "." || glyph === ":" || glyph === "-")) {
                glyph = "*";
              }
            }
          }

          if (t !== pass) continue;
          ctx.globalAlpha = alpha;
          ctx.fillText(glyph, px, py);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    if (now - lastDraw >= 33) {
      lastDraw = now;
      draw((now - t0) / 1000);
    }
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (reducedMotion || raf || !visible || document.hidden) return;
    raf = requestAnimationFrame(loop);
  }

  function hover() {
    if (!grid.cols || !visible) return;
    const rect = canvas.getBoundingClientRect();
    const lx = pointer.x - rect.left;
    const ly = pointer.y - rect.top;
    if (lx < -GLOW_RADIUS || ly < -GLOW_RADIUS || lx > rect.width + GLOW_RADIUS || ly > rect.height + GLOW_RADIUS) {
      return;
    }
    const now = performance.now();
    if (now - pointer.chimeAt < MIN_CHIME_GAP) return;
    if (Math.hypot(pointer.x - pointer.chimeX, pointer.y - pointer.chimeY) < MIN_CHIME_DISTANCE) return;
    const c0 = Math.floor(lx / cw);
    const r0 = Math.floor(ly / rh);
    let near = false;
    for (let r = r0 - 2; r <= r0 + 2 && !near; r++) {
      for (let c = c0 - 2; c <= c0 + 2; c++) {
        if (c >= 0 && r >= 0 && c < grid.cols && r < grid.rows && grid.val[r * grid.cols + c] > 0.12) {
          near = true;
          break;
        }
      }
    }
    if (!near) return;
    pointer.chimeAt = now;
    pointer.chimeX = pointer.x;
    pointer.chimeY = pointer.y;
    chime();
  }

  const instance = { hover };
  instances.add(instance);

  new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) start();
  }).observe(el);
  new ResizeObserver(resize).observe(el);
  document.addEventListener("visibilitychange", start);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => draw(reducedMotion ? motif.still || 0 : (performance.now() - t0) / 1000));
  }
  resize();
}

export function mountAll() {
  bindPointer();
  for (const el of document.querySelectorAll("[data-motif]")) {
    const load = loaders[el.dataset.motif];
    if (load) load().then((mod) => mount(el, mod.default));
  }
}
