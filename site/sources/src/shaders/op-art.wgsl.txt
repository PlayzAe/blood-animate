// @shader name("Op art") tags(animated)
// @about("A checkerboard swelling out of the page.")
struct Params {
  // @color default(#f7f5f0) label("Base")
  base: vec3f,
  // @color default(#131316) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.6) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(4, 24) step(1) default(12) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let q = p - 0.16 * vec2f(cos(t), sin(t * 0.8));
  let d = length(q);
  let w = q * (1.0 - 0.75 * exp(-d * d * 14.0)) + p * 0.0;
  let g = floor(w * params.cells * 1.6);
  return vec4f(select(params.base, params.ink_a, (i32(g.x) + i32(g.y)) % 2 == 0), 1.0);
}
