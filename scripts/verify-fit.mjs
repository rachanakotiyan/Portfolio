// Checks that pages do not scroll when they don't need to.
//
//   npm run build && npm run test:fit
//
// "short" pages must fit the screen exactly (no vertical scrollbar) at common
// screen sizes. "long" pages may scroll, but only vertically. Every page must
// never scroll sideways.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const DIST = path.resolve("dist");

const SHORT_PAGES = ["/", "/about/", "/contact/", "/404.html"];
const LONG_PAGES = ["/lab/", "/projects/", "/projects/field-notes/", "/writing/", "/writing/notes-on-attention/"];

const VIEWPORTS = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1366x768", width: 1366, height: 768 },
  { name: "1280x720", width: 1280, height: 720 },
  { name: "390x844", width: 390, height: 844 },
];

const MIME = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

function resolveFile(urlPath) {
  let file = path.join(DIST, decodeURIComponent(urlPath));
  if (!file.startsWith(DIST)) return null;
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  return fs.existsSync(file) ? file : null;
}

const server = http.createServer((req, res) => {
  const file = resolveFile((req.url || "/").split("?")[0]);
  if (!file) {
    res.statusCode = 404;
    res.end("not found");
    return;
  }
  res.setHeader("content-type", MIME[path.extname(file)] ?? "application/octet-stream");
  res.end(fs.readFileSync(file));
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;

// Set CHROMIUM_PATH to use a browser that is already installed (optional).
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
let failures = 0;

for (const viewport of VIEWPORTS) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
  // Skip the welcome overlay so it doesn't cover the page being measured.
  await context.addInitScript(() => {
    try {
      sessionStorage.setItem("booted", "1");
    } catch (error) {}
  });
  const page = await context.newPage();

  for (const [pages, mustFit] of [[SHORT_PAGES, true], [LONG_PAGES, false]]) {
    for (const route of pages) {
      await page.goto(base + route, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      const m = await page.evaluate(() => ({
        scrollH: document.documentElement.scrollHeight,
        innerH: window.innerHeight,
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
      }));
      const extraV = m.scrollH - m.innerH;
      const sideways = m.scrollW > m.innerW + 1;
      const tooTall = mustFit && extraV > 1;
      const ok = !tooTall && !sideways;
      if (!ok) failures += 1;
      const note = sideways ? "SCROLLS SIDEWAYS" : mustFit ? (tooTall ? `SCROLLS (+${extraV}px)` : "fits") : extraV > 1 ? `scrolls +${extraV}px (allowed)` : "fits";
      console.log(`${ok ? "PASS" : "FAIL"}  ${viewport.name.padEnd(9)} ${route.padEnd(30)} ${note}`);
    }
  }
  await context.close();
}

await browser.close();
server.close();

if (failures > 0) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll fit checks passed.");
