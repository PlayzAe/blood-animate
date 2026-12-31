// @shader name("Voronoi cells") tags(animated)
// @about("Living cells that drift and press together.")
struct Params {
  // @color default(#0e2a2f) label("Base")
  base: vec3f,
  // @color default(#2fa39a) label("First ink")
  ink_a: vec3f,
  // @color default(#f4e9cd) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.5) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(3, 16) step(1) default(7) label("Cells")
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
  var id = vec2f(0.0);
  for (var y = -1; y <= 1; y++) {
      for (var x = -1; x <= 1; x++) { let o = vec2f(f32(x), f32(y));
      let h = hash22(i + o);
      let r = o + 0.5 + 0.4 * sin(t + h * 6.28) - f;
      let d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; id = h; } else if (d < d2) { d2 = d; } }
  }
  let e = sqrt(d2) - sqrt(d1);
  return vec4f(mix(params.ink_b, mix(params.base, params.ink_a, id.x * 0.7 + 0.3 * sqrt(d1)), smoothstep(0.02, 0.09, e)), 1.0);
}
