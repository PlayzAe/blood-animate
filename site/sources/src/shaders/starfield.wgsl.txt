// @shader name("Starfield") tags(animated)
// @about("Flying forward through three layers of stars.")
struct Params {
  // @color default(#05060a) label("Base")
  base: vec3f,
  // @color default(#ffffff) label("First ink")
  ink_a: vec3f,
  // @color default(#f0a58f) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.4) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  var c = params.base;
  for (var i = 0; i < 4; i++) {
      let z = fract(t * 0.25 + f32(i) * 0.25);
      let q = p * mix(22.0, 1.5, z) + f32(i) * 17.0;
      let h = hash22(floor(q));
      let d = length(fract(q) - 0.2 - h * 0.6);
      c += mix(params.ink_a, params.ink_b, h.x) * smoothstep(0.09 * h.y, 0.0, d) * z * smoothstep(1.0, 0.8, z);
  }
  return vec4f(c, 1.0);
}
