import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const DIST = path.resolve("dist");
const PAGES = [
  "/",
  "/about/",
  "/contact/",
  "/lab/",
  "/projects/",
  "/projects/field-notes/",
  "/writing/",
  "/writing/notes-on-attention/",
  "/404.html",
];
const MIME = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0];
      let filePath = path.join(DIST, urlPath === "/" ? "index.html" : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      }
      if (!fs.existsSync(filePath)) {
        filePath = path.join(DIST, "404.html");
        res.statusCode = 404;
      }
      res.setHeader("Content-Type", MIME[path.extname(filePath)] || "application/octet-stream");
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}

async function run() {
  const { server, url } = await startServer();
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch({ channel: "msedge" }));
    let failures = 0;

    for (const width of [1280, 390]) {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      for (const route of PAGES) {
        const response = await page.goto(`${url}${route}`, { waitUntil: "networkidle" });
        const loaded = response?.ok() && await page.locator("main").isVisible()
          && (await page.title()).length > 0;
        if (!loaded || pageErrors.length > 0) {
          console.error(`[${width}px] FAILED ${route}`, pageErrors);
          failures++;
        } else {
          console.log(`[${width}px] OK ${route}`);
        }
        pageErrors.length = 0;
      }

      await context.close();
    }

    if (failures > 0) {
      console.error(`FAILED with ${failures} page load error(s).`);
      process.exitCode = 1;
    } else {
      console.log("ALL PAGES LOADED at desktop and mobile widths.");
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

run();
