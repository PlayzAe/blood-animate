// @shader name("Folded paper") tags(animated)
// @about("Creased sheets lit from one side.")
struct Params {
  // @color default(#f4c9b8) label("Base")
  base: vec3f,
  // @color default(#d9543a) label("First ink")
  ink_a: vec3f,
  // @color default(#fdf3ea) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.2) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(2, 9) step(0.05) default(4) label("Folds")
  folds: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  var s = 0.0;
  for (var i = 0; i < 5; i++) {
      let k = f32(i);
      let a = hash11(k + 1.0) * 6.28 + t * 0.15 * (hash11(k + 8.0) - 0.5);
      let d = dot(p, vec2f(cos(a), sin(a))) * params.folds + hash11(k + 3.0);
      s += abs(fract(d * 0.5) - 0.5) * 2.0 * (hash11(k + 5.0) - 0.35);
  }
  return vec4f(mix(params.ink_a, mix(params.base, params.ink_b, saturate(s * 0.7 + 0.2)), smoothstep(-0.5, 0.5, s)) + grain(px, 0.04), 1.0);
}
