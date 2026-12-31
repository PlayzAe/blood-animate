// Lays out component files: one statement a line, four spaces a level. Changes white space only, and checks that.
//   node scripts/format.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/components");
const OPEN = "{([", CLOSE = "})]";

/** Splits into brackets, line breaks and plain text. Strings (with their ${} parts) and comments stay whole. */
function lex(s) {
  const out = [];
  let text = "";
  const flush = () => { if (text) out.push({ t: "text", s: text }); text = ""; };
  for (let i = 0; i < s.length; ) {
    if (s.startsWith("//", i)) { const e = s.indexOf("\n", i); const j = e < 0 ? s.length : e; text += s.slice(i, j); i = j; continue; }
    if (s[i] === '"') {
      let j = i + 1;
      const skip = () => { // inside ${ }
        for (let d = 1; d; j++) { if (s[j] === '"') { j++; str(); j--; } else if (s[j] === "{") d++; else if (s[j] === "}") d--; }
      };
      const str = () => { for (; s[j] !== '"'; ) { if (s[j] === "\\") j += 2; else if (s[j] === "$" && s[j + 1] === "$") j += 2; else if (s[j] === "$" && s[j + 1] === "{") { j += 2; skip(); } else j++; } j++; };
      str();
      text += s.slice(i, j); i = j; continue;
    }
    if (OPEN.includes(s[i]) || CLOSE.includes(s[i])) { flush(); out.push({ t: OPEN.includes(s[i]) ? "open" : "close", s: s[i] }); i++; continue; }
    if (s[i] === "\n") { flush(); out.push({ t: "nl" }); i++; continue; }
    text += s[i++];
  }
  flush();
  return out;
}

export function format(src) {
  const cut = src.indexOf("\npub ") < 0 ? 0 : src.search(/^(pub|priv|\/\/\/|const|fn|struct|enum)/m);
  const head = src.slice(0, cut), toks = lex(src.slice(cut).replace(/\r/g, ""));
  const stack = [];
  toks.forEach((k, i) => { if (k.t === "open") stack.push(i); if (k.t === "close") { const o = stack.pop(); toks[o].end = i; } });
  const raw = (a, b) => toks.slice(a, b).map((k) => k.s ?? "\n").join("");
  for (const [i, k] of toks.entries()) {
    if (k.t !== "open") continue;
    const inner = raw(i + 1, k.end), closure = /^\s*(mut \w+(, \w+)?|\w+(, \w+)*) =>/.exec(inner);
    k.block = k.s === "{" && (inner.includes("\n") || (closure && inner.includes("mut ") && inner.length > 60));
    k.header = k.block && closure ? closure[0].trim() : "";
  }
  const lines = [];
  let line = "", depth = 0;
  const open = [];
  const push = () => { if (line.trim() || (lines.length && lines.at(-1).trim() && line === "blank")) lines.push(line.trimEnd()); line = ""; };
  const add = (s) => { if (!line) { s = s.trimStart(); if (!s) return; line = "    ".repeat(depth + open.filter((o) => !o.block && o.wrapped).length) + s; } else line += s; };
  for (let i = 0; i < toks.length; i++) {
    const k = toks[i];
    if (k.t === "nl") { const last = open.at(-1); if (last && !last.block) last.wrapped = true; const two = toks[i + 1]?.t === "nl" || (toks[i + 1]?.t === "text" && !toks[i + 1].s.trim() && toks[i + 2]?.t === "nl"); push(); if (two && !open.length && lines.at(-1) !== "") lines.push(""); }
    else if (k.t === "text") add(k.s);
    else if (k.t === "open") {
      add(k.s); open.push(k);
      if (k.block) {
        if (k.header) { add(` ${k.header}`); let left = k.header.replace(/\s/g, "").length; while (left) { const n = toks[i + 1]; if (n.t !== "text") break; const m = /^\s*(mut \w+(, \w+)?|\w+(, \w+)*) =>/.exec(n.s); n.s = n.s.slice(m[0].length); left = 0; } }
        push(); depth++;
      }
    } else {
      const o = open.pop();
      if (o.block) { push(); depth--; }
      add(k.s);
    }
  }
  push();
  return head + lines.join("\n").trim() + "\n";
}

const same = (s) => s.replace(/\s+/g, "");
let changed = 0;
for (const dir of fs.readdirSync(root)) for (const f of fs.readdirSync(path.join(root, dir))) {
  const file = path.join(root, dir, f), before = fs.readFileSync(file, "utf8"), after = format(before);
  if (same(before) !== same(after)) throw new Error(`${f}: formatting would change the code`);
  if (before !== after) { fs.writeFileSync(file, after); changed++; }
}
console.log(`${changed} files laid out`);
