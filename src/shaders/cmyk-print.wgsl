// @shader name("Misregistered print") tags(animated)
// @about("Three ink plates printed slightly out of line.")
struct Params {
  // @color default(#f7f3ea) label("Base")
  base: vec3f,
  // @color default(#00a0c6) label("First ink")
  ink_a: vec3f,
  // @color default(#e2337a) label("Second ink")
  ink_b: vec3f,
  // @color default(#f5c518) label("Third ink")
  ink_c: vec3f,
  // @range(0, 3) step(0.05) default(0.4) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(16, 70) step(1) default(36) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  var c = params.base;
  for (var i = 0; i < 3; i++) {
      let k = f32(i);
      let g = rot2(p + 0.012 * vec2f(cos(t + k * 2.1), sin(t + k * 2.1)), 0.26 + k * 0.52) * params.cells;
      let q = rot2((floor(g) + 0.5) / params.cells, -0.26 - k * 0.52);
      let v = 0.5 + 0.5 * sin(length(q - vec2f(0.3 * cos(k * 2.0 + t * 0.3), 0.1)) * 9.0 - t);
      let m = smoothstep(0.05, -0.05, length(fract(g) - 0.5) - v * 0.55);
      let ink = select(select(params.ink_c, params.ink_b, i == 1), params.ink_a, i == 0);
      c *= mix(vec3f(1.0), ink, m);
  }
  return vec4f(c, 1.0);
}
