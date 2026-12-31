// @shader name("Dot grid") tags(animated)
// @about("A dot grid that swells in travelling waves.")
struct Params {
  // @color default(#0f0f11) label("Base")
  base: vec3f,
  // @color default(#f0532c) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(1.0) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(8, 48) step(1) default(24) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let g = p * params.cells;
  let k = 0.5 + 0.5 * sin(length(floor(g)) * 0.7 - t * 2.0);
  let d = length(fract(g) - 0.5);
  return vec4f(mix(params.base, params.ink_a, smoothstep(0.05 + 0.3 * k, 0.02 + 0.3 * k - 0.05, d) * (0.25 + 0.75 * k)), 1.0);
}
