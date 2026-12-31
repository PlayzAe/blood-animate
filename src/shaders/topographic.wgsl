// @shader name("Topographic lines") tags(animated)
// @about("Contour lines over slowly shifting land.")
struct Params {
  // @color default(#f1ece0) label("Base")
  base: vec3f,
  // @color default(#b5562a) label("First ink")
  ink_a: vec3f,
  // @color default(#2b4a3f) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.15) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(4, 24) step(1) default(12) label("Levels")
  levels: f32,
}

fn fwidth_free(h: f32) -> f32 { return abs(fract(h) - 0.5); }

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let h = fbm(p * 1.8 + t * 0.4, 4) * params.levels;
  let w = fwidth_free(h);
  let minor = smoothstep(0.42, 0.48, w);
  let major = step(0.5, fract(floor(h + 0.5) / 4.0 + 0.1) * 0.0 + step(3.5, floor(h + 0.5) - 4.0 * floor(floor(h + 0.5) / 4.0) + 0.6));
  return vec4f(mix(mix(params.base, params.ink_b, smoothstep(0.0, 5.0, h) * 0.16), params.ink_a, minor * (0.55 + 0.45 * major)), 1.0);
}
