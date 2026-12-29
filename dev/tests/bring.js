// Bring unfinished work up to today, on the demo and on 400 random projects.
require("./lib").run(process.argv[2], async ({ open, ok }) => {
  let p = await open();
  await p.evaluate(() => { CFG.today = "2026-12-29"; render(); window.K = k => S.tasks.find(t => t.key === k); window.F = () => iso(new Date(Math.max(...[...bars.values()].filter(b => !b.unscheduled).map(b => +b.finish)))); window.go = () => { openBring(); el("brOk").click(); }; });
  const was = await p.evaluate(() => JSON.stringify(S)), roll = await p.evaluate(() => rollPct(K("ENG-2").id));
  await p.click("#health"); await p.click(".hlbring"); await p.waitForTimeout(100);
  ok((await p.innerText("#brSum")).includes("Jan 20, 2027 instead of Sep 28"), "the list says the new finish before anything moves");
  ok(await p.evaluate(w => JSON.stringify(S) === w, was), "opening the list changes nothing");
  await p.click("#brOk"); await p.waitForTimeout(150);
  ok(await p.evaluate(() => F()) === "2027-01-20", "the plan then finishes on that day", await p.evaluate(() => F()));
  ok(await p.evaluate(() => healthIssues().filter(x => /late:/.test(x.text)).length) === 0, "nothing is late any more");
  ok(await p.evaluate(() => ["ENG-6", "ENG-8", "ENG-9", "ENG-10"].every(k => !K(k).not_before || K(k).not_before < "2026-12-29")), "tasks that follow by links get no fixed date");
  ok(await p.evaluate(() => rollPct(K("ENG-2").id)) === roll, "the group's % done is unchanged", roll);
  ok(await p.evaluate(() => K("ENG-4").actual_start) === "2026-08-10", "the real start date is kept");
  await p.evaluate(() => { CFG.today = "2027-02-15"; render(); go(); });
  ok(await p.evaluate(() => K("ENG-4").work_days === 6 && iso(bars.get(K("ENG-4").id).finish)) === "2027-02-17", "used again weeks later: still 2.4 days left, not 41", await p.evaluate(() => iso(bars.get(K("ENG-4").id).finish)));
  await p.evaluate(() => { step(true); step(true); render(); });
  ok(await p.evaluate(w => { const n = JSON.parse(w), c = x => JSON.stringify(x.tasks.map(t => ({ ...t, work_days: t.work_days ?? null }))); return c(S) === c(n); }, was), "two Undos put every date back");
  await p.evaluate(() => { CFG.today = "2026-12-29"; render(); openBring(); });
  await p.uncheck('[data-br="' + await p.evaluate(() => K("ENG-4").id) + '"]'); await p.waitForTimeout(80);
  ok(await p.evaluate(() => document.querySelector(`[data-br="${K("ENG-6").id}"]`)?.checked === true), "leave ENG-4 out, and ENG-6 is now moved itself");
  await p.check('[data-br="' + await p.evaluate(() => K("ENG-4").id) + '"]'); await p.waitForTimeout(80);
  await p.fill('[data-brl="' + await p.evaluate(() => K("ENG-4").id) + '"]', "10"); await p.keyboard.press("Enter"); await p.waitForTimeout(80);
  ok(await p.evaluate(() => el("dbring").open), "Enter in days left doesn't close the list");
  await p.click("#brOk"); await p.waitForTimeout(80);
  ok(await p.evaluate(() => { const b = bars.get(K("ENG-4").id); return iso(b.finish); }) === "2027-01-11", "10 days left, as typed, ends Jan 11", await p.evaluate(() => K("ENG-4").work_days + " work"));
  await p.evaluate(() => { CFG.today = "2027-03-01"; render(); openBring(); });
  ok(await p.inputValue('[data-brl="' + await p.evaluate(() => K("ENG-4").id) + '"]') === "10", "and next time it offers 10 again");
  await p.evaluate(() => { el("dbring").close(); const t = K("ENG-4"); commit("x", () => setStatus(t, S.statuses[0])); render(); });
  ok(await p.evaluate(() => K("ENG-4").duration) === 25 && await p.evaluate(() => K("ENG-4").work_days) === null, "moved back to not started, it is as long as its work", await p.evaluate(() => K("ENG-4").duration));
  await p.waitForTimeout(500);
  // repeating
  p = await open();
  const rep = await p.evaluate(() => { CFG.today = "2026-12-29"; const t = { ...structuredClone(S.tasks.find(t => t.key === "ENG-10")), id: newId(), key: "ENG-90", title: "Weekly chore", repeat: "1w", not_before: "2026-12-19", parent_id: null, actual_start: null }; commit("a", () => S.tasks.push(t)); render(); openBring(); const said = el("brList").textContent.includes("ENG-90"); el("brOk").click(); return [said, taskOf(t.id).not_before]; });
  ok(rep[0] && rep[1] === "2026-12-19", "a repeating task is named and left alone", rep[1]);
  // export passes the import check, reload keeps it
  ok(await p.evaluate(() => { const d = JSON.parse(JSON.stringify(projectDoc())); return checkProject(d).length === 0 && d.S.tasks.some(t => t.work_days > 0); }), "an exported project with it passes the import check");
  await p.waitForTimeout(700); await p.reload({ waitUntil: "networkidle" }); await p.waitForTimeout(400);
  ok(await p.evaluate(() => S.tasks.find(t => t.key === "ENG-4").work_days) === 6, "and it is still there after a reload");

  // random projects
  const fz = await p.evaluate(() => {
    let seed = 7; const R = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648, I = n => Math.floor(R() * n), bad = [];
    const done = S.statuses.find(s => S.statusCfg[s]?.done), wip = S.statuses.find(s => S.statusCfg[s]?.started && !S.statusCfg[s]?.done), openS = S.statuses[0]; let moved = 0, follow = 0, stretched = 0;
    for (let k = 0; k < 400 && bad.length < 5; k++){
      const n = 3 + I(25), o = D("2026-08-03"); CFG.today = iso(addD(o, 20 + I(120))); const day = () => iso(addD(o, I(90)));
      S.origin = "2026-08-03"; S.sprints = []; S.keyDates = []; S.holidays = [...Array(I(4))].map(day); S.comments = []; LOG.length = 0;
      S.tasks = [...Array(n)].map((_, i) => { const st = R(), t = { id: "t" + i, key: "T-" + i, title: "t" + i, parent_id: i > 2 && R() < .25 ? "t" + I(3) : null, status: openS, assignee: R() < .5 ? "A" : null, duration: [0, .5, 1, 2, 3.25, 5, 8][I(7)], points: R() < .5 ? 1 + I(8) : null, pct: null, not_before: R() < .3 ? day() : null, actual_start: null, actual_finish: null, repeat: R() < .05 ? "1w" : null, due_date: R() < .1 ? day() : null, custom: {} };
        if (st < .25){ t.status = wip; t.actual_start = iso(new Date(Math.min(+D(day()), +D(CFG.today)))); if (R() < .7) t.pct = [0, 25, 60, 99, 100][I(5)]; } else if (st < .45){ t.status = done; t.actual_start = t.actual_finish = iso(new Date(Math.min(+D(day()), +D(CFG.today)))); t.pct = 100; } return t; });
      S.deps = []; for (let j = 0; j < n; j++){ const a = I(n), b = I(n); if (a < b && !isUnder("t" + a, "t" + b) && !isUnder("t" + b, "t" + a)) S.deps.push({ id: "d" + j, pred: "t" + a, succ: "t" + b, kind: ["FS", "FS", "SS", "FF"][I(4)], lag: I(3) }); }
      if (!recompute()) continue;
      const snap = JSON.stringify(S.tasks), skip = new Set(), p1 = bringPlan(skip, new Map()), f0 = +p1.from;
      if (!p1.set.size && !behindToday().move.length) continue;
      const names = [...p1.set.keys()]; moved += names.length; follow += p1.follow.length;
      bring = { skip, left: new Map() }; el("dbring").showModal(); el("brOk").onclick(); recompute();
      const say = m => bad.push(`#${k} today ${CFG.today}: ${m}`), parents = parentSet();
      for (const t of S.tasks){ const b = bars.get(t.id), w = p1.now.get(t.id); if (iso(b.start) !== iso(w.start) || iso(b.finish) !== iso(w.finish)) say(`${t.key} preview ${iso(w.start)}..${iso(w.finish)} but got ${iso(b.start)}..${iso(b.finish)}`); if (t.work_days != null) stretched++; }
      if (behindToday().move.length) say(`still behind: ${behindToday().move.map(t => `${t.key} ${t.actual_start} ${iso(bars.get(t.id).start)}..${iso(bars.get(t.id).finish)} d${t.duration}`)}`);
      // every fixed date it left is needed: without it, that task would start in the past
      for (const id of names){ const t = taskOf(id); if (t.actual_start) continue; const keep = t.not_before; t.not_before = null; recompute(); if (bars.get(id).start >= D(CFG.today) && !bars.get(id).suggested && !bars.get(id).unscheduled) say(`${t.key} got a date it did not need`); t.not_before = keep; }
      recompute(); if (LOG.length !== 1) say("journal " + LOG.length); step(true);
      const norm = s => JSON.stringify(s.map(t => ({ ...t, work_days: t.work_days ?? null }))); if (norm(S.tasks) !== norm(JSON.parse(snap))) say("undo differs");
    }
    return { bad, moved, follow, stretched };
  });
  ok(!fz.bad.length, "400 random projects: preview = result, nothing left behind, no needless dates, undo exact", JSON.stringify(fz).slice(0, 700));
});
