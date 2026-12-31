// @shader name("Watercolour wash") tags(animated)
// @about("Pigment pooling at the edges of wet paint.")
struct Params {
  // @color default(#faf6ee) label("Base")
  base: vec3f,
  // @color default(#2f8f83) label("First ink")
  ink_a: vec3f,
  // @color default(#e0694a) label("Second ink")
  ink_b: vec3f,
  // @color default(#f0b84a) label("Third ink")
  ink_c: vec3f,
  // @range(0, 3) step(0.05) default(0.2) label("Speed")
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
  for (var i = 0; i < 3; i++) {
      let k = f32(i);
      let q = p - vec2f((k - 1.0) * 0.38, 0.1 * sin(t + k * 2.0));
      let d = length(q) + 0.16 * fbm(q * 3.2 + k * 7.0 + t * 0.2, 5);
      let r = 0.27;
      let m = smoothstep(r + 0.012, r - 0.012, d);
      let rim_v = smoothstep(0.05, 0.0, abs(d - r + 0.015));
      let ink = select(select(params.ink_c, params.ink_b, i == 1), params.ink_a, i == 0);
      c *= mix(vec3f(1.0), ink, m * (0.42 + 0.35 * rim_v + 0.25 * vnoise(q * 9.0)));
  }
  return vec4f(c - 0.035 * vnoise(px * 0.6), 1.0);
}
