// @shader name("Beam grid") tags(animated)
// @about("Pulses of light travelling along a wire grid.")
struct Params {
  // @color default(#0b0d10) label("Base")
  base: vec3f,
  // @color default(#2a2f38) label("First ink")
  ink_a: vec3f,
  // @color default(#7cc4f5) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.6) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(4, 20) step(1) default(10) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let g = p * params.cells;
  let f = abs(fract(g) - 0.5);
  let wire = smoothstep(0.47, 0.5, max(f.x, f.y));
  let bx = smoothstep(0.47, 0.5, f.y) * pow(fract(g.x * 0.12 - t * (0.4 + hash11(floor(g.y + 0.5))) + hash11(floor(g.y + 0.5) + 3.0)), 14.0);
  let by = smoothstep(0.47, 0.5, f.x) * pow(fract(g.y * 0.12 + t * (0.4 + hash11(floor(g.x + 0.5) + 9.0))), 14.0);
  return vec4f(mix(params.base, params.ink_a, wire) + params.ink_b * (bx + by), 1.0);
}
