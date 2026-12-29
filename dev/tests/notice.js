// Reminder notifications where the constructor throws, as on Android. Needs full Chromium.
process.env.FULL = "1";
require("./lib").run(process.argv[2], async ({ open, ok, url }) => {
  const android = () => { const N = function () { throw new TypeError("Failed to construct 'Notification': Illegal constructor."); }; N.permission = "granted"; N.requestPermission = async () => "granted"; Object.defineProperty(window, "Notification", { value: N, configurable: true, writable: true }); };
  const p = await open({ permissions: ["notifications"], hasTouch: false }, android);
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(300);
  const shown = () => p.evaluate(async () => (await (await navigator.serviceWorker.getRegistration()).getNotifications()).map(n => [n.title, n.body, n.tag, n.data?.task]));
  await p.evaluate(() => showReminder(taskOf("demo-10"), new Date(2026, 11, 29, 9, 0))); await p.waitForTimeout(400);
  let l = await shown(); ok(l.length === 1 && l[0][2] === "demo-10" && /Reminder, 9:00/.test(l[0][1]), "where the constructor throws, the service worker shows the notification", JSON.stringify(l));
  ok(await p.evaluate(() => !!document.querySelector("#remind .rmc")), "the card in the app still shows");
  await p.click('#remind [data-act="snooze"]'); await p.waitForTimeout(300);
  l = await shown(); ok(l.length === 0, "dealing with the card clears the notification");
  await p.evaluate(() => showReminder(taskOf("demo-10"), new Date())); await p.waitForTimeout(300);
  const ctx = p.context(), sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent("serviceworker", { timeout: 5000 });
  // the browser only lets a real tap focus a window or open one, so those two are stood in for
  const tap = (wins) => sw.evaluate(async wins => { const n = (await self.registration.getNotifications())[0]; let opened = null, focused = 0, sent = null; const real = self.clients.matchAll, op = self.clients.openWindow;
    const all = await real.call(self.clients, { type: "window", includeUncontrolled: true });
    self.clients.matchAll = async () => wins === "other" ? [{ url: self.location.origin + "/other-project/", focus() { focused = "WRONG"; }, postMessage() { sent = "WRONG"; } }] : all.map(w => ({ url: w.url, focus: async () => { focused++; }, postMessage: m => { sent = m; w.postMessage(m); } }));
    self.clients.openWindow = async u => { opened = u; };
    const w = []; const e = new Event("notificationclick"); e.notification = n; e.waitUntil = x => w.push(x);
    const scope = self.registration.scope; self.dispatchEvent(e); await Promise.all(w); self.clients.matchAll = real; self.clients.openWindow = op; return { opened, focused, sent, scope }; }, wins);
  let r = await tap("this"); await p.waitForTimeout(300);
  ok(r.focused === 1 && !r.opened && await p.evaluate(() => sel === "demo-10" && !el("drawer").hidden), "a tap brings the app forward on that task", JSON.stringify(r));
  await p.evaluate(() => showReminder(taskOf("demo-06"), new Date())); await p.waitForTimeout(300);
  r = await tap("other"); ok(r.opened === r.scope + "#task=demo-06" && r.focused === 0 && r.sent === null, "with only another project of the same host open, a tap opens this app on that task", JSON.stringify(r));
  const q = await ctx.newPage(); await q.goto(url + "#task=demo-06", { waitUntil: "networkidle" }); await q.waitForTimeout(400);
  ok(await q.evaluate(() => sel === "demo-06" && !el("drawer").hidden && !location.hash), "that address opens the task and tidies itself away");
  await ctx.setOffline(true); const o = await ctx.newPage(); await o.goto(url + "#task=demo-10"); await o.waitForTimeout(500); ok(await o.evaluate(() => sel === "demo-10"), "and it works with no network"); await ctx.setOffline(false);
  await q.goto("about:blank"); await q.goto(url + "#task=gone", { waitUntil: "networkidle" }); await q.waitForTimeout(300); ok(await q.evaluate(() => sel == null), "a task deleted since opens nothing");
});
