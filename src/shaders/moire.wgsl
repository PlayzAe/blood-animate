// @shader name("Moire") tags(animated)
// @about("Two line patterns interfering as they turn.")
struct Params {
  // @color default(#f6f4ef) label("Base")
  base: vec3f,
  // @color default(#1c1c22) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.3) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(20, 120) step(1) default(60) label("Lines")
  lines: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let a = step(0.5, fract(length(p - vec2f(0.12 * cos(t), 0.08 * sin(t))) * params.lines));
  let b = step(0.5, fract(length(p + vec2f(0.12 * cos(t * 0.8), 0.08 * sin(t * 1.1))) * params.lines));
  return vec4f(mix(params.base, params.ink_a, abs(a - b)), 1.0);
}
