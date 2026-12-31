// Runs one of the library's .wgsl files, unmodified, on a canvas with WebGPU.
// `Params` fields and their defaults come from the file's own annotations.
let device, prelude;
async function getDevice() {
  if (!navigator.gpu) throw new Error("This browser has no WebGPU.");
  device ??= navigator.gpu.requestAdapter().then((a) => { if (!a) throw new Error("No WebGPU adapter."); return a.requestDevice(); });
  try { return await device; } catch (e) { device = undefined; throw e; }
}

export function readParams(src) {
  const body = src.match(/struct Params\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
  const out = [];
  let note = "";
  for (const raw of body.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("//")) { note += line; continue; }
    const m = line.match(/^(\w+)\s*:\s*(vec3f|vec2f|f32),?$/);
    if (!m) continue;
    const def = note.match(/default\(([^)]*)\)/)?.[1] ?? "0";
    const range = note.match(/@range\(([^,]+),\s*([^)]+)\)/);
    out.push({ name: m[1], type: m[2], label: note.match(/label\("([^"]*)"\)/)?.[1] ?? m[1].replaceAll("_", " "), value: m[2] === "vec3f" ? def.trim() : m[2] === "vec2f" ? def.split(",").map(Number) : Number(def), min: range ? Number(range[1]) : 0, max: range ? Number(range[2]) : 1 });
    note = "";
  }
  return out;
}

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

/// Starts drawing and returns a stop function. `params` may be edited live by the caller.
export async function runShader(canvas, src, params = readParams(src), pointer = { x: 0.5, y: 0.5 }) {
  const dev = await getDevice();
  const ctx = canvas.getContext("webgpu");
  const format = navigator.gpu.getPreferredCanvasFormat();
  ctx.configure({ device: dev, format, alphaMode: "opaque" });
  prelude ??= fetch("./shader-prelude.wgsl").then((r) => r.text());
  // Same frame layout and helpers as Blood's pkg/shader, so a file that runs here runs there.
  const code = `struct Frame { resolution: vec2f, time: f32, dpr: f32, pointer: vec2f, seed: f32, pad0: f32 }
@group(0) @binding(0) var<uniform> frame: Frame;
${await prelude}
${params.length ? "@group(0) @binding(1) var<uniform> params: Params;" : ""}
${src}
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { let p = array(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0)); return vec4f(p[i], 0.0, 1.0); }
@fragment fn fs(@builtin(position) p: vec4f) -> @location(0) vec4f { return shade(p.xy / frame.resolution, p.xy); }`;
  const module = dev.createShaderModule({ code });
  const bad = (await module.getCompilationInfo()).messages.find((m) => m.type === "error");
  if (bad) throw new Error(`WGSL line ${bad.lineNum}: ${bad.message}`);
  const pipeline = dev.createRenderPipeline({ layout: "auto", vertex: { module }, fragment: { module, targets: [{ format }] } });
  const usage = GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST;
  const fbuf = dev.createBuffer({ size: 32, usage });
  const entries = [{ binding: 0, resource: { buffer: fbuf } }];
  let pbuf, pdata, offsets = [];
  if (params.length) {
    let at = 0;
    for (const p of params) { if (p.type === "vec3f") at = Math.ceil(at / 4) * 4; if (p.type === "vec2f") at = Math.ceil(at / 2) * 2; offsets.push(at); at += { vec3f: 3, vec2f: 2, f32: 1 }[p.type]; }
    pdata = new Float32Array(Math.ceil(at / 4) * 4);
    pbuf = dev.createBuffer({ size: pdata.byteLength, usage });
    entries.push({ binding: 1, resource: { buffer: pbuf } });
  }
  const group = dev.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t0 = performance.now();
  let raf = 0, stopped = false;
  const draw = () => {
    if (stopped) return;
    const time = still ? 4 : 4 + (performance.now() - t0) / 1000;
    dev.queue.writeBuffer(fbuf, 0, new Float32Array([canvas.width, canvas.height, time, 1, pointer.x, pointer.y, 0, 0]));
    if (pbuf) { params.forEach((p, i) => pdata.set(p.type === "vec3f" ? hex(p.value) : [].concat(p.value), offsets[i])); dev.queue.writeBuffer(pbuf, 0, pdata); }
    const enc = dev.createCommandEncoder();
    const pass = enc.beginRenderPass({ colorAttachments: [{ view: ctx.getCurrentTexture().createView(), loadOp: "clear", storeOp: "store" }] });
    pass.setPipeline(pipeline); pass.setBindGroup(0, group); pass.draw(3); pass.end();
    dev.queue.submit([enc.finish()]);
    raf = requestAnimationFrame(draw);
  };
  draw();
  return () => { stopped = true; cancelAnimationFrame(raf); fbuf.destroy(); pbuf?.destroy(); };
}
