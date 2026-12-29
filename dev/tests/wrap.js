// The wrap-up: the project rebuilt as it was at any moment, two devices agreeing after a merge, the lists, the intervals and carrying over.
require("./lib").run(process.argv[2], async ({ open, ok }) => {
  // a clock the test sets: at("2026-12-28T08:00") -- a millisecond on with every look at it
  const clock = () => { const R = Date; let t = +new R(2026, 11, 28, 8); window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(++t); } static now() { return ++t; } }; window.at = s => { t = +new R(s); }; window.nowMs = () => t; window.K = k => S.tasks.find(t => t.key === k); };
  const go = opt => open(opt, clock);

  // ---- the past, rebuilt
  let p = await go();
  await p.evaluate(() => {
    window.norm = P => { const row = r => Object.fromEntries(Object.entries(r).filter(([k, v]) => v != null && !["status_since", "pos", "cpos", "spos"].includes(k)).sort(([a], [b]) => a < b ? -1 : 1));
      const sort = l => l.map(row).sort((a, b) => a.id < b.id ? -1 : 1); return JSON.stringify([sort(P.tasks), sort(P.deps), P.name, P.holidays, P.sprints, P.keyDates, P.wraps ?? null, P.workWeek ?? null]); };
    window.rnd = seed => { const R = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648; return n => Math.floor(R() * n); };
    window.edit = (I, tag) => { const T = () => S.tasks[I(S.tasks.length)], day = () => iso(addD(D("2026-12-20"), I(40))), x = I(13), t = T();
      if (x === 0 || S.tasks.length < 4) return void commit("add", () => S.tasks.push({ ...structuredClone(DEMO.tasks[9]), id: newId(), key: tag + "-" + S.tasks.length + "-" + I(9999), parent_id: null }));
      if (x === 1) return void deleteTask?.(t.id);
      if (x === 2) return void step(true); if (x === 3) return void step(false);
      if (x === 4) return void commit("st", () => setStatus(t, S.statuses[I(4)]));
      if (x === 5) return void commit("pct", () => EDITS.pct(t, String(I(100)))); if (x === 6) return void commit("nb", () => EDITS.not_before(t, day())); if (x === 7) return void commit("dur", () => EDITS.duration(t, 1 + I(9)));
      if (x === 8) return void commit("hol", () => { S.holidays = [...S.holidays, day()]; }); if (x === 9) return void commit("who", () => EDITS.who(t, ["A. Okafor", "J. Reyes", ""][I(3)]));
      if (x === 10) { const a = T(), b = T(); return void (a !== b && commit("dep", () => S.deps.push({ id: newId(), pred: a.id, succ: b.id, kind: "FS", lag: 0 }))); }
      if (x === 11) return void (S.deps.length && commit("undep", () => S.deps.splice(I(S.deps.length), 1)));
      commit("name", () => { S.name = "P" + I(999); S.wraps = I(2) ? null : [{ id: "a", name: "A" + I(9), every: "2w", from: "2026-01-05" }]; }); };
  });
  const past = await p.evaluate(() => { const r0 = render, d0 = drawer; render = drawer = () => {}; note = () => {}; let bad = 0, n = 0, first = "";
    for (let s = 1; s <= 25; s++) { S = normalize(structuredClone(DEMO)); LOG.length = 0; const I = rnd(s * 7919), snaps = [[nowMs(), norm(S)]]; Date.now();
      for (let i = 0; i < 80; i++) { recompute(); edit(I, "T"); snaps.push([nowMs(), norm(S)]); Date.now(); }
      const L = logByRow(); for (const [t, w] of snaps) { n++; const g = norm(projectAt(L, t)); if (g !== w) { bad++; first ||= `seed ${s}: ${w.slice(0, 200)} / ${g.slice(0, 200)}`; } } }
    render = r0; drawer = d0; return [n, bad, first]; });
  ok(past[1] === 0 && past[0] > 2000, "rebuilt at every one of 2,000 moments, through edits, deletes, undos and redos, it is what it was", past.join(" "));

  // ---- two people, each on their own device, merged both ways
  const two = await p.evaluate(() => { const r0 = render, d0 = drawer; render = drawer = () => {}; let n = 0, bad = 0, first = "", runs = 0, refused = 0; const J = x => JSON.parse(JSON.stringify(x));
    const load = d => { S = normalize(J(d.S)); LOG.length = 0; pushAll(LOG, J(d.LOG).map(t => ({ ...t, at: new Date(t.at) }))); recompute(); }, take = () => J({ S, LOG });
    for (let s = 1; s <= 40; s++) { S = normalize(structuredClone(DEMO)); LOG.length = 0; at("2026-12-26T08:00"); const I = rnd(s * 104729); recompute(); commit("start", () => { S.name = "both"; }); for (let i = 0; i < 6; i++) edit(I, "S");
      const base = take(), t0 = nowMs(), side = tag => { load(base); at(t0 + 1000 + I(1000)); for (let i = 0; i < 14; i++) { recompute(); edit(I, tag); at(nowMs() + I(5 * 3600e3)); } return take(); };
      const A = side("A"), B = side("B"); at("2026-12-29T18:00");
      load(A); const m1 = applyMerge(mergePlan(B), "Bea"); if (m1.bad.length) { refused++; continue; } const A2 = take(); load(B); const m2 = applyMerge(mergePlan(A), "Al"); if (m2.bad.length) { refused++; continue; } const B2 = take(); runs++;
      const say = d => { load(d); const L = logByRow(), out = []; for (let h = 0; h < 72; h += 3) out.push(norm(projectAt(L, t0 + h * 3600e3))); for (const w of WRAPS0) for (const b of [0, 1, 2]) { const r = wrapUp(w, b, ""); out.push(JSON.stringify(WRAP_PARTS.map(([k]) => [k, r[k].map(x => x.t.id + wrapSays(k, x, r)).sort()]).concat([[r.planned, r.kept]]))); } return out; };
      const a = say(A2), b = say(B2); a.forEach((v, i) => { n++; if (v !== b[i]) { bad++; first ||= `seed ${s} #${i}\n${v.slice(0, 700)}\n${b[i].slice(0, 700)}`; } }); }
    render = r0; drawer = d0; return [runs, refused, n, bad, first]; });
  ok(two[0] > 25 && two[3] === 0, "two devices that merged each other say the same about every moment and every wrap-up", two.join(" "));
  await p.close();

  // ---- a few days with known answers
  p = await go(); const eve = "2026-12-28T17:00";
  await p.evaluate(() => { at("2026-12-25T09:00"); commit("new", () => { S = normalize({ ...emptyProject(), name: "Shop", origin: "2026-12-14", people: [{ name: "Al", capacity: null }, { name: "Bea", capacity: null }] }); });
    window.add = (key, title, o) => commit("Add " + key, () => S.tasks.push({ id: newId(), key, title, parent_id: null, status: S.statuses[0], status_since: new Date().toISOString(), assignee: "Al", duration: 1, points: 2, pct: null, not_before: null, actual_start: null, actual_finish: null, repeat: null, sprint: null, custom: {}, ...o }));
    window.st = (k, i) => { commit("st", () => setStatus(K(k), S.statuses[i])); recompute(); };
    add("T-1", "Kept", { not_before: "2026-12-28" }); add("T-2", "Slips", { not_before: "2026-12-28", assignee: "Bea" }); add("T-3", "Long", { not_before: "2026-12-28", duration: 5 });
    add("T-4", "Late start", { not_before: "2026-12-28", duration: 8 }); add("T-5", "Old", { not_before: "2026-12-23" }); add("T-6", "Chore", { not_before: "2026-12-28", repeat: "1w" });
    add("T-7", "Someday", { due_date: "2027-01-08" }); add("T-8", "Due first", { not_before: "2027-01-04", due_date: "2026-12-28" }); recompute();
    at("2026-12-28T09:00"); st("T-3", 1); commit("p", () => EDITS.pct(K("T-3"), "20")); st("T-1", 2); st("T-6", 2);
    add("T-9", "Pop", { not_before: "2026-12-28", popup: true }); st("T-9", 2); add("T-10", "Added", { not_before: "2026-12-28" }); recompute(); render();
    window.WR = (id, back = 0, who = "") => { const r = wrapUp(wrapList().find(w => w.id === id), back, who), o = { is: `${r.from}..${r.to}`, plan: `${r.kept}/${r.planned}` }; for (const [k] of WRAP_PARTS) if (r[k].length) o[k] = r[k].map(x => `${x.t.key}${(s => s && ` ${s}`)(wrapSays(k, x, r))}`).join("; "); return JSON.stringify(o); }; });
  const inOrder = o => JSON.stringify(Object.fromEntries(Object.entries(typeof o === "string" ? JSON.parse(o) : o).map(([k, v]) => [k, v.split("; ").sort().join("; ")])));
  const eq = (a, want, m, got = inOrder(a)) => ok(got === inOrder(want), m, got === inOrder(want) ? "" : `\n   got  ${got}\n   want ${inOrder(want)}`);
  await p.evaluate(e => at(e), eve);
  eq(await p.evaluate(() => WR("day")), { is: "2026-12-28..2026-12-28", plan: "2/4", done: "T-1 2 pts; T-6 2 pts; T-9 2 pts", late: "T-2; T-8 now Jan 4, 2027; T-10", idle: "T-4 to start Dec 28", moved: "T-3 started · 0% → 20% · to finish Jan 1, 2027", behind: "T-5 planned for Dec 23", added: "T-9 pop-up · done; T-10" }, "Monday evening: every task is in the list it belongs in");
  eq(await p.evaluate(() => WR("day", 0, "Bea")), { is: "2026-12-28..2026-12-28", plan: "0/1", late: "T-2" }, "and for one person");
  // carry over, from the button
  await p.click('#vw button[data-v="prio"]'); await p.click("#prWrap"); await p.waitForTimeout(80);
  ok(/^3 done \(6 pts\) · 3 not finished · 1 not started · 1 already behind · 2 added/.test(await p.innerText("#wrSum")) && (await p.innerText("#wrSum")).includes("Of the 4 tasks planned for it when it began, 2 are done."), "the sum of it", (await p.innerText("#wrSum")).replace(/\n/g, " / "));
  ok(await p.innerText("#wrCarry") === "Carry 4 unfinished tasks over to tomorrow…", "it offers to carry what is left to tomorrow", await p.innerText("#wrCarry"));
  const before = await p.evaluate(() => JSON.stringify(S.tasks)); await p.click("#wrCarry"); await p.waitForTimeout(80);
  ok(await p.innerText("#brTitle") === "Carry unfinished work over to tomorrow" && await p.evaluate(b => JSON.stringify(S.tasks) === b, before), "which shows the new dates and moves nothing yet");
  await p.click("#brOk"); await p.waitForTimeout(80);
  ok(await p.evaluate(() => ["T-2", "T-4", "T-5", "T-10"].every(k => iso(bars.get(K(k).id).start) === "2026-12-29") && iso(bars.get(K("T-3").id).finish) === "2027-01-01" && !K("T-7").not_before), "then the four start tomorrow, and the rest stay put");
  eq(await p.evaluate(() => WR("day")), { is: "2026-12-28..2026-12-28", plan: "2/4", done: "T-1 2 pts; T-6 2 pts; T-9 2 pts", late: "T-2 now Dec 29; T-8 now Jan 4, 2027; T-10 now Dec 29", idle: "T-4 to start Dec 28 · now Dec 29", moved: "T-3 started · 0% → 20% · to finish Jan 1, 2027", behind: "T-5 planned for Dec 23 · now Dec 29", added: "T-9 pop-up · done; T-10" }, "carried over, the day still says what it didn't finish, and where it went");
  // the next day
  await p.evaluate(() => { at("2026-12-29T10:00"); st("T-2", 2); });
  eq(await p.evaluate(() => WR("day", 1)), { is: "2026-12-28..2026-12-28", plan: "2/4", done: "T-1 2 pts; T-6 2 pts; T-9 2 pts", late: "T-2 done Dec 29; T-8 now Jan 4, 2027; T-10 now Dec 29", idle: "T-4 to start Dec 28 · now Dec 29", moved: "T-3 started · 0% → 20% · to finish Jan 1, 2027", behind: "T-5 planned for Dec 23 · now Dec 29", added: "T-9 pop-up · done; T-10" }, "seen from Tuesday, Monday is the same, with what became of it");
  eq(await p.evaluate(() => WR("week")), { is: "2026-12-28..2027-01-03", plan: "3/5", done: "T-1 Dec 28 · 2 pts; T-6 Dec 28 · 2 pts; T-9 Dec 28 · 2 pts; T-2 Dec 29 · 2 pts", late: "T-8 due Dec 28 · now Jan 4, 2027", idle: "T-4 to start Dec 28 · now Dec 29", ahead: "T-5 today · was Dec 23; T-10 today · was Dec 28; T-3 Jan 1, 2027 · started Dec 28 · 0% → 20%", added: "T-9 pop-up · done; T-10" }, "the week so far");
  await p.evaluate(() => { commit("x", () => { K("T-1").actual_finish = "2026-12-24"; }); });
  ok(!JSON.parse(await p.evaluate(() => WR("day", 1))).done.includes("T-1"), "a finish date put right later puts the wrap-up right"); await p.evaluate(() => step(true));
  const j = await p.evaluate(() => { const s = JSON.stringify(S), n = LOG.length, k = [CFG.today, cal]; for (let i = 0; i < 5; i++) { wrapUp(WRAPS0[0], i, ""); wrapUp(WRAPS0[1], i, ""); } return JSON.stringify(S) === s && LOG.length === n && CFG.today === undefined === (k[0] === undefined); }); ok(j, "looking changes nothing");

  // ---- intervals
  const tiles = await p.evaluate(() => { let q = 3; const I = n => (q = (q * 1103515245 + 12345) % 2147483648) % n; let bad = 0; for (let i = 0; i < 1500; i++) { const every = `${1 + I(6)}${"dwmy"[I(4)]}`, from = iso(addD(D("2015-01-01"), I(6000))), w = { every, from }; let next = null; for (let b = 0; b < 5; b++) { const s = wrapSpan(w, b), t = iso(todayDate()); if (s.from > s.to || (b === 0 && !(s.from <= t && t <= s.to)) || (next && dayAfter(s.to) !== next)) bad++; next = s.from; } } return bad; }).catch(e => e.message);
  ok(tiles === 0, "1,500 random intervals: the first holds today, and each ends the day before the next", tiles);
  ok(await p.evaluate(() => JSON.stringify([0, 1, 2].map(b => wrapSpan({ every: "1m", from: "2026-01-31" }, b).from))) === '["2026-11-30","2026-10-31","2026-09-30"]', "monthly from the 31st: the last day of shorter months, and the 31st again after");
  await p.click("#prWrap"); await p.click("#wrEdit"); await p.waitForTimeout(60);
  ok(await p.evaluate(() => [...document.querySelectorAll("#wsRows [data-k=name]")].map(n => n.value).join()) === "Day,Week", "it starts as Day and Week");
  await p.click("#wsRows ~ .rowend .primary"); await p.waitForTimeout(60); ok(await p.evaluate(() => S.wraps === null && !el("dwrapset").open), "saved as it was, nothing changes");
  await p.click("#wrEdit"); await p.fill('.wsr[data-i="0"] [data-k=name]', "Shift"); await p.fill('.wsr[data-i="1"] [data-k=name]', "Work week");
  await p.click("#wsAdd"); await p.keyboard.press("Enter"); await p.waitForTimeout(40); ok(await p.innerText("#wsBad") === "Each one needs a name." && await p.evaluate(() => el("dwrapset").open), "no name: it says so, and stays open");
  await p.fill('.wsr[data-i="2"] [data-k=name]', "Pay period"); await p.fill('.wsr[data-i="2"] [data-k=from]', "2026-12-21");
  await p.click("#wsAdd"); await p.fill('.wsr[data-i="3"] [data-k=name]', "Shutdown"); await p.selectOption('.wsr[data-i="3"] [data-k=once]', "1"); await p.waitForTimeout(40); ok(await p.inputValue('.wsr[data-i="3"] [data-k=name]') === "Shutdown", "a name still being typed survives the row being drawn again"); await p.fill('.wsr[data-i="3"] [data-k=from]', "2026-12-24"); await p.fill('.wsr[data-i="3"] [data-k=to]', "2026-12-20");
  await p.keyboard.press("Enter"); await p.waitForTimeout(40); ok(await p.innerText("#wsBad") === "Shutdown ends before it starts.", "dates the wrong way round: it says so"); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + "wrap-set.png" });
  await p.fill('.wsr[data-i="3"] [data-k=to]', "2027-01-03"); await p.click("#dwrapset .primary"); await p.waitForTimeout(80);
  ok(await p.innerText("#wrPick") .then(t => t.replace(/\s+/g, " ").trim()) === "Shift Work week Pay period Shutdown", "four intervals under the names given", (await p.innerText("#wrPick")).replace(/\s+/g, " "));
  ok(await p.evaluate(() => JSON.stringify(S.wraps.map(({ id, ...w }) => w))) === '[{"name":"Shift","every":"1d","from":"2024-01-01"},{"name":"Work week","every":"1w","from":"2024-01-01"},{"name":"Pay period","every":"2w","from":"2026-12-21"},{"name":"Shutdown","from":"2026-12-24","to":"2027-01-03"}]', "kept as they should be", await p.evaluate(() => JSON.stringify(S.wraps)));
  const when = async n => { await p.click(`#wrPick button:text-is("${n}")`); await p.waitForTimeout(40); return p.innerText("#wrWhen"); };
  ok(await when("Pay period") === "Dec 21 – Jan 3, 2027, 5 days to go" && await when("Shutdown") === "Dec 24 – Jan 3, 2027, 5 days to go" && await p.locator("#wrPrev").isHidden(), "their dates; one that happens once has no ones before");
  await when("Pay period"); await p.click("#wrPrev"); ok(await p.innerText("#wrWhen") === "Dec 7 – Dec 20", "◀ goes to the one before", await p.innerText("#wrWhen")); ok(await p.locator("#wrPrev").isDisabled() && await p.locator("#wrNext").isEnabled(), "and stops where the project starts");
  const doc = await p.evaluate(() => { const d = JSON.parse(JSON.stringify(projectDoc())); return [checkProject(d), checkProject({ ...d, S: { ...d.S, wraps: [{ id: "x", name: "X", every: "0d", from: "2026-01-01" }] } }).length]; }); ok(doc[0].length === 0 && doc[1] === 1, "they pass the import check, and a broken one doesn't", JSON.stringify(doc));
  await p.waitForTimeout(700); await p.reload({ waitUntil: "networkidle" }); await p.waitForTimeout(400); await p.evaluate(() => { at("2026-12-29T12:00"); render(); openWrap(); });
  ok((await p.innerText("#wrPick")).includes("Shutdown") && await p.locator('#wrPick [aria-pressed="true"]').innerText() === "Pay period", "after a reload they are there, on the one last looked at");
  await p.evaluate(() => { el("dwrap").close(); step(true); }); ok(await p.evaluate(() => S.wraps === null), "one Undo takes them back");

  const txt0 = await p.evaluate(() => { const d = JSON.parse(JSON.stringify(projectDoc())), w = [{ id: "p", name: "Pay period", every: "2w", from: "2026-12-21" }]; d.S.wraps = JSON.stringify(w); const bad = checkProject(d).length, s = normalize(structuredClone(d.S)).wraps; d.S.wraps = "nonsense"; return [bad, JSON.stringify(s) === JSON.stringify(w), checkProject(d).length]; });
  ok(txt0.join() === "0,true,1", "a file from an older version that merged them in as text opens here, as they were", txt0.join());

  // ---- copy, a row, Metrics, touch
  await p.context().grantPermissions(["clipboard-read", "clipboard-write"]); await p.evaluate(() => { at("2026-12-29T12:00"); openWrap("day"); }); await p.click("#wrPrev"); await p.click("#wrCopy"); await p.waitForTimeout(80);
  const txt = await p.evaluate(() => navigator.clipboard.readText()); ok(txt.startsWith("Shop: Day, Yesterday, Mon Dec 28\n3 done (6 pts)") && /\nNot finished\n(- .*\n)*- T-2 Slips \(Bea, done Dec 29\)\n/.test(txt), "Copy as text says the same", txt.split("\n").slice(0, 5).join(" / "));
  await p.click('#wrList [data-task]:has-text("Slips")'); await p.waitForTimeout(80); ok(await p.evaluate(() => !el("dwrap").open && sel === K("T-2").id), "a row opens its task");
  await p.click('#vw button[data-v="metrics"]'); await p.click('[data-act="wrap"]'); ok(await p.evaluate(() => el("dwrap").open), "Metrics' Done tile opens it"); await p.keyboard.press("Escape");
  ok(await p.evaluate(() => { at("2027-01-01T17:00"); render(); const d = nextWorkDay(); return d === "2027-01-04" && carryTo(d) === "Mon, Jan 4"; }), "on a Friday, over to Monday", await p.evaluate(() => carryTo(nextWorkDay())));
  p = await go({ viewport: { width: 712, height: 1138 }, hasTouch: true, isMobile: true }); await p.evaluate(() => { at("2026-12-29T17:00"); render(); openWrap("day"); });
  const small = () => p.$$eval("dialog[open] button, dialog[open] select, dialog[open] input, dialog[open] summary", ns => ns.filter(n => n.offsetParent && n.type !== "checkbox").map(n => { const r = n.getBoundingClientRect(); return [n.textContent.trim().slice(0, 14) || n.dataset.k, Math.round(r.width), Math.round(r.height)]; }).filter(x => x[1] < 47.5 || x[2] < 47.5));
  const fits = () => p.evaluate(() => { const f = document.querySelector("dialog[open]:last-of-type form") || document.querySelector("dialog[open] form"); return f.scrollWidth <= f.clientWidth + 1; });
  ok(!(await small()).length && await fits(), "by touch every control is at least 48 px each way", JSON.stringify(await small())); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + "wrap-tab.png" });
  await p.tap("#wrEdit"); await p.waitForTimeout(60); ok(!(await small()).length && await fits(), "in the intervals too", JSON.stringify(await small())); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + "wrap-set-tab.png" });
});
