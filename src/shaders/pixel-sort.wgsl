// @shader name("Pixel sort") tags(animated)
// @about("Columns of colour dragged down the frame.")
struct Params {
  // @color default(#14213a) label("Base")
  base: vec3f,
  // @color default(#f0532c) label("First ink")
  ink_a: vec3f,
  // @color default(#f7d9a4) label("Second ink")
  ink_b: vec3f,
  // @range(0, 3) step(0.05) default(0.3) label("Speed")
  speed: f32,
  // @range(20, 160) step(1) default(80) label("Columns")
  columns: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let x = floor(uv.x * params.columns);
  let h = hash11(x);
  let g = gnoise(vec2f(x * 0.07, t)) + 0.4 * h;
  let edge = 0.45 + g * 0.55;
  let k = saturate((uv.y - edge) / (0.2 + 0.5 * h));
  let sky = mix(params.ink_b, params.ink_a, saturate(uv.y * 1.5 + 0.2 * gnoise(vec2f(x * 0.05, uv.y * 3.0))));
  return vec4f(mix(sky, params.base, k * k) + 0.05 * (hash12(vec2f(x, floor(uv.y * 60.0))) - 0.5) * step(edge, uv.y), 1.0);
}
