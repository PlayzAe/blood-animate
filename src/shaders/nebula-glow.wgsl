// @shader name("Nebula glow") tags(animated)
// @about("Layered gas clouds with embedded stars.")
struct Params {
  // @color default(#080712) label("Base")
  base: vec3f,
  // @color default(#b5305a) label("First ink")
  ink_a: vec3f,
  // @color default(#3f8fd0) label("Second ink")
  ink_b: vec3f,
  // @color default(#ffe3b0) label("Third ink")
  ink_c: vec3f,
  // @range(0, 3) step(0.05) default(0.25) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let n = fbm(p * 2.4 + vec2f(t * 0.3, 0.0), 6);
  let m = fbm(p * 3.1 - vec2f(0.0, t * 0.2) + n, 6);
  var c = mix(params.base, params.ink_a, smoothstep(-0.1, 0.7, n + 0.15));
  c = mix(c, params.ink_b, smoothstep(0.0, 0.8, m) * 0.8);
  let h = hash12(floor(px / 2.5));
  return vec4f(c + params.ink_c * step(0.996, h) * (0.4 + 0.6 * sin(t * 6.0 + h * 900.0)) + params.ink_c * pow(max(n * m * 4.0, 0.0), 2.0) * 0.6, 1.0);
}
