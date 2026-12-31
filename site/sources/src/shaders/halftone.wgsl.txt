// @shader name("Halftone") tags(animated)
// @about("A printed dot screen over a moving gradient.")
struct Params {
  // @color default(#fff6e6) label("Base")
  base: vec3f,
  // @color default(#e0402c) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.5) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(20, 90) step(1) default(44) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let g = rot2(p, 0.4) * params.cells;
  let c0 = rot2((floor(g) + 0.5) / params.cells, -0.4);
  let v = 0.5 + 0.5 * sin(c0.x * 4.0 + t) * cos(c0.y * 5.0 - t * 0.6);
  return vec4f(mix(params.base, params.ink_a, smoothstep(0.04, -0.04, length(fract(g) - 0.5) - v * 0.62)), 1.0);
}
