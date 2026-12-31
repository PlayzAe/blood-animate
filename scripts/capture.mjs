// Photographs every component exactly as the compiled Wasm draws it.
//   node scripts/capture.mjs [name ...]   writes site/shots/<name>.webp
// Needs Chrome. Set CHROME to its path if it is not in the usual place.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launch } from "./chrome.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = path.join(root, "site");
const reg = JSON.parse(fs.readFileSync(path.join(site, "registry.json"), "utf8"));
const only = process.argv.slice(2);
const items = reg.items.filter((i) => i.kind !== "foundation" && (!only.length || only.includes(i.name)));
// Every shot is 960x690 pixels. Wide components get a larger stage at a lower scale.
const stage = (it) => (it.small ? { width: 320, height: 230, deviceScaleFactor: 3 } : it.wide ? { width: 800, height: 575, deviceScaleFactor: 1.2 } : { width: 480, height: 345, deviceScaleFactor: 2 });
const PAGE = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="./fonts/fonts.css"><style>html,body{margin:0;overflow:hidden;background:#0f0f11}#surface,#gpu{position:absolute;inset:0;width:100vw;height:100vh}#gpu{display:none}</style>
<div id="surface" data-height="auto"><canvas id="back"></canvas><canvas id="labels"></canvas><div id="access"></div></div><canvas id="gpu" width="960" height="690"></canvas>
<script type="module">import { start } from "./blood-host/host.js"; import { runShader } from "./shader.js";
try { const h = await start({ captureScroll: false }); let stop; window.show = async (it) => { stop?.(); stop = null; const g = document.getElementById("gpu"); g.style.display = it.kind === "shader" ? "block" : "none";
if (it.kind === "shader") { stop = await runShader(g, await (await fetch("./sources/" + it.files[0] + ".txt")).text()); } else { h.setTheme(!it.light); h.setAccent(it.accent ?? 0); h.setRoute(it.demo); } }; window.ready = "ok " + h.kind; } catch (e) { window.ready = "error " + e.stack; }</script>`;
const TYPES = { ".js": "text/javascript", ".wasm": "application/wasm", ".json": "application/json", ".html": "text/html", ".css": "text/css", ".woff2": "font/woff2" };
const server = http.createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (p === "/capture") return r.writeHead(200, { "content-type": "text/html" }).end(PAGE);
  const f = path.join(site, p);
  if (!f.startsWith(site) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { "content-type": TYPES[path.extname(f)] ?? "text/plain" }).end(fs.readFileSync(f));
}).listen(0, "127.0.0.1");
await new Promise((ok) => server.once("listening", ok));

const { send, wait, close } = await launch();
fs.mkdirSync(path.join(site, "shots"), { recursive: true });
let failed = 0;
const queue = [...items];

async function tab(first) {
  const { targetId } = await send("Target.createTarget", { url: "about:blank", newWindow: true });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const run = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await send("Runtime.enable", {}, sessionId);
  await send("Emulation.setDeviceMetricsOverride", { ...stage({}), mobile: false }, sessionId);
  await send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/capture` }, sessionId);
  let ready; for (let i = 0; i < 100 && !ready; i++) { await wait(100); ready = await run("window.ready"); }
  if (!ready?.startsWith("ok")) throw new Error(ready ?? "page never loaded");
  if (first) console.log("renderer:", ready);
  for (let it; (it = queue.shift()); ) {
    try {
      await send("Emulation.setDeviceMetricsOverride", { ...stage(it), mobile: false }, sessionId);
      await run(`show(${JSON.stringify(it)})`);
      await wait(it.kind === "shader" ? 700 : 1700);
      const { data } = await Promise.race([send("Page.captureScreenshot", { format: "webp", quality: 84 }, sessionId), wait(15000).then(() => { throw new Error("no picture after 15 seconds"); })]);
      fs.writeFileSync(path.join(site, "shots", `${it.name}.webp`), Buffer.from(data, "base64"));
      if (await run("document.getElementById('error')?.textContent")) throw new Error("surface stopped");
    } catch (e) { failed++; console.error(`${it.name}: ${e.message.split("\n")[0]}`); }
  }
}
try {
  await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].slice(0, items.length).map((n) => tab(n === 0)));
  console.log(`${items.length - failed} captured, ${failed} failed`);
} finally { close(); server.close(); }
process.exit(failed ? 1 : 0);
