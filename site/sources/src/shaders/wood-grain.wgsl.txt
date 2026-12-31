// @shader name("Wood grain") tags(animated)
// @about("Growth rings cut along a plank.")
struct Params {
  // @color default(#d79a5b) label("Base")
  base: vec3f,
  // @color default(#7a4320) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.05) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(4, 30) step(1) default(14) label("Rings")
  rings: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let q = vec2f(p.x * 0.35, p.y) + 0.06 * gnoise(p * vec2f(1.2, 4.0) + t);
  let r = length(q - vec2f(0.1, -0.9)) * params.rings;
  let f = fract(r);
  let fibre = vnoise(vec2f(p.x * 8.0, p.y * 220.0)) * 0.18;
  return vec4f(mix(params.base, params.ink_a, smoothstep(0.2, 0.95, f) * smoothstep(1.0, 0.93, f) * 0.75 + fibre), 1.0);
}
