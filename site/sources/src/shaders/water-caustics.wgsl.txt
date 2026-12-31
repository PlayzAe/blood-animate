// @shader name("Water caustics") tags(animated)
// @about("Light on the floor of a swimming pool.")
struct Params {
  // @color default(#06445c) label("Base")
  base: vec3f,
  // @color default(#1fa3b5) label("First ink")
  ink_a: vec3f,
  // @color default(#eafcff) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.7) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(2, 12) step(0.05) default(5) label("Scale")
  scale: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  var q = p * params.scale;
  var s = 0.0;
  for (var i = 0; i < 4; i++) {
      let k = f32(i) + 1.0;
      q += vec2f(cos(t / k + q.y * 1.3), sin(t / k + q.x * 1.3)) * 0.7;
      s += 1.0 / (1.0 + 14.0 * abs(sin(q.x) * cos(q.y)));
  }
  let l = pow(s / 4.0, 1.7);
  return vec4f(mix(mix(params.base, params.ink_a, uv.y * 0.6 + l * 0.6), params.ink_b, smoothstep(0.35, 0.9, l)), 1.0);
}
