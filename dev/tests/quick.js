// Quick add's shorthand, pasted lists, and Priorities' tasks on nobody's day.
require("./lib").run(process.argv[2], async ({ open, ok }) => {
  const p = await open({ permissions: ["clipboard-read", "clipboard-write"] });
  await p.evaluate(() => { CFG.today = "2026-12-29"; render(); });                      // a Tuesday; people: A. Okafor, J. Reyes, R. Vance
  const rd = s => p.evaluate(s => { const g = readLine(s); return [g.title, g.who.join("+"), g.points, g.due, g.importance, g.lost ? "lost" : ""].map(x => x ?? "").join("|"); }, s);
  for (const [s, want] of [
    ["Order O-rings @vance 2p fri !high", "Order O-rings|R. Vance|2|2027-01-01|high|"], ["Order O-rings !h Friday 2 pts @R. Vance", "Order O-rings|R. Vance|2|2027-01-01|high|"],
    ["Braze @reyes @okafor by jan 15", "Braze|J. Reyes+A. Okafor||2027-01-15||"], ["Call vendor tue", "Call vendor|||2026-12-29||"], ["Call vendor tomorrow", "Call vendor|||2026-12-30||"],
    ["File patent 15 mar", "File patent|||2027-03-15||"], ["File patent 2027-02-30", "File patent 2027-02-30|||||"], ["Order rings 0p", "Order rings||0|||"],
    ["2p fluid model", "2p fluid model|||||"], ["Leak test fri", "Leak test|||2027-01-01||"], ["Leak test Fri.", "Leak test Fri.|||||"], ["Leak test next fri", "Leak test next fri|||||"], ["fri", "fri|||||"], ["2p", "2p|||||"],
    ["Print bracket in 3d", "Print bracket in 3d|||||"], ["Render at 1080p", "Render at 1080p|||||"], ["Buy seals now!", "Buy seals now!|||||"], ["Ping @vnce 2p", "Ping @vnce||2|||lost"], ["Email bob@acme.com", "Email bob@acme.com|||||"], ["Meet @", "Meet @|||||"],
    ["Check valve 2p 3p", "Check valve 2p||3|||"], ["Buy it !urgent", "Buy it !urgent|||||"], ["  spaced   out  title ", "spaced out title|||||"]]) { const g = await rd(s); ok(g === want, JSON.stringify(s), g); }
  ok(await p.evaluate(() => { S.people.push({ name: "J. Rey", capacity: null }); const g = readLine("Braze @re"); const f = readLine("Braze @rey"); S.people.pop(); return g.who.length === 0 && /could be/.test(g.lost) && f.title === "Braze @rey"; }), "a name that fits two people is not guessed");

  await p.click('#vw button[data-v="board"]'); await p.waitForTimeout(150);
  const n0 = await p.evaluate(() => S.tasks.length);
  await p.locator(".qadd .qbtn").first().click(); await p.keyboard.type("Order O-rings @vance 2p fri !high");
  ok((await p.innerText(".qsay")) === "R. Vance · 2 pts · due Fri Jan 1, 2027 · High importance", "the box says what it understood", await p.innerText(".qsay"));
  await p.keyboard.press("Enter"); await p.waitForTimeout(150);
  ok(await p.evaluate(() => { const t = S.tasks.at(-1), L = dayLists(plan(), todayDate()); return t.title === "Order O-rings" && t.assignee === "R. Vance" && L.some(x => [...x.within, ...x.beyond, ].some(e => e.t.id === t.id)); }), "that task is on R. Vance's list today");
  ok(await p.evaluate(() => document.activeElement.className === "qin" && document.activeElement.value === ""), "the box is ready for the next one");
  await p.evaluate(() => navigator.clipboard.writeText("- Order O-rings\r\n2) Call test stand @reyes 1p\r\n\r\n[ ] Leak check\tfixture 3p\r\n• Book bay"));
  await p.keyboard.press("Control+V"); await p.waitForTimeout(150);
  ok(await p.evaluate(n => S.tasks.length === n + 1, n0), "pasting a list adds nothing yet");
  ok((await p.innerText(".qsay")).startsWith("4 tasks · 1 with a person · 2 with points") && await p.innerText(".qok") === "Add 4", "it shows the list and counts it", await p.innerText(".qsay"));
  ok(await p.evaluate(() => { const r = document.querySelector(".qsay").getBoundingClientRect(); return r.bottom <= innerHeight - 20; }), "the line under the box is on screen"); ok(await p.evaluate(() => [...document.querySelectorAll(".csoon")].some(n => n.textContent.includes("Fri"))), "the card shows the due date that was typed");
  await p.click(".qok"); await p.waitForTimeout(200);
  ok(JSON.stringify(await p.evaluate(n => S.tasks.slice(n).map(t => `${t.key} ${t.title}`), n0 + 1)) === JSON.stringify(["ENG-12 Order O-rings", "ENG-13 Call test stand", "ENG-14 Leak check fixture", "ENG-15 Book bay"]), "four tasks, own keys, no bullets", (await p.evaluate(n => S.tasks.slice(n).map(t => `${t.key} ${t.title}`), n0 + 1)).join("; "));
  await p.click("#bUndo"); await p.waitForTimeout(150); ok(await p.evaluate(n => S.tasks.length === n + 1, n0), "one Undo takes the whole list back"); await p.click("#bRedo"); await p.waitForTimeout(150);
  ok(await p.locator("input.qin").count() === 1, "and the box is one line again");
  await p.evaluate(() => { filt.who = "J. Reyes"; render(); }); await p.locator("input.qin").fill("Trim ring"); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
  ok(await p.evaluate(() => S.tasks.at(-1).assignee === "J. Reyes"), "a person filter still gives it to them");
  await p.evaluate(() => { filt.who = ""; render(); }); await p.keyboard.press("Escape");

  await p.click('#vw button[data-v="prio"]'); await p.waitForTimeout(200);
  ok((await p.innerText("#priotri summary")).startsWith("4 tasks are on nobody's day"), "Priorities says how many are on nobody's day", (await p.innerText("#priotri summary")).replace(/\n/g, " "));
  await p.click("#priotri summary"); await p.waitForTimeout(200);
  const id = await p.evaluate(() => S.tasks.find(t => t.key === "ENG-15").id), row = `.trr[data-id="${id}"]`;
  await p.click(`${row} [data-v="2"]`); await p.waitForTimeout(120);
  ok(await p.evaluate(i => taskOf(i).points === 2, id) && await p.locator(row).count() === 1, "a tap sets its points; it stays until it has a person");
  await p.selectOption(`${row} select`, "R. Vance"); await p.waitForTimeout(150);
  ok(await p.locator(row).count() === 0 && await p.evaluate(i => plan().people.some(x => [...x.days.values()].some(c => c.items.some(k => k.t.id === i))), id), "with both, it is planned into their week and leaves the list");
  await p.reload({ waitUntil: "networkidle" }).catch(() => {}); await p.waitForTimeout(500); ok(await p.evaluate(() => el("priotri").open), "the list stays open on this device after a reload");
  await p.click("#prNext"); await p.waitForTimeout(150); ok(await p.evaluate(() => el("priotri").hidden), "it shows for today only");
  const q = await open(); await q.click('#vw button[data-v="prio"]'); await q.waitForTimeout(150); ok(await q.evaluate(() => el("priotri").hidden), "nothing missing, nothing shown");
});
