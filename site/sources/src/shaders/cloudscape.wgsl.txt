// @shader name("Cloudscape") tags(animated)
// @about("Fair-weather clouds crossing a blue sky.")
struct Params {
  // @color default(#3f8fd8) label("Base")
  base: vec3f,
  // @color default(#a9d6f5) label("First ink")
  ink_a: vec3f,
  // @color default(#ffffff) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.25) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(0, 1) step(0.05) default(0.5) label("Cover")
  cover: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let q = vec2f(p.x * 1.6 + t * 0.4, p.y * 2.6);
  let n = fbm(q * 1.5, 6) + 0.35 * fbm(q * 4.0 - t * 0.2, 4);
  let lit = fbm((q + vec2f(0.1, 0.14)) * 1.5, 6);
  let m = smoothstep(0.42 - params.cover * 0.55, 0.75 - params.cover * 0.4, n + 0.15);
  return vec4f(mix(mix(params.ink_a, params.base, saturate(0.5 + p.y)), params.ink_b - saturate(lit * 0.6) * vec3f(0.3, 0.24, 0.16), m), 1.0);
}
