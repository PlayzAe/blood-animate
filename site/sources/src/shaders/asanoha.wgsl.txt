// @shader name("Asanoha") tags(animated)
// @about("A hemp-leaf lattice whose lines draw themselves.")
struct Params {
  // @color default(#7c1f1b) label("Base")
  base: vec3f,
  // @color default(#f6e5cf) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.5) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(2, 10) step(0.05) default(5) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let q = p * params.cells;
  var d = 9.0;
  for (var i = 0; i < 3; i++) {
      let r = rot2(q, f32(i) * 1.0471976);
      d = min(d, abs(fract(r.y * 1.1547 + 0.5) - 0.5) * 0.866);
      let s = rot2(q, f32(i) * 1.0471976 + 0.5235988);
      d = min(d, abs(fract(s.y * 0.6666667 * 1.0 + 0.5) - 0.5) * 1.5 + 0.004);
  }
  let glow = 0.45 + 0.55 * sin(length(p) * 9.0 - t * 2.0);
  return vec4f(mix(params.base, params.ink_a, smoothstep(0.035, 0.012, d) * (0.35 + 0.65 * saturate(glow))), 1.0);
}
