// @shader name("Spiral galaxy") tags(animated)
// @about("Two arms of dust and stars, slowly turning.")
struct Params {
  // @color default(#06060d) label("Base")
  base: vec3f,
  // @color default(#6f8fe6) label("First ink")
  ink_a: vec3f,
  // @color default(#ffd9b0) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.25) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(1, 6) step(0.05) default(2) label("Arms")
  arms: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let q = rot2(vec2f(p.x, p.y * 1.7), 0.4 + t * 0.3);
  let d = length(q);
  let a = atan2(q.y, q.x);
  let arm = 0.5 + 0.5 * cos(a * floor(params.arms) - log(d + 0.02) * 6.0);
  let dust = fbm(q * 7.0 + vec2f(arm), 5);
  let m = pow(arm, 2.0) * exp(-d * 3.6) * (1.0 + dust);
  let st = step(0.985, hash12(floor(q * 170.0))) * arm * exp(-d * 2.5);
  return vec4f(params.base + mix(params.ink_a, params.ink_b, exp(-d * 5.0)) * m * 1.7 + params.ink_b * (exp(-d * 15.0) * 1.2 + st), 1.0);
}
