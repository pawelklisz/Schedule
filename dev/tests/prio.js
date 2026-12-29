// Priorities' buttons: Start, their size by touch, and a double tap never reaching the next task.
require("./lib").run(process.argv[2], async ({ open, ok }) => {
  const setUp = async opt => { const p = await open(opt); await p.evaluate(() => { CFG.today = "2026-12-29"; window.K = k => S.tasks.find(t => t.key === k); }); await p.click('#vw button[data-v="prio"]'); await p.waitForTimeout(150); return p; };
  const btn = (p, key, act) => p.evaluate(k => K(k).id, key).then(id => p.locator(`#prio .pri[data-id="${id}"] [data-act="${act}"]`));
  let p = await setUp();
  ok(await (await btn(p, "ENG-6", "start")).count() === 1 && await (await btn(p, "ENG-6", "more")).count() === 0, "a task not started offers Start, not +25%");
  ok(await (await btn(p, "ENG-4", "more")).count() === 1 && await (await btn(p, "ENG-4", "start")).count() === 0, "one under way offers +25%, not Start");
  const was = await p.evaluate(() => { const t = K("ENG-6"); return [t.status, t.actual_start, iso(bars.get(t.id).finish)]; });
  await (await btn(p, "ENG-6", "start")).click(); await p.waitForTimeout(100);
  ok(await p.evaluate(() => { const t = K("ENG-6"); return t.status === "In Progress" && t.actual_start === "2026-12-29" && dueState(t) !== "late"; }), "Start puts it in the first Started column, from today, and it is late no more", was.join(" "));
  ok(/more than their week of 10\. ENG-4, which it waits for, isn't done yet\./.test(await p.innerText("#tmsg")), "it says both what it waits for and that the week is over full", await p.innerText("#tmsg"));
  ok(await (await btn(p, "ENG-6", "more")).count() === 1, "then it offers +25%");
  await p.click("#tundo"); await p.waitForTimeout(100);
  ok(JSON.stringify(await p.evaluate(() => { const t = K("ENG-6"); return [t.status, t.actual_start, iso(bars.get(t.id).finish)]; })) === JSON.stringify(was), "Undo puts it back as it was");
  await p.evaluate(() => { S.people.find(x => x.name === "J. Reyes").capacity = null; render(); }); await p.waitForTimeout(450); await (await btn(p, "ENG-6", "start")).click(); await p.waitForTimeout(100);
  ok(/^ENG-6 is under way\. ENG-4, which it waits for, isn't done yet\.$/.test(await p.innerText("#tmsg")), "with room in the week, only what it waits for", await p.innerText("#tmsg"));

  p = await setUp({ viewport: { width: 712, height: 1138 }, hasTouch: true, isMobile: true });
  await p.evaluate(() => { const t = structuredClone(K("ENG-10")); Object.assign(t, { id: newId(), key: "ENG-99", points: null, assignee: null }); commit("x", () => S.tasks.push(t)); triOpen = true; render(); }); await p.waitForTimeout(100);
  const small = await p.$$eval("#priowrap button, #priowrap select, #priowrap summary", ns => ns.map(n => { const r = n.getBoundingClientRect(); return [n.textContent.trim().slice(0, 12), Math.round(r.width), Math.round(r.height)]; }).filter(x => x[1] < 48 || x[2] < 48));
  ok(!small.length, "by touch every control on Priorities is at least 48 px each way", JSON.stringify(small));
  ok(await p.$$eval("#prio .pri", ns => ns.every(n => n.scrollWidth <= n.clientWidth + 1)), "and nothing spills out of its card");
  const box = await (await btn(p, "ENG-6", "start")).boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2;
  await p.touchscreen.tap(x, y); await p.touchscreen.tap(x, y); await p.waitForTimeout(150);
  ok(await p.evaluate(() => K("ENG-6").status === "In Progress" && !K("ENG-6").pct), "a double tap on Start doesn't add 25% as well");
  await p.waitForTimeout(450); const more = await btn(p, "ENG-6", "more"); await more.tap(); await (await btn(p, "ENG-6", "more")).tap(); await p.waitForTimeout(100);
  ok(await p.evaluate(() => K("ENG-6").pct) === 50, "two quick taps on +25% are still 50%", await p.evaluate(() => K("ENG-6").pct));
  // three alike in a row for one person, so the next one's Done lands exactly where the first one's was
  await p.waitForTimeout(450); await p.addStyleTag({ content: ".prm{display:none!important}" });
  await p.evaluate(() => { S.people.push({ name: "R. Vance", capacity: 140, week: { day: Array(7).fill(20), night: Array(7).fill(0) } }); for (const k of [1, 2, 3]) S.tasks.push({ ...structuredClone(K("ENG-10")), id: "tw" + k, key: "TW-" + k, title: "Twin", points: 1, not_before: CFG.today, assignee: "R. Vance", parent_id: null }); filt.who = "R. Vance"; render(); });
  const twins = () => p.evaluate(() => S.tasks.filter(t => /^TW/.test(t.key) && isDone(t)).length), at = async () => p.evaluate(() => { const r = document.querySelector('#prio .pri[data-id^="tw"] [data-act="done"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  const [dx, dy] = await at(); await p.touchscreen.tap(dx, dy); const [ex, ey] = await at(); await p.touchscreen.tap(dx, dy); await p.waitForTimeout(100);
  ok(Math.abs(ex - dx) < 10 && Math.abs(ey - dy) < 10 && await twins() === 1, "a double tap on Done finishes one task, though the next one's Done is now under the finger", await twins());
  await p.waitForTimeout(450); await p.touchscreen.tap(dx, dy); await p.waitForTimeout(100); ok(await twins() === 2, "a moment later, the next one can be done as usual");
  p = await setUp(); await p.evaluate(() => { for (const s in S.statusCfg) S.statusCfg[s].started = false; render(); });
  ok(await p.locator('#prio [data-act="start"]').count() === 0 && await p.locator('#prio [data-act="more"]').count() > 0, "no column ticked Started: no Start, +25% as before");
});
