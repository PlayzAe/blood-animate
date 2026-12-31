// @shader name("Smoke ring") tags(animated)
// @about("A torn ring of smoke turning slowly on itself.")
struct Params {
  // @color default(#0a0b0d) label("Base")
  base: vec3f,
  // @color default(#f1ede6) label("First ink")
  ink_a: vec3f,
  // @color default(#6f8fe6) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.5) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(0.1, 0.45) step(0.05) default(0.3) label("Radius")
  radius: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let a = atan2(p.y, p.x);
  let d = length(p);
  let n = fbm(vec2f(a * 1.2 + t * 0.4, d * 5.0 - t), 5) + 0.6 * gnoise(p * 6.0 + t * 0.5);
  let ring = smoothstep(0.16, 0.0, abs(d - params.radius + n * 0.1));
  return vec4f(mix(params.base, mix(params.ink_b, params.ink_a, ring), ring * ring), 1.0);
}
