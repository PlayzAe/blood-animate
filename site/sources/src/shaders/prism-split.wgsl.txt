// @shader name("Prism split") tags(animated)
// @about("White light bending into a spectrum.")
struct Params {
  // @color default(#0a0a0c) label("Base")
  base: vec3f,
  // @color default(#ffffff) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.4) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let e = 0.26;
  let tri = max(abs(p.x) * 0.866 + p.y * 0.5, -p.y) - e * 0.5;
  var c = params.base;
  let inb = smoothstep(0.006, 0.0, abs(p.y + 0.02 + (p.x + 0.08) * 0.28)) * step(p.x, -0.06);
  c += params.ink_a * inb;
  let fan = (p.y + 0.02 + (p.x - 0.06) * 0.02) / max(p.x - 0.02, 0.01);
  let k = (fan + 0.42 + 0.03 * sin(t)) / 0.5;
  c += palette(k, vec3f(0.5), vec3f(0.5), vec3f(1.0), vec3f(0.0, 0.33, 0.67)) * step(0.06, p.x) * smoothstep(0.0, 0.08, k) * smoothstep(1.0, 0.92, k) * 0.95;
  return vec4f(c * (0.35 + 0.65 * step(0.0, tri)) + params.ink_a * (smoothstep(0.004, 0.0, abs(tri)) * 0.8 + smoothstep(0.0, -0.13, tri) * 0.12 + 0.05 * step(tri, 0.0)), 1.0);
}
