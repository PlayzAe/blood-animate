// @shader name("Sound rings") tags(animated)
// @about("Concentric rings that jitter to a beat.")
struct Params {
  // @color default(#151316) label("Base")
  base: vec3f,
  // @color default(#f3aa36) label("First ink")
  ink_a: vec3f,
  // @color default(#ee83a1) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(1.0) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(3, 16) step(1) default(9) label("Rings")
  rings: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let d = length(p) * params.rings * 2.2;
  let a = atan2(p.y, p.x);
  let i = floor(d);
  let beat = pow(0.5 + 0.5 * sin(t * 4.0), 3.0);
  let wob = 0.32 * gnoise(vec2f(cos(a), sin(a)) * 2.4 + vec2f(i * 3.0, t * 1.2)) * (0.3 + beat);
  let line = smoothstep(0.14, 0.05, abs(fract(d) - 0.5 + wob));
  return vec4f(mix(params.base, mix(params.ink_a, params.ink_b, i / params.rings), line * step(0.5, i) * step(i, params.rings * 1.05)), 1.0);
}
