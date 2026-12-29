// The app icon's menu: Add task and Today, on a cold start, with the app already open, and offline.
const fs = require("fs"), path = require("path");
require("./lib").run(process.argv[2], async ({ open, ok, url }) => {
  const shot = process.env.SHOT, last = p => p.evaluate(() => { const t = S.tasks.at(-1); return [t.title, t.assignee, t.points, t.status].join("|"); });
  let p = await open({ viewport: { width: 712, height: 1138 }, hasTouch: true, isMobile: true }); const ctx = p.context();
  const cdp = await ctx.newCDPSession(p), m = await cdp.send("Page.getAppManifest"), j = JSON.parse(m.data);
  ok(!m.errors.length && j.shortcuts.length === 2, "the browser reads the manifest without complaint", JSON.stringify(m.errors));
  for (const s of j.shortcuts) { const r = await p.request.get(new URL(s.icons[0].src, url).href), b = await r.body(); ok(r.ok() && b.readUInt32BE(16) === 192 && b.readUInt32BE(20) === 192 && new URL(s.url, url).href.startsWith(url), `${s.name}: its icon is there, 192 px, and its address is the app's own`); }
  await p.evaluate(() => navigator.serviceWorker.ready); await p.close();

  p = await ctx.newPage(); await p.goto(url + "#add", { waitUntil: "networkidle" }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => el("dadd").open && document.activeElement.className === "qin" && !location.hash), "Add task, cold: the box is up with the cursor in it");
  const n = await p.evaluate(() => S.tasks.length);
  await p.keyboard.type("Order O-rings @vance 2p fri"); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
  ok(await last(p) === "Order O-rings|R. Vance|2|Backlog", "Enter adds it, shorthand and all", await last(p));
  ok(await p.evaluate(() => el("dadd").open && document.activeElement.className === "qin" && document.activeElement.value === ""), "and the box is ready for the next");
  await p.keyboard.type("Call test stand"); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
  const l = (await p.innerText("#adList")).split("\n"); ok(l.length === 2 && /Call test stand.*no person or points yet/.test(l[0]) && /R\. Vance · 2 pts · due/.test(l[1]), "it lists what was added, the newest first, and what is missing", l.join(" / "));
  if (shot) await p.screenshot({ path: shot });
  await p.tap("#adUndo"); await p.waitForTimeout(80); ok(await p.evaluate(() => S.tasks.length) === n + 1 && (await p.innerText("#adList")).includes("Order O-rings"), "Undo takes back only the last");
  await p.tap("#adUndo"); await p.waitForTimeout(80); ok(await p.evaluate(() => S.tasks.length) === n && await p.locator("#adUndo").isHidden(), "and then the one before, and no further");
  await p.keyboard.type("Half a thought"); await p.keyboard.press("Escape"); await p.waitForTimeout(100); ok(await p.evaluate(() => !el("dadd").open && quickSlot === null), "Esc closes it");
  await p.evaluate(() => { document.activeElement?.blur(); });

  const cold = await p.evaluate(() => performance.timeOrigin);
  await p.click('#vw button[data-v="prio"]'); await p.click("#prNext"); await p.click('#vw button[data-v="table"]');
  await p.goto(url + "#today"); await p.waitForTimeout(200);
  ok(await p.evaluate(() => view === "prio" && prioDay === null && !location.hash), "Today, with the app open on another view: Priorities, on today"); ok(await p.evaluate(() => performance.timeOrigin) === cold, "without loading the app again");
  await p.click('#vw button[data-v="board"]'); await p.locator(".qadd .qbtn").first().click(); await p.locator(".qin").fill("Half typed");
  await p.goto(url + "#add"); await p.waitForTimeout(200); ok(await p.locator("#dadd .qin").inputValue() === "Half typed", "Add task over a half-typed one on the board carries it over");
  await p.keyboard.press("Enter"); await p.waitForTimeout(100); await p.tap('#dadd button[value="close"]'); await p.waitForTimeout(100);
  ok(await last(p) === "Half typed||" + "|Backlog" && await p.locator("#board .qin").count() === 0, "added once, and no box left open behind", await last(p));
  await p.goto(url + "#add"); await p.waitForTimeout(150); ok(await p.evaluate(() => el("dadd").open), "asking for the same thing twice works twice"); await p.keyboard.press("Escape");
  await p.evaluate(() => { openPresent(); }); await p.goto(url + "#today"); await p.waitForTimeout(150); ok(await p.evaluate(() => el("present").hidden && view === "prio"), "Today ends Present");
  await p.evaluate(() => { lockMsg = "x"; }); await p.goto(url + "#add"); await p.waitForTimeout(150); ok(await p.evaluate(() => !el("dadd").open), "a copy that can't save doesn't offer to add");
  await p.waitForTimeout(400); await p.close();
  await ctx.setOffline(true); for (const [a, f] of [["add", () => el("dadd").open], ["today", () => view === "prio"]]) { p = await ctx.newPage(); await p.goto(url + "#" + a); await p.waitForTimeout(400); ok(await p.evaluate(f), `${a}: works with no network`); await p.close(); }
});
