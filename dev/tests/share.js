// Share backup: what is handed to the share menu passes Chrome's own rules, and comes back in through Import.
const fs = require("fs"), os = require("os"), path = require("path");
require("./lib").run(process.argv[2], async ({ open, ok }) => {
  // as Chrome does it: canShare() says yes to any file, and share() refuses by share_service_impl.cc and ShareServiceImpl.java
  const menu = end => `(() => { const EXT = /\\.(avif|bmp|css|csv|ehtml|flac|gif|html?|ico|jfif|jpe?g|m4[av]|mp[34]|mpe?g|og[agmv]|opus|pdf|pjpe?g|pjp|png|shtml?|svgz?|text|tiff?|txt|wav|web[amp]|xbm)$/i, MIME = ["text/plain", "text/csv", "text/html"];
    window.SENT = []; window.END = ${JSON.stringify(end)}; const no = n => Promise.reject(new DOMException("x", n));
    Object.defineProperty(navigator, "canShare", { value: d => !!d?.files?.length }); Object.defineProperty(navigator, "share", { value: async d => { if (!navigator.userActivation.isActive) return no("NotAllowedError"); const f = d.files[0];
      if (!EXT.test(f.name) || !MIME.includes(f.type) || f.name.includes("..") || /[\\/\\\\]/.test(f.name) || f.name !== f.name.trim() || f.size > 50 * 1024 * 1024) return no("NotAllowedError");
      if (END === "never") return new Promise(() => {}); if (END) return no(END); SENT.push({ name: f.name, text: await f.text() }); } }); })()`;
  const tapShare = async p => { await p.click("#mFile summary"); await p.click("#share"); await p.waitForTimeout(120); }, say = p => p.evaluate(() => el("toast").hidden ? "" : el("tmsg").textContent), info = p => p.evaluate(() => el("shInfo").textContent);
  const downloads = p => { const l = []; p.on("download", d => l.push(d.suggestedFilename())); return l; };

  let p = await open(); ok(await p.evaluate(() => !!navigator.share) || await p.evaluate(() => el("share").hidden && el("shInfo").hidden), "a browser with no share menu shows no button");
  p = await open({}, menu("")); let dl = downloads(p);
  ok(await info(p) === "Not shared from this device yet.", "it says none has been shared yet");
  await p.evaluate(() => { commit("x", () => { S.name = "Rev..2 / Ünit"; S.tasks[3].title = "Zoë’s “test” 🔧"; }); render(); }); const clock = await p.evaluate(() => { backup.last = new Date(Date.now() - 2 * DAY).toISOString(); return backup.last; });
  // a field still being typed in goes with it
  await p.evaluate(() => { sel = S.tasks[4].id; render(); drawer(); }); const box = p.locator("#drawer input").first(); await box.fill("Half typed"); await tapShare(p);
  const sent = await p.evaluate(() => SENT); ok(sent.length === 1 && /^Rev-2-nit-backup-\d{4}-\d\d-\d\d-\d{4}\.txt$/.test(sent[0].name), "it passes Chrome's rules, whatever the project is called", sent[0]?.name);
  ok(sent[0]?.text.includes("Half typed") && sent[0].text.includes("Zoë’s “test” 🔧"), "with a field that was still being typed in");
  ok((await say(p)).startsWith("Handed the backup") && (await info(p)).startsWith("Last shared"), "it says so, and when", await info(p)); ok(!dl.length && await p.evaluate(() => backup.last) === clock, "nothing downloads, and the weekly backup keeps its own time");
  await p.reload({ waitUntil: "networkidle" }); await p.waitForTimeout(300); ok((await info(p)).startsWith("Last shared"), "and still knows after a reload");

  // back in, on another device
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "share-")), f = path.join(dir, sent[0].name); fs.writeFileSync(f, sent[0].text);
  const q = await open(); ok((await q.getAttribute("#file", "accept")).split(",").includes(".txt"), "Import offers .txt files"); await q.setInputFiles("#file", f); await q.waitForTimeout(200);
  ok(await q.evaluate(() => el("dimp").open), "and reads one", await say(q)); await q.click("#impReplace"); await q.waitForTimeout(300);
  ok(await q.evaluate(t => { const d = JSON.parse(t), J = x => JSON.stringify(x); return S.tasks.length === d.S.tasks.length && d.S.tasks.every((x, i) => Object.keys(x).every(k => J(x[k]) === J(S.tasks[i][k]))) && J(S.deps) === J(d.S.deps) && S.name === d.S.name && LOG.length === d.LOG.length; }, sent[0].text), "the project, links and history come back as they were"); fs.rmSync(dir, { recursive: true });

  // the ways it can end
  p = await open({}, menu("AbortError")); dl = downloads(p); await tapShare(p); ok(!await say(p) && !dl.length && (await info(p)).startsWith("Not shared"), "closed without choosing: nothing is said, saved or counted");
  await p.evaluate(() => { END = "never"; }); await tapShare(p); ok((await info(p)).startsWith("Not shared") && !await say(p), "Android not saying how it ended isn't counted as sent"); await p.evaluate(() => { END = ""; }); await tapShare(p); ok(await p.evaluate(() => SENT.length) === 1, "and it can be shared again");
  await p.evaluate(() => { END = "NotAllowedError"; }); await tapShare(p); await p.waitForTimeout(200); ok(dl.length === 1 && /^backup-.*\.json$/.test(dl[0]) && (await say(p)).includes("in your Downloads"), "refused by the browser: it downloads, and says so", dl.join());

  // the weekly one offers it
  p = await open({}, menu("")); dl = downloads(p); await p.evaluate(() => { commit("x", () => { S.tasks[3].title += "."; }); render(); backup.last = new Date(Date.now() - 8 * DAY).toISOString(); });
  await p.click("#pname", { trial: true }); await p.mouse.click(5, 450); await p.waitForTimeout(300); ok(dl.length === 1 && dl[0].startsWith("weekly-backup") && await p.innerText("#tundo") === "Share…", "the weekly backup offers to send a copy", dl.join() + " / " + await say(p));
  await p.click("#tundo"); await p.waitForTimeout(150); ok(await p.evaluate(() => SENT.length) === 1 && (await say(p)).startsWith("Handed"), "and one tap opens the share menu");
  // by touch
  p = await open({ viewport: { width: 712, height: 1138 }, hasTouch: true, isMobile: true }, menu("")); await p.tap("#mFile summary"); await p.waitForTimeout(80); const b = await p.locator("#share").boundingBox(), v = await p.locator("#mFile .menupop").boundingBox();
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT }); ok(v.x >= 0 && v.x + v.width <= 712 && b.height >= (await p.locator("#save").boundingBox()).height, "it fits the File menu on a tablet, as big as its neighbours", `${Math.round(b.width)}x${Math.round(b.height)}`); await p.tap("#share"); await p.waitForTimeout(120); ok(await p.evaluate(() => SENT.length) === 1, "and a tap shares");
});
