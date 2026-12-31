// @shader name("Truchet weave") tags(animated)
// @about("Interlocking ribbons built from one turning tile.")
struct Params {
  // @color default(#e9e4da) label("Base")
  base: vec3f,
  // @color default(#20343b) label("First ink")
  ink_a: vec3f,
  // @color default(#d1492e) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.4) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(3, 16) step(1) default(7) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let g = p * params.cells + vec2f(t * 0.4, 0.0);
  let i = floor(g);
  let f = fract(g) - 0.5;
  let q = select(f, vec2f(-f.x, f.y), hash12(i) > 0.5);
  let a = abs(length(q - vec2f(0.5, -0.5)) - 0.5);
  let b = abs(length(q + vec2f(0.5, -0.5)) - 0.5);
  let d = min(a, b);
  let ribbon = smoothstep(0.2, 0.18, d);
  let edge = smoothstep(0.13, 0.15, d);
  return vec4f(mix(params.base, mix(params.ink_b, params.ink_a, edge), ribbon), 1.0);
}
