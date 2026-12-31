// Proves that every component moves: by itself, or when pointed at, pressed or dragged. Watches real pixels.
//   node scripts/check-motion.mjs [name ...]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { launch } from "./chrome.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const only = process.argv.slice(2);
const items = JSON.parse(fs.readFileSync(path.join(root, "registry.json"), "utf8")).items.filter((i) => i.kind === "component" && (!only.length || only.includes(i.name)));
const port = 4198;
const server = spawn(process.execPath, [path.join(root, "scripts/dev.mjs"), String(port)], { stdio: ["ignore", "pipe", "inherit"] });
await new Promise((ok) => server.stdout.once("data", ok));
const broken = [];
const { send, wait, close } = await launch((m) => broken.push(m));
const PAGE = `<!doctype html><style>html,body{margin:0;overflow:hidden}#surface{position:absolute;inset:0;width:100vw;height:100vh}</style><div id="surface" data-height="auto"><canvas id="back"></canvas><canvas id="labels"></canvas><div id="access"></div></div>`;
const queue = [...items], still = [], alone = [];
async function tab() {
  const { targetId } = await send("Target.createTarget", { url: "about:blank", newWindow: true });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const on = (m, p) => send(m, p, sessionId);
  const run = async (expression) => { const r = await on("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
  await on("Runtime.enable");
  await on("Page.navigate", { url: `http://127.0.0.1:${port}/llms.txt` });
  await wait(300);
  await run(`document.documentElement.innerHTML=${JSON.stringify(PAGE)};import("/blood-host/host.js").then(m=>m.start({captureScroll:false,wasm:"/surface.wasm"})).then(h=>{window.h=h})`);
  await run(`window.ink=()=>{const c=document.createElement("canvas");c.width=c.height=160;const g=c.getContext("2d",{willReadFrequently:true});for(const s of document.querySelectorAll("canvas"))g.drawImage(s,0,0,160,160);const d=g.getImageData(0,0,160,160).data;let a=7;for(let i=0;i<d.length;i++)a=(Math.imul(a,31)+(d[i]>>2))|0;return a}`);
  const mouse = (type, x, y, buttons = 0) => on("Input.dispatchMouseEvent", { type, x, y, button: buttons || type === "mouseReleased" ? "left" : "none", buttons, clickCount: 1 });
  for (let it; (it = queue.shift()); ) {
    const [w, h] = it.wide ? [800, 575] : [480, 345];
    await on("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await mouse("mouseMoved", 2, 2);
    await run(`h.setTheme(${!it.light});h.setRoute(${it.demo});h.resize()`);
    await wait(160);
    const first = await run("ink()"); await wait(1300);
    const rest = await run("ink()"); await wait(400);
    if (first !== rest || rest !== (await run("ink()"))) { alone.push(it.name); continue; }
    let moved = false;
    const controls = await run(`[...document.querySelectorAll("#access *")].map(e=>e.getBoundingClientRect()).filter(b=>b.width>4&&b.width<innerWidth&&b.height>4).map(b=>[b.x+b.width/2,b.y+b.height/2])`);
    const spots = [...controls.slice(-6), ...[[.5, .5], [.4, .5], [.6, .5], [.5, .4], [.5, .62], [.3, .5], [.7, .5], [.35, .35], [.65, .65]].map(([x, y]) => [w * x, h * y])];
    for (const [x, y] of spots) {
      await mouse("mouseMoved", x, y); await mouse("mousePressed", x, y, 1); await mouse("mouseMoved", x + 22, y + 9, 1); await mouse("mouseReleased", x + 22, y + 9);
      await wait(180);
      if (rest !== (await run("ink()"))) { moved = true; break; }
    }
    if (!moved) still.push(it.name);
  }
}
try { await Promise.all(Array.from({ length: Math.min(10, items.length) }, () => tab().catch((e) => broken.push(e.message)))); }
finally { close(); server.kill(); }
console.log(`${items.length} components: ${alone.length} move by themselves, ${items.length - alone.length - still.length} respond to the pointer`);
if (still.length) console.log(`FAIL no movement: ${still.join(", ")}`);
if (broken.length) console.log(`FAIL ${[...new Set(broken)].join("\n")}`);
process.exit(still.length || broken.length ? 1 : 0);
