// @shader name("Warp tunnel") tags(animated)
// @about("Falling down a striped tunnel.")
struct Params {
  // @color default(#0c0c0f) label("Base")
  base: vec3f,
  // @color default(#f0532c) label("First ink")
  ink_a: vec3f,
  // @color default(#f7e7d2) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.8) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(0, 6) step(0.05) default(2) label("Twist")
  twist: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let a = atan2(p.y, p.x) / 6.2831853;
  let d = length(p);
  let z = 0.3 / d + t;
  let s = sin((a * 6.0 + z * params.twist * 0.5) * 6.2831853) * sin(z * 9.0);
  return vec4f(mix(params.base, mix(params.ink_a, params.ink_b, smoothstep(0.2, 0.9, s)), smoothstep(-0.05, 0.05, s) * smoothstep(0.02, 0.35, d)), 1.0);
}
