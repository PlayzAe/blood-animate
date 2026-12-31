// @shader name("Ink circle") tags(animated)
// @about("One brush stroke, painted and lifted again and again.")
struct Params {
  // @color default(#f5f1e8) label("Base")
  base: vec3f,
  // @color default(#17171a) label("First ink")
  ink_a: vec3f,
  // @color default(#c4372b) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.35) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let a = fract(atan2(p.x, p.y) / 6.2831853 + 0.05);
  let d = length(p);
  let life = fract(t * 0.4);
  let head = smoothstep(0.0, 0.55, life);
  let w = 0.055 * (1.0 - a * 0.65) + 0.012 * gnoise(vec2f(a * 14.0, 2.0));
  let bristle = vnoise(vec2f(a * 9.0, d * 260.0));
  let dry = smoothstep(0.35, 0.95, a) * 0.8;
  let m = smoothstep(w, w * 0.75, abs(d - 0.3 - 0.012 * sin(a * 9.0))) * step(a, head * 0.93) * step(dry, bristle + 0.18) * smoothstep(1.0, 0.86, life);
  let seal = step(max(abs(p.x - 0.36), abs(p.y + 0.34)), 0.03) * step(0.9, head) * smoothstep(1.0, 0.86, life);
  return vec4f(mix(mix(params.base, params.ink_a, m), params.ink_b, seal) - 0.025 * vnoise(px * 0.5), 1.0);
}
