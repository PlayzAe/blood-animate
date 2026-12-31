// @shader name("Kaleidoscope") tags(animated)
// @about("Mirrored petals folding through colour.")
struct Params {
  // @color default(#12202c) label("Base")
  base: vec3f,
  // @color default(#f0532c) label("First ink")
  ink_a: vec3f,
  // @color default(#f3aa36) label("Second ink")
  ink_b: vec3f,
  // @color default(#9dbb5c) label("Third ink")
  ink_c: vec3f,
  // @range(0, 3) step(0.05) default(0.3) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(3, 16) step(1) default(8) label("Sides")
  sides: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let seg = 3.1415927 / params.sides;
  var a = atan2(p.y, p.x) + t * 0.2;
  a = abs(a - 2.0 * seg * floor(a / (2.0 * seg) + 0.5));
  let d = length(p);
  let q = vec2f(cos(a), sin(a)) * d * 7.0 + vec2f(t, 0.0);
  let m = sin(q.x * 1.7) + cos(q.y * 3.1 + t) + sin(d * 16.0 - t * 2.0);
  return vec4f(mix(mix(mix(params.base, params.ink_a, smoothstep(-1.0, 0.2, m)), params.ink_b, smoothstep(0.4, 0.6, m)), params.ink_c, smoothstep(1.4, 1.6, m)), 1.0);
}
