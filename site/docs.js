// The docs pages. `body` gets the registry and a few HTML helpers from app.js.
export const DOCS = [
  { key: "introduction", title: "Introduction", lead: "Blood Animate is a set of animated components you copy into a Blood project. There is no package to depend on. The files become yours.",
    body: ({ reg, tile, items }) => `<div class="duo">${tile("dock")}${tile("dotted-globe")}</div>
<h2>What is in it</h2><p>${items.filter((i) => i.kind === "component").length} components written in Blood and ${items.filter((i) => i.kind === "shader").length} shaders written in WGSL. Components draw through Blood's own <code>pkg/ui</code>, so they run in desktop windows and in the browser from the same source.</p>
<h2>The preview is the product</h2><p>Every component file carries a <code>// @demo</code> line. The build turns that line into the live preview, the photograph on the wall and the usage example. If a component breaks, its preview breaks with it.</p>
<h2>How it is put together</h2><ul><li><b>Theme</b> holds the colours: six accents, each in dark and light.</li><li><b>Base helpers</b> hold small drawing tools the components share.</li><li><b>Components</b> are one file each. They keep no state and send your own messages back to you.</li></ul>
<h2>Requirements</h2><p>Blood v${reg.blood}. The command line tool needs Node 18 or newer.</p>` },
  { key: "install", title: "Install", lead: "Two commands: one for the theme, one for each component you want. Everything lands in your project as source.",
    body: ({ reg, cmd, block, tile }) => `<h2>Copy the theme</h2><p>Run this once in a Blood project. It copies the colour tokens and the shared helpers.</p>${cmd(`npx ${reg.name} init`)}
<h2>Add a component</h2><p>Dependencies come along. Files you already have are left alone unless you pass <code>--force</code>.</p>${cmd(`npx ${reg.name} add dock`)}
<h2>Allow the packages it uses</h2><p>Components need two packages that ship with Blood. Blood asks you to approve native access by name, which <code>ui</code> needs to open windows, so the tool leaves this step to you.</p>${block(`blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb
blood pkg add motion`, "text")}<p>To open a desktop window, add this to <code>deps</code> in <code>package.blood</code>, then run <code>blood pkg lock</code>.</p>${block(`Dep { name: "ui.app", source: .Blood, allow_ffi: true }`)}
<h2>Call it from your view</h2>${block(`let t = blood_animate.theme.palette(.Blood, true)
blood_animate.ui.dock(mut v, "dock", ["home", "search", "mail"], s.tab, t) { i =>
    Msg.Tab { i }
}`)}<p>Your app owns the state. The component sends a message and draws whatever you pass back.</p><div class="duo">${tile("dock")}${tile("tabs")}</div>
<h2>Without the command</h2><p>Press Copy code on any component and paste it into a file. Copy the theme and base helpers the same way, once.</p>` },
  { key: "cli", title: "Command line", lead: "A small tool with no dependencies. It reads the registry and copies files.",
    body: ({ reg, cmd }) => `<h2>init</h2><p>Copies the theme and base helpers.</p>${cmd(`npx ${reg.name} init`)}
<h2>add</h2><p>Copies one or more components with everything they need.</p>${cmd(`npx ${reg.name} add tabs dock sidebar`)}
<h2>list</h2><p>Prints every name. Add a word to filter.</p>${cmd(`npx ${reg.name} list button`)}
<h2>Options</h2><ul><li><code>--out dir</code> chooses the folder. The default is the current project.</li><li><code>--force</code> replaces files that already exist.</li></ul><p>The files travel inside the package, so it works without a connection once npm has it. From a copy of the repository, run <code>node cli/bin/cli.js add dock --out ../my-app</code>.</p>` },
  { key: "using", title: "Using a component", lead: "Every component follows the same shape, so once you have used one you can use them all.",
    body: ({ block }) => `<h2>The shape of a call</h2>${block(`blood_animate.ui.like_button(
    mut v,          // the view you are drawing
    "like",         // an id, unique inside its parent
    s.liked,        // what to show
    s.likes,
    t,              // the palette
    .Like,          // the message to send when pressed
)`)}
<h2>State stays with you</h2><p>A component never remembers whether it is open or selected. You pass that in, and you change it in your update function. If you know controlled inputs in React, this is the same idea.</p>${block(`fn on(mut s: State, move msg: Msg, mut cmds: ui.Cmds<Msg>) {
    match move msg {
        .Like => {
            s.liked = !s.liked
            s.likes += if s.liked { 1i64 } else { -1i64 }
        }
    }
}`)}
<h2>Callbacks</h2><p>When a component needs to tell you which one, or how much, it takes a closure. It returns your message.</p>${block(`blood_animate.ui.tabs(mut v, "tabs", ["One", "Two"], s.tab, .Pill, t) { i => Msg.Tab { i } }`)}
<h2>Give each one its own id</h2><p>Springs are remembered by id. Two components with the same id under one parent will share an animation.</p>` },
  { key: "theme", title: "Theme and accents", lead: "One function returns every colour a component needs.",
    body: ({ block }) => `<h2>Pick a palette</h2>${block(`let t = blood_animate.theme.palette(.Matcha, s.dark)`)}<p>The first argument is the accent. The second is true for dark.</p>
<h2>The six accents</h2><ul><li><b>Blood</b>, deep red, the default</li><li><b>Shu</b>, seal vermilion</li><li><b>Yamabuki</b>, warm gold</li><li><b>Matcha</b>, soft green</li><li><b>Ai</b>, clear blue</li><li><b>Sakura</b>, blossom pink</li></ul>
<h2>Use your own colours</h2><p>Open <code>src/theme/theme.blood</code> and change the numbers. Components only read the tokens, so everything follows.</p>
<h2>What the tokens mean</h2><ul><li><code>ink_0</code> to <code>ink_3</code> run from the page background to raised controls.</li><li><code>paper</code>, <code>paper_2</code> and <code>paper_3</code> are text, from strongest to quietest.</li><li><code>accent</code> and <code>accent_ink</code> are the highlight and the text that sits on it.</li><li><code>good</code>, <code>warn</code> and <code>bad</code> are for status.</li></ul>` },
  { key: "animation", title: "Animation", lead: "Blood redraws the view each frame. A spring gives you a number that is already moving.",
    body: ({ block, tile }) => `<h2>Springs</h2><p>Name a value and say where it should be. It travels there over the next few frames, and turns around smoothly if you change your mind.</p>${block(`let k = v.spring("open", if s.open { 1.0 } else { 0.0 }, motion.POP)
let style = v.style(ui.Style { opacity: k, scale: 0.95 + 0.05 * k })`)}
<h2>Which spring</h2><ul><li><code>motion.SWIFT</code> for things that follow a finger</li><li><code>motion.POP</code> for menus and toggles</li><li><code>motion.MORPH</code> for markers that slide between places</li><li><code>motion.DRIFT</code> and <code>motion.CAMERA</code> for slow, large moves</li></ul>
<h2>Components that never rest</h2><p>Loaders and 3D scenes read the clock. Their files are marked <code>// @live</code>, and they need a fresh frame every refresh. Send yourself a message while one is on screen.</p>${block(`.Frame => if s.loading { cmds.after(std.time.millis(16), Msg.Frame) }`)}
<h2>Reduced motion</h2><p>Springs jump straight to the end when the system asks for less motion. You get this without writing anything.</p><div class="duo">${tile("tabs")}${tile("helix")}</div>` },
  { key: "shaders", title: "Shaders", lead: "Each shader is one WGSL file with its controls written in the comments.",
    body: ({ reg, block, cmd, tile }) => `<div class="duo">${tile("silk")}${tile("truchet-weave")}</div>
<h2>Add one</h2>${cmd(`npx ${reg.name} add silk`)}
<h2>Load it</h2><p>Blood's shader package checks the file, reads the controls and can draw stills without a GPU.</p>${block(`let sh = shader.load_source("silk", source)?
let values = shader.default_values(sh.schema())
let pixels = []
sh.render_cpu(values, 640, 400, 1.5, mut pixels)?`)}
<h2>Tune it here first</h2><p>Move the sliders on a shader's page, then press Copy code. Your values are written into the file as its new defaults.</p>
<h2>Browser support</h2><p>Live previews need WebGPU, which current Chrome and Edge have. Other browsers show a photograph.</p>` },
  { key: "agents", title: "AI agents", lead: "Coding agents can install components for you. They need one file to read.",
    body: ({ reg, block }) => `<h2>Point your agent at the index</h2><p><a href="./llms.txt">llms.txt</a> lists every component with a one-line description and its file. <a href="./llms-full.txt">llms-full.txt</a> adds a working call for each. <a href="./SKILL.md">SKILL.md</a> explains the rules.</p>
<h2>Copy a ready prompt</h2><p>Every component page has a button that copies a prompt with the source included. It works even if the agent has no network.</p>
<h2>A prompt to start with</h2>${block(`Read llms.txt from Blood Animate. Then add a settings page to my app
using its sidebar, switch and select. Install each with
npx ${reg.name} add <name>, and run blood check when you finish.`, "text")}
<h2>The skill file</h2><div class="block"><pre class="code" data-src="./SKILL.md" tabindex="0">Loading</pre><button type="button" class="icon" data-copy="" data-what="Skill" aria-label="Copy the skill file"><svg aria-hidden="true" class="i"><use href="#i-copy"/></svg></button></div>` },
];
