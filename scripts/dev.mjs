// Serves the site and reloads open pages when a file in site/ changes.
//   node scripts/dev.mjs [port]
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "site");
const port = Number(process.argv[2] ?? process.env.PORT ?? 4180);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
let version = Date.now(), timer;
fs.watch(site, { recursive: true }, (_, name) => { // Windows also reports files that were only read, so look at when it was really written.
  if (!name || String(name).startsWith("shots")) return; try { const f = fs.statSync(path.join(site, String(name))); if (f.isDirectory() || Date.now() - f.mtimeMs > 5000) return; } catch { /* deleted */ } clearTimeout(timer); timer = setTimeout(() => version++, 500); });
// Pages poll. A held-open stream would use up the browser's six connections once seven tabs are open.
const RELOAD = `<script>let seen;setInterval(async()=>{try{const v=await(await fetch("/__version")).text();if(seen&&v!==seen)location.reload();seen=v}catch{}},1000)</script></body>`;
http.createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (p === "/__version") return r.writeHead(200, { "cache-control": "no-store" }).end(String(version));
  const file = path.join(site, p.endsWith("/") ? p + "index.html" : p);
  if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return r.writeHead(404).end("Not found");
  let body = fs.readFileSync(file);
  if (file.endsWith("index.html")) body = body.toString().replace("</body>", RELOAD);
  r.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "text/plain; charset=utf-8", "cache-control": "no-store" }).end(body);
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
