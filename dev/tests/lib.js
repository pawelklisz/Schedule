/* Shared by the tests beside it: serves the app the way GitHub Pages does,
 * opens it in headless Chromium, and counts checks. Each test takes a folder
 * holding a built index.html, so the same checks run against a build from the
 * PC source:  node dev/tests/bring.js path/to/Android
 * Run them all, side by side:  node dev/tests/all.js [folder]
 */
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const BASE = "/Schedule/";          // as on GitHub Pages, where other projects share the host
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".webmanifest": "application/manifest+json" };
exports.run = (root = path.resolve(__dirname, "../.."), fn) => { const srv = http.createServer((q, r) => { let p = new URL(q.url,"http://x").pathname; if (!p.startsWith(BASE)) { r.writeHead(404); return r.end(); } p = p.slice(BASE.length - 1); if (p.endsWith("/")) p += "index.html";
  const f = path.join(root, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {"Content-Type": TYPES[path.extname(f)] || "application/octet-stream"}); fs.createReadStream(f).pipe(r); });
  srv.listen(0, async () => { const url = `http://localhost:${srv.address().port}${BASE}`, b = await chromium.launch(process.env.FULL ? { channel: "chromium" } : {}); let code = 0, n = 0; const errs = [];
    const open = async (opt = {}, init) => { const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, ...opt }); const p = await ctx.newPage(); if (init) await p.addInitScript(init);
      p.on("pageerror", e => errs.push(e.message)); await p.goto(url, { waitUntil: "networkidle" }); await p.waitForTimeout(500); return p; };
    const ok = (c, m, extra = "") => { n++; if (!c) code = 1; console.log(`${c ? "PASS" : "FAIL"}  ${m}${extra !== "" ? "  [" + extra + "]" : ""}`); };
    try { await fn({ open, ok, url, b }); } catch (e) { code = 1; console.log("CRASH", e.message.split("\n").slice(0, 4).join(" | ")); }
    if (errs.length) { code = 1; console.log("page errors:", errs); }
    console.log(`${n} checks, exit ${code}`); await b.close(); srv.close(); process.exit(code); }); };
