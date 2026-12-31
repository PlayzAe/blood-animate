// @shader name("Marble") tags(animated)
// @about("Veined stone, polished and slowly forming.")
struct Params {
  // @color default(#eeeae4) label("Base")
  base: vec3f,
  // @color default(#3c3a40) label("First ink")
  ink_a: vec3f,
  // @color default(#b98b57) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.1) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(1, 8) step(0.05) default(3) label("Veins")
  veins: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let n = fbm(p * 2.2 + vec2f(t, 0.0), 6);
  let v = abs(sin((p.x + p.y * 0.6) * params.veins + n * 6.0));
  let g = abs(sin((p.x - p.y) * 2.0 + n * 9.0 + 2.0));
  return vec4f(mix(mix(params.base, params.ink_a, pow(1.0 - v, 6.0) * 0.9), params.ink_b, pow(1.0 - g, 14.0) * 0.8) - 0.05 * n, 1.0);
}
