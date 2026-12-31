// Packs the npm package, unpacks it, and uses it on an empty Blood project the way a stranger would.
//   node scripts/test-cli.mjs      BLOOD=path/to/blood if it is not in ../blood-toolchain or on PATH
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const local = path.join(root, "../blood-toolchain/bin/blood.exe");
const blood = process.env.BLOOD ?? (fs.existsSync(local) ? local : "blood");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "blood-animate-test-"));
const sh = (cmd, args, cwd = tmp, shell = false) => { const r = spawnSync(cmd, args, { cwd, encoding: "utf8", shell }); return { ok: r.status === 0, out: `${r.stdout}${r.stderr}${r.error ?? ""}` }; };
const must = (r) => { assert.ok(r.ok, r.out); return r.out; };
try {
  must(sh("npm", ["pack", "--ignore-scripts", "--pack-destination", `"${tmp}"`], root, true));
  const tgz = fs.readdirSync(tmp).find((f) => f.endsWith(".tgz"));
  must(sh("tar", ["-xzf", tgz]));
  const cli = path.join(tmp, "package/cli/bin/cli.js"), app = path.join(tmp, "demo_app");
  const run = (...a) => sh(process.execPath, [cli, ...a], app);
  must(sh(blood, ["new", "demo_app"]));
  const reg = JSON.parse(fs.readFileSync(path.join(root, "registry.json"), "utf8"));
  const all = reg.items.filter((i) => i.kind !== "foundation");

  assert.equal(must(run("list")).trim().split("\n").length, all.length, "list prints every item");
  assert.match(must(run("list", "chart")), /radar-chart/);
  assert.match(must(run("init")), /blood pkg add ui/, "init says which packages are missing");
  assert.match(run("add", "dok").out, /Did you mean "dock"/);
  assert.ok(!run("add").ok && !run("add", "dock", "--local").ok && !run("nonsense").ok, "bad input fails");
  const outside = sh(process.execPath, [cli, "add", "dock"]);
  assert.ok(!outside.ok && /not a Blood project/.test(outside.out), "refuses a folder that is not a project");

  must(run("add", "dock"));
  const dock = path.join(app, reg.items.find((i) => i.name === "dock").files[0]), original = fs.readFileSync(dock);
  fs.writeFileSync(dock, "// mine\n");
  assert.match(must(run("add", "dock")), /yours is different/);
  assert.equal(fs.readFileSync(dock, "utf8"), "// mine\n", "never overwrites your edits");
  must(run("add", "dock", "--force"));
  assert.deepEqual(fs.readFileSync(dock), original, "--force replaces");

  must(run("add", ...all.map((i) => i.name)));
  must(sh(blood, ["pkg", "add", "ui", "--allow-ffi", "--allow-callback", "blood_ui_live_relayout_cb"], app));
  must(sh(blood, ["pkg", "add", "motion"], app));
  assert.ok(!/does not use/.test(must(run("add", "dock"))), "no reminder once the packages are there");
  must(sh(blood, ["check"], app));
  console.log(`CLI works: ${all.length} items added to a new project and the project compiles`);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
