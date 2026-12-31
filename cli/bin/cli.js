#!/usr/bin/env node
// Copies Blood Animate source files into a Blood project. Everything ships in this package, so it works offline.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const { name: cmdName, displayName, blood, total, items } = JSON.parse(fs.readFileSync(path.join(root, "registry.json"), "utf8"));
const byName = new Map(items.map((i) => [i.name, i]));
// `ui` opens native windows, so Blood makes the developer approve it by name. This tool only prints the commands.
const NEEDS = [["ui", "blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb"], ["motion", "blood pkg add motion"]];

const HELP = `${displayName}: ${total} animated components and shaders for Blood v${blood}

  npx ${cmdName} init                 copy the theme and helpers
  npx ${cmdName} add <name> [name..]  copy components with everything they need
  npx ${cmdName} list [word]          print names, filtered by a word

  --out <dir>   project folder (default: the one you are in)
  --force       replace files that already exist`;

/** The closest name to a mistyped one, or undefined when nothing is near. */
function nearest(word) {
  const distance = (a, b) => {
    let row = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
      row = next;
    }
    return row[b.length];
  };
  const [best] = items.map((i) => [i.name.includes(word) ? 0 : distance(word, i.name), i.name]).sort((a, b) => a[0] - b[0]);
  return best[0] <= 3 ? best[1] : undefined;
}

function parse(argv) {
  const opts = { words: [], out: process.cwd(), force: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--force") opts.force = true;
    else if (a === "--out") {
      if (!argv[i + 1] || argv[i + 1].startsWith("--")) throw new Error("--out needs a folder.");
      opts.out = path.resolve(argv[++i]);
    } else if (a.startsWith("-") && !["-h", "--help"].includes(a)) throw new Error(`Unknown option ${a}.\n\n${HELP}`);
    else opts.words.push(a);
  }
  return opts;
}

function collect(names) {
  const found = new Set();
  const visit = (n) => {
    const item = byName.get(n);
    if (!item) {
      const near = nearest(n);
      throw new Error(`There is no "${n}".${near ? ` Did you mean "${near}"?` : ""} Run "npx ${cmdName} list" to see every name.`);
    }
    if (found.has(item)) return;
    item.deps.forEach(visit);
    found.add(item);
  };
  names.forEach(visit);
  return [...found];
}

function copy(names, { out, force }) {
  const list = collect(names);
  const manifest = path.join(out, "package.blood");
  if (!fs.existsSync(manifest)) throw new Error(`${out} is not a Blood project: it has no package.blood.\nRun this inside your project, or point to it with --out.`);
  let kept = 0;
  for (const file of list.flatMap((i) => i.files)) {
    const dest = path.join(out, file), body = fs.readFileSync(path.join(root, file));
    if (fs.existsSync(dest) && !force) {
      if (!fs.readFileSync(dest).equals(body)) { kept++; console.log(`  kept  ${file} (yours is different)`); } else console.log(`  same  ${file}`);
      continue;
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, body);
    console.log(`  added ${file}`);
  }
  if (kept) console.log(`\n${kept} file${kept > 1 ? "s were" : " was"} left alone. Use --force to replace.`);
  const text = fs.readFileSync(manifest, "utf8");
  const missing = list.some((i) => i.kind !== "shader") ? NEEDS.filter(([d]) => !new RegExp(`name:\\s*"${d}"`).test(text)) : [];
  if (missing.length) console.log(`\nThis project does not use ${missing.map(([d]) => d).join(" and ")} yet. Components need ${missing.length > 1 ? "them" : "it"}, so run:\n\n${missing.map(([, c]) => `  ${c}`).join("\n")}`);
}

try {
  const [cmd = "help", ...rest] = process.argv.slice(2);
  if (["help", "-h", "--help"].includes(cmd)) console.log(HELP);
  else {
    const opts = parse(rest);
    if (cmd === "list") {
      const word = opts.words.join(" ").toLowerCase();
      const hits = items.filter((i) => i.kind !== "foundation" && `${i.name} ${i.title} ${i.category} ${i.description}`.toLowerCase().includes(word));
      console.log(hits.map((i) => `${i.name.padEnd(24)}${i.category.padEnd(13)}${i.description}`).join("\n") || `Nothing matches "${word}".`);
    } else if (cmd === "init") copy(["base"], opts);
    else if (cmd === "add") {
      if (!opts.words.length) throw new Error(`Name at least one component, for example: npx ${cmdName} add dock`);
      copy(opts.words, opts);
    } else throw new Error(`Unknown command "${cmd}".\n\n${HELP}`);
  }
} catch (e) {
  console.error(`Error: ${e.message}`);
  process.exit(1);
}
