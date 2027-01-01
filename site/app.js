import { start } from "./blood-host/host.js";
import { readParams, runShader } from "./shader.js";
import { DOCS } from "./docs.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const icon = (n) => `<svg aria-hidden="true" class="i"><use href="#i-${n}"/></svg>`;
// Nothing is written to this browser until the visitor says yes.
let allowed = (() => { try { return localStorage.getItem("blood-animate-ok") === "yes"; } catch { return false; } })();
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { if (!allowed) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } } };

/** Sidebar groups. Each section is [title, one line, icon path on a 24 grid]. */
const GROUPS = {
  Screens: {
    ai: ["AI chats", "Prompts, threads, tool calls and voice.", "M4 5h16v11H10l-5 4v-4H4zM12 8v5M9.500 10.500h5"], billing: ["Billing", "Plans, cards, invoices and receipts.", "M3 6h18v12H3zM3 10h18M6.500 14.500h4"],
    dashboards: ["Dashboards", "Whole panels with live figures.", "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z"], "date-time": ["Calendars and time", "Calendars, clocks, timers and schedules.", "M4 6h16v14H4zM4 10.500h16M8 3.500V7M16 3.500V7"],
    editors: ["Editors", "Code, text, images and files.", "m4 20 1-4.500L16 4.500 19.500 8 8.500 19zM13.500 7 17 10.500"], media: ["Media players", "Music, video and sound.", "M4 5h16v14H4zM10 9l5 3-5 3z"],
    messages: ["Messages", "Inboxes, comments and notifications.", "M3 6h18v12H3zM3 6l9 7 9-7"], profiles: ["Profiles", "People, teams, avatars and badges.", "M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8M4 21q0-7 8-7t8 7"],
    settings: ["Settings", "Preferences, permissions and sharing.", "M4 7h16M4 17h16M9 4.500v5M15 14.500v5"], shopping: ["Shopping", "Carts, products and checkout.", "M3 4h3l2 11h10.500l2-8H6.600M9 19.500h.1M17 19.500h.1"],
    "sign-in": ["Sign in", "Log in, sign up and verification.", "M14 4h6v16h-6M4 12h11M11 8l4 4-4 4"], tasks: ["Tasks", "Boards, checklists and progress.", "M4 6l1.500 1.500L8 5M4 12l1.500 1.500L8 11M4 18l1.500 1.500L8 17M12 6h8M12 12h8M12 18h8"],
  },
  Parts: {
    buttons: ["Buttons", "Springs on every press, hover and drag.", "M7 8h10a4 4 0 0 1 0 8H7a4 4 0 0 1 0-8M9 12h6"], cards: ["Cards", "Surfaces that tilt, flip, expand and light up.", "M8 4h12v12H8zM4 8v12h12"],
    charts: ["Charts", "Drawn with Blood strokes, moved by springs.", "M4 4v16h16M8 16v-4M12.500 16V7M17 16v-6"], color: ["Colour", "Pickers, swatches and contrast tools.", "M12 3a9 9 0 1 0 0 18c3 0 1-3.500 3-4.500s6 .5 6-4.500a9 9 0 0 0-9-9M7.500 11h.1M10 7.500h.1M15 7.500h.1"],
    data: ["Tables and lists", "Tables, lists, trees and feeds.", "M4 5h16v14H4zM4 10h16M4 14.500h16M10 5v14"], games: ["Games and toys", "Small things to play with.", "M7 8h10q4 0 4 5t-3 5q-2 0-3-3H9q-1 3-3 3-3 0-3-5t4-5M8 11v3M6.500 12.500h3M16 12h.1"],
    imgui: ["ImGui menus", "Mod menus, overlays and debug windows.", "M3 5h18v14H3zM3 9h18M6.500 12.500h5M6.500 15.500h8M17 12.500h.1M17 15.500h.1"], inputs: ["Inputs", "Fields, search, selects and uploads.", "M3 8h18v8H3zM7 10.500v3"], keyboards: ["Keyboards", "Full keyboards, pads and shortcuts.", "M3 7h18v11H3zM6.500 10.500h.1M10 10.500h.1M14 10.500h.1M17.500 10.500h.1M8 14.500h8"],
    loaders: ["Loaders", "Spinners, progress and empty states.", "M12 3v4M12 17v4M3 12h4M17 12h4M5.600 5.600l2.800 2.800M15.600 15.600l2.800 2.800"], menus: ["Menus", "Dropdowns, palettes and radial menus.", "M4 7h16M4 12h16M4 17h10"],
    navigation: ["Navigation", "Bars, tabs, docks and sidebars.", "M3 5h18v14H3zM9 5v14"], overlays: ["Dialogs and overlays", "Dialogs, sheets, tooltips and toasts.", "M4 8h11v11H4zM9 8V4h11v11h-5"],
    sliders: ["Sliders and dials", "Drag, turn and scrub.", "M4 12h16M12 8.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7"], toggles: ["Toggles and choices", "Switches, checkboxes and radios.", "M8 7h8a5 5 0 0 1 0 10H8A5 5 0 0 1 8 7M16 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4"],
  },
  Effects: {
    glass: ["Glass", "Panels that bend what is behind them.", "M6 3h12l-2 18H8zM7 10h10"], light: ["Light", "Beams, shadows and lamps you can move.", "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11v1.500h7V14A6 6 0 0 0 12 3"], parallax: ["Parallax", "Depth that shifts with your point of view.", "M3 17l6-7 4 4 3-3 5 6zM3 21h18M15 6h.1"], particles: ["Particles", "Dots that gather, scatter and answer you.", "M12 5h.1M6 9h.1M18 9h.1M9 13h.1M15 13h.1M12 18h.1M5 16h.1M19 16h.1"],
    "3d": ["3D", "Drag to turn, scroll to zoom.", "m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"], cursors: ["Cursor effects", "Things that follow the pointer.", "m5 4 14 6-6 2.500L10.500 19z"],
    text: ["Text", "Type that reveals, rolls and rearranges.", "M5 7V5h14v2M12 5v14M9 19h6"], shaders: ["Shaders", "WGSL files with live controls.", "M3 9q4.500-5 9 0t9 0M3 15q4.500-5 9 0t9 0"],
  },
};
const CATS = Object.assign({}, ...Object.values(GROUPS));
/** The photograph that stands for a section on the front page. */
const COVER = { ai: "prompt-composer", billing: "credit-card", dashboards: "fitness-dashboard", "date-time": "analog-clock", editors: "pen-tool", media: "music-player", messages: "activity-feed", profiles: "leaderboard", tasks: "kanban", buttons: "magnetic-button", cards: "tilt-card", charts: "radar-chart", data: "tree-view", games: "rubik", imgui: "mod-menu", inputs: "otp-code", keyboards: "light-keyboard", navigation: "dock", "3d": "dotted-globe", glass: "glass-dock", light: "prism", parallax: "view-room", particles: "wisp", shaders: "black-hole", toggles: "theme-toggle" };
const ACCENTS = [["Blood red", "#e5202b", "#fff"], ["Shu vermilion", "#f0532c", "#1c0803"], ["Yamabuki gold", "#f3aa36", "#1c1003"], ["Matcha green", "#9dbb5c", "#0f1603"], ["Ai blue", "#0079ea", "#fff"], ["Sakura pink", "#ee83a1", "#22060e"]];

let reg, items = [], byName = new Map();
const saved = new Set(store.get("blood-animate-saved", []));
const isShader = (it) => it.kind === "shader";
const list = (cat) => items.filter((i) => !cat || i.category === cat);
const sources = new Map();
const source = (f) => { if (!sources.has(f)) sources.set(f, fetch(`./sources/${f}.txt`).then((r) => { if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`); return r.text(); })); return sources.get(f); };

function say(text) { const t = $("#say"); t.textContent = text; t.classList.add("on"); clearTimeout(say.t); say.t = setTimeout(() => t.classList.remove("on"), 1800); }
async function copy(text, what) { try { await navigator.clipboard.writeText(text); say(`${what} copied`); } catch { say("Your browser blocked copying"); } }

/* ---------- The live Blood surface ---------- */
const surface = $("#surface");
let host, hostReady, stopShader = null, liveTile = null;
const boot = () => (hostReady ??= start({ captureScroll: false }).then((h) => (host = h)));

/** Scales the surface. Blood draws at the final size, so it stays sharp. Wide components shrink to fit narrow stages. */
function fit(el, it, size = 1) {
  const k = size * Math.min(1, el.clientWidth / (it.wide ? 720 : 440) || 1);
  surface.style.cssText = k === 1 ? "" : `width:${100 / k}%;height:${100 / k}%;transform:scale(${k});transform-origin:0 0`;
  host?.setZoom(k);
}
/** A picture that is not there yet shows as an empty tile, not as a broken one, and is asked for again. */
document.addEventListener("error", (e) => { const i = e.target; if (i.tagName !== "IMG" || !i.src.includes("/shots/")) return; i.style.visibility = "hidden"; i.tries = (i.tries ?? 0) + 1; if (i.tries < 20) setTimeout(() => { i.src = i.src.split("?")[0] + `?${i.tries}`; }, 6000); }, true);
document.addEventListener("load", (e) => { if (e.target.tries) e.target.style.visibility = ""; }, true);
/** The preview last pressed. Until a preview is pressed the wheel belongs to the page, so scrolling past one never stops. */
let wheelIn = null;
addEventListener("pointerdown", (e) => { wheelIn = e.target.closest?.(".stage, .live") ?? null; }, true);
document.addEventListener("pointerout", (e) => { if (wheelIn && !e.buttons && !wheelIn.contains(e.relatedTarget)) wheelIn = null; }, true);
addEventListener("wheel", (e) => { const box = e.target.closest?.(".stage, .live"); if (box && box !== wheelIn) e.stopPropagation(); }, { capture: true, passive: true });
/** Physical keys, as the codes `base.key_code` gives in Blood. */
const KEYS = Object.assign({ ArrowLeft: 1, ArrowRight: 2, ArrowUp: 3, ArrowDown: 4, Insert: 5, Home: 6, PageUp: 7, Backspace: 8, Tab: 9, End: 11, PageDown: 12, Enter: 13, ShiftLeft: 14, ShiftRight: 15, ControlLeft: 16, ControlRight: 17, AltLeft: 18, AltRight: 19, MetaLeft: 20, MetaRight: 21, CapsLock: 22, ContextMenu: 23, Escape: 27, Space: 32, Delete: 127, Backquote: 96, Minus: 45, Equal: 61, BracketLeft: 91, BracketRight: 93, Backslash: 92, Semicolon: 59, Quote: 39, Comma: 44, Period: 46, Slash: 47 },
  Object.fromEntries([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((c) => [`Key${c}`, c.charCodeAt(0)])), Object.fromEntries([..."0123456789"].map((c) => [`Digit${c}`, c.charCodeAt(0)])), Object.fromEntries([...Array(12)].map((_, i) => [`F${i + 1}`, 97 + i])));
let keyed = false;
/** While a keyboard is on show, real keys drive it. Browser shortcuts such as Ctrl R still work. */
function onRealKey(e) {
  const code = KEYS[e.code];
  if (!keyed || !code || dialog.open || e.target.closest?.("input, textarea, select")) return;
  const down = e.type === "keydown";
  if (down && !e.ctrlKey && !e.metaKey && !["F5", "F11", "F12"].includes(e.code)) e.preventDefault();
  if (!e.repeat) host?.press(code, down);
}
addEventListener("keydown", onRealKey, true);
addEventListener("keyup", onRealKey, true);
addEventListener("blur", () => { if (keyed) for (const c of Object.values(KEYS)) host?.press(c, false); });

/** What the page itself keeps on the surface. A hovered tile borrows it and this puts it back. */
let resident = null;
/** Moves the one Blood surface into `el` and shows a component on it. */
async function showBlood(el, it, look) {
  el.append(surface);
  surface.hidden = false;
  await boot();
  if (surface.parentNode !== el) return;
  host.setTheme(!look.light);
  host.setAccent(look.accent);
  host.setRoute(it.demo);
  // Once pressed, anything that scrolls or zooms keeps the wheel until the pointer leaves it.
  keyed = !!it.keys && !look.quiet;
  host.setCapture(!!it.wheel && !look.quiet, keyed);
  fit(el, it, look.size);
  host.resize();
}
async function showShader(el, it, params) {
  const c = document.createElement("canvas");
  c.className = "gl";
  el.append(c);
  const box = el.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = Math.max(1, Math.round(box.width * dpr)); c.height = Math.max(1, Math.round(box.height * dpr));
  const pointer = { x: 0.5, y: 0.5 };
  el.onpointermove = (e) => { const b = el.getBoundingClientRect(); pointer.x = (e.clientX - b.left) / b.width; pointer.y = (e.clientY - b.top) / b.height; };
  const src = await source(it.files[0]);
  const stop = await runShader(c, src, params ?? readParams(src), pointer);
  if (!c.isConnected) stop();
  return () => { stop(); c.remove(); };
}

function endLiveTile() {
  if (!liveTile) return;
  const t = liveTile;
  liveTile = null;
  t.stop?.();
  const had = t.box.contains(surface);
  if (had) { surface.hidden = true; document.body.append(surface); }
  t.box.remove();
  if (had) resident?.();
}
/** Pointing at a tile runs the real thing in place of its photograph. */
async function runTile(tile) {
  if (liveTile?.tile === tile) return;
  endLiveTile();
  const it = byName.get(tile.dataset.name);
  const box = document.createElement("div");
  box.className = "live";
  box.setAttribute("aria-hidden", "true");
  const me = (liveTile = { tile, box });
  const shot = $(".shot", tile);
  shot.append(box);
  try {
    if (isShader(it)) { const stop = await showShader(box, it); if (liveTile === me) me.stop = stop; else stop(); return; }
    // Lay out at the size the photograph was taken, then scale to match, so nothing jumps.
    const [w, h] = it.wide ? [800, 575] : it.small ? [320, 230] : [480, 345];
    const k = Math.min(shot.clientWidth / w, shot.clientHeight / h);
    const inner = document.createElement("div");
    inner.style.cssText = `position:absolute;left:50%;top:50%;width:${w}px;height:${h}px;transform:translate(-50%,-50%) scale(${k})`;
    box.append(inner);
    await showBlood(inner, it, { light: !!it.light, accent: store.get("blood-animate-theme", null) === null && !themed ? it.accent ?? 0 : theme, quiet: true });
    if (liveTile !== me && surface.parentNode === inner) { surface.hidden = true; document.body.append(surface); }
  } catch (e) { console.warn(e.message); if (liveTile === me) endLiveTile(); }
}
let hoverTimer;
document.addEventListener("pointerover", (e) => {
  if (e.pointerType === "touch") return;
  const tile = e.target.closest?.(".tile");
  clearTimeout(hoverTimer);
  if (tile) hoverTimer = setTimeout(() => runTile(tile), 90);
  else if (liveTile) hoverTimer = setTimeout(endLiveTile, 160);
});
document.addEventListener("click", (e) => { const t = e.target.closest(".tile"); if (t && !e.target.closest("a, .live #access button")) location.hash = `#c-${t.dataset.name}`; });

/* ---------- Pieces ---------- */
const tile = (it, a = 1.39) => it ? `<figure class="tile ${isShader(it) ? "fill" : it.light ? "light" : ""}" data-name="${it.name}"><div class="shot" style="--a:${a}"><img src="./shots/${it.name}.webp" alt="" loading="lazy" width="960" height="690"></div><figcaption><a href="#c-${it.name}">${esc(it.title)}</a><small>${CATS[it.category][0]}</small></figcaption></figure>` : "";
const cmd = (t) => `<div class="cmd"><span>${esc(t)}</span><button type="button" class="icon" data-copy="${esc(t)}" data-what="Command" aria-label="Copy command">${icon("copy")}</button></div>`;
const dots = (on) => `<div class="dots" role="group" aria-label="Accent colour">${ACCENTS.map(([n, c], i) => `<button type="button" data-accent="${i}" aria-label="${n}" aria-pressed="${i === on}"><span style="background:${c}"></span></button>`).join("")}</div>`;
/** Shapes that suit each kind: wide things stay wide, pictures and small parts may stand tall. */
const shape = (it, i) => it.wide ? 1.39 : isShader(it) ? [0.8, 1.39, 1, 1.2][i % 4] : it.small ? [1.39, 1.1][i % 2] : [1.2, 1.39, 1.02][i % 3];
/** Fills `el` with columns. Each tile goes to the column that is shortest so far. */
function wall(el, l, even = false) {
  // A sorted wall reads left to right, so it is a plain grid.
  el.classList.toggle("even", even);
  if (even) { wall.again = null; el.innerHTML = l.map((it) => tile(it)).join(""); return; }
  const n = Math.max(innerWidth < 520 ? 1 : 2, Math.min(5, Math.floor(el.clientWidth / 300))), cols = Array.from({ length: n }, () => ({ h: 0, t: "" }));
  l.forEach((it, i) => { const c = cols.reduce((a, b) => (b.h < a.h - 0.01 ? b : a)), a = shape(it, i); c.h += 1 / a + 0.2; c.t += tile(it, a); });
  el.innerHTML = cols.map((c) => `<div>${c.t}</div>`).join("");
  el.dataset.n = n;
  wall.again = () => { if (el.isConnected && Math.max(innerWidth < 520 ? 1 : 2, Math.min(5, Math.floor(el.clientWidth / 300))) !== +el.dataset.n) { endLiveTile(); wall(el, l); } };
}
addEventListener("resize", () => wall.again?.());
/** One from each category in turn, shaders spread between, so the first screen shows the range. */
function mixed() {
  const groups = Object.keys(CATS).map((c) => list(c)).filter((g) => g.length), out = [];
  for (let i = 0; out.length < items.length; i++) for (const g of groups) if (g[i]) out.push(g[i]);
  return out;
}
function paintCode(src) {
  return esc(src).replace(/(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*?"|&quot;.*?&quot;)|\b(pub|fn|let|var|if|else|for|in|match|struct|enum|return|mut|move|while|priv|namespace|is|true|false)\b|\b(\d[\d_.]*(?:u32|u64|i64|f32)?|0x[0-9A-Fa-f]+(?:u32)?)\b/g,
    (m, c, s, k, n) => (c ? `<span class="c">${c}</span>` : s ? `<span class="s">${s}</span>` : k ? `<span class="k">${k}</span>` : `<span class="n">${n}</span>`));
}

/* ---------- Pages ---------- */
const howNote = (it) => `<aside class="how"><p><b>${it.kind === "shader" ? "This is the .wgsl file itself." : "This is Blood. No React, no video."}</b> ${it.kind === "shader" ? "Blood's shader package reads this file as it is. Here, your browser runs the same file on the graphics card with WebGPU, using the helpers that ship with Blood." : "The file under Code was compiled to WebAssembly with Blood's own compiler. Each frame it works out every shape and letter, and this page paints them on a canvas. In a desktop app, Blood paints the same shapes on the graphics card."}</p><p>Copy it, put it in your project and it runs there too. <a href="#docs-using">How to use it</a></p></aside>`;

const railHtml = (cat) => `<nav class="rail" aria-label="Sections"><a href="#browse" ${cat ? "" : 'aria-current="page"'}><svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg><span>Everything</span><small>${items.length}</small></a>${Object.entries(GROUPS).map(([g, cs]) => `<h2>${g}</h2>${Object.entries(cs).filter(([c]) => list(c).length).map(([c, [n, , p]]) => `<a href="#${c === "shaders" ? "shaders" : "browse-" + c}" ${c === cat ? 'aria-current="page"' : ""}><svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="${p}"/></svg><span>${n}</span><small>${list(c).length}</small></a>`).join("")}`).join("")}</nav>`;

const main = $("#main");
let leave = null;
const pages = {
  home() {
    const show = [["wisp", "Wisp"], ["rubik", "Puzzle cube"], ["prompt-composer", "Prompt composer"], ["light-keyboard", "Keyboard"], ["particle-shapes", "Particles"], ["credit-card", "Credit card"], ["dock", "Dock"]].map(([n, t]) => [byName.get(n), t]).filter((x) => x[0]);
    const rooms = Object.entries(CATS).filter(([c]) => list(c).length);
    main.innerHTML = `<section class="hero"><h1>Motion for Blood apps</h1><p>${reg.total} animated components and shaders, written in Blood. Copy one file into your project and it is yours to change.</p><div class="acts"><a class="btn pale tall" href="#browse">Browse everything</a>${cmd(`npx ${reg.name} add dock`)}</div></section>
      <section class="show" aria-label="Try one"><div class="stage"></div><a class="btn" id="open">Get the code</a><div class="seg" role="group" aria-label="Component on show">${show.map(([it, t], i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${t}</button>`).join("")}</div></section>
      <section class="part"><header><div><h2>Find your part</h2><p>${rooms.length} sections. Point at any tile in them and it runs.</p></div><a class="btn" href="#browse">See all ${items.length}</a></header>
        <div class="rooms">${rooms.map(([c, [t, d]]) => { const l = list(c), p = [byName.get(COVER[c]) ?? l[0], l[Math.floor(l.length / 2)]]; return `<a class="room" href="#browse-${c}"><span>${p.map((i) => `<img src="./shots/${i.name}.webp" alt="" loading="lazy">`).join("")}</span><b>${t}<small>${l.length}</small></b><p>${d}</p></a>`; }).join("")}</div></section>
      <section class="part"><header><div><h2>Made of dots, and awake</h2><p>Move through them, press them, shake them. Thousands of particles, worked out by Blood on every frame.</p></div><a class="btn" href="#browse-particles">All ${list("particles").length} particle pieces</a></header>
        <div class="strip" tabindex="0" aria-label="Particles">${list("particles").map((it) => tile(it, 1.1)).join("")}</div></section>
      <section class="part"><header><div><h2>Shaders you can steer</h2><p>Drag to move, scroll to zoom, slow them to a stop. Your settings are written into the file you copy.</p></div><a class="btn" href="#browse-shaders">All ${list("shaders").length} shaders</a></header>
        <div class="strip" tabindex="0" aria-label="Shaders">${["black-hole", "silk", "kaleidoscope", "sunset-dunes", "stained-glass", "galaxy-spiral", "truchet-weave", "sumi-circle"].map((n) => tile(byName.get(n), 1.1)).join("")}</div></section>
      <section class="part"><header><div><h2>What you see is the file you get</h2><p>The site compiles this file to WebAssembly to draw the picture beside it, so the two cannot drift apart.</p></div><a class="btn" href="#docs-install">How to install</a></header>
        <div class="proof"><pre class="code" tabindex="0" aria-label="Source of magnetic button"></pre>${tile(byName.get("magnetic-button")).replace(/<figcaption>.*<\/figcaption>/, "")}</div></section>`;
    source("src/components/buttons/magnetic-button.blood").then((t) => { const p = $(".proof pre"); if (p) p.innerHTML = paintCode(t.replace(/\r/g, "").replace(/^(\/\/ @.*\n)+/, "").trim()); });
    const stage = $(".show .stage");
    let now = show[0][0];
    const run = () => { stage.classList.toggle("light", !!now.light); $(".show").style.background = now.light ? "#fafafa" : ""; $("#open").href = `#c-${now.name}`; showBlood(stage, now, { light: !!now.light, accent: theme }).catch(() => { stage.innerHTML = `<img src="./shots/${now.name}.webp" alt="" style="width:100%;height:100%;object-fit:contain">`; }); };
    $(".show .seg").onclick = (e) => { const b = e.target.closest("[data-i]"); if (!b) return; $$("[data-i]").forEach((x) => x.setAttribute("aria-pressed", x === b)); now = show[b.dataset.i][0]; run(); };
    resident = run;
    run();
  },
  browse(cat) {
    if (cat && !list(cat).length) return pages.missing();
    let kind = "all", sort = "mixed";
    const [t, d] = cat ? CATS[cat] : ["Everything", "Point at a tile to run it. Click for the code."], n = cat ? list(cat).length : items.length;
    main.innerHTML = `<div class="browse">${railHtml(cat)}
      <div><div class="bar"><div><h1>${t} <small>${n}</small></h1><p>${d}</p></div><div class="acts">${cat ? "" : `<button type="button" class="btn" id="only" aria-pressed="false">Components only</button>`}<div class="seg" role="group" aria-label="Order"><button type="button" data-sort="mixed" aria-pressed="true">Mixed</button><button type="button" data-sort="az" aria-pressed="false">A to Z</button></div></div></div><div class="wall" id="wall"></div></div></div>`;
    const draw = () => {
      let l = cat ? list(cat) : mixed();
      if (kind === "only") l = l.filter((i) => !isShader(i));
      if (sort === "az") l = [...l].sort((a, b) => a.title.localeCompare(b.title));
      endLiveTile();
      wall($("#wall"), l, sort === "az");
    };
    $("#only")?.addEventListener("click", (e) => { kind = kind === "all" ? "only" : "all"; e.currentTarget.setAttribute("aria-pressed", kind === "only"); draw(); });
    $$("[data-sort]").forEach((b) => (b.onclick = () => { sort = b.dataset.sort; $$("[data-sort]").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); }));
    draw();
    $(".rail [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
  },
  item(name) {
    const it = byName.get(name);
    if (!it) return pages.missing();
    const shader = isShader(it), pool = shader ? list("shaders") : items.filter((i) => !isShader(i));
    const at = pool.indexOf(it), prev = pool.at(at - 1), next = pool[(at + 1) % pool.length];
    const look = { light: !!it.light, accent: theme };
    const near = list(it.category).filter((i) => i !== it), pals = [0, 1, 2, 3].map((k) => near[(list(it.category).indexOf(it) + k) % near.length]).filter((x, i, a) => x && a.indexOf(x) === i);
    const install = `npx ${reg.name} add ${it.name}`;
    const seg = (label, opts, attr) => `<div class="seg" role="group" aria-label="${label}">${opts.map(([t, v], i) => `<button type="button" data-${attr}="${v}" aria-pressed="${!i}">${t}</button>`).join("")}</div>`;
    main.innerHTML = `<div class="detail"><div class="main"><section class="view" aria-label="Preview"><div class="tools"><div class="seg" role="tablist" aria-label="View">${["Preview", shader ? "WGSL" : "Code"].map((t, i) => `<button type="button" role="tab" id="tab${i}" aria-controls="p${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${t}</button>`).join("")}</div>
      <div>${shader ? "" : seg("Width", [["Full", ""], ["Tablet", 768], ["Phone", 390]], "w")}<button type="button" class="icon" id="again" aria-label="Start again">${icon("replay")}</button>${shader ? "" : `<button type="button" class="icon" id="sun" aria-label="Light background" aria-pressed="${look.light}">${icon("sun")}</button>`}<button type="button" class="icon" id="full" aria-label="Full screen">${icon("full")}</button></div></div>
      <div id="p0" role="tabpanel" aria-labelledby="tab0" class="stage ${look.light ? "light" : ""}"><div class="frame"></div>${shader ? "" : `<button type="button" class="grip" aria-label="Drag to change the width"></button>`}</div><pre id="p1" role="tabpanel" aria-labelledby="tab1" class="panel code" tabindex="0" hidden></pre>${howNote(it)}</section>
      <div class="manual"><section><h2>Add it</h2><ol class="steps"><li><b>Copy the file into your project</b>${cmd(install)}</li><li><b>${shader ? "Load it and draw it" : "Call it from your view"}</b><div class="block"><pre class="code" id="use" tabindex="0"></pre><button type="button" class="icon" id="copyUse" aria-label="Copy the example">${icon("copy")}</button></div></li></ol></section>
        <section id="args" hidden><h2>${shader ? "Controls" : "What it takes"}</h2><table><thead><tr><th>Name</th><th>Type</th><th>What it is for</th></tr></thead><tbody></tbody></table></section>
        ${pals.length ? `<section><h2>More ${CATS[it.category][0].toLowerCase().replace("ai ", "AI ").replace(/^3d/, "3D")}</h2><div class="pals">${pals.map((p) => tile(p)).join("")}</div></section>` : ""}
        <nav class="turn" aria-label="Neighbours"><a href="#c-${prev.name}"><small>Previous</small>${esc(prev.title)}</a><a href="#c-${next.name}"><small>Next</small>${esc(next.title)}</a></nav></div></div>
      <aside class="side"><div><a class="crumb" href="#browse-${it.category}">${CATS[it.category][0]}</a><h1>${esc(it.title)}</h1><p class="lead">${esc(it.description)}</p></div>
      <div class="stack"><div class="pair"><button type="button" class="btn go tall" id="copyCode">${icon("copy")}Copy code</button><button type="button" class="icon" id="keep" aria-label="Save ${esc(it.title)}" aria-pressed="${saved.has(name)}">${icon("save")}</button></div><button type="button" class="btn tall" id="copyPrompt">Copy for AI</button></div>
      <div class="knobs" id="knobs">${shader ? "" : `<div class="row">Accent${dots(look.accent)}</div><div class="knob"><div><label for="speed">Speed</label><output id="speedOut">1x</output></div><input type="range" id="speed" min="0" max="3" step="0.05" value="1"></div><div class="knob"><div><label for="size">Size</label><output id="sizeOut">100%</output></div><input type="range" id="size" min="50" max="200" step="5" value="100"></div>`}</div>
      <dl class="facts"><dt>Made by</dt><dd><a href="https://github.com/PlayzAe" rel="noreferrer">PlayzAe</a></dd><dt>File</dt><dd>${it.files[0].split("/").pop()}</dd>${shader ? "" : `<dt>Needs</dt><dd>${["theme", ...(it.deps ?? [])].map((d) => ({ theme: "Theme", base: "Base helpers" })[d] ?? byName.get(d)?.title ?? d).join(", ")}</dd>`}<dt>Responds to</dt><dd>${it.wheel ? "Drag, then scroll to zoom" : it.keys ? "Real keyboard and clicks" : shader ? "Drag, then scroll to zoom" : "Point and click"}</dd><dt>Licence</dt><dd>MIT</dd></dl>${it.credit ? `<p class="credit">${esc(it.credit)}</p>` : ""}</aside></div>`;
    const stage = $("#p0");
    const frame = $(".frame", stage);
    let params, src = "", gone = false, stop = null;
    const run = () => {
      if (!shader) return showBlood(frame, it, look).catch((e) => stageNote(`The preview could not start: ${e.message}`));
      stop?.(); stop = null; $(".note", stage)?.remove();
      showShader(frame, it, params).then((s) => (gone ? s() : (stop = s)), () => {
        $("canvas", stage)?.remove();
        frame.innerHTML = `<img src="./shots/${it.name}.webp" alt="" style="width:100%;height:100%;object-fit:cover">`;
        stageNote("This browser has no WebGPU, so this is a photograph. Chrome and Edge run it live.");
      });
    };
    const stageNote = (t) => stage.insertAdjacentHTML("beforeend", `<p class="note">${esc(t)}</p>`);
    /** The file with the reader's own colours and slider values written in as defaults. */
    const tuned = () => !shader || !params ? src : params.reduce((s, p) => s.replace(new RegExp(`(default\\()[^)]*(\\)[^\\n]*\\n\\s*${p.name}:)`), `$1${[].concat(p.value).map((x) => (typeof x === "number" ? Number(x.toFixed(3)) : x)).join(", ")}$2`), src);
    source(it.files[0]).then((s) => {
      if (gone) return;
      src = s.replace(/\r/g, "").trim() + "\n";
      const body = shader ? src : src.replace(/^(\/\/ @.*\n)+/, "");
      const code = () => { $("#p1").innerHTML = paintCode(shader ? tuned() : body); };
      code();
      const demo = [...src.matchAll(/^\/\/ @demo (.*)$/gm)].map((m) => m[1]).join("\n");
      const use = (shader
        ? `// Load it with Blood's shader package\nlet sh = shader.load_source("${it.name}", source)?\nlet values = shader.default_values(sh.schema())\n\n// Draw it: a GPU host compiles sh.wgsl(),\n//    or render a still on the CPU\nlet pixels = []\nsh.render_cpu(values, 640, 400, 1.5, mut pixels)?\n`
        : `// Pick a palette: accent, then dark or light\nlet t = blood_animate.theme.palette(.Blood, true)\n\n// s is your state and Msg is your message type.\n${demo}\n`);
      $("#use").innerHTML = paintCode(use);
      $("#copyUse").onclick = () => copy(use, "Example");
      const rows = shader ? readParams(src).map((p) => [p.name, { f32: "f32", vec3f: "colour", vec2f: "point" }[p.type] ?? p.type, `${p.label}. Starts at ${p.value}${p.type === "f32" ? `, from ${p.min} to ${p.max}` : ""}.`]) : signature(src, it.name);
      $("#args").hidden = !rows.length;
      $("#args tbody").innerHTML = rows.map(([n, t, d]) => `<tr><td><code>${esc(n)}</code></td><td><code>${esc(t)}</code></td><td>${esc(d)}</td></tr>`).join("");
      if (!shader) return;
      params = readParams(src);
      $("#knobs").innerHTML = `<h2>Customise</h2><div class="inks">${params.map((p, i) => p.type === "vec3f" ? `<label><input type="color" data-p="${i}" value="${p.value}">${esc(p.label)}</label>` : "").join("")}</div>${params.map((p, i) => p.type === "f32" ? `<div class="knob"><div><label for="k${i}">${esc(p.label)}</label><output id="o${i}">${p.value}</output></div><input type="range" id="k${i}" data-p="${i}" min="${p.min}" max="${p.max}" step="${p.max - p.min > 10 ? 1 : 0.05}" value="${p.value}"></div>` : "").join("")}`;
      const place = params.find((p) => p.type === "vec2f"), zoom = params.find((p) => p.name === "zoom");
      if (place) {
        $("#knobs h2").insertAdjacentHTML("afterend", `<p class="credit">Drag the picture to move it. Scroll to zoom. Both are copied with the code.</p>`);
        let from = null;
        stage.style.cursor = "grab"; stage.style.touchAction = "none";
        stage.onpointerdown = (e) => { from = [e.clientX, e.clientY, ...place.value]; stage.setPointerCapture(e.pointerId); stage.style.cursor = "grabbing"; };
        stage.onpointerup = stage.onpointercancel = () => { if (from) code(); from = null; stage.style.cursor = "grab"; };
        stage.addEventListener("pointermove", (e) => { if (!from) return; const h = stage.clientHeight; place.value = [from[2] + (e.clientX - from[0]) / h, from[3] - (e.clientY - from[1]) / h]; });
        stage.addEventListener("wheel", (e) => { e.preventDefault(); zoom.value = Math.min(zoom.max, Math.max(zoom.min, zoom.value * (1 - e.deltaY * 0.0012))); const i = params.indexOf(zoom); $(`#k${i}`).value = zoom.value; $(`#o${i}`).textContent = zoom.value.toFixed(2); code(); }, { passive: false });
      }
      $("#knobs").oninput = (e) => { const p = params[e.target.dataset.p]; p.value = p.type === "f32" ? Number(e.target.value) : e.target.value; const o = $(`#o${e.target.dataset.p}`); if (o) o.textContent = p.value; code(); };
      run();
    }).catch((e) => stageNote(e.message));
    if (!shader) { resident = run; run(); }
    const width = (w) => { frame.style.width = w ? `${w}px` : ""; frame.classList.toggle("sized", !!w); if (host && !shader) { fit(frame, it, look.size); host.resize(); } };
    $$("[data-w]").forEach((b) => (b.onclick = () => { $$("[data-w]").forEach((x) => x.setAttribute("aria-pressed", x === b)); width(+b.dataset.w); setTimeout(() => !gone && width(+b.dataset.w), 470); }));
    const grip = $(".grip");
    if (grip) {
      grip.onpointerdown = (e) => { grip.setPointerCapture(e.pointerId); frame.style.transition = "none"; grip.onpointermove = (m) => { const b = stage.getBoundingClientRect(); width(Math.min(b.width, Math.max(280, (m.clientX - b.left - b.width / 2) * 2 + 24))); }; };
      grip.onpointerup = grip.onpointercancel = () => { grip.onpointermove = null; frame.style.transition = ""; };
      grip.onkeydown = (e) => { const d = { ArrowLeft: -40, ArrowRight: 40 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); width(Math.min(stage.clientWidth, Math.max(280, frame.clientWidth + d))); } };
    }
    $("#full").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : $(".view").requestFullscreen().catch(() => say("Full screen is blocked here")));
    document.onfullscreenchange = () => { if (gone) return; if (shader) run(); else width(frame.classList.contains("sized") ? frame.clientWidth : 0); };
    const tabs = $$("[role=tab]", main);
    const pick = (i) => { tabs.forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; $(`#p${k}`).hidden = k !== i; }); if (!i) host?.resize(); };
    tabs.forEach((b, i) => { b.onclick = () => pick(i); b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.stopPropagation(); const n = (i + d + 2) % 2; pick(n); tabs[n].focus(); } }; });
    $("#again").onclick = run;
    $("#sun")?.addEventListener("click", (e) => { look.light = !look.light; e.currentTarget.setAttribute("aria-pressed", look.light); stage.classList.toggle("light", look.light); host?.setTheme(!look.light); });
    $("#knobs").addEventListener("click", (e) => { const b = e.target.closest("[data-accent]"); if (!b) return; look.accent = Number(b.dataset.accent); $$("[data-accent]").forEach((x) => x.setAttribute("aria-pressed", x === b)); host?.setAccent(look.accent); });
    $("#speed")?.addEventListener("input", (e) => { $("#speedOut").textContent = `${Number(e.target.value)}x`; host?.setSpeed(Number(e.target.value)); });
    $("#size")?.addEventListener("input", (e) => { $("#sizeOut").textContent = `${e.target.value}%`; look.size = e.target.value / 100; fit(frame, it, look.size); });
    $("#keep").onclick = async (e) => {
      const b = e.currentTarget; if (!saved.has(name) && !(await askToKeep())) return; saved.has(name) ? saved.delete(name) : saved.add(name); b.setAttribute("aria-pressed", saved.has(name)); keepCount(); say(saved.has(name) ? "Saved" : "Removed from saved"); if (location.hash === "#saved") route(); };
    $("#copyCode").onclick = () => copy(tuned(), "Code");
    $("#copyPrompt").onclick = () => copy(`Add the "${it.title}" ${shader ? "WGSL shader" : "component"} from Blood Animate to my Blood v${reg.blood} project.\n\n1. Run: ${install}\n   If npx cannot reach it, create ${it.files[0]} from the source below.${shader ? "" : " It also needs src/theme/theme.blood and src/base.blood."}\n2. ${shader ? "Load it with shader.load_source and pass the Params defaults." : "Call it the way the @demo lines show. State stays in my app; every callback returns my own Msg."}\n3. Run blood check and fix anything it reports.\n\n\`\`\`${shader ? "wgsl" : "blood"}\n${tuned()}\`\`\``, "Prompt");
    pages.step = (d) => (location.hash = `#c-${(d < 0 ? prev : next).name}`);
    return () => { gone = true; stop?.(); pages.step = null; };
  },
  playground() {
    const comps = items.filter((i) => !isShader(i)), look = { light: false, accent: theme };
    let now = byName.get(store.get("blood-animate-play", "")) ?? byName.get("sidebar") ?? comps[0];
    if (isShader(now)) now = comps[0];
    main.innerHTML = `<div class="play"><section class="pick" aria-label="Components"><h1>Playground</h1><input id="filter" type="text" placeholder="Filter ${comps.length} components" aria-label="Filter components" autocomplete="off"><div id="names"></div></section>
      <section aria-label="Stage"><div class="stage"><div class="frame"></div></div><div class="tools"><div class="seg" role="group" aria-label="Stage width">${[["Full", ""], ["Tablet", 768], ["Phone", 390]].map(([t, w], i) => `<button type="button" data-w="${w}" aria-pressed="${!i}">${t}</button>`).join("")}</div>${dots(0)}<div><button type="button" class="icon" id="again" aria-label="Restart">${icon("replay")}</button><button type="button" class="icon" id="sun" aria-label="Light background" aria-pressed="false">${icon("sun")}</button><a class="btn go" id="code">Get code</a></div></div></section></div>`;
    const frame = $(".frame"), run = () => showBlood(frame, now, look).catch((e) => ($(".stage").insertAdjacentHTML("beforeend", `<p class="note">The preview could not start: ${esc(e.message)}</p>`)));
    const names = () => { const q = $("#filter").value.toLowerCase(); $("#names").innerHTML = comps.filter((c) => c.title.toLowerCase().includes(q)).map((c) => `<button type="button" data-n="${c.name}" ${c === now ? 'aria-current="true"' : ""}>${esc(c.title)}</button>`).join("") || `<p class="hint">Nothing called that.</p>`; };
    const choose = (it) => { now = it; store.set("blood-animate-play", it.name); $("#code").href = `#c-${it.name}`; $$("#names button").forEach((b) => b.toggleAttribute("aria-current", b.dataset.n === it.name)); run(); };
    resident = run;
    names(); choose(now);
    $("#names [aria-current]")?.scrollIntoView({ block: "center" }); scrollTo(0, 0);
    $("#filter").oninput = names;
    $("#names").onclick = (e) => { const b = e.target.closest("[data-n]"); if (b) choose(byName.get(b.dataset.n)); };
    $("#again").onclick = run;
    $("#sun").onclick = (e) => { look.light = !look.light; e.currentTarget.setAttribute("aria-pressed", look.light); $(".stage").classList.toggle("light", look.light); host?.setTheme(!look.light); };
    $(".tools").onclick = (e) => {
      const a = e.target.closest("[data-accent]"), w = e.target.closest("[data-w]");
      if (a) { look.accent = Number(a.dataset.accent); $$("[data-accent]").forEach((x) => x.setAttribute("aria-pressed", x === a)); host?.setAccent(look.accent); }
      if (w) { $$("[data-w]").forEach((x) => x.setAttribute("aria-pressed", x === w)); frame.style.width = w.dataset.w ? `${w.dataset.w}px` : ""; frame.classList.toggle("sized", !!w.dataset.w); setTimeout(() => { if (frame.isConnected) { fit(frame, now); host?.resize(); } }, 470); }
    };
  },
  docs(key = "introduction") {
    const at = DOCS.findIndex((d) => d.key === key), doc = DOCS[at];
    if (!doc) return pages.missing();
    const prev = DOCS[at - 1], next = DOCS[at + 1];
    main.innerHTML = `<div class="docs"><nav aria-label="Docs">${DOCS.map((d) => `<a href="#docs-${d.key}" ${d === doc ? 'aria-current="page"' : ""}>${d.title}</a>`).join("")}</nav><article><h1>${doc.title}</h1><p class="lead">${doc.lead}</p>${doc.body({ reg, items, tile: (n) => tile(byName.get(n)), cmd, block, cats: CATS })}<div class="next">${prev ? `<a class="btn" href="#docs-${prev.key}">${icon("left")}${prev.title}</a>` : "<span></span>"}${next ? `<a class="btn" href="#docs-${next.key}">${next.title}${icon("right")}</a>` : ""}</div></article><nav class="toc" aria-label="On this page"><p>On this page</p>${doc.toc ?? ""}</nav></div>`;
    $(".toc").insertAdjacentHTML("beforeend", $$("article h2").map((h, i) => { h.id = `s${i}`; return `<a href="#docs-${key}" data-to="s${i}">${h.textContent}</a>`; }).join(""));
    $(".toc").onclick = (e) => { const a = e.target.closest("[data-to]"); if (a) { e.preventDefault(); $(`#${a.dataset.to}`).scrollIntoView({ block: "start" }); } };
    $$("[data-src]", main).forEach((p) => fetch(p.dataset.src).then((r) => r.text()).then((t) => { p.textContent = t; p.nextElementSibling?.setAttribute("data-copy", t); }));
    $(".docs [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
  },
  saved() {
    const l = [...saved].map((n) => byName.get(n)).filter(Boolean);
    if (l.length) { main.innerHTML = `<div style="padding:18px var(--side) 0"><div class="bar"><div><h1>Saved <small>${l.length}</small></h1><p>Kept in this browser only.</p></div><div class="acts"><button type="button" class="btn" id="forget">Forget everything</button><button type="button" class="btn pale" id="all">Copy one command for all</button></div></div><div class="wall"></div></div>`; wall($(".wall"), l); }
    else pet("Nothing saved yet", "Open any component and press the bookmark. It will wait for you here.", `<a class="btn pale tall" href="#browse">Browse everything</a>`, 0);
    $("#forget")?.addEventListener("click", () => { saved.clear(); allowed = false; try { for (const k of Object.keys(localStorage)) if (k.startsWith("blood-animate")) localStorage.removeItem(k); } catch { /* nothing stored */ } keepCount(); route(); say("Forgotten"); });
    $("#all")?.addEventListener("click", () => copy(`npx ${reg.name} add ${l.map((i) => i.name).join(" ")}`, "Command"));
  },
  missing() { pet("No page here", "The link may be old, or the component was renamed. Search usually finds it.", `<button type="button" class="btn pale tall" data-find>Search</button><a class="btn tall" href="#browse">Browse everything</a>`, 4); },
};
/** Empty pages get company: Wisp, who watches the pointer. */
function pet(title, text, acts) {
  main.innerHTML = `<div class="empty"><div class="pet"></div><h1>${title}</h1><p>${text}</p><div class="acts">${acts}</div></div>`;
  const it = byName.get("wisp"), run = () => showBlood($(".pet"), it, { light: false, accent: theme }).catch(() => $(".pet")?.remove());
  if (it) { resident = run; run(); }
}
/** What a component's function takes, read from its own source: [name, type, meaning]. */
const MEANING = { v: "The view you are drawing into.", id: "A name for this one, unique inside its parent. Springs are remembered by it.", t: "The palette, from theme.palette.", px: "Pointer position across, 0 to 1.", py: "Pointer position down, 0 to 1.", since: "When it started, on the view's clock. 0 plays it in a loop.", open: "Whether it is open.", on: "Whether it is on.", value: "The text or number to show.", label: "The words on it.", toggle: "Sent when it is pressed.", point: "Called with the pointer position, 0 to 1 each way.", active: "Which one is selected, counted from 0." };
function signature(src, name) {
  const fn = src.search(new RegExp(`pub fn ${name.replace(/-/g, "_")}\\b`)), at = src.indexOf("(", fn);
  if (fn < 0) return [];
  let deep = 0, from = at + 1; const parts = [];
  for (let i = at; i < src.length; i++) {
    const c = src[i];
    if ("([{<".includes(c)) deep++;
    else if (")]}".includes(c) || (c === ">" && src[i - 1] !== "-")) { if (!--deep) { parts.push(src.slice(from, i)); break; } }
    else if (c === "," && deep === 1) { parts.push(src.slice(from, i)); from = i + 1; }
  }
  return parts.map((p) => p.trim().match(/^(?:(mut|move) )?(\w+): ([\s\S]+)$/)).filter(Boolean).map(([, , n, t]) => {
    const words = n.replace(/_/g, " "), type = t.trim();
    const say = MEANING[n] ?? (/^(move )?\|/.test(type) ? `Called ${type.includes("||") ? "" : `with ${type.match(/\|(.*)\|/)?.[1] || "nothing"} `}when it happens. Return your own message.` : type === "Msg" ? "The message to send when it happens." : /^\[|^Vec/.test(type) ? `The ${words}, in order.` : /^[A-Z]/.test(type) ? "Everything it remembers. Keep one in your state." : type === "bool" ? `True when ${words}.` : `The ${words}.`);
    return [n, type, say];
  });
}
const block = (code, lang = "") => `<div class="block"><pre class="code" tabindex="0">${lang === "text" ? esc(code) : paintCode(code)}</pre><button type="button" class="icon" data-copy="${esc(code)}" data-what="Code" aria-label="Copy code">${icon("copy")}</button></div>`;

/* ---------- Routing ---------- */
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || "home";
  clearTimeout(hoverTimer);
  endLiveTile();
  leave?.();
  resident = null;
  document.onfullscreenchange = null;
  wall.again = null;
  surface.hidden = true;
  surface.style.cssText = "";
  host?.setSpeed(1);
  keyed = false;
  host?.setZoom(1);
  document.body.append(surface);
  const [a, ...rest] = h.split("-"), tail = rest.join("-");
  const top = a === "c" || a === "shaders" ? "browse" : a;
  $$("#nav a").forEach((x) => x.getAttribute("href") === `#${top}` ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current"));
  leave = (h === "home" ? pages.home() : h === "browse" ? pages.browse() : a === "browse" ? pages.browse(tail) : h === "shaders" ? pages.browse("shaders") : a === "c" ? pages.item(tail) : h === "playground" ? pages.playground() : a === "docs" ? pages.docs(tail || undefined) : h === "saved" ? pages.saved() : pages.missing()) ?? null;
  const t = $("h1", main)?.textContent;
  document.title = h === "home" || !t ? "Blood Animate" : `${t} · Blood Animate`;
  scrollTo(0, 0);
}
/** Asks once before anything is stored. Resolves true when saving may go ahead. */
function askToKeep() {
  if (allowed) return Promise.resolve(true);
  const d = $("#ask");
  d.returnValue = "";
  d.showModal();
  return new Promise((ok) => d.addEventListener("close", () => {
    if (d.returnValue === "yes") { allowed = true; try { localStorage.setItem("blood-animate-ok", "yes"); } catch { /* private window */ } }
    ok(d.returnValue === "yes");
  }, { once: true }));
}
function paintTheme(i) { const [, c, on] = ACCENTS[i]; const r = document.documentElement.style; r.setProperty("--red", c); r.setProperty("--on-red", on); $("#theme").setAttribute("aria-label", `Site colour: ${ACCENTS[i][0]}`); }
/** Someone picked a colour on this visit. */
let themed = false;
let theme = Number(store.get("blood-animate-theme", 0)) || 0;
const colours = $("#colours");
const paintColours = () => { colours.innerHTML = ACCENTS.map(([n, c], i) => `<button type="button" data-c="${i}" aria-pressed="${i === theme}"><span style="background:${c}"></span>${n}</button>`).join(""); };
colours.addEventListener("beforetoggle", () => { paintColours(); const b = $("#theme").getBoundingClientRect(); colours.style.top = `${b.bottom + 10}px`; colours.style.left = `${Math.max(8, Math.min(innerWidth - 240, b.right - 210))}px`; });
colours.onclick = (e) => { const b = e.target.closest("[data-c]"); if (!b) return; theme = +b.dataset.c; themed = true; paintTheme(theme); const d = $(`.dots [data-accent="${theme}"]`); d ? d.click() : host?.setAccent(theme); paintColours(); store.set("blood-animate-theme", theme); $(`[data-c="${theme}"]`, colours).focus(); };
paintTheme(theme);
const keepCount = () => { store.set("blood-animate-saved", [...saved]); $("#savedCount").textContent = saved.size || ""; $("#savedLink").setAttribute("aria-label", `Saved, ${saved.size} items`); };

/* ---------- Search ---------- */
const dialog = $("#search"), q = $("#q"), hits = $("#hits");
let sel = 0, tab = "All", closing = false;
const TABS = { All: () => true, Components: (i) => !["shaders", "3d"].includes(i.category), "3D": (i) => i.category === "3d", Shaders: (i) => i.category === "shaders", Saved: (i) => saved.has(i.name) };
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
function find(text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const inTab = items.filter(TABS[tab]);
  const score = (it) => { const t = it.title.toLowerCase(), all = `${t} ${it.category} ${it.description.toLowerCase()}`; let s = 0; for (const w of words) { if (!all.includes(w)) return words.length > 1 && s ? s : 0; s += t === w ? 9 : t.startsWith(w) ? 6 : t.includes(w) ? 4 : 1; } return s; };
  // "#" lists sections instead of components.
  const hash = text.startsWith("#") ? text.slice(1).trim().toLowerCase() : null;
  const cats = hash === null ? [] : Object.entries(CATS).filter(([k, c]) => `${k} ${c[0]}`.toLowerCase().includes(hash) && items.some((i) => i.category === k));
  const l = hash !== null ? [] : words.length ? inTab.map((i) => [score(i), i]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).map((x) => x[1]) : tab === "All" ? mixed() : inTab;
  const docs = words.length && hash === null && tab === "All" ? DOCS.filter((d) => words.every((w) => `${d.title} ${d.lead}`.toLowerCase().includes(w))) : [];
  sel = text ? 0 : -1;
  $("#tabs").innerHTML = Object.keys(TABS).map((k) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${k}</button>`).join("") + `<button type="button" data-try="#"><svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M4 4h8l8 8-8 8-8-8zM8 8h.1"/></svg>Sections</button>`;
  $("#ideas").hidden = !!text || tab !== "All";
  $("#hitsT").textContent = hash !== null ? "Sections" : words.length ? plural(l.length + docs.length, "result") : tab === "All" ? "Inspiration" : tab;
  $("#hitsAll").hidden = !!text; $("#hitsAll").textContent = `See all ${items.length}`;
  hits.innerHTML = [...cats.map(([k, c]) => [`#browse-${k}`, c[0], plural(items.filter((i) => i.category === k).length, "item"), items.find((i) => i.category === k).name]), ...l.slice(0, words.length ? 40 : 12).map((i) => [`#c-${i.name}`, i.title, CATS[i.category][0], i.name]), ...docs.map((d) => [`#docs-${d.key}`, d.title, "Docs", ""])]
    .map(([h, t, m, im], i) => `<a href="${h}" role="option" id="hit${i}" aria-selected="${i === sel}" tabindex="-1">${im ? `<img src="./shots/${im}.webp" alt="" loading="lazy">` : `<b>${esc(t)}</b>`}<span>${esc(t)}</span><small>${m}</small></a>`).join("") || `<p>${tab === "Saved" && !text ? "Nothing saved yet. Press Save on any component." : `Nothing matches “${esc(text)}”. Try a shorter word.`}</p>`;
  q.setAttribute("aria-activedescendant", text ? "hit0" : "");
}
$("#ideas").innerHTML = `<h2>Try searching for</h2><div>${["Dock", "Chart", "Galaxy", "Keyboard", "Cursor"].map((w) => `<button type="button" data-try="${w}">${w}</button>`).join("")}</div>
  <button type="button" class="srow" data-try="#"><i>#</i>Browse sections<small>#charts</small></button><a class="srow" href="#playground"><i>/</i>Open the playground<small>Change colours, speed and size</small></a>`;

/** The search pill itself grows into the panel, and shrinks back into place. */
const calm = matchMedia("(prefers-reduced-motion: reduce)");
function morph(open) {
  const pill = $("#find").getBoundingClientRect();
  const w = Math.min(760, innerWidth - 16), h = Math.min(680, innerHeight - 16);
  const box = (x, y, bw, bh, r) => ({ left: `${x}px`, top: `${y}px`, width: `${bw}px`, height: `${bh}px`, borderRadius: `${r}px` });
  const small = box(pill.x, pill.y, pill.width, pill.height, pill.height / 2);
  const big = box(Math.max(8, Math.min(innerWidth - w - 8, pill.x + pill.width / 2 - w / 2)), Math.max(8, pill.y - 8), w, h, 28);
  Object.assign(dialog.style, big);
  dialog.style.setProperty("--w", `${w}px`);
  // Start from wherever it is now, so opening and closing can interrupt each other.
  const duration = calm.matches ? 0 : open ? 460 : 300, easing = open ? "cubic-bezier(0.2, 1.12, 0.3, 1)" : "cubic-bezier(0.4, 0, 0.1, 1)";
  const go = (sel2, frames, o = {}) => (sel2 ? $(sel2, dialog) : dialog).animate(frames, { duration, easing, fill: "both", ...o });
  go("", open ? [small, big] : [big, small]);
  dialog.animate([{ opacity: open ? 0 : 1 }, { opacity: open ? 1 : 0 }], { duration, fill: "both", pseudoElement: "::backdrop" });
  const fade = [{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "none" }];
  go(".sheet", open ? fade : [...fade].reverse(), { duration: duration * (open ? 0.7 : 0.35), delay: open ? duration * 0.28 : 0, easing: "ease-out" });
  go(".field", [{ margin: open ? "0px" : "8px 0 0 8px", height: `${open ? pill.height : 52}px` }, { margin: open ? "8px 0 0 8px" : "0px", height: `${open ? 52 : pill.height}px` }]);
  return go(".shut", [{ opacity: open ? 0 : 1, width: open ? "0px" : "52px" }, { opacity: open ? 1 : 0, width: open ? "52px" : "0px" }]).finished;
}
const openSearch = (text = "") => { if (dialog.open) return; tab = "All"; q.value = text; find(text); dialog.showModal(); $("#find").classList.add("away"); morph(true); q.focus(); };
async function closeSearch() {
  if (closing || !dialog.open) return;
  closing = true;
  try { await morph(false); } finally { closing = false; $("#find").classList.remove("away"); dialog.close(); for (const a of dialog.getAnimations({ subtree: true })) a.cancel(); }
}
dialog.addEventListener("cancel", (e) => { e.preventDefault(); closeSearch(); });
$("form", dialog).addEventListener("submit", (e) => { e.preventDefault(); closeSearch(); });
addEventListener("resize", () => { if (dialog.open && !closing) morph(true).then(() => 0); });
dialog.addEventListener("click", (e) => {
  const t = e.target.closest("[data-try]"), k = e.target.closest("[data-tab]");
  if (k) { tab = k.dataset.tab; find(q.value = q.value.startsWith("#") ? "" : q.value); q.focus(); }
  if (t) { tab = "All"; q.value = t.dataset.try; find(q.value); q.focus(); }
});
q.addEventListener("input", () => find(q.value));
dialog.addEventListener("keydown", (e) => {
  const o = $$("[role=option]", hits);
  const across = getComputedStyle(hits).gridTemplateColumns.split(" ").length;
  const by = { ArrowDown: across, ArrowUp: -across, ArrowRight: q.selectionStart === q.value.length ? 1 : 0, ArrowLeft: sel ? -1 : 0 }[e.key];
  if (by) { e.preventDefault(); if (!o.length) return; o[sel]?.setAttribute("aria-selected", false); sel = sel < 0 ? 0 : Math.max(0, Math.min(o.length - 1, sel + by)); o[sel].setAttribute("aria-selected", true); o[sel].scrollIntoView({ block: "nearest" }); q.setAttribute("aria-activedescendant", `hit${sel}`); }
  if (e.key === "Enter" && e.target === q) { e.preventDefault(); o[sel]?.click(); }
});
hits.addEventListener("pointermove", (e) => { const a = e.target.closest("[role=option]"); if (!a) return; $$("[role=option]", hits).forEach((x, i) => { x.setAttribute("aria-selected", x === a); if (x === a) sel = i; }); });
dialog.addEventListener("click", (e) => { if (e.target === dialog || e.target.closest("a")) closeSearch(); });

document.addEventListener("click", (e) => {
  const c = e.target.closest("[data-copy]");
  if (c) copy(c.dataset.copy, c.dataset.what ?? "Text");
  if (e.target.closest("[data-find]")) openSearch();
  if (e.target.closest("[data-skip]")) { e.preventDefault(); main.focus(); }
});
$("#find").onclick = () => openSearch();
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); return openSearch(); }
  if (keyed || e.target.closest?.("input, textarea, select, #surface") || dialog.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "/") { e.preventDefault(); openSearch(); }
  if (pages.step && e.key === "ArrowLeft") pages.step(-1);
  if (pages.step && e.key === "ArrowRight") pages.step(1);
});

try {
  const r = await fetch("./registry.json");
  if (!r.ok) throw new Error(`registry.json: HTTP ${r.status}`);
  reg = await r.json();
  items = reg.items.filter((i) => i.kind !== "foundation");
  byName = new Map(items.map((i) => [i.name, i]));
  $("#github").href = reg.homepage;
  keepCount();
  addEventListener("hashchange", route);
  route();
} catch (e) { main.innerHTML = `<div class="empty"><h1>The library did not load</h1><p>${esc(e.message)}</p><button type="button" class="btn go tall" onclick="location.reload()">Try again</button></div>`; }
