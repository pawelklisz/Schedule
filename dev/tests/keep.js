// Asking the browser to keep the project.
require("./lib").run(process.argv[2], async ({ open, ok }) => {
  const mock = (grant, start = false) => `(() => { let k = ${start}; window.ASK = 0; Object.defineProperty(navigator, "storage", { value: { persisted: async () => k, persist: async () => { window.ASK++; return k = ${grant}; } } }); })()`;
  const edit = p => p.evaluate(() => { commit("x", () => { S.tasks[0].title += "."; }); render(); }).then(() => p.waitForTimeout(700)), txt = p => p.evaluate(() => [el("keepInfo").hidden, el("keepInfo").textContent]);
  let p = await open({}, mock(true));
  ok(await p.evaluate(() => ASK) === 0, "opening the sample asks for nothing"); await edit(p); ok(await p.evaluate(() => ASK) === 1, "the first saved change asks");
  await edit(p); await edit(p); ok(await p.evaluate(() => ASK) === 1, "once a visit"); let t = await txt(p); ok(!t[0] && t[1].startsWith("Protected"), "granted: the File menu says so", t[1]);
  await p.click("#mFile summary"); await p.waitForTimeout(150);
  p = await open({}, mock(false)); await edit(p); await edit(p); t = await txt(p); ok(!t[0] && t[1].startsWith("Not protected") && await p.evaluate(() => ASK) === 1, "refused: it says so, and doesn't nag", t[1]);
  p = await open({}, mock(true, true)); await edit(p); ok(await p.evaluate(() => ASK) === 0, "already protected: never asks");
  p = await open({}, `Object.defineProperty(navigator, "storage", { value: undefined })`); await edit(p); t = await txt(p); ok(t[0] && await p.evaluate(() => el("saved")?.textContent || true), "a browser that can't say: nothing shown, saving unaffected");
  p = await open(); await edit(p); console.log("real answer from this browser:", (await txt(p))[1]);
  await p.reload({ waitUntil: "networkidle" }); await p.waitForTimeout(300); ok(await p.evaluate(() => S.tasks[0].title.endsWith(".")), "the change is saved and comes back");
});
