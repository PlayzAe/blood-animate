// @shader name("Terrain flyover") tags(animated)
// @about("Ridge lines of an unknown planet scrolling past.")
struct Params {
  // @color default(#0d0e12) label("Base")
  base: vec3f,
  // @color default(#f1ede4) label("First ink")
  ink_a: vec3f,
  // @color default(#f0532c) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.4) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(10, 50) step(1) default(28) label("Rows")
  rows: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  var c = params.base;
  for (var i = 0; i < i32(params.rows); i++) {
      let k = f32(i) / params.rows;
      let base = 0.36 - k * 0.82;
      let amp = 0.2 * exp(-p.x * p.x * 7.0) + 0.012;
      let y = base + amp * max(fbm(vec2f(p.x * 4.0 + f32(i) * 0.37, f32(i) * 0.6 - t), 4) + 0.22, 0.0);
      if (p.y < y) { c = params.base; } c = mix(c, mix(params.ink_a, params.ink_b, smoothstep(0.02, 0.14, y - base)), smoothstep(0.0035, 0.0012, abs(p.y - y)));
  }
  return vec4f(c, 1.0);
}
