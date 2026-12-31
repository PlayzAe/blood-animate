// @shader name("Seigaiha waves") tags(animated)
// @about("The Japanese wave pattern with a passing swell.")
struct Params {
  // @color default(#f3ead8) label("Base")
  base: vec3f,
  // @color default(#1f3f77) label("First ink")
  ink_a: vec3f,
  // @color default(#6f8fe6) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.6) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(3, 14) step(1) default(7) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let g = vec2f(p.x, p.y) * params.cells * vec2f(1.0, 2.0);
  var c = params.base;
  var hit = 0.0;
  for (var i = 0; i < 4; i++) {
      let row = floor(g.y) - f32(i) + 1.0;
      let sh = 0.5 * (row - 2.0 * floor(row * 0.5));
      let cx = floor(g.x + sh) + 0.5 - sh;
      let q = vec2f(g.x - cx, (g.y - row) * 0.5);
      let d = length(q);
      if (d < 0.5) { hit = 1.0 - hit * 0.0;
      let k = 0.5 + 0.5 * sin(row * 0.7 + cx * 0.5 - t * 2.0);
      c = mix(params.base, mix(params.ink_a, params.ink_b, k), step(0.5, fract(d * 7.0 + 0.5))); }
  }
  return vec4f(c, 1.0);
}
