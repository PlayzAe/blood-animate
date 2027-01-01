<p align="center">
  <img src="assets/logo.svg" alt="Blood Animate logo" width="96" />
</p>

<h1 align="center">Blood Animate</h1>

<p align="center">
  <b>490 animated UI components, 3D scenes, and WGSL shaders for the <a href="https://blood-lang.org/">Blood</a> language.<br />
  Every preview is real compiled Blood WebAssembly or WebGPU. Copy one file and it is yours.</b>
</p>

<div align="center">
  <a href="https://github.com/PlayzAe/blood-animate/stargazers"><img src="https://img.shields.io/github/stars/PlayzAe/blood-animate?style=flat-square&color=crimson" alt="GitHub stars" /></a>
  <a href="https://www.npmjs.com/package/blood-animate"><img src="https://img.shields.io/npm/v/blood-animate?style=flat-square&color=cb3837" alt="npm version" /></a>
  <a href="https://playzae.github.io/blood-animate/"><img src="https://img.shields.io/badge/live_site-GitHub_Pages-e5202b?style=flat-square" alt="Live site on GitHub Pages" /></a>
  <img src="https://img.shields.io/badge/blood-v0.0.28-111113?style=flat-square" alt="Blood v0.0.28" />
  <img src="https://img.shields.io/badge/components-490-blue?style=flat-square" alt="490 components" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="MIT license" /></a>
</div>

<p align="center">
  <img src="https://img.shields.io/static/v1?label=Discord&message=%40playzae&color=5865F2&style=flat-square&logo=discord&logoColor=white" alt="Discord: @playzae" /><br />
  <b>Want to reach me, suggest a component, or help out? My DMs are open on Discord: <code>@playzae</code></b><br />
  Bugs and ideas can also go in <a href="https://github.com/PlayzAe/blood-animate/issues">Issues</a>.
</p>

<p align="center">
  <a href="https://playzae.github.io/blood-animate/">
    <b>Open the Live Interactive Showcase</b>
  </a>
</p>

## Why Blood Animate

Most UI showcases wrap fake web previews around another framework. **Blood Animate does not.**

Every component preview on the site is real **Blood `v0.0.28`** compiled to WebAssembly (`site/surface.wasm`) or a real **WGSL shader** running on WebGPU. When you add a component, the CLI copies the `.blood` or `.wgsl` source directly into your project—no black-box runtime package, no version lock-in, and your edits are never overwritten unless you pass `--force`.

> [!IMPORTANT]
> Blood Animate targets **Blood `v0.0.28`**. Native window components require Blood's `ui` and `motion` packages (`blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb` and `blood pkg add motion`).

## Contents

- [Quick start (`npx`)](#quick-start-npx)
- [Showcase](#showcase)
- [What's inside (490 items)](#whats-inside-490-items)
- [How it works](#how-it-works)
- [Using a component in Blood](#using-a-component-in-blood)
- [AI agents (`llms.txt` & `SKILL.md`)](#ai-agents-llmstxt--skillmd)
- [Working on the library](#working-on-the-library)
- [What's next (Road to 2,000)](#whats-next-road-to-2000)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Quick start (`npx`)

No global install required — run directly from npm:

```sh
npx blood-animate init              # copy theme + base helpers, once
npx blood-animate add dock tabs     # copy any components + their deps
npx blood-animate list chart        # search all 490 names
```

Or run directly from GitHub:

```sh
npx github:PlayzAe/blood-animate init
npx github:PlayzAe/blood-animate add dock tabs
```

Then approve the two Blood packages components draw with:

```sh
blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb
blood pkg add motion
```

| Flag | What it does |
| --- | --- |
| `--out <dir>` | Target Blood project folder (defaults to current working directory) |
| `--force` | Overwrite local files if you already modified them |
| `list [word]` | Filter all 490 components and shaders by keyword |

## Showcase

Real screenshots captured directly from the compiled Blood Wasm & WebGPU previews:

| AI Agent Response | Fish Tank Prompt |
| :---: | :---: |
| <img src="site/shots/agent-response.webp" alt="AI agent response component in Blood Animate" width="440" /> | <img src="site/shots/fish-tank.webp" alt="Fish tank prompt component in Blood Animate" width="440" /> |
| **Generating Orb** | **Glowing Composer** |
| <img src="site/shots/generating-orb.webp" alt="Generating orb component in Blood Animate" width="440" /> | <img src="site/shots/glow-composer.webp" alt="Glowing composer component in Blood Animate" width="440" /> |
| **Glass Dock** | **Full Mechanical Keyboard** |
| <img src="site/shots/glass-dock.webp" alt="Glass dock component in Blood Animate" width="440" /> | <img src="site/shots/full-keyboard.webp" alt="Mechanical keyboard component in Blood Animate" width="440" /> |

<details>
<summary><b>More screenshots (3D, shaders, charts, buttons)</b></summary>

| | |
| :---: | :---: |
| <img src="site/shots/dotted-globe.webp" alt="3D dotted globe" width="440" /><br />Dotted Globe (`3d`) | <img src="site/shots/cube-grid.webp" alt="3D cube grid" width="440" /><br />Cube Grid (`3d`) |
| <img src="site/shots/aurora-curtains.webp" alt="Aurora curtains WGSL shader" width="440" /><br />Aurora Curtains (`shaders`) | <img src="site/shots/liquid-metal.webp" alt="Liquid metal WGSL shader" width="440" /><br />Liquid Metal (`shaders`) |
| <img src="site/shots/area-chart.webp" alt="Animated area chart" width="440" /><br />Area Chart (`charts`) | <img src="site/shots/donut-chart.webp" alt="Animated donut chart" width="440" /><br />Donut Chart (`charts`) |
| <img src="site/shots/liquid-button.webp" alt="Liquid button" width="440" /><br />Liquid Button (`buttons`) | <img src="site/shots/game-controller.webp" alt="Game controller" width="440" /><br />Game Controller (`games`) |

</details>

## What's inside (490 items)

All **490** components and shaders (plus `theme` and `base` foundations) are organized across **35 categories**:

| Category | Count | Category | Count | Category | Count |
| --- | :---: | --- | :---: | --- | :---: |
| `shaders` | 70 | `loaders` | 39 | `ai` | 36 |
| `text` | 32 | `charts` | 30 | `3d` | 28 |
| `buttons` | 20 | `particles` | 16 | `navigation` | 15 |
| `light` | 12 | `billing` | 10 | `date-time` | 10 |
| `overlays` | 10 | `toggles` | 10 | `messages` | 9 |
| `cards` | 9 | `games` | 9 | `inputs` | 9 |
| `keyboards` | 9 | `glass` | 9 | `cursors` | 9 |
| `sliders` | 8 | `editors` | 7 | `media` | 7 |
| `imgui` | 7 | `parallax` | 7 | `dashboards` | 6 |
| `profiles` | 6 | `shopping` | 6 | `sign-in` | 6 |
| `tasks` | 6 | `color` | 6 | `data` | 6 |
| `menus` | 6 | `settings` | 5 | **Total** | **490** |

## How it works

```mermaid
flowchart LR
  SRC["src/components/*.blood<br/>src/shaders/*.wgsl"] --> BUILD["scripts/build.mjs"]
  BUILD --> REG["registry.json + llms.txt"]
  BUILD --> WASM["site/surface.wasm<br/>(Blood v0.0.28 -> wasm32)"]
  REG --> CLI["cli/bin/cli.js<br/>(zero-dep npx CLI)"]
  WASM --> SITE["site/ (GitHub Pages)<br/>Real Wasm + WebGPU previews"]
  CLI --> APP["Your Blood project<br/>(copy-paste source you own)"]
```

| Where | What it does |
| --- | --- |
| `src/theme/` & `src/base.blood` | Color tokens (5 accents, dark & light) and shared drawing helpers |
| `src/components/` | All animated Blood UI & 3D components, grouped by category |
| `src/shaders/` | 70 standalone WGSL shaders |
| `cli/bin/cli.js` | Zero-dependency offline-capable `npx` CLI that copies source + deps into your project |
| `site/` | Standalone GitHub Pages website with real `surface.wasm`, `shots/`, `sources/`, and `blood-host/` |
| `vendor/blood_web/` | Blood's web surface adapter patched for real browser glyph width measurement |
| `scripts/` | Build, dev server, screenshot capture, CLI pack test, and browser QA checks |

## Using a component in Blood

Every component file begins with a `// @demo` line showing a working call. Your app owns the state; the component emits your own message type back:

```blood
let t = blood_animate.theme.palette(.Blood, true)
blood_animate.ui.dock(mut v, "dock", ["home", "search", "mail"], s.tab, t) { i => Msg.Tab { i } }
```

## AI agents (`llms.txt` & `SKILL.md`)

Blood Animate is indexed for coding agents out of the box:

- [`llms.txt`](site/llms.txt) — compact index of every component, shader, and CLI command
- [`llms-full.txt`](site/llms-full.txt) — extended reference for agent context windows
- [`SKILL.md`](SKILL.md) — drop-in agent skill instructions
- [`registry.json`](registry.json) — machine-readable dependency graph and file map

## Working on the library

| Command | What it does |
| --- | --- |
| `npm run dev` | Serves `site/` at `http://localhost:4180` and reloads on change |
| `npm run build` | Reads component headers, writes `registry.json`, and compiles `site/surface.wasm` |
| `npm run shots -- dock` | Captures `.webp` screenshots directly from compiled Wasm |
| `npm test` | Packs the CLI, installs all 490 items into a fresh Blood project, and checks the site |
| `node scripts/format.mjs` | Formats component source whitespace |

Compiling `site/surface.wasm` requires LLVM (`clang` + `wasm-ld`). Set `BLOOD_CC` and `BLOOD_WASM_LD` if LLVM is not in `C:\Program Files\LLVM`.

## What's next (Road to 2,000)

The **490 components and shaders** here today are just the base.

My goal is to grow Blood Animate to **2,000 unique animated UI components, 3D scenes, and WGSL shaders** — no filler, no duplicates, every single one compiled in real Blood and verified in the browser. Lots more categories, interactive patterns, and shaders are on the way, so stay patient, star the repo to follow along, or drop requests in [Issues](https://github.com/PlayzAe/blood-animate/issues) / Discord (`@playzae`).

## Troubleshooting

- **`is not a Blood project: it has no package.blood`**: Run `npx blood-animate add ...` inside your Blood project folder (where `package.blood` lives), or pass `--out path/to/project`.
- **Component says `yours is different`**: The CLI protects your edits by default. Pass `--force` only if you want to overwrite your local changes.
- **GitHub Pages shows old Wasm**: Hard-refresh (`Ctrl+Shift+R`) after a new deploy.

## License

MIT — see [LICENSE](LICENSE).
