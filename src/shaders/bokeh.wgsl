// @shader name("Bokeh") tags(animated)
// @about("Out-of-focus lights floating past.")
struct Params {
  // @color default(#0d1420) label("Base")
  base: vec3f,
  // @color default(#f3aa36) label("First ink")
  ink_a: vec3f,
  // @color default(#ee83a1) label("Second ink")
  ink_b: vec3f,
  // @color default(#7cc4f5) label("Third ink")
  ink_c: vec3f,
  // @range(0, 3) step(0.05) default(0.3) label("Speed")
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
  for (var i = 0; i < 22; i++) {
      let k = f32(i);
      let h = hash22(vec2f(k, 1.0));
      let r = 0.03 + 0.1 * hash11(k + 3.0);
      let q = vec2f(h.x * 2.0 - 1.0 + 0.08 * sin(t + k), fract(h.y + t * 0.06 * (0.4 + h.x)) * 1.3 - 0.65);
      let d = length(p - q);
      let m = smoothstep(r, r * 0.92, d) * (0.35 + 0.65 * smoothstep(r * 0.6, r, d));
      let ink = select(select(params.ink_c, params.ink_b, i % 3 == 1), params.ink_a, i % 3 == 0);
      c += ink * m * (0.18 + 0.25 * hash11(k + 6.0));
  }
  return vec4f(c, 1.0);
}
