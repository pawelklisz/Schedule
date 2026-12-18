/* Smoke test for the built app: serve this folder, open it in headless
 * Chromium, open every view, and fail on any page error.
 *
 *   node dev/smoke.js            check only
 *   node dev/smoke.js shot.png   also save a screenshot of the Gantt
 *
 * Needs Playwright with a Chromium (preinstalled in Claude Code cloud
 * sessions). Not part of the app; make_single.py never sees it.
 */
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png",
                ".webmanifest": "application/manifest+json", ".json": "application/json" };

const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});

srv.listen(0, async () => {
  const url = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text()); });
  try {
    await p.goto(url, { waitUntil: "networkidle" });
    const views = await p.$$eval("#vw button[data-v]", bs => bs.map(x => x.dataset.v));
    for (const v of views) { await p.click(`#vw button[data-v="${v}"]`); await p.waitForTimeout(250); }
    await p.click('#vw button[data-v="gantt"]'); await p.waitForTimeout(250);
    const tasks = await p.evaluate(() => S.tasks.length);
    if (process.argv[2]) await p.screenshot({ path: process.argv[2] });
    console.log(`${views.length} views opened, ${tasks} tasks, ${errs.length} errors`);
  } catch (e) { errs.push("smoke: " + e.message); }
  errs.forEach(e => console.log(e));
  await b.close(); srv.close();
  process.exit(errs.length ? 1 : 0);
});
