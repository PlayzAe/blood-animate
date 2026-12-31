// @shader name("Dither wave") tags(animated)
// @about("Ordered dithering on a rolling wave, two colours only.")
struct Params {
  // @color default(#f2efe8) label("Base")
  base: vec3f,
  // @color default(#1b1b1f) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(0.6) label("Speed")
  speed: f32,
  // @range(1, 10) step(0.05) default(5) label("Pixel")
  pixel: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let cell = floor(px / params.pixel);
  let q = cell * params.pixel / frame.resolution.y;
  let h = 0.5 + 0.28 * sin(q.x * 5.0 + t) + 0.18 * sin(q.x * 11.0 - t * 1.4) - (q.y - 0.5) * 1.5;
  return vec4f(select(params.base, params.ink_a, h * 0.8 > bayer8(cell)), 1.0);
}
