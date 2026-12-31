// Opens every kind of page in a real browser, uses the controls and fails on any problem.
//   node scripts/check-site.mjs [folder for screenshots]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { launch } from "./chrome.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2] ? path.resolve(process.argv[2]) : null;
if (out) fs.mkdirSync(out, { recursive: true });
const port = 4199, base = `http://127.0.0.1:${port}/`;
const server = spawn(process.execPath, [path.join(root, "scripts/dev.mjs"), String(port)], { stdio: ["ignore", "pipe", "inherit"] });
await new Promise((ok, no) => { server.stdout.once("data", ok); server.once("exit", () => no(new Error("The dev server did not start"))); });
const problems = [];
const { send, wait, close } = await launch((m) => problems.push(`script error: ${m}`));
const reg = JSON.parse(fs.readFileSync(path.join(root, "site/registry.json"), "utf8"));
let checks = 0;
const expect = (ok, what) => { checks++; if (!ok) problems.push(what); };

async function open(width, height, mobile = false) {
  const { targetId } = await send("Target.createTarget", { url: "about:blank", newWindow: true });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const on = (m, p) => send(m, p, sessionId);
  await on("Runtime.enable");
  await on("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
  const run = async (expression) => { const r = await on("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  const mouse = (type, x, y, more = {}) => on("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1, ...more });
  await on("Page.navigate", { url: base });
  for (let i = 0; i < 100 && !(await run("document.querySelector('#main h1')?.textContent")); i++) await wait(100);
  await run("window.stillHere = true");
  return {
    run, mouse,
    async go(hash, ms = 1500) {
      await run(`location.hash=${JSON.stringify(hash)}`); await wait(ms);
      if (!(await run("window.stillHere"))) { problems.push(`${width}px ${hash}: the page reloaded by itself`); await wait(1500); await run("window.stillHere = true"); }
      const spill = await run("document.documentElement.scrollWidth - innerWidth");
      expect(spill <= 0, `${width}px ${hash}: page is ${spill}px too wide`);
      expect(await run("!!document.querySelector('#main h1')"), `${width}px ${hash}: no heading`);
    },
    async shot(name) { if (out) fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from((await on("Page.captureScreenshot", { format: "png" })).data, "base64")); },
    async click(sel) { const [x, y] = await run(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.scrollIntoView({block:"center"});const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`); await mouse("mousePressed", x, y); await mouse("mouseReleased", x, y); await wait(250); },
    async set(sel, value) { await run(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.value=${value};e.dispatchEvent(new Event("input",{bubbles:true}))})()`); await wait(700); },
    stage: () => run("(()=>{const b=document.querySelector('#p0').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()"),
  };
}
/** A cheap fingerprint of the Blood canvas, to tell whether it is moving. */
const INK = "(()=>{const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d');for(const s of document.querySelectorAll('#surface canvas'))g.drawImage(s,0,0,48,48);return [...g.getImageData(0,0,48,48).data].reduce((a,x,i)=>(a*31+x*(i%7+1))|0,7)})()";

const jobs = [
  async () => {
    const p = await open(1440, 900);
    await p.shot("home");
    expect(!(await p.run("[...document.querySelectorAll('#nav a')].some(a=>/shader/i.test(a.textContent))")), "Shaders is still in the navigation bar");
    await p.go("browse"); await p.shot("browse");
    const tiles = "[...document.querySelectorAll('.wall [data-name]')].map(e=>e.dataset.name)";
    const mixed = await p.run(tiles);
    expect(mixed.length === reg.total && new Set(mixed).size === reg.total, `Browse shows ${mixed.length} of ${reg.total}`);
    await p.run("[...document.querySelectorAll('.acts button, .bar button')].find(b=>b.textContent.trim()==='A to Z').click()"); await wait(400);
    const names = new Map(reg.items.map((i) => [i.name, i.title])), az = (await p.run(tiles)).map((n) => names.get(n));
    expect(az.every((t, i) => !i || az[i - 1].localeCompare(t) <= 0), "A to Z is not in order");
    const cats = [...new Set(reg.items.filter((i) => i.kind !== "foundation").map((i) => i.category))];
    for (const c of cats) { await p.go(`browse-${c}`, 120); expect(await p.run("document.querySelectorAll('.wall [data-name]').length") > 0, `browse-${c} is empty`); }
    await p.go("browse-billing"); await p.shot("category");
    await p.go("nowhere", 200); expect(/No page/.test(await p.run("document.querySelector('h1').textContent")), "a bad address has no Not found page"); await p.shot("missing");
  },
  async () => {
    const p = await open(1440, 900);
    await p.go("c-kanban", 2500);
    expect(/Blood/.test(await p.run("document.querySelector('#main').innerText")), "the Blood note is missing");
    await p.set("#size", 200); await p.shot("size-200");
    const sharp = await p.run("(()=>{const c=document.querySelector('#surface canvas'),b=c.getBoundingClientRect();return c.width/b.width})()");
    expect(sharp >= 0.99, `at 200% the canvas has only ${sharp.toFixed(2)} pixels for each screen pixel`);
    await p.go("c-spinning-cube", 2500);
    await p.set("#speed", 0); const a = await p.run(INK); await wait(500);
    expect(a === await p.run(INK), "speed 0 does not stop the cube");
    const [x, y] = await p.stage();
    await p.mouse("mousePressed", x, y); for (let i = 1; i < 7; i++) await p.mouse("mouseMoved", x + i * 18, y + i * 6); await p.mouse("mouseReleased", x + 108, y + 36); await wait(700);
    expect(a !== await p.run(INK), "dragging does not turn the cube");
    await p.click("#keep"); expect(await p.run("document.querySelector('#ask').open"), "saving does not ask first");
    expect(await p.run("localStorage.length") === 0, "something was stored before permission"); await p.shot("ask");
    await p.run("[...document.querySelectorAll('#ask button')].find(b=>b.value==='yes').click()"); await wait(300);
    await p.go("saved"); expect(await p.run("document.querySelectorAll('.wall [data-name]').length") === 1, "the saved item is not listed"); await p.shot("saved");
  },
  async () => {
    const p = await open(1440, 900);
    await p.go("c-black-hole", 2500); await p.shot("shader");
    const [x, y] = await p.stage(), before = await p.run("document.querySelector('#p1').textContent");
    await p.mouse("mousePressed", x, y); for (let i = 1; i < 7; i++) await p.mouse("mouseMoved", x + i * 30, y); await p.mouse("mouseReleased", x + 180, y); await wait(500);
    await p.mouse("mouseWheel", x, y, { button: "none", buttons: 0, deltaX: 0, deltaY: -300 }); await wait(500);
    const after = await p.run("document.querySelector('#p1').textContent");
    expect(/offset/.test(after) && after !== before, "dragging the black hole does not change its code"); await p.shot("shader-moved");
    fs.mkdirSync(path.join(root, ".cache"), { recursive: true }); fs.writeFileSync(path.join(root, ".cache/tuned.wgsl"), after);
    await p.go("playground", 2500); await p.shot("playground");
    for (const d of await p.run("import('./docs.js').then(m=>m.DOCS.map(d=>d.key))")) await p.go(`docs-${d}`, 150);
    await p.go("docs-using", 900); await p.shot("docs");
    await p.click("#find"); await p.set("#q", "'chart'"); expect(await p.run("document.querySelectorAll('#hits a').length") > 5, "search finds no charts"); await p.shot("search");
  },
  async () => {
    const p = await open(390, 844, true);
    await p.go("home"); await p.shot("phone-home");
    for (const h of ["browse", "browse-dashboards", "c-chat-thread", "c-sales-dashboard", "c-silk", "playground", "docs", "docs-using", "saved"]) { await p.go(h, 1800); await p.shot(`phone-${h}`); }
    const t = await open(820, 1100, true);
    for (const h of ["home", "browse", "c-calendar", "playground", "docs"]) await t.go(h, 900);
    await t.shot("tablet-docs");
  },
];
try { await Promise.all(jobs.map((j) => j().catch((e) => problems.push(e.message)))); }
finally { close(); server.kill(); }
console.log(problems.length ? problems.map((p) => `FAIL ${p}`).join("\n") : "Everything passed");
console.log(`${checks} checks, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
