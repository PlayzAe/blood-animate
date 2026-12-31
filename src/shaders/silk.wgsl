// @shader name("Silk") tags(animated)
// @about("Folds of cloth catching the light.")
struct Params {
  // @color default(#7a1022) label("Base")
  base: vec3f,
  // @color default(#e0364a) label("First ink")
  ink_a: vec3f,
  // @color default(#ffd3c4) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.35) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(1, 10) step(0.05) default(4) label("Folds")
  folds: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let q = rot2(p, 0.5);
  let w = q.x * params.folds + 0.9 * sin(q.y * 3.0 + t) + 0.5 * gnoise(q * 2.0 + t * 0.4);
  let h = 0.5 + 0.5 * sin(w * 2.6);
  return vec4f(mix(mix(params.base, params.ink_a, h), params.ink_b, pow(h, 12.0) * 0.7) + grain(px, 0.03), 1.0);
}
