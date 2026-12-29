// The task panel: no press is lost after an edit, and the cursor stays put.
require("./lib").run(process.argv[2], async ({ open, ok }) => {
  const at = p => p.evaluate(() => document.activeElement.id || document.activeElement.tagName);
  const openTask = p => p.evaluate(() => { sel = "demo-10"; render(); drawer(); });
  for (const touch of [false, true]) {
    const w = touch ? "tap" : "click", p = await open(touch ? { hasTouch: true } : {});
    const act = s => touch ? p.locator(s).tap() : p.locator(s).click();
    await openTask(p); await act("#fTi"); await p.keyboard.press("End"); await p.keyboard.type(" v2"); await act("#fDu"); await p.waitForTimeout(200);
    ok(await at(p) === "fDu", `${w}: Title then Duration lands in Duration`, await at(p));
    await p.keyboard.type("4"); await act("#fPt"); await p.waitForTimeout(200);
    ok(await p.evaluate(() => taskOf("demo-10").duration === 4 && taskOf("demo-10").title.endsWith(" v2")), `${w}: both edits kept`, await p.evaluate(() => taskOf("demo-10").duration));
    ok(await at(p) === "fPt", `${w}: and on to Points`);
    ok(await p.evaluate(() => { const b = bars.get("demo-10"); return el("drawer").textContent.includes(fmtDate(b.finish)); }), `${w}: the panel shows the new finish date`);
    await p.keyboard.type("3"); await act("#fIm"); await p.waitForTimeout(250);
    ok(await at(p) === "fIm", `${w}: Points then the Importance list keeps the list in place`);
    ok(await p.evaluate(() => { const n = el("fIm"); return n.isConnected && taskOf("demo-10").points === 3; }), `${w}: Points saved while the list is open`);
    await p.keyboard.press("Escape"); await p.selectOption("#fIm", "critical"); await p.waitForTimeout(150);
    ok(await p.evaluate(() => taskOf("demo-10").importance === "critical"), `${w}: the list's own change is saved`);
    if (await p.evaluate(() => el("drawer").hidden)) await openTask(p);
    await act("#fTi"); await p.keyboard.type("x"); await act("#dClose"); await p.waitForTimeout(200);
    ok(await p.evaluate(() => el("drawer").hidden), `${w}: ✕ closes at the first press after typing`);
    ok(await p.evaluate(() => taskOf("demo-10").title.includes("x")), `${w}: and the typing is kept`);
    await openTask(p); await act("#fDu"); await p.keyboard.press("Control+A"); await p.keyboard.type("9"); await act("#health"); await p.waitForTimeout(200);
    ok(await p.evaluate(() => el("dhealth").open && bars.get("demo-10").ef - bars.get("demo-10").es === 9), `${w}: Health check opens at the first press, on fresh dates`);
  }
  const p = await open(); await openTask(p);
  for (const [id, v, to] of [["fTi", "Cold flow", null], ["fDu", "3", "fPt"], ["fPt", "5", "fIm"]]) {
    await p.focus("#" + id); await p.fill("#" + id, v); await p.keyboard.press("Tab"); await p.waitForTimeout(120);
    const a = await at(p); ok(to ? a === to : a !== "BODY", `Tab from ${id} goes on to the next field`, a); }
  await p.focus("#fTi"); await p.keyboard.press("End"); await p.keyboard.type("Q"); await p.keyboard.press("Enter"); await p.waitForTimeout(120); await p.keyboard.type("R");
  ok(await p.inputValue("#fTi") === "Cold flowQR", "Enter in Title keeps the cursor where it was", await p.inputValue("#fTi"));
  await p.focus("#fDu"); await p.fill("#fDu", "7"); await p.keyboard.press("Tab"); await p.keyboard.type("8"); await p.waitForTimeout(150);
  ok(await p.inputValue("#fPt") === "8", "typing straight after Tab replaces the next value", await p.inputValue("#fPt"));
  await p.keyboard.press("Tab"); await p.waitForTimeout(150);
  const n = await p.evaluate(() => LOG.length); await p.click("#bUndo"); await p.waitForTimeout(150);
  ok(await p.evaluate(() => taskOf("demo-10").points === 5 && taskOf("demo-10").duration === 7), "each field is still its own undo step", n);
  await p.focus("#fTi"); await p.keyboard.type("Z"); await p.evaluate(() => { sel = "demo-06"; render(); drawer(); }); await p.waitForTimeout(150);
  ok(await at(p) === "BODY", "opening another task doesn't grab the cursor", await at(p));
  await p.evaluate(() => { sel = "demo-06"; render(); drawer(); }); await p.fill("#fTi", "Half"); await p.click("#bAdd"); await p.waitForTimeout(200);
  ok(await p.evaluate(() => taskOf("demo-06").title === "Half" && document.activeElement.id === "fTi" && el("fTi").value === "New task"), "+ Task right after typing: saved, and the new title is ready to type over");
  await p.focus("#fPa"); await p.fill("#fPa", ""); await p.keyboard.press("Tab"); await p.waitForTimeout(150); ok(await at(p) !== "BODY", "Tab out of Parent carries on", await at(p));
});
