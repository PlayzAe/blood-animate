// @shader name("Black hole") tags(animated)
// @about("An accretion disc bending round a dark core. Drag it about, scroll to fall in.")
struct Params {
  // @color default(#040407) label("Base")
  base: vec3f,
  // @color default(#f0532c) label("First ink")
  ink_a: vec3f,
  // @color default(#ffe2a8) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.6) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(1, 9) step(0.05) default(3.4) label("Tilt")
  tilt: f32,
  // @range(0.2, 4) step(0.05) default(1) label("Spin")
  spin: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let d = length(p);
  let a = atan2(p.y, p.x);
  let q = vec2f(p.x, p.y * params.tilt + 0.02);
  let r = length(q);
  let swirl = fbm(vec2f(atan2(q.y, q.x) * 2.0 + t * params.spin - r * 7.0, r * 9.0), 5);
  let disc = smoothstep(0.17, 0.24, r) * smoothstep(0.72, 0.28, r) * (0.65 + 0.7 * swirl);
  let halo = smoothstep(0.05, 0.0, abs(d - 0.16)) * (0.7 + 0.3 * sin(a * 3.0 + t));
  let front = step(p.y, 0.0);
  let core = smoothstep(0.135, 0.125, d) * (1.0 - front * smoothstep(0.17, 0.24, r));
  let heat = max(disc * (1.0 - smoothstep(0.15, 0.12, d) * (1.0 - front)), halo);
  return vec4f(mix(params.base + params.ink_b * step(0.997, hash12(floor(px / 2.0))) * 0.5 + mix(params.ink_a, params.ink_b, saturate(heat - 0.25)) * heat * (1.0 + 0.4 * p.x), vec3f(0.0), core), 1.0);
}
