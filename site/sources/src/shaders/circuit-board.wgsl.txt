// @shader name("Circuit board") tags(animated)
// @about("Traces with current running along them.")
struct Params {
  // @color default(#0c1f1a) label("Base")
  base: vec3f,
  // @color default(#2f6b57) label("First ink")
  ink_a: vec3f,
  // @color default(#b8ffd9) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.7) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
  // @range(4, 20) step(1) default(10) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let g = p * params.cells;
  let i = floor(g);
  let f = fract(g) - 0.5;
  let h = hash12(i);
  let q = select(f, vec2f(-f.x, f.y), h > 0.5);
  let d = min(abs(length(q - vec2f(0.5, -0.5)) - 0.5), abs(length(q + vec2f(0.5, -0.5)) - 0.5));
  let trace = smoothstep(0.07, 0.04, d);
  let flow = pow(0.5 + 0.5 * sin((i.x - i.y) * 1.3 + (q.x + q.y) * 3.0 - t * 4.0), 10.0);
  let pad = smoothstep(0.16, 0.13, length(f)) * step(0.86, h);
  return vec4f(mix(params.base, params.ink_a, max(trace, pad)) + params.ink_b * trace * flow * 0.8, 1.0);
}
