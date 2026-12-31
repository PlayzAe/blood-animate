// @shader name("Scanline monitor") tags(animated)
// @about("A curved tube screen with a rolling band.")
struct Params {
  // @color default(#07130c) label("Base")
  base: vec3f,
  // @color default(#4dff9a) label("First ink")
  ink_a: vec3f,
  // @range(0, 3) step(0.05) default(1.0) label("Speed")
  speed: f32,
  // @xy range(-2, 2) default(0, 0) label("Position")
  offset: vec2f,
  // @range(0.3, 4) step(0.05) default(1) label("Zoom")
  zoom: f32,
}

fn shade(uv: vec2f, px: vec2f) -> vec4f {
  let t = frame.time * params.speed;
  let p = (aspect_uv(px) - params.offset) / params.zoom;
  let q = p * (1.0 + dot(p, p) * 0.35);
  let n = vnoise(vec2f(q.x * 40.0, floor(q.y * 90.0) + floor(t * 14.0)));
  let row = 0.65 + 0.35 * sin(px.y * 1.6);
  let band = smoothstep(0.25, 0.0, abs(fract(q.y * 0.7 + t * 0.12) - 0.5));
  let vig = smoothstep(0.75, 0.3, length(q * vec2f(0.75, 1.0)));
  return vec4f((params.base + params.ink_a * (0.12 + 0.3 * n * band + 0.2 * step(0.72, vnoise(floor(q * vec2f(60.0, 26.0)) + floor(t * 2.0))))) * row * vig, 1.0);
}
