// @shader name("Confetti fall") tags(animated)
// @about("Paper squares tumbling down.")
struct Params {
  // @color default(#fbf4e4) label("Base")
  base: vec3f,
  // @color default(#f0532c) label("First ink")
  ink_a: vec3f,
  // @color default(#2f8f83) label("Second ink")
  ink_b: vec3f,
  // @color default(#f3b12f) label("Third ink")
  ink_c: vec3f,
  // @range(0, 3) step(0.05) default(0.6) label("Speed")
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
  for (var i = 0; i < 40; i++) {
      let k = f32(i);
      let h = hash32(vec2f(k, 2.0));
      let q = p - vec2f(h.x * 2.0 - 1.0 + 0.05 * sin(t * 2.0 + k), 0.62 - fract(h.y + t * (0.12 + 0.12 * h.z)) * 1.25);
      let r = rot2(q, t * (h.z - 0.5) * 6.0 + k);
      let b = vec2f(0.022, 0.016 * abs(cos(t * 3.0 + k)) + 0.002);
      let m = step(abs(r.x), b.x) * step(abs(r.y), b.y);
      let ink = select(select(params.ink_c, params.ink_b, i % 3 == 1), params.ink_a, i % 3 == 0);
      c = mix(c, ink, m);
  }
  return vec4f(c, 1.0);
}
