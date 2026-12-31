// @shader name("Frosted glass") tags(animated)
// @about("Ribbed glass refracting a shape behind it.")
struct Params {
  // @color default(#dfe6ea) label("Base")
  base: vec3f,
  // @color default(#f0532c) label("First ink")
  ink_a: vec3f,
  // @color default(#2b4fb8) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.4) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(6, 50) step(1) default(24) label("Ribs")
  ribs: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let r = fract(uv.x * params.ribs) - 0.5;
  let q = p + vec2f(r * 0.16, 0.012 * vnoise(px * 0.2));
  let a = smoothstep(0.24, 0.2, length(q - vec2f(0.28 * cos(t), 0.08 * sin(t))));
  let b = smoothstep(0.2, 0.16, length(q + vec2f(0.3 * cos(t * 0.8), 0.1 * sin(t * 1.2))));
  return vec4f(mix(mix(params.base, params.ink_b, b * 0.9), params.ink_a, a * 0.95) + 0.16 * r + 0.1 * smoothstep(0.44, 0.5, abs(r)), 1.0);
}
