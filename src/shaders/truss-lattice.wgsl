// @shader name("Rotating lattice") tags(animated)
// @about("Bars crossing in depth like a steel truss.")
struct Params {
  // @color default(#1a1c20) label("Base")
  base: vec3f,
  // @color default(#f3aa36) label("First ink")
  ink_a: vec3f,
  // @color default(#5c626e) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.3) label("Speed")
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
  var c = params.base;
  for (var i = 4; i >= 0; i--) {
      let k = f32(i) / 4.0;
      let q = rot2(p, t * 0.12 + k * 0.5) * params.cells * (0.6 + k);
      let f = abs(fract(q) - 0.5);
      let bar = smoothstep(0.055, 0.045, min(f.x, f.y));
      let bolt = smoothstep(0.1, 0.09, length(f));
      c = mix(c, mix(params.ink_a, params.ink_b, k) * (1.0 - k * 0.55), max(bar, bolt));
      c = mix(c, params.base, bolt * smoothstep(0.045, 0.035, length(f)));
  }
  return vec4f(c, 1.0);
}
