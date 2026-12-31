// @shader name("Stained glass") tags(animated)
// @about("Leaded panes lit from behind.")
struct Params {
  // @color default(#0c0b0a) label("Base")
  base: vec3f,
  // @color default(#c8322b) label("First ink")
  ink_a: vec3f,
  // @color default(#1f5fa8) label("Second ink")
  ink_b: vec3f,
  // @color default(#e9b23c) label("Third ink")
  ink_c: vec3f,
  // @range(0, 3) step(0.05) default(0.25) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(3, 12) step(0.05) default(6) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let g = p * params.cells;
  let i = floor(g);
  let f = fract(g);
  var d1 = 9.0;
  var d2 = 9.0;
  var id = 0.0;
  for (var y = -1; y <= 1; y++) {
      for (var x = -1; x <= 1; x++) { let o = vec2f(f32(x), f32(y));
      let h = hash22(i + o);
      let r = abs(o + h - f);
      let d = r.x + r.y;
      if (d < d1) { d2 = d1; d1 = d; id = h.x; } else if (d < d2) { d2 = d; } }
  }
  let pane = mix(mix(params.ink_a, params.ink_b, step(0.33, id)), params.ink_c, step(0.66, id));
  let light = 0.55 + 0.45 * sin(t * 2.0 + id * 30.0 + p.x * 3.0) + 0.25 * vnoise(p * 30.0);
  return vec4f(mix(params.base, pane * light * 1.2, smoothstep(0.05, 0.1, d2 - d1)), 1.0);
}
