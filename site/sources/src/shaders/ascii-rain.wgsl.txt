// @shader name("Falling glyphs") tags(animated)
// @about("Columns of blocky glyphs with bright leading edges.")
struct Params {
  // @color default(#06100b) label("Base")
  base: vec3f,
  // @color default(#2bd46f) label("First ink")
  ink_a: vec3f,
  // @color default(#e8fff1) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(1.0) label("Speed")
  speed: f32,
  // @range(16, 60) step(1) default(32) label("Cells")
  cells: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let g = vec2f(uv.x * params.cells * frame.resolution.x / frame.resolution.y, uv.y * params.cells * 0.6);
  let i = floor(g);
  let f = fract(g);
  let h = hash11(i.x);
  let y = fract(i.y / (params.cells * 0.6) * 0.6 - t * (0.12 + 0.25 * h) + h * 7.0);
  let bit = step(0.5, hash13(vec3f(floor(f * vec2f(4.0, 5.0)) + i * 9.0, floor(t * 3.0 + h * 5.0)))) * step(0.1, f.x) * step(f.x, 0.9) * step(0.08, f.y) * step(f.y, 0.92);
  return vec4f(params.base + bit * mix(params.ink_a * pow(y, 4.0), params.ink_b, smoothstep(0.975, 0.99, y)), 1.0);
}
