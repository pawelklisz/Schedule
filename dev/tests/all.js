// Every test here, and the smoke test, side by side. Prints what failed; exits 1 if anything did.
const { spawn } = require("child_process"), path = require("path");
const jobs = [...["focus", "bring", "quick", "notice", "keep", "prio", "icon", "wrap", "share"].map(n => [n, [path.join(__dirname, n + ".js"), ...process.argv.slice(2, 3)]]), ...(process.argv[2] ? [] : [["smoke", [path.join(__dirname, "../smoke.js")]]])];
let bad = 0;
Promise.all(jobs.map(([name, args]) => new Promise(done => {
  const c = spawn(process.execPath, args); let out = "";
  c.stdout.on("data", d => out += d); c.stderr.on("data", d => out += d);
  c.on("close", code => { if (code) bad = 1; const l = out.trim().split("\n");
    console.log(`${code ? "FAIL" : "ok  "} ${name}: ${l[l.length - 1]}`); if (code) console.log(l.filter(x => !x.startsWith("PASS")).join("\n")); done(); });
}))).then(() => process.exit(bad));
